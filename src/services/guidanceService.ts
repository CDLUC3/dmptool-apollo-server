import { MyContext } from "../context.js";
import { GuidanceGroup } from "../models/GuidanceGroup.js";
import { Guidance } from "../models/Guidance.js";
import { PlanGuidance } from "../models/Guidance.js";
import { Affiliation } from "../models/Affiliation.js";
import { VersionedGuidanceGroup } from "../models/VersionedGuidanceGroup.js";
import { VersionedGuidance } from "../models/VersionedGuidance.js";
import { VersionedSection } from "../models/VersionedSection.js";
import { VersionedQuestion } from "../models/VersionedQuestion.js";
import { VersionedQuestionCustomization } from "../models/VersionedQuestionCustomization.js";
import { VersionedSectionCustomization } from "../models/VersionedSectionCustomization.js";
import { VersionedCustomSection } from "../models/VersionedCustomSection.js";
import { VersionedCustomQuestion } from "../models/VersionedCustomQuestion.js";
import { VersionedTemplateCustomization } from "../models/VersionedTemplateCustomization.js";
import { Plan } from "../models/Plan.js";
import { VersionedTemplate } from "../models/VersionedTemplate.js";
import { prepareObjectForLogs } from "../logger.js";
import { getCurrentDate } from "../utils/helpers.js";
import { isSuperAdmin } from "./authService.js";
import type { GuidanceSourceType } from "../types.js";
import { RelevantTag, Tag } from "../models/Tag.js";

const GuidanceSourceType = {
  BEST_PRACTICE: 'BEST_PRACTICE' as const,
  TEMPLATE_OWNER: 'TEMPLATE_OWNER' as const,
  TEMPLATE_CUSTOMIZER: 'TEMPLATE_CUSTOMIZER' as const,
  PLAN_AFFILIATION: 'PLAN_AFFILIATION' as const,
  USER_SELECTED: 'USER_SELECTED' as const,
};

interface RelevantGuidanceRow {
  id: string;
  label: string;
  shortName: string;
  uri: string;
  type: GuidanceSourceType;
  tagId: number;
  tagName: string;
  guidanceText: string;
}

export interface GuidanceItem {
  id?: number;
  title?: string;
  guidanceText: string;
  sampleText?: string;
}

export interface GuidanceSource {
  id: string;
  type: GuidanceSourceType;
  label: string;
  shortName: string;
  orgURI: string;
  tagIds?: Set<number>;
  items: GuidanceItem[];
  hasGuidance: boolean;
}
interface TagRow {
  id: number;
  name: string
};


// Check if the user has permission to access the GuidanceGroup
export const hasPermissionOnGuidanceGroup = async (
  context: MyContext,
  guidanceGroupId: number
): Promise<boolean> => {
  const guidanceGroup = await GuidanceGroup.findById('hasPermissionOnGuidanceGroup', context, guidanceGroupId);

  if (!guidanceGroup) {
    return false;
  }

  // User must be from the same organization as the guidance group OR be a super admin
  return context?.token?.affiliationId === guidanceGroup.affiliationId || isSuperAdmin(context?.token);
};

// Resolve a tags map from a primary source, falling back to a secondary source if the primary is empty
async function resolveTagsMap(
  primary: Promise<Record<number, string>>,
  fallback: () => Promise<Record<number, string>>
): Promise<Record<number, string>> {
  const primaryTags = await primary;
  return Object.keys(primaryTags).length > 0 ? primaryTags : await fallback();
}

// Creates a new Version/Snapshot of the specified GuidanceGroup
// - Creates a new VersionedGuidanceGroup including all of the related Guidance
// - Resets the isDirty flag on the GuidanceGroup
// - Sets active flag to true on new version and false on all previous versions
export const publishGuidanceGroup = async (
  context: MyContext,
  guidanceGroup: GuidanceGroup,
): Promise<boolean> => {
  const reference = 'publishGuidanceGroup';

  // If the guidance group has no id then it has not yet been saved so throw an error
  if (!guidanceGroup.id) {
    throw new Error('Cannot publish unsaved GuidanceGroup');
  }

  // Get the current version number
  const existingVersions = await VersionedGuidanceGroup.findByGuidanceGroupId(reference, context, guidanceGroup.id);
  const nextVersion = existingVersions.length > 0 ? Math.max(...existingVersions.map(v => v.version || 0)) + 1 : 1;

  // Create the new Version
  const versionedGuidanceGroup = new VersionedGuidanceGroup({
    guidanceGroupId: guidanceGroup.id,
    version: nextVersion,
    bestPractice: guidanceGroup.bestPractice,
    optionalSubset: guidanceGroup.optionalSubset,
    active: true,
    name: guidanceGroup.name,
    description: guidanceGroup.description,
    createdById: context.token?.id,
    modifiedById: context.token?.id,
  });

  try {
    const created = await versionedGuidanceGroup.create(context);

    // If the creation was successful
    if (created && !created.hasErrors()) {
      // Deactivate all previous versions
      await VersionedGuidanceGroup.deactivateAll(reference, context, guidanceGroup.id);

      // Set this version as active (in case deactivateAll affected it)
      created.active = true;
      await created.update(context, true);

      // Create a version for all the associated guidance items
      const guidanceItems = await Guidance.findByGuidanceGroupId(reference, context, guidanceGroup.id);
      let allGuidanceWereVersioned = true;

      for (const guidance of guidanceItems) {
        const guidanceInstance = new Guidance({
          ...guidance
        });
        const passed = await generateGuidanceVersion(context, guidanceInstance, created.id);
        if (!passed) {
          allGuidanceWereVersioned = false;
        }
      }

      // Only continue if all the associated guidance were properly versioned
      if (allGuidanceWereVersioned) {
        // Reset the dirty flag on the guidance group and update the published info
        guidanceGroup.isDirty = false;
        guidanceGroup.latestPublishedVersion = nextVersion.toString();
        guidanceGroup.latestPublishedDate = getCurrentDate();
        const updated = await guidanceGroup.update(context, true);

        if (updated && !updated.hasErrors()) return true;

        const msg = `Unable to set the isDirty flag for guidance group: ${guidanceGroup.id}`;
        context.logger.error(prepareObjectForLogs(updated), msg);
        throw new Error(msg);
      }
    } else {
      const msg = `Unable to create a new version for guidance group: ${guidanceGroup.id}`;
      context.logger.error(prepareObjectForLogs(created), msg);
      throw new Error(msg);
    }
  } catch (err) {
    context.logger.error(prepareObjectForLogs(err), `Unable to generate a new version for guidance group: ${guidanceGroup.id}`);
    throw err;
  }

  return false;
};

// Unpublish a GuidanceGroup by setting all versions to inactive
export const unpublishGuidanceGroup = async (
  context: MyContext,
  guidanceGroup: GuidanceGroup,
): Promise<boolean> => {
  const reference = 'unpublishGuidanceGroup';

  if (!guidanceGroup.id) {
    throw new Error('Cannot unpublish unsaved GuidanceGroup');
  }

  try {
    // Deactivate all versions
    const success = await VersionedGuidanceGroup.deactivateAll(reference, context, guidanceGroup.id);

    if (success) {
      return true;
    } else {
      const msg = `Unable to unpublish guidance group: ${guidanceGroup.id}`;
      context.logger.error(prepareObjectForLogs({ guidanceGroupId: guidanceGroup.id }), msg);
      throw new Error(msg);
    }
  } catch (err) {
    context.logger.error(prepareObjectForLogs(err), `Unable to unpublish guidance group: ${guidanceGroup.id}`);
    throw err;
  }
};

// Helper function to create a version of a Guidance item
const generateGuidanceVersion = async (
  context: MyContext,
  guidance: Guidance,
  versionedGuidanceGroupId: number,
): Promise<boolean> => {

  if (!guidance.id) {
    throw new Error('Cannot publish unsaved Guidance');
  }

  try {
    // Create a single VersionedGuidance entry (not one per tag)
    const versionedGuidance = new VersionedGuidance({
      versionedGuidanceGroupId: versionedGuidanceGroupId,
      guidanceId: guidance.id,
      guidanceText: guidance.guidanceText,
      tagId: guidance.tagId,
      createdById: guidance.createdById,
      created: guidance.created,
      modifiedById: guidance.modifiedById,
      modified: guidance.modified,
    });

    const created = await versionedGuidance.create(context);

    if (!created || created.hasErrors()) {
      const msg = `Unable to create versioned guidance for guidance: ${guidance.id}`;
      context.logger.error(prepareObjectForLogs(created), msg);
      return false;
    }

    return true;
  } catch (err) {
    context.logger.error(prepareObjectForLogs(err), `Unable to generate version for guidance: ${guidance.id}`);
    return false;
  }
};

// Mark a GuidanceGroup as dirty when any of its guidance is modified
export const markGuidanceGroupAsDirty = async (
  context: MyContext,
  guidanceGroupId: number,
): Promise<void> => {
  const reference = 'markGuidanceGroupAsDirty';

  try {
    const guidanceGroup = await GuidanceGroup.findById(reference, context, guidanceGroupId);

    if (guidanceGroup) {
      // Only mark as dirty if there's an active version
      const activeVersion = await VersionedGuidanceGroup.findActiveByGuidanceGroupId(reference, context, guidanceGroupId);

      if (activeVersion) {
        guidanceGroup.isDirty = true;
        await guidanceGroup.update(context, true);
      }
    }
  } catch (err) {
    context.logger.error(prepareObjectForLogs(err), `Unable to mark guidance group as dirty: ${guidanceGroupId}`);
    throw err;
  }
};


/**
 * Group guidance by tag and combine text so we can display together for each affiliation/source
 */
function groupGuidanceByTag(
  versionedGuidanceItems: VersionedGuidance[],
  sectionTagIds: number[],
  tagsMap: Record<number, string>
): GuidanceItem[] {

  // Filter to only include guidance for tags in this section
  const relevantGuidance = versionedGuidanceItems.filter(vg =>
    vg.tagId && sectionTagIds.includes(vg.tagId)
  );

  // Group by tagId and combine texts
  const itemsByTag = new Map<number, string[]>();

  relevantGuidance.forEach(vg => {
    if (!vg.tagId || !vg.guidanceText) return;

    if (!itemsByTag.has(vg.tagId)) {
      itemsByTag.set(vg.tagId, []);
    }
    const arr = itemsByTag.get(vg.tagId);
    if (arr) {
      arr.push(vg.guidanceText);
    }
  });

  // Convert to items array
  const items: GuidanceItem[] = [];
  itemsByTag.forEach((texts, tagId) => {
    items.push({
      id: tagId,
      title: tagsMap[tagId] || '', // Get tag name from tagsMap
      guidanceText: texts.join('\n\n') // Join multiple guidance texts
    });
  });

  return items;
}

/**
 * Get all guidance sources for a plan (optionally filtered by section or question)
 * And order them by priority:
 * 1. Best Practice Guidance
 * 2. Template Customizer's Guidance (the org whose customization the plan was created from)
 *    and the Plan's Affiliation's Guidance (the org the plan was created for)
 * 3. Template Owner's Guidance
 * 4. User-Selected Guidance
 *
 * Like the old DMP Tool, guidance is worked out from the plan, not from who is viewing it:
 * everyone who can see the plan gets steps 1-3. The user's own org is only shown when it's
 * one of those orgs, or when the user has selected it (step 4), so a collaborator from
 * another org doesn't get their own org's guidance added automatically.
 */
export async function getGuidanceSourcesForPlan(
  context: MyContext,
  planId: number,
  versionedSectionId?: number,
  versionedQuestionId?: number,
  customSectionId?: number,
  customQuestionId?: number
): Promise<GuidanceSource[]> {
  const reference = 'getGuidanceSourcesForPlan';
  try {
    // Get plan details
    const plan = await Plan.findById(reference, context, planId);
    if (!plan) {
      throw new Error(`Plan ${planId} not found`);
    }

    // Get the versioned template id from the plan
    const versionedTemplateId = plan.versionedTemplateId;

    if (!versionedTemplateId) {
      return [];
    }

    // Get user ID from token
    const userId = context.token?.id;
    if (!userId) {
      return [];
    }

    // The org that customized the template the plan was created from. The customization's guidance,
    // custom sections and custom questions belong to that org, not to whoever is viewing the plan
    // (e.g. a collaborator from another org), so they're shown under the customizing org's tab.
    const versionedCustomization = plan.versionedTemplateCustomizationId
      ? await VersionedTemplateCustomization.findById(reference, context, plan.versionedTemplateCustomizationId)
      : undefined;
    const customizerUri = versionedCustomization?.affiliationId || null;
    // The org the plan was created for. Its guidance is shown to everyone who can see the plan
    const planAffiliationUri = plan.affiliationId || null;
    // Fall back to the plan's org if the plan's customization can't be found
    const customizationOwnerUri = customizerUri || planAffiliationUri;
    // The type of an always-shown org's source is the role it has on the plan, whoever is viewing it,
    // so every viewer gets the same tabs in the same order (as in the old DMP Tool)
    const sourceTypeFor = (uri: string): GuidanceSourceType => {
      if (uri === templateOwnerUri) return GuidanceSourceType.TEMPLATE_OWNER;
      if (uri === customizerUri) return GuidanceSourceType.TEMPLATE_CUSTOMIZER;
      return GuidanceSourceType.PLAN_AFFILIATION;
    };

    // ============================================================
    // First, get guidance text from template/section/question, and tagsMap
    // ============================================================

    // Get question/section tag IDs and section-level guidance
    let tagsMap: Record<number, string>;
    let guidanceText: string | null = null;

    // If there is a versionedQuestionId provided, get tags and guidance for that question's section
    if (versionedQuestionId) {
      // Question-specific query: get question's tags and guidance
      const question = await VersionedQuestion.findById(reference, context, versionedQuestionId);
      if (!question) {
        return [];
      }
      // If the question has tags, then use them rather than the section tags, which we're moving off of
      tagsMap = await resolveTagsMap(getQuestionTags(context, versionedQuestionId), () => getSectionTags(context, question.versionedSectionId));
      guidanceText = question.guidanceText || null; // Question-level guidance
    } else if (customQuestionId) {
      // Custom question: guidance is owned by the user's institution
      const customQuestion = await VersionedCustomQuestion.findById(
        reference, context, customQuestionId
      );
      if (!customQuestion) return [];
      guidanceText = customQuestion.guidanceText || null;
      // Get tags from the parent section (which may be BASE or CUSTOM)
      if (customQuestion.versionedSectionType === 'BASE') {
        // Prefer the union of question-level tags in the section; fall back to
        // legacy section-level tags during the transition period.
        const sectionId = customQuestion.versionedSectionId;

        tagsMap = await resolveTagsMap(
          getQuestionTagsForSection(context, sectionId),
          () => getSectionTags(context, sectionId)
        );
      } else {
        // CUSTOM parent section — no specific section to derive tags from,
        // so fall back to template-wide tags (question tags preferred, section tags as legacy fallback)
        tagsMap = await resolveTagsMap(getQuestionTagsMap(context, versionedTemplateId),
          () => getSectionTagsMap(context, versionedTemplateId)
        );
      }
    } else if (versionedSectionId) { // Otherwise, get tags and guidance for the section id provided

      tagsMap = await resolveTagsMap(
        getQuestionTagsForSection(context, versionedSectionId),
        () => getSectionTags(context, versionedSectionId)
      );

      const section = await VersionedSection.findById(reference, context, versionedSectionId);
      guidanceText = section?.guidance || null; // Section-level guidance
    } else if (customSectionId) {

      // Custom sections have their own tags and guidance
      const customSection = await VersionedCustomSection.findById(reference, context, customSectionId);
      if (!customSection) return [];
      guidanceText = customSection?.guidance || null;

      // Same template-wide fallback pattern as the CUSTOM customQuestion branch above
      tagsMap = await resolveTagsMap(getQuestionTagsMap(context, versionedTemplateId), () => getSectionTagsMap(context, versionedTemplateId));
    }


    // Fetch any customization guidance for this section/question from the customization the plan
    // was created with. This is displayed alongside the template owner's guidance.
    let customizationGuidanceText: string | null = null;
    if (plan.versionedTemplateCustomizationId) {
      if (versionedQuestionId) {
        const questionCustomization = await VersionedQuestionCustomization
          .findByVersionedCustomizationAndVersionedQuestion(
            reference, context, plan.versionedTemplateCustomizationId, versionedQuestionId
          );
        customizationGuidanceText = questionCustomization?.guidanceText || null;

      } else if (versionedSectionId) {
        const sectionCustomization = await VersionedSectionCustomization
          .findByVersionedCustomizationAndVersionedSection(
            reference, context, plan.versionedTemplateCustomizationId, versionedSectionId
          );

        customizationGuidanceText = sectionCustomization?.guidance || null;
      }
      // customQuestionId: guidanceText is already on the VersionedCustomQuestion itself —
      // no separate customization record exists for custom questions
    }

    // Get template owner info
    const versionedTemplate = await VersionedTemplate.findById(reference, context, versionedTemplateId);
    const templateOwnerUri = versionedTemplate?.ownerId;

    // The customizing org's own guidance for this section/question: the custom section/question's
    // guidance, or the customization of a base section/question
    const isCustom = Boolean(customSectionId || customQuestionId);
    const customGuidanceText = isCustom ? guidanceText : customizationGuidanceText;

    // If there are no tag ids, then just return the guidanceText from the template owner
    const sectionTagIds = Object.keys(tagsMap).map(Number);
    if (sectionTagIds.length === 0) {
      const result: GuidanceSource[] = [];

      // Custom section/question guidance, and the customization of a base section/question,
      // belong to the org that customized the template, not the template owner
      if (customGuidanceText && customizationOwnerUri) {
        const affiliation = await Affiliation.findByURI(reference, context, customizationOwnerUri);
        if (affiliation) {
          result.push({
            id: `customization-${customizationOwnerUri}`,
            type: sourceTypeFor(customizationOwnerUri),
            label: affiliation.displayName || affiliation.name,
            shortName: (affiliation.acronyms && affiliation.acronyms[0]) ||
              affiliation.displayName || affiliation.name,
            orgURI: customizationOwnerUri,
            items: [{ guidanceText: customGuidanceText }],
            hasGuidance: true
          });
        }
      }

      // Base section/question guidance with no tags belongs to the template owner
      if (guidanceText && !isCustom && templateOwnerUri) {
        const affiliation = await Affiliation.findByURI(reference, context, templateOwnerUri);
        if (affiliation) {
          result.push({
            id: `affiliation-${templateOwnerUri}`,
            type: GuidanceSourceType.TEMPLATE_OWNER,
            label: affiliation.displayName || affiliation.name,
            shortName: (affiliation.acronyms && affiliation.acronyms[0]) ||
              affiliation.displayName || affiliation.name,
            orgURI: templateOwnerUri,
            items: [{ title: affiliation.displayName || affiliation.name, guidanceText }],
            hasGuidance: true
          });
        }
      }

      // Still load planGuidance selections so those orgs appear as pills ***
      // This prevents the user from trying to re-add orgs that already have a planGuidance row
      const userSelections = await PlanGuidance.findByPlanAndUserId(reference, context, planId, userId);
      const processedOrgURIs = new Set<string>(result.map(s => s.orgURI));

      for (const selection of userSelections) {
        const affiliationUri = selection.affiliationId;
        if (!affiliationUri || processedOrgURIs.has(affiliationUri)) continue;

        const affiliation = await Affiliation.findByURI(reference, context, affiliationUri);
        if (!affiliation) continue;

        // Include with empty items — they're selected but have no guidance for this custom section.
        // They still need to appear as pills so the modal shows them as "already added".
        result.push({
          id: `affiliation-${affiliationUri}`,
          type: GuidanceSourceType.USER_SELECTED,
          label: affiliation.displayName || affiliation.name,
          shortName: (affiliation.acronyms && affiliation.acronyms[0]) ||
            affiliation.displayName || affiliation.name,
          orgURI: affiliationUri,
          items: [],
          hasGuidance: false
        });
        processedOrgURIs.add(affiliationUri);
      }

      return result; // Includes all selected orgs
    }

    // Get user-selected affiliations from planGuidance table
    const userSelections = await PlanGuidance.findByPlanAndUserId(
      reference,
      context,
      planId,
      userId
    );


    const guidanceSources: GuidanceSource[] = [];
    const processedOrgURIs = new Set<string>();

    // ============================================================
    // Now check guidance from guidance groups in order of priority
    // ============================================================

    // ============================================================
    // 1. Best Practice Guidance
    // ============================================================
    const bestPracticeGuidance = await VersionedGuidance.findBestPracticeByTagIds(
      reference,
      context,
      sectionTagIds
    );

    if (bestPracticeGuidance.length > 0) {
      const items = groupGuidanceByTag(bestPracticeGuidance, sectionTagIds, tagsMap);
      if (items.length > 0) {
        guidanceSources.push({
          id: 'bestPractice',
          type: GuidanceSourceType.BEST_PRACTICE,
          label: 'DMP Tool',
          shortName: 'DMP Tool',
          orgURI: 'bestPractice',
          items,
          hasGuidance: true
        });
      }
    }

    // ============================================================
    // 2. Template Customizer's and Plan Affiliation's Guidance
    // Always shown, like the template owner's, so that collaborators from other orgs
    // see the same guidance as the plan's creator. The customizer's tab also gets its
    // customization guidance. If either org owns the template, step 3 adds its
    // guidance to the template owner's source instead.
    // ============================================================
    for (const orgUri of [customizerUri, planAffiliationUri]) {
      if (!orgUri || orgUri === templateOwnerUri || processedOrgURIs.has(orgUri)) {
        continue;
      }

      const affiliation = await Affiliation.findByURI(reference, context, orgUri);
      if (!affiliation) {
        continue;
      }

      const tagBasedGuidance = await VersionedGuidance.findByAffiliationAndTagIds(
        reference,
        context,
        orgUri,
        sectionTagIds
      );

      const items = groupGuidanceByTag(tagBasedGuidance, sectionTagIds, tagsMap);

      if (customGuidanceText && orgUri === customizationOwnerUri) {
        items.unshift({
          title: affiliation.displayName || affiliation.name,
          guidanceText: customGuidanceText
        });
      }

      if (items.length > 0) {
        guidanceSources.push({
          id: `affiliation-${orgUri}`,
          type: sourceTypeFor(orgUri),
          label: affiliation.displayName || affiliation.name,
          shortName: (affiliation.acronyms && affiliation.acronyms[0]) ||
            affiliation.displayName ||
            affiliation.name,
          orgURI: orgUri,
          items,
          hasGuidance: true
        });

        processedOrgURIs.add(orgUri);
      }
    }

    // ============================================================
    // 3. Template Owner's Guidance
    // ============================================================
    if (templateOwnerUri) {
      const affiliation = await Affiliation.findByURI(reference, context, templateOwnerUri);

      if (affiliation) {
        const tagBasedGuidance = await VersionedGuidance.findByAffiliationAndTagIds(
          reference,
          context,
          templateOwnerUri,
          sectionTagIds
        );

        const items = groupGuidanceByTag(tagBasedGuidance, sectionTagIds, tagsMap);

        // The template owner customized its own template: one tab, the section/question's
        // own guidance first, then the customization
        if (customGuidanceText && customizationOwnerUri === templateOwnerUri) {
          items.unshift({
            title: affiliation.displayName || affiliation.name,
            guidanceText: customGuidanceText
          });
        }
        if (guidanceText && !isCustom) {
          items.unshift({
            title: affiliation.displayName || affiliation.name,
            guidanceText
          });
        }

        guidanceSources.push({
          id: `affiliation-${templateOwnerUri}`,
          type: sourceTypeFor(templateOwnerUri),
          label: affiliation.displayName || affiliation.name,
          shortName: (affiliation.acronyms && affiliation.acronyms[0]) ||
            affiliation.displayName ||
            affiliation.name,
          orgURI: templateOwnerUri,
          items,
          hasGuidance: true
        });

        processedOrgURIs.add(templateOwnerUri);
      }
    }

    // ============================================================
    // 4. User-Selected Guidance (everything else, including the user's own org if they selected it)
    // ============================================================
    for (const selection of userSelections) {
      const affiliationUri = selection.affiliationId;

      if (!affiliationUri || processedOrgURIs.has(affiliationUri)) {
        continue;
      }

      // Fetch affiliation details
      const affiliation = await Affiliation.findByURI(reference, context, affiliationUri);
      if (!affiliation) {
        continue;
      }

      const tagBasedGuidance = await VersionedGuidance.findByAffiliationAndTagIds(
        reference,
        context,
        affiliationUri,
        sectionTagIds
      );

      const items = groupGuidanceByTag(tagBasedGuidance, sectionTagIds, tagsMap);

      if (items.length > 0) {
        guidanceSources.push({
          id: `affiliation-${affiliationUri}`,
          type: GuidanceSourceType.USER_SELECTED,
          label: affiliation.displayName || affiliation.name,
          shortName: (affiliation.acronyms && affiliation.acronyms[0]) ||
            affiliation.displayName ||
            affiliation.name,
          orgURI: affiliationUri,
          items,
          hasGuidance: true
        });

        processedOrgURIs.add(affiliationUri);
      }
    }

    return guidanceSources;
  } catch (err) {
    context.logger.error({ err, planId, versionedSectionId, versionedQuestionId }, 'Error getting guidance sources for plan');
    return [];
  }
}


/**
 * Get section tags for a specific section (tagId -> tagName)
 */
export async function getSectionTags(
  context: MyContext,
  versionedSectionId: number
): Promise<Record<number, string>> {
  const sql = `
    SELECT DISTINCT
      t.id,
      t.name
    FROM tags t
    JOIN versionedSectionTags vst ON t.id = vst.tagId
    WHERE vst.versionedSectionId = ?
    ORDER BY t.name;
  `;

  try {
    const results = await PlanGuidance.query(context, sql, [versionedSectionId.toString()]);
    const tagsMap: Record<number, string> = {};

    if (results) {
      (results as TagRow[]).forEach((row) => {
        tagsMap[row.id] = row.name;
      });
    }

    return tagsMap;
  } catch (err) {
    context.logger.error({ err, sql, versionedSectionId }, 'Error fetching section tags');
    return {};
  }
}

/**
 * Get question tags for a specific question (tagId -> tagName)
 */
export async function getQuestionTags(
  context: MyContext,
  versionedQuestionId: number
): Promise<Record<number, string>> {
  const sql = `
    SELECT DISTINCT
      t.id,
      t.name
    FROM tags t
    JOIN versionedQuestionTags vqt ON t.id = vqt.tagId
    WHERE vqt.versionedQuestionId = ?
    ORDER BY t.name;
  `;

  try {
    const results = await PlanGuidance.query(context, sql, [versionedQuestionId.toString()]);
    const tagsMap: Record<number, string> = {};

    if (results) {
      (results as TagRow[]).forEach((row) => {
        tagsMap[row.id] = row.name;
      });
    }

    return tagsMap;
  } catch (err) {
    context.logger.error({ err, sql, versionedQuestionId }, 'Error fetching question tags');
    return {};
  }
}


/**
 * Get section tag IDs for all sections in a template (just IDs, no names)
 */
export async function getSectionTagIds(
  context: MyContext,
  versionedTemplateId: number
): Promise<number[]> {
  const sql = `
    SELECT DISTINCT vst.tagId
    FROM versionedSectionTags vst
    JOIN versionedSections vs ON vst.versionedSectionId = vs.id
    WHERE vs.versionedTemplateId = ?
    ORDER BY vst.tagId;
  `;

  try {
    const results = await PlanGuidance.query(context, sql, [versionedTemplateId.toString()]);
    return results ? results.map((row: { tagId: number }) => row.tagId) : [];
  } catch (err) {
    context.logger.error({ err, sql, versionedTemplateId }, 'Error fetching section tag IDs');
    return [];
  }
}

/**
 * Get question tag IDs for all questions in a template (just IDs, no names)
 */
export async function getQuestionTagIds(
  context: MyContext,
  versionedTemplateId: number
): Promise<number[]> {
  const sql = `
    SELECT DISTINCT vqt.tagId
    FROM versionedQuestionTags vqt
    JOIN versionedQuestions vq ON vqt.versionedQuestionId = vq.id
    WHERE vq.versionedTemplateId = ?
    ORDER BY vqt.tagId;
  `;

  try {
    const results = await PlanGuidance.query(context, sql, [versionedTemplateId.toString()]);
    return results ? results.map((row: { tagId: number }) => row.tagId) : [];
  } catch (err) {
    context.logger.error({ err, sql, versionedTemplateId }, 'Error fetching question tag IDs');
    return [];
  }
}

/**
 * Get section tags map (tagId -> tagName) for all sections in a template
 */
export async function getSectionTagsMap(
  context: MyContext,
  versionedTemplateId: number
): Promise<Record<number, string>> {
  const sql = `
    SELECT DISTINCT
      t.id,
      t.name
    FROM tags t
    JOIN versionedSectionTags vst ON t.id = vst.tagId
    JOIN versionedSections vs ON vst.versionedSectionId = vs.id
    WHERE vs.versionedTemplateId = ?
    ORDER BY t.name;
  `;

  try {
    const results = await PlanGuidance.query(context, sql, [versionedTemplateId.toString()]);
    const tagsMap: Record<number, string> = {};

    if (results) {
      (results as TagRow[]).forEach((row) => {
        tagsMap[row.id] = row.name;
      });
    }

    return tagsMap;
  } catch (err) {
    context.logger.error({ err, sql, versionedTemplateId }, 'Error fetching section tags');
    return {};
  }
}

/**
 * Get the union of question-level tags across an entire template (tagId -> tagName).
 * Template-wide equivalent of getSectionTagsMap, used as a fallback when a custom
 * section/question has no specific parent section to derive tags from.
 */
export async function getQuestionTagsMap(
  context: MyContext,
  versionedTemplateId: number
): Promise<Record<number, string>> {
  const sql = `
    SELECT DISTINCT
      t.id,
      t.name
    FROM tags t
    JOIN versionedQuestionTags vqt ON t.id = vqt.tagId
    JOIN versionedQuestions vq ON vqt.versionedQuestionId = vq.id
    WHERE vq.versionedTemplateId = ?
    ORDER BY t.name;
  `;

  try {
    const results = await PlanGuidance.query(context, sql, [versionedTemplateId.toString()]);
    const tagsMap: Record<number, string> = {};

    if (results) {
      (results as TagRow[]).forEach((row) => {
        tagsMap[row.id] = row.name;
      });
    }

    return tagsMap;
  } catch (err) {
    context.logger.error({ err, sql, versionedTemplateId }, 'Error fetching question tags map');
    return {};
  }
}

/**
 * Get the union of tags across all questions in a section (tagId -> tagName).
 * Used as a stand-in for custom questions, which don't yet support their own tags.
 */
export async function getQuestionTagsForSection(
  context: MyContext,
  versionedSectionId: number
): Promise<Record<number, string>> {
  const sql = `
    SELECT DISTINCT
      t.id,
      t.name
    FROM tags t
    JOIN versionedQuestionTags vqt ON t.id = vqt.tagId
    JOIN versionedQuestions vq ON vqt.versionedQuestionId = vq.id
    WHERE vq.versionedSectionId = ?
    ORDER BY t.name;
  `;

  try {
    const results = await PlanGuidance.query(context, sql, [versionedSectionId.toString()]);
    const tagsMap: Record<number, string> = {};

    if (results) {
      (results as TagRow[]).forEach((row) => {
        tagsMap[row.id] = row.name;
      });
    }

    return tagsMap;
  } catch (err) {
    context.logger.error({ err, sql, versionedSectionId }, 'Error fetching question tags for section');
    return {};
  }
}

/**
 * Add a PlanGuidance record for a plan, affiliation, and user.
 */
export async function addPlanGuidance(
  context: MyContext,
  planId: number,
  affiliationId: number | string,
  userId: number
): Promise<boolean> {
  try {
    const planGuidance = new PlanGuidance({
      planId,
      affiliationId,
      userId
    });
    const created = await planGuidance.create(context);
    return !!created && !created.hasErrors?.();
  } catch (err) {
    context.logger.error(prepareObjectForLogs(err), 'Failed to add PlanGuidanceAffiliation');
    return false;
  }
}

/**
 * Get managed affiliations with published template-specific or tag-based guidance
 * Returns affiliation URIs that have:
 * 1. Template-specific guidance (section/question level) as template owner
 * 2. Published versionedGuidance matching any of the template's question tags (or, if its
 *    questions have none, its legacy section tags)
 */
export async function getAffiliationsWithGuidanceForTemplate(
  context: MyContext,
  versionedTemplateId: number
): Promise<string[]> {
  const reference = 'getAffiliationsWithGuidanceForTemplate';

  try {
    const affiliationUris = new Set<string>();

    // ============================================================
    // 1. Check for template-specific guidance (section/question level)
    // ============================================================

    // Get the template to find its owner
    const template = await VersionedTemplate.findById(reference, context, versionedTemplateId);
    if (!template) {
      return [];
    }

    const templateOwnerUri = template.ownerId;

    // Check if ANY section or question in the template has guidance
    const sectionsQuery = `
      SELECT COUNT(*) as count
      FROM versionedSections
      WHERE versionedTemplateId = ?
        AND guidance IS NOT NULL
        AND guidance != ''
    `;
    const sectionsResult = await Affiliation.query(context, sectionsQuery, [versionedTemplateId.toString()], reference);

    const questionsQuery = `
      SELECT COUNT(*) as count
      FROM versionedQuestions
      WHERE versionedTemplateId = ?
        AND guidanceText IS NOT NULL
        AND guidanceText != ''
    `;
    const questionsResult = await Affiliation.query(context, questionsQuery, [versionedTemplateId.toString()], reference);

    const hasGuidance = (sectionsResult[0]?.count > 0) || (questionsResult[0]?.count > 0);

    if (hasGuidance && templateOwnerUri) {
      affiliationUris.add(templateOwnerUri);
    }

    // ============================================================
    // 2. Get ALL affiliations with published guidance matching any tags in the template
    // ============================================================

    // Get the template's tag IDs. Tags are set on questions now, so prefer the question
    // tags, falling back to the legacy section tags, as the rest of the guidance code does
    const questionTagIds = await getQuestionTagIds(context, versionedTemplateId);
    const sectionTagIds = questionTagIds.length > 0
      ? questionTagIds
      : await getSectionTagIds(context, versionedTemplateId);

    if (sectionTagIds.length > 0) {
      const tagPlaceholders = sectionTagIds.map(() => '?').join(',');

      const sql = `
        SELECT DISTINCT gg.affiliationId
        FROM guidanceGroups gg
        INNER JOIN versionedGuidanceGroups vgg ON vgg.guidanceGroupId = gg.id
        INNER JOIN versionedGuidance vg ON vg.versionedGuidanceGroupId = vgg.id
        INNER JOIN guidance g ON g.id = vg.guidanceId
        WHERE vgg.active = 1
          AND vg.tagId IN (${tagPlaceholders})
          AND g.guidanceText IS NOT NULL
          AND g.guidanceText != ''
      `;

      const values = sectionTagIds.map(id => id.toString());
      const results = await Affiliation.query(context, sql, values, reference);

      if (results) {
        results.forEach((row: { affiliationId: string }) => {
          if (row.affiliationId) {
            affiliationUris.add(row.affiliationId);
          }
        });
      }
    }

    return Array.from(affiliationUris);
  } catch (err) {
    context.logger.error({ err, versionedTemplateId }, 'Error getting affiliations with guidance for template');
    return [];
  }
}

/**
 * Get all available guidance for a plan.
 *
 * @param reference the reference string for logging
 * @param context the MyContext object
 * @param versionedTemplate the VersionedTemplate object
 * @returns a Promise that resolves to an array of GuidanceSource objects
 */
export async function getAllAvailableGuidanceForVersionedTemplate(
  reference: string,
  context: MyContext,
  versionedTemplate: VersionedTemplate,
): Promise<GuidanceSource[]> {
  const distinctTags: Set<RelevantTag> = await Tag.findTagIdsForVersionedTemplateId(reference, context, versionedTemplate.id);
  const tagIds: number[] = Array.from(distinctTags).map((rt: RelevantTag): number => rt.tagId).filter(Boolean) as number[];
  if (tagIds.length === 0) {
    return [];
  }

  const placeholders: string = Array.from(tagIds).map((): string => '?').join(',');
  const sql = `
    SELECT
      IF(gg.bestPractice = 1, 'bestPractice', CONCAT('affiliation-', a.uri)) AS id,
      a.displayName AS label, COALESCE(a.acronyms->>'$[0]', a.name) AS shortName, a.uri AS uri,
      IF(gg.bestPractice = 1, 'BEST_PRACTICE',
      IF(a.uri = ?, 'TEMPLATE_OWNER', 'OTHER_AFFILIATION')) AS type,
      vg.tagId AS tagId, t.name AS tagName, vg.guidanceText AS guidanceText
    FROM guidanceGroups AS gg
      JOIN affiliations AS a ON a.uri = gg.affiliationId
      JOIN versionedGuidanceGroups vgg ON vgg.guidanceGroupId = gg.id
        JOIN versionedGuidance AS vg ON vg.versionedGuidanceGroupId = vgg.id
          JOIN tags AS t ON t.id = vg.tagId
    WHERE vgg.active = 1
      AND vg.tagId IN (${placeholders});
  `;
  const vals: string[] = [
    versionedTemplate.ownerId,
    ...tagIds.map((tagId: number): string => tagId.toString())
  ];
  const results: RelevantGuidanceRow[] = await PlanGuidance.query(context, sql, vals, reference);
  if (!Array.isArray(results) || results.length === 0) return [];

  // Organize the results into a hierarchical GuidanceSource -> GuidanceItem structure
  const guidanceSources: Map<string, GuidanceSource> = new Map<string, GuidanceSource>();
  for (const row of results) {
    // If we haven't seen this source before add it to the map
    if (!guidanceSources.has(row.id)) {
      guidanceSources.set(row.id, {
        id: row.id,
        type: row.type,
        label: row.label,
        shortName: row.shortName,
        orgURI: row.uri,
        hasGuidance: true,
        tagIds: new Set<number>([row.tagId]),
        items: [{ id: row.tagId, title: row.tagName, guidanceText: row.guidanceText }],
      });
    } else {
      // Otherwise just add the tag and guidance to the items list
      const source: GuidanceSource = guidanceSources.get(row.id);
      if (source) {
        source.tagIds.add(row.tagId);

        const existingItem: GuidanceItem | undefined = source.items.find((item: GuidanceItem): boolean => item.id === row.tagId);
        if (existingItem) {
          existingItem.guidanceText += `\n\n${row.guidanceText}`;
        } else {
          source.items.push({
            id: row.tagId,
            title: row.tagName,
            guidanceText: row.guidanceText
          });
        }
      }
    }
  }

  // Convert the Map to an array of GuidanceSource objects
  return Array.from(guidanceSources.values());
}

/**
 * Get all relevant guidance for a plan, including best practice, template owner,
 * template customizer, the plan's affiliation, and user-selected guidance.
 *
 * @param reference the reference string for logging
 * @param context the MyContext object
 * @param planId the ID of the plan
 * @param versionedTemplate the VersionedTemplate object
 * @param tagIds the set of tag IDs relevant to the plan
 * @param orgs.customizerUri the affiliation that customized the template the plan was created from, if any
 * @param orgs.planAffiliationUri the affiliation the plan was created for, if any
 * @returns a Promise that resolves to an array of GuidanceSource objects
 */
export async function getRelevantGuidanceForPlan(
  reference: string,
  context: MyContext,
  planId: number,
  versionedTemplate: VersionedTemplate,
  tagIds: Set<RelevantTag>,
  { customizerUri, planAffiliationUri }: { customizerUri?: string | null; planAffiliationUri?: string | null } = {}
): Promise<GuidanceSource[]> {
  const distinctTagIds: Set<string> = new Set<string>(Array.from(tagIds)
    .map((rt: RelevantTag): string => rt.tagId?.toString())
    .filter(Boolean) as string[]);
  if (distinctTagIds.size === 0) {
    return [];
  }

  const placeholders: string = Array.from(distinctTagIds).map(() => '?').join(',');
  // Like the old DMP Tool, the guidance is worked out from the plan, not from who is viewing it. The first
  // query always returns the template owner, the org that customized the template and the org the plan was
  // created for, so collaborators from other orgs see the same guidance as the plan's creator. The user's
  // own org isn't added automatically; it's only returned by the second query, if the user selected it.
  // The second query, which gets the guidance of every org in the plan's `planGuidance` table, leaves out
  // those orgs, because the first query already returns them.
  // UNION only removes identical rows, but the types were different, so the second query would return duplicates of the first query's rows.
  const sql = `
    SELECT
      IF(gg.bestPractice = 1, 'bestPractice', CONCAT('affiliation-', a.uri)) AS id,
      a.displayName AS label, COALESCE(a.acronyms->>'$[0]', a.name) AS shortName, a.uri AS uri,
      IF(gg.bestPractice = 1, 'BEST_PRACTICE',
      IF(a.uri = ?, 'TEMPLATE_OWNER', IF(a.uri = ?, 'TEMPLATE_CUSTOMIZER', 'PLAN_AFFILIATION'))) AS type,
      vg.tagId AS tagId, t.name AS tagName, vg.guidanceText AS guidanceText
    FROM guidanceGroups AS gg
      JOIN affiliations AS a ON a.uri = gg.affiliationId
      JOIN versionedGuidanceGroups vgg ON vgg.guidanceGroupId = gg.id
        JOIN versionedGuidance AS vg ON vg.versionedGuidanceGroupId = vgg.id
          JOIN tags AS t ON t.id = vg.tagId
    WHERE vgg.active = 1
      AND (vgg.bestPractice = 1 OR gg.affiliationId IN (?, ?, ?))
      AND vg.tagId IN (${placeholders})

    UNION

    SELECT
      CONCAT('affiliation-', a.uri) AS id,
      a.displayName AS label, COALESCE(a.acronyms->>'$[0]', a.name) AS shortName, a.uri AS uri,
      'USER_SELECTED' AS type,
      vg.tagId AS tagId, t.name AS tagName, vg.guidanceText AS guidanceText
    FROM planGuidance AS pg
      JOIN affiliations AS a ON a.uri = pg.affiliationId
      JOIN guidanceGroups AS gg ON gg.affiliationId = pg.affiliationId
        JOIN versionedGuidanceGroups vgg ON vgg.guidanceGroupId = gg.id
          JOIN versionedGuidance AS vg ON vg.versionedGuidanceGroupId = vgg.id
            JOIN tags AS t ON t.id = vg.tagId
    WHERE pg.planId = ? AND pg.userId = ? AND vgg.bestPractice != 1
      AND pg.affiliationId NOT IN (?, ?, ?)
      AND vg.tagId IN (${placeholders});
  `;

  const vals: string[] = [
    versionedTemplate.ownerId,
    customizerUri ?? '',
    versionedTemplate.ownerId,
    customizerUri ?? '',
    planAffiliationUri ?? '',
    ...distinctTagIds,
    planId.toString(),
    context.token.id.toString(),
    // NOT IN with a NULL matches nothing, so use '' for a missing owner, customizer or plan org
    versionedTemplate.ownerId ?? '',
    customizerUri ?? '',
    planAffiliationUri ?? '',
    ...distinctTagIds
  ];

  const results: RelevantGuidanceRow[] = await PlanGuidance.query(context, sql, vals, reference);
  if (!Array.isArray(results) || results.length === 0) return [];

  // Organize the results into a hierarchical GuidanceSource -> GuidanceItem structure
  const guidanceSources: Map<string, GuidanceSource> = new Map<string, GuidanceSource>();
  for (const row of results) {
    // If we haven't seen this source before add it to the map
    if (!guidanceSources.has(row.id)) {
      guidanceSources.set(row.id, {
        id: row.id,
        type: row.type,
        label: row.label,
        shortName: row.shortName,
        orgURI: row.uri,
        hasGuidance: true,
        tagIds: new Set<number>([row.tagId]),
        items: [{ id: row.tagId, title: row.tagName, guidanceText: row.guidanceText }],
      });
    } else {
      // Otherwise just add the tag and guidance to the items list
      const source: GuidanceSource = guidanceSources.get(row.id);
      if (source) {
        source.tagIds.add(row.tagId);

        const existingItem: GuidanceItem | undefined = source.items.find((item: GuidanceItem): boolean => item.id === row.tagId);
        if (existingItem) {
          existingItem.guidanceText += `\n\n${row.guidanceText}`;
        } else {
          source.items.push({
            id: row.tagId,
            title: row.tagName,
            guidanceText: row.guidanceText
          });
        }
      }
    }
  }

  // Convert the Map to an array of GuidanceSource objects
  return Array.from(guidanceSources.values());
}

/**
 * Get the tags for the custom questions in one of the template's sections, since custom questions
 * don't have their own. Like getGuidanceSourcesForPlan, this prefers the tags of the section's
 * template questions, falling back to the legacy section tags.
 * Custom questions in custom sections get no tags (there's no way to set them yet), so they get
 * no tag guidance.
 *
 * @param relevantTags the tags of the template's questions and sections
 * @param versionedSectionId the template section the custom questions are in, or undefined for a custom section
 * @param sectionQuestions the template questions in that section
 * @returns the distinct tag ids
 */
export function findCustomQuestionTagIds(
  relevantTags: Set<RelevantTag>,
  versionedSectionId: number | undefined,
  sectionQuestions: VersionedQuestion[]
): number[] {
  if (!versionedSectionId) {
    return [];
  }

  const tags: RelevantTag[] = [...relevantTags];
  const questionIds = new Set<number>(sectionQuestions.map((q: VersionedQuestion): number => q.id));
  const questionTags: RelevantTag[] = tags.filter((rt: RelevantTag): boolean => questionIds.has(rt.versionedQuestionId));
  const chosen: RelevantTag[] = questionTags.length > 0
    ? questionTags
    : tags.filter((rt: RelevantTag): boolean => rt.versionedSectionId === versionedSectionId);
  return [...new Set<number>(chosen.map((rt: RelevantTag): number => rt.tagId))];
}

/**
 * Copy each GuidanceSource with only the items for the given tags. The copies have their own
 * items arrays, so guidance can be added to them without changing the shared sources.
 *
 * @param availableGuidance the guidance sources for the whole plan
 * @param tagIds the tags of the question
 * @returns the guidance sources, each with only the items that match one of the tags
 */
export function filterGuidanceByTags(
  availableGuidance: GuidanceSource[],
  tagIds: number[]
): GuidanceSource[] {
  return availableGuidance.map((gs: GuidanceSource): GuidanceSource => ({
    ...gs,
    items: gs.items.filter((item: GuidanceItem): boolean => tagIds.includes(item.id)),
  }));
}

/**
 * Get all relevant guidance for a specific versioned question, including best
 * practice, user's affiliation, template owner, and user-selected guidance.
 *
 * @param affiliation the affiliation that customized the template the plan was created from
 * @param sectionCustomization the section customization for the versioned question
 * @param guidanceCustomizations the list of guidance customizations for the versioned question
 * @param relevantTags the set of relevant tags for the versioned question
 * @param availableGuidance the list of available guidance sources
 * @param versionedQuestion the VersionedQuestion object
 * @param customizationSourceType TEMPLATE_OWNER if the template owner customized its own template,
 * otherwise TEMPLATE_CUSTOMIZER
 * @returns a Promise that resolves to a Map of GuidanceSource objects keyed by their ID
 * with guidance relevant to the specified question
 */
export function getRelevantGuidanceForVersionedQuestion(
  affiliation: Affiliation,
  sectionCustomization: VersionedSectionCustomization | undefined,
  guidanceCustomizations: VersionedQuestionCustomization[],
  relevantTags: Set<RelevantTag>,
  availableGuidance: GuidanceSource[],
  versionedQuestion: VersionedQuestion,
  customizationSourceType: GuidanceSourceType = GuidanceSourceType.TEMPLATE_CUSTOMIZER
): GuidanceSource[] {
  // Load the GuidanceSources relevant to this question based on the question's tags
  // (or its parent section's tags)
  const tags: number[] = [...relevantTags]
    .filter((t: RelevantTag): boolean => {
      return t.versionedQuestionId === versionedQuestion.id || t.versionedSectionId === versionedQuestion.versionedSectionId;
    })
    ?.map((rt: RelevantTag): number => rt.tagId) || [];

  // The template owner's section and question guidance and sample are added by
  // getPlanSectionsAndQuestions, so they aren't added here too
  const gSources: Map<string, GuidanceSource> = new Map<string, GuidanceSource>(
    filterGuidanceByTags(availableGuidance, tags).map((gs: GuidanceSource): [string, GuidanceSource] => [gs.id, gs])
  );


  const guidanceText: string[] = []
  // get the section customization guidance if it exists
  if (sectionCustomization) {
    guidanceText.push(sectionCustomization.guidance);
  }

  // Check for any guidance/sample text customizations for the question
  const custG: VersionedQuestionCustomization | undefined = guidanceCustomizations.find(
    (gc: VersionedQuestionCustomization): boolean =>
      gc.versionedQuestionId === versionedQuestion.id
  );
  if (custG) {
    guidanceText.push(custG.guidanceText);
  }

  // If there was any section or question customization guidance, add it as a
  // new GuidanceSource for the customizing org's affiliation
  if (guidanceText.length > 0) {
    const sourceId = `customization-${affiliation.uri}`;
    gSources.set(sourceId, {
      id: sourceId,
      type: customizationSourceType,
      label: affiliation.displayName || affiliation.name,
      shortName: affiliation.acronyms?.[0] || affiliation.displayName || affiliation.name,
      orgURI: affiliation.uri,
      hasGuidance: true,
      tagIds: new Set<number>([]),
      items: [{
        id: null,
        title: null,
        guidanceText: guidanceText.join('\n\n'),
        sampleText: custG?.sampleText
      }],
    });
  }

  return Array.from(gSources.values());
}
