import { Client } from "@opensearch-project/opensearch";
type OpenSearchProperties = NonNullable<
  Parameters<Client["indices"]["putMapping"]>[0]["body"]
>["properties"];

// Look up the index type to get the singular MappingProperty schema
export type MappingProperty = NonNullable<OpenSearchProperties>[string];
import {
  FILTERED_AGGREGATION_BUCKETS,
  IndexSearchResponseAggregation,
  IndexSearchResponseInterface,
  OpenSearch,
  tokenizeText
} from "../datasources/openSearch.js";
import { generalConfig } from "../config/generalConfig.js";
import { stripIdentifierBaseURL, validateDate } from "../utils/helpers.js";
import { Answer } from "../models/Answer.js";
import { Plan } from "../models/Plan.js";
import { Project } from "../models/Project.js";
import { PlanFunding, ProjectFunding, ProjectFundingStatus } from "../models/Funding.js";
import { PlanMember, ProjectMember } from "../models/Member.js";
import { Affiliation } from "../models/Affiliation.js";
import { AcceptedWork } from "../models/RelatedWork.js";
import { AlternateIdentifier } from "../models/AlternateIdentifier.js";
import { PlanVisibility } from "../models/Plan.js";
import {
  MetadataStandardSearchAnswerType,
  ResearchOutputDataFlagsColumnAnswerType,
  ResearchOutputLicenseColumnAnswerType,
  ResearchOutputMetadataStandardColumnAnswerType,
  ResearchOutputRepositoryColumnAnswerType,
  ResearchOutputTableAnswerType,
  ResearchOutputTableRowAnswerType
} from "@dmptool/types";
import { MyContext } from "../context.js";
import {
  defaultLanguageId,
  supportedLanguageMap,
} from "../models/Language.js";
import { ResearchDomain } from "../models/ResearchDomain.js";

export const DMP_INDEX_NAME = "dmp";
export const INDEX_NAME = DMP_INDEX_NAME;
export const DEFAULT_MAX_RESULTS = 100;

/**
 * OpenSearch Index Definition
 */
export const PlanIndexPropertyDefinition: Record<string, MappingProperty> = {
  dmp_id: { type: "keyword" },
  affiliationId: { type: "keyword" },
  project_id: { type: "keyword" },
  plan_id: { type: "keyword" },
  title: { type: "text", fields: { keyword: { type: "keyword", ignore_above: 256 } } },
  project_title: { type: "text", fields: { keyword: { type: "keyword", ignore_above: 256 } } },
  research_domain_id: { type: "keyword", ignore_above: 256 },
  visibility: { type: "keyword" },
  project_start: { type: "date" },
  project_end: { type: "date" },
  output_formats: { type: "keyword" },

  created: { type: "date" },
  modified: { type: "date" },
  registered: { type: "date" },

  contact_ids: { type: "keyword" },
  contributor_ids: { type: "keyword" },
  institution_ids: { type: "keyword" },
  funder_ids: { type: "keyword" },
  grant_ids: { type: "keyword" },
  opportunity_ids: { type: "keyword" },
  funder_project_ids: { type: "keyword" },
  dataset_ids: { type: "keyword" },
  host_ids: { type: "keyword" },
  host_names: { type: "keyword" },
  repository_ids: { type: "keyword" },
  metadata_standard_ids: { type: "keyword" },
  license_refs: { type: "keyword" },
  alternate_identifier_ids: { type: "keyword" },
  related_identifier_ids: { type: "keyword" },

  funding_facets: { type: "keyword" },
  institutions_facets: { type: "keyword" },
  repositories_facets: { type: "keyword" },
  language: { type: "keyword" },
  status: { type: "keyword" },
  is_test: { type: "boolean" },
  featured: { type: "boolean" },
  research_domain: { type: "keyword" },
  funding_status: { type: "keyword" },
  personal_data: { type: "keyword" },
  sensitive_data: { type: "keyword" },
  data_access: { type: "keyword" },
  ethical_issues_exist: { type: "keyword" },

  titles: { type: "keyword" },
  abstract: { type: "text", fields: { keyword: { type: "keyword", ignore_above: 512 } } },
  tags: { type: "keyword" },
  funding_search: { type: "keyword" },
  contributors_search: { type: "keyword" },
  institutions_search: { type: "keyword" },
  repositories_search: { type: "keyword" },

  contributors_display: { type: "object", enabled: false },
  funding_display: { type: "object", enabled: false },
  institutions_display: { type: "object", enabled: false },
  datasets_display: { type: "object", enabled: false },
  repositories_display: { type: "object", enabled: false },
};

/**
 * OpenSearch Aggregation Definition for the Plan Index
 */
export const PlanIndexAggregationDefinition = {
  affiliation_ids: { terms: { field: 'institution_ids', size: 1000 } },
  funder_ids: { terms: { field: 'funder_ids', size: 1000 } },
  language: { terms: { field: 'language', size: 1000 } },
  research_domain_id: { terms: { field: 'research_domain_id.keyword', size: 1000 } }
}

/**
 * The filters the user has chosen from the facets, keyed by the name of the aggregation
 * (see PlanIndexAggregationDefinition) that the filter belongs to
 */
export type PlanIndexFacetFilters = Partial<Record<keyof typeof PlanIndexAggregationDefinition, Record<string, unknown>>>;

/**
 * Build the aggregations for the Plan index so that each facet is counted with every facet filter
 * except its own. This keeps all of a facet's values available after one of them is chosen, so that
 * the user can choose another (e.g. a second funder), while the other facets still narrow the counts.
 *
 * A facet that has no other facet filters to apply uses its plain aggregation. Otherwise it is
 * wrapped in a filter aggregation whose buckets are in the FILTERED_AGGREGATION_BUCKETS sub-aggregation.
 *
 * @param facetFilters the facet filters the user has chosen
 * @returns the aggregations to send to OpenSearch
 */
export const buildPlanIndexAggregations = (
  facetFilters: PlanIndexFacetFilters = {}
): Record<string, unknown> => {
  return Object.fromEntries(
    Object.entries(PlanIndexAggregationDefinition).map(([name, definition]) => {
      const otherFilters = Object.entries(facetFilters)
        .filter(([key, filter]) => key !== name && filter)
        .map(([, filter]) => filter);

      if (otherFilters.length === 0) return [name, definition];

      return [name, {
        filter: { bool: { filter: otherFilters } },
        aggs: { [FILTERED_AGGREGATION_BUCKETS]: definition },
      }];
    })
  );
}

// --- Interfaces ---

interface RepositoryDocumentFragment {
  id?: string;
  name: string;
  url?: string;
}

interface InstitutionDocumentFragment {
  id?: string;
  name?: string;
  acronym?: string;
}

interface FundingDocumentFragment extends InstitutionDocumentFragment {
  funding_status: string;
  grant_id?: string;
  funding_project_id?: string;
  opportunity_id?: string;
}

interface ContributorDocumentFragment {
  id?: string;
  affiliation_id?: string;
  given_name?: string;
  surname?: string;
  middle_initials?: number;
  full_name?: string;
}

interface DatasetDocumentFragment {
  title: string;
  type: string;
  description?: string;
  license?: string;
  issued?: string;
  data_flags?: string[];
  data_access?: string;
  byte_size?: number;
  metadata_standard_ids?: string[];
  repository_ids?: string[];
  repositories_display?: RepositoryDocumentFragment[];
  license_ref?: string;
  host_names?: string[];
}

interface ConversionOutput<T> {
  ids: string[];
  search_terms: string[];
  facet_value?: string;
  displayObject: T;
}

interface ReconciledFragment<T> {
  ids: string[];
  facets: string[];
  search_terms: string[];
  displayObjects: T[];
}

interface ReconciledFundingFragment extends ReconciledFragment<FundingDocumentFragment> {
  grantIds: string[];
  opportunityIds: string[];
  funderProjectIds: string[];
}

interface ReconciledFragments {
  members: ReconciledFragment<ContributorDocumentFragment>;
  institutions: ReconciledFragment<InstitutionDocumentFragment>;
  funding: ReconciledFundingFragment;
  datasets: ReconciledFragment<DatasetDocumentFragment>;
  contactIds: string[];
  metadataStandardIds: string[];
  licenseRefs: string[];
  hostIds: string[];
  hostNames: string[];
  personalData: string[];
  sensitiveData: string[];
  ethicalIssuesExist: string;
}

export interface PlanIndexSearchResponseInterface {
  totalCount: number;
  items: PlanIndexDocumentInterface[];
  facets: {
    affiliationIds: PlanIndexSearchResultFacet[];
    funderIds: PlanIndexSearchResultFacet[];
    languages: PlanIndexSearchResultFacet[];
    subjects: PlanIndexSearchResultFacet[];
  }
}

export interface PlanIndexSearchResultFacet {
  id: string;
  name: string;
  count: number;
}

export interface PlanIndexDocumentInterface {
  cursorId?: number;
  dmp_id: string;
  project_id: number;
  plan_id: number;
  affiliation_id: string;
  title?: string;
  language?: string;
  project_title?: string | null;
  visibility: string;
  project_start?: string | null;
  project_end?: string | null;
  output_formats: string[];
  is_test: boolean;
  featured: boolean;
  abstract?: string | null;
  research_domain_id?: string;

  created: string;
  modified: string;
  registered?: string | null;

  contributor_ids: string[];
  institution_ids: string[];
  funder_ids: string[];
  grant_ids: string[];
  opportunity_ids: string[];
  funder_project_ids: string[];
  alternate_identifier_ids: string[];
  repository_ids: string[];
  related_identifier_ids: string[];
  contact_ids: string[];
  dataset_ids: string[];
  metadata_standard_ids: string[];
  license_refs: string[];
  host_ids: string[];
  host_names: string[];
  personal_data: string[];
  sensitive_data: string[];
  ethical_issues_exist: string;

  funding_facets: string[];
  institutions_facets: string[];
  repositories_facets?: string[];

  funding_search: string[];
  contributors_search: string[];
  institutions_search: string[];
  repositories_search?: string[];

  contributors_display?: ContributorDocumentFragment[];
  funding_display?: FundingDocumentFragment[];
  institutions_display?: InstitutionDocumentFragment[];
  datasets_display?: DatasetDocumentFragment[];
}

/**
 * The associated objects related to a plan and project
 */
export interface AssociatedObjectInterface {
  alternateIdentifiersByPlan: Map<number, string[]>;
  relatedWorksByPlan: Map<number, string[]>;
  answers: Answer[],
  projectMembers: ProjectMember[],
  projectFunding: ProjectFunding[],
  planMembers: PlanMember[],
  planFunding: PlanFunding[],
  affiliations: Map<string, Affiliation>,
}

/**
 * A combined Plan and Project response from the database query
 */
export interface ProjectPlanResponse {
  plan_id: number;
  dmp_id: string;
  project_id: number;
  affiliation_id: string;
  title: string;
  language_id: string;
  visibility: PlanVisibility;
  featured: boolean;
  registered: string;
  created: string;
  modified: string;
  project_title: string;
  abstract_text: string;
  project_start: string;
  project_end: string;
  is_test_project: boolean;
  research_domain_uri: string;
}

/**
 * Ensures no extra white spaces in the string
 *
 * @param val the string to clean
 * @returns the string without extra white space or undefined
 */
const cleanString = (val?: string): string | undefined => val?.trim() || undefined;

/**
 * Generate all the name variations we want to add to the search index for an institution
 *
 * @param name the name of the institution/funder/organization
 * @param acronyms an array of acronyms for the institution/funder/organization
 * @param aliases an array of aliases for the institution/funder/organization
 */
const getInstitutionNameVariants = (
  name?: string,
  acronyms?: string[],
  aliases?: string[]
): string[] => {
  const variants = new Set<string>();

  if (name) variants.add(name.toLowerCase().trim());
  acronyms?.forEach((a) => variants.add(a?.toLowerCase()?.trim()));
  aliases?.forEach((a) => variants.add(a?.toLowerCase()?.trim()));
  variants.delete("");

  return Array.from(variants);
};

/**
 * Generate all the possible name variations we want in our search index
 *
 * @param givenName the user's given/first name
 * @param familyName the user's family/last name
 * @returns an array of name variations
 */
const getContributorNameVariants = (givenName?: string, familyName?: string): string[] => {
  const given = cleanString(givenName)?.toLowerCase();
  const family = cleanString(familyName)?.toLowerCase();
  const firstInit = given?.charAt(0);

  const variants = new Set<string>();

  if (given && family) {
    variants.add(`${given} ${family}`);
    variants.add(`${family} ${given}`);
    variants.add(`${family}, ${given}`);
  }

  if (firstInit && family) {
    variants.add(`${firstInit} ${family}`);
    variants.add(`${firstInit}. ${family}`);
    variants.add(`${family} ${firstInit}`);
    variants.add(`${family}, ${firstInit}`);
    variants.add(`${family} ${firstInit}.`);
    variants.add(`${family}, ${firstInit}.`);
  }

  if (family) variants.add(family);
  if (given) variants.add(given);
  variants.delete("");

  return Array.from(variants);
};

/**
 * Generates clean, unique search terms from title and description inputs.
 *
 * @param title the title
 * @param description an optional description
 * @returns the search terms optimized for search
 */
export function generateSearchTerms(
  title?: string,
  description?: string,
): string[] {
  const titleTokens: string[] = tokenizeText(title, 2);
  const descTokens: string[] = tokenizeText(description, 2);

  // Combine unique terms
  const terms = new Set<string>([...titleTokens, ...descTokens]);

  // Generate adjacent word pairs from the title (skipping this for description for now)
  if (titleTokens.length > 1) {
    for (let i = 0; i < titleTokens.length - 1; i++) {
      terms.add(`${titleTokens[i]} ${titleTokens[i + 1]}`);
    }
  }

  return Array.from(terms);
}

/**
 * Helper to fetch all the objects associated with the Plan so we can build the index entry
 *
 * @param reference a string for logging purposes
 * @param context the Apollo server context
 * @param projectIds the array of project ids to fetch associated objects for
 * @param planIds the array of plan ids to fetch associated objects for
 * @param planAffiliationIds the array of plan affiliation ids to fetch associated objects for
 * @returns all of the associated objects for the plans and projects
 */
export const fetchAssociatedObjects = async (
  reference: string,
  context: MyContext,
  projectIds: number[],
  planIds: number[],
  planAffiliationIds: string[] = [],
): Promise<AssociatedObjectInterface> => {
  // Fetch alternate identifiers
  const alternateIdentifiers: AlternateIdentifier[] = await AlternateIdentifier.findByPlanIds(reference, context, planIds) || [];
  const alternateIdentifiersByPlan = new Map<number, string[]>();
  for (const identifier of alternateIdentifiers) {
    if (!identifier.alternateIdentifier) continue;
    const planIdentifiers = alternateIdentifiersByPlan.get(identifier.planId) ?? [];
    planIdentifiers.push(identifier.alternateIdentifier);
    alternateIdentifiersByPlan.set(identifier.planId, planIdentifiers);
  }

  // Fetch the related work DOIs
  const relatedWorks: AcceptedWork[] = await AcceptedWork.findByPlanIds(reference, context, planIds) || [];
  const relatedWorksByPlan = new Map<number, string[]>();
  for (const work of relatedWorks) {
    if (!work.doi) continue;
    const planWorks = relatedWorksByPlan.get(work.planId) ?? [];
    planWorks.push(work.doi);
    relatedWorksByPlan.set(work.planId, planWorks);
  }

  // Fetch answers
  const answers: Answer[] = await Answer.findByPlanIds(reference, context, planIds) || [];

  // Fetch members and funding
  const projectMembers: ProjectMember[] = await ProjectMember.findByProjectIds(reference, context, projectIds) || [];
  const projectFunding: ProjectFunding[] = await ProjectFunding.findByProjectIds(reference, context, projectIds) || [];
  const planMembers: PlanMember[] = await PlanMember.findByPlanIds(reference, context, planIds) || [];
  const planFunding: PlanFunding[] = await PlanFunding.findByPlanIds(reference, context, planIds) || [];

  // Build Affiliation Lookup Map from member and funder information
  const affiliationURIs = new Set<string>(projectMembers.map((m: ProjectMember) => m.affiliationId).filter(Boolean));
  for (const affiliationId of planAffiliationIds) {
    if (affiliationId) affiliationURIs.add(affiliationId);
  }
  for (const f of projectFunding) {
    if (f.affiliationId) affiliationURIs.add(f.affiliationId);
  }

  const affiliationObjs: Affiliation[] = await Affiliation.findByURIs(reference, context, Array.from(affiliationURIs)) || [];
  const affiliations = new Map<string, Affiliation>();
  for (const a of affiliationObjs) {
    if (a?.uri) affiliations.set(a.uri, a);
  }

  return {
    alternateIdentifiersByPlan,
    relatedWorksByPlan,
    answers,
    affiliations,
    projectMembers,
    projectFunding,
    planMembers,
    planFunding
  }
}

/**
 * Extract all the ids, faceting, search and display info we want from a member object
 *
 * @param member The project member
 * @returns the ids, faceting value, search terms and a display object
 */
const convertMember = (member: ProjectMember): ConversionOutput<ContributorDocumentFragment> | undefined => {
  if (!member?.id) return undefined;

  const orcid = stripIdentifierBaseURL(member.orcid)?.trim();
  const given = cleanString(member.givenName);
  const sur = cleanString(member.surName);

  return {
    ids: orcid ? [orcid] : [],
    search_terms: getContributorNameVariants(member.givenName, member.surName),
    displayObject: {
      id: orcid,
      affiliation_id: member.affiliationId,
      given_name: member.givenName,
      surname: member.surName,
      full_name: `${given} ${sur}`.trim() || undefined,
    },
  };
};

/**
 * Extract all the ids, faceting, search and display info we want from a affiliation object
 *
 * @param affiliation The affiliation
 * @returns the ids, faceting value, search terms and a display object
 */
const convertAffiliation = (affiliation: Affiliation): ConversionOutput<InstitutionDocumentFragment> | undefined => {
  if (!affiliation?.id) return undefined;

  const ror = stripIdentifierBaseURL(affiliation.uri)?.trim();
  return {
    ids: ror ? [ror] : [],
    facet_value: affiliation.displayName,
    search_terms: getInstitutionNameVariants(affiliation.name, affiliation.acronyms, affiliation.aliases),
    displayObject: {
      id: ror,
      name: cleanString(affiliation.displayName),
      acronym: cleanString(affiliation.acronyms?.[0]),
    },
  };
};

/**
 * Extract all the ids, faceting, search and display info we want from a funding object
 *
 * @param funder The funder affiliation
 * @param funding The project funding
 * @returns the ids, faceting value, search terms and a display object
 */
const convertFunding = (
  funder: Affiliation,
  funding: ProjectFunding
): ConversionOutput<FundingDocumentFragment> | undefined => {
  if (!funding?.id || funder.uri !== funding.affiliationId) return undefined;

  const ror = stripIdentifierBaseURL(funder.uri)?.trim();
  return {
    ids: ror ? [ror] : [],
    facet_value: funder.displayName,
    search_terms: getInstitutionNameVariants(funder.name, funder.acronyms, funder.aliases),
    displayObject: {
      id: ror,
      name: cleanString(funder.displayName),
      acronym: cleanString(funder.acronyms?.[0]),
      funding_status: funding.status || ProjectFundingStatus.PLANNED,
      grant_id: funding.grantId,
      funding_project_id: funding.funderProjectNumber,
      opportunity_id: funding.funderOpportunityNumber,
    },
  };
};

/**
 * Extract all the ids, faceting, search and display info we want from a research output answer row
 *
 * @param researchOutputAnswerRow the research output
 * @returns the ids, faceting values, search terms and a display object
 */
const convertDataset = (
  researchOutputAnswerRow: ResearchOutputTableRowAnswerType
): ConversionOutput<DatasetDocumentFragment> | undefined => {
  if (!researchOutputAnswerRow || !researchOutputAnswerRow.columns) return undefined;

  const displayObject: DatasetDocumentFragment = { title: '', type: 'other' };
  for (const column of researchOutputAnswerRow.columns) {
    switch (column.commonStandardId) {
      case 'license_ref':
        displayObject.license_ref = cleanString((column as ResearchOutputLicenseColumnAnswerType).answer?.[0]?.licenseId) || undefined;
        break;
      case 'issued':
        displayObject.issued = validateDate(column.answer) ? new Date(column.answer).toISOString() : undefined;
        break;
      case 'data_flags':
        displayObject.data_flags = column.answer
          ? (column as ResearchOutputDataFlagsColumnAnswerType).answer.map((entry: string): string => {
            return cleanString(entry);
          })
          : undefined;
        break;
      case 'byte_size':
        displayObject.byte_size = Number(column.answer) || undefined;
        break;
      case 'metadata':
        displayObject.metadata_standard_ids = Array.isArray(column.answer)
          ? (column as ResearchOutputMetadataStandardColumnAnswerType).answer
            .map((entry: MetadataStandardSearchAnswerType['answer'][0]): string => {
              return cleanString(entry.metadataStandardId) || undefined;
            })
          : [];
        break;
      case 'host':
        displayObject.repository_ids = Array.isArray(column.answer)
          ? (column as ResearchOutputRepositoryColumnAnswerType).answer
            .map((entry: ResearchOutputRepositoryColumnAnswerType['answer'][0]): string => {
              return cleanString(entry.repositoryId) || undefined;
            })
          : [];
        displayObject.repositories_display = Array.isArray(column.answer)
          ? (column as ResearchOutputRepositoryColumnAnswerType).answer
            .map((entry: ResearchOutputRepositoryColumnAnswerType['answer'][0]): RepositoryDocumentFragment => {
              return {
                id: cleanString(entry.repositoryId) || undefined,
                name: cleanString(entry.repositoryName) || undefined,
              };
            })
          : [];
        displayObject.host_names = Array.isArray(column.answer)
          ? (column as ResearchOutputRepositoryColumnAnswerType).answer
            .map((entry) => cleanString(entry.repositoryName))
            .filter((name): name is string => !!name)
          : [];
        break;
      default:
        displayObject[column.commonStandardId] = cleanString(column.answer.toString()) || undefined;
        break;
    }
  }

  const type: string = cleanString(displayObject.type) || 'other';
  const searchTerms: string[] = generateSearchTerms(
    cleanString(displayObject.title),
    cleanString(displayObject.description)
  );

  return {
    ids: [],
    facet_value: type,
    search_terms: searchTerms,
    displayObject,
  };
}

/**
 * Aggregate all Member and Funding information into the format needed for the index
 *
 * @param affiliations the affiliations and funders as a Map
 * @param projectMembers the members associated with the Project
 * @param projectFunding the funding associated with the Project
 * @param planAnswers the Plan's answers
 * @param planMembers the subset of Project members associated with the Plan
 * @param planFunding the subset of Project funding associated with the Plan
 * @returns the member, institution and funding info
 */
export const reconcileAssociatedObjects = (
  affiliations: Map<string, Affiliation>,
  projectMembers: ProjectMember[],
  projectFunding: ProjectFunding[],
  planAnswers: Answer[],
  planMembers: PlanMember[],
  planFunding: PlanFunding[],
  planAffiliationId?: string,
): ReconciledFragments => {
  const planFundingIds = new Set(planFunding.map((f: PlanFunding) => f.projectFundingId));

  // Single-pass reduction helpers
  const membersResult: ReconciledFragment<ContributorDocumentFragment> = { ids: [], facets: [], search_terms: [], displayObjects: [] };
  const instResult: ReconciledFragment<InstitutionDocumentFragment> = { ids: [], facets: [], search_terms: [], displayObjects: [] };
  const datasetResult: ReconciledFragment<DatasetDocumentFragment> = { ids: [], facets: [], search_terms: [], displayObjects: [] };
  const fundingResult: ReconciledFundingFragment = {
    ids: [],
    facets: [],
    search_terms: [],
    displayObjects: [],
    grantIds: [],
    opportunityIds: [],
    funderProjectIds: [],
  };
  const contactIds: string[] = [];
  const metadataStandardIds: string[] = [];
  const licenseRefs: string[] = [];
  const hostIds: string[] = [];
  const hostNames: string[] = [];
  const personalData = new Set<string>();
  const sensitiveData = new Set<string>();
  const planMembersByProjectMemberId = new Map(planMembers.map((member) => [member.projectMemberId, member]));

  // Process Members
  for (const member of projectMembers) {
    const planMember = planMembersByProjectMemberId.get(member.id);
    if (!planMember) continue;

    const converted: ConversionOutput<ContributorDocumentFragment> = convertMember(member as ProjectMember);
    if (!converted) continue;

    membersResult.ids.push(...converted.ids);
    membersResult.search_terms.push(...converted.search_terms);
    membersResult.displayObjects.push(converted.displayObject);
    if (planMember.isPrimaryContact) contactIds.push(...converted.ids);
  }

  // Institution facets include all project members and the plan's owning
  // affiliation, while excluding unrelated batch affiliations and funders.
  const planInstitutions = new Map<string, Affiliation>();
  const institutionIds = new Set<string>();
  for (const member of projectMembers) {
    if (!member.affiliationId) continue;

    const institutionId = stripIdentifierBaseURL(member.affiliationId).trim();
    if (institutionId) institutionIds.add(institutionId);
    const affiliation = affiliations.get(member.affiliationId);
    if (affiliation?.uri) planInstitutions.set(affiliation.uri, affiliation);
  }
  if (planAffiliationId) {
    const institutionId = stripIdentifierBaseURL(planAffiliationId).trim();
    if (institutionId) institutionIds.add(institutionId);
    const affiliation = affiliations.get(planAffiliationId);
    if (affiliation?.uri) planInstitutions.set(affiliation.uri, affiliation);
  }
  for (const affiliation of planInstitutions.values()) {
    const converted = convertAffiliation(affiliation);
    if (!converted) continue;

    for (const id of converted.ids) institutionIds.add(id);
    if (converted.facet_value) instResult.facets.push(converted.facet_value);
    instResult.search_terms.push(...converted.search_terms);
    instResult.displayObjects.push(converted.displayObject);
  }
  instResult.ids = [...institutionIds];

  // Process Funding
  for (const funding of projectFunding) {
    if (!('status' in funding)) continue;

    const fund: ProjectFunding = funding as ProjectFunding;
    if (!planFundingIds.has(funding.id) || !fund.affiliationId) continue;
    const affiliation = affiliations.get(fund.affiliationId);
    if (!affiliation) continue;

    const converted = convertFunding(affiliation, fund);
    if (!converted) continue;

    fundingResult.ids.push(...converted.ids);
    if (converted.facet_value) fundingResult.facets.push(converted.facet_value);
    fundingResult.search_terms.push(...converted.search_terms);
    fundingResult.displayObjects.push(converted.displayObject);

    if (converted.displayObject.grant_id) fundingResult.grantIds.push(converted.displayObject.grant_id);
    if (converted.displayObject.opportunity_id) fundingResult.opportunityIds.push(converted.displayObject.opportunity_id);
    if (converted.displayObject.funding_project_id) fundingResult.funderProjectIds.push(converted.displayObject.funding_project_id);
  }

  // Process Datasets
  const roAnswer: Answer = planAnswers.find((answer: Answer): boolean => {
    return answer.json.includes('"researchOutputTable"');
  });
  if (roAnswer && roAnswer.json) {
    const json: ResearchOutputTableAnswerType = JSON.parse(roAnswer.json);
    for (const row of json.answer) {
      if (!('commonStandardId' in row)) continue;

      const dataset: ConversionOutput<DatasetDocumentFragment> = convertDataset(row);
      if (!dataset) continue;

      datasetResult.ids.push(...dataset.ids);
      if (dataset.facet_value) datasetResult.facets.push(dataset.facet_value);
      datasetResult.search_terms.push(...dataset.search_terms);
      datasetResult.displayObjects.push(dataset.displayObject);
      if (dataset.displayObject.license_ref) licenseRefs.push(dataset.displayObject.license_ref);
      metadataStandardIds.push(...(dataset.displayObject.metadata_standard_ids ?? []));
      hostIds.push(...(dataset.displayObject.repository_ids ?? []));
      hostNames.push(...(dataset.displayObject.host_names ?? []));
      for (const flag of dataset.displayObject.data_flags ?? []) {
        if (!flag) continue;

        const normalized = flag.toLowerCase().replace(/[^a-z]/g, '');
        const value = normalized.endsWith('yes') ? 'yes' : normalized.endsWith('no') ? 'no' : 'unknown';
        if (normalized.startsWith('personal')) personalData.add(value);
        if (normalized.startsWith('sensitive')) sensitiveData.add(value);
      }
    }
  }

  // Dataset IDs and output formats are not captured in the current answer model.
  // Ethical issue status follows the dataset personal/sensitive flags.
  const ethicalIssuesExist = [...personalData, ...sensitiveData].includes('yes')
    ? 'yes'
    : personalData.size > 0 && sensitiveData.size > 0 &&
      [...personalData].every((value) => value === 'no') && [...sensitiveData].every((value) => value === 'no')
      ? 'no'
      : 'unknown';

  return {
    members: membersResult,
    institutions: instResult,
    funding: fundingResult,
    datasets: datasetResult,
    contactIds: [...new Set(contactIds)],
    metadataStandardIds: [...new Set(metadataStandardIds)],
    licenseRefs: [...new Set(licenseRefs)],
    hostIds: [...new Set(hostIds)],
    hostNames: [...new Set(hostNames)],
    personalData: [...personalData],
    sensitiveData: [...sensitiveData],
    ethicalIssuesExist,
  };
};

/**
 * Fetch a specific DMP from the Plans index
 *
 * @param reference the string reference for logging
 * @param context the Apollo context
 * @param dmpId the DMP id of the Plan
 * @returns the index record or undefined if not found
 */
export const getIndexItem = async (
  reference: string,
  context: MyContext,
  dmpId: string,
): Promise<PlanIndexDocumentInterface | undefined> => {
  const openSearch: OpenSearch = context.dataSources.openSearchServerlessDataSource;

  context.logger.debug({ reference, index: DMP_INDEX_NAME, dmpId }, "Fetching Plan from index");
  const response = await openSearch.getIndexItem<PlanIndexDocumentInterface>(
    DMP_INDEX_NAME,
    stripIdentifierBaseURL(dmpId)
  );

  if (!response) {
    throw new Error(`Failed to fetch index item for DMP ID: ${dmpId}`);
  }

  return response;
};

/**
 * Search for Plans within the index
 *
 * @param reference the string reference for logging
 * @param context the Apollo context
 * @param query the OpenSearch query
 * @param sort the OpenSearch sort (defaults to an empty array)
 * @param maxResults the total number of results to return (defaults to 100)
 * @param offset the offset for pagination (defaults to 0)
 * @param facetFilters the filters the user chose from the facets (defaults to none). They narrow the
 *   results, but each facet is counted without its own filter (see buildPlanIndexAggregations)
 * @returns the search results including the total count, items, and faceting information
 */
export const searchIndex = async (
  reference: string,
  context: MyContext,
  query: Record<string, unknown>,
  sort: Record<string, unknown>[] = [],
  maxResults: number = DEFAULT_MAX_RESULTS,
  offset = 0,
  facetFilters: PlanIndexFacetFilters = {},
): Promise<PlanIndexSearchResponseInterface> => {
  const openSearch: OpenSearch = context.dataSources.openSearchServerlessDataSource;
  try {
    context.logger.debug({
      query,
      sort,
      maxResults,
      offset,
      facetFilters
    }, 'Searching Plan index');

    // The facet filters go in a post_filter, which OpenSearch applies to the results after the
    // aggregations are counted, so that each facet can be counted without its own filter
    const postFilters = Object.values(facetFilters).filter(Boolean);
    const response: IndexSearchResponseInterface<PlanIndexDocumentInterface> = await openSearch.search<PlanIndexDocumentInterface>(
      DMP_INDEX_NAME,
      {
        size: maxResults,
        from: offset,
        query,
        sort,
        aggregations: buildPlanIndexAggregations(facetFilters),
        ...(postFilters.length > 0 ? { post_filter: { bool: { filter: postFilters } } } : {}),
      }
    );

    if (!response) {
      throw new Error(`Failed to search index for query: ${JSON.stringify(query)}`);
    }

    context.logger.debug({itemCount: response.items.length}, 'Index search results');
    const items = response.items
      .filter(item => 'fields' in item)
      .map(item => item.fields) as PlanIndexDocumentInterface[];

    // Remove the dmpId from any items that are not published/registered
    for (const item of items) {
      if (!item.registered) {
        item.dmp_id = '';
      }
    }

    // Build an id to name mapping for the affiliations and funders from the index items
    const displayNamesMap = new Map<string, string>();
    for (const item of items) {
      if (item.institutions_display) {
        for (const inst of item.institutions_display) {
          if (inst.id && inst.name) {
            displayNamesMap.set(inst.id, inst.name);
          }
        }
      }
      if (item.funding_display) {
        for (const fund of item.funding_display) {
          if (fund.id && fund.name) {
            displayNamesMap.set(fund.id, fund.name);
          }
        }
      }
    }

    // Convert the response aggregations into a more usable format for the GraphQL response
    // including lookups of the descriptive names for the affiliations, funders,
    // languages, and subjects
    const aggregations: Record<string, IndexSearchResponseAggregation[]> = response.aggregations || {};

    // The facets can include affiliations and funders that aren't on the current page of results (and
    // so aren't in displayNamesMap), so look up their names. The index stores ROR ids without the ROR
    // base URL, and any other affiliation URI as-is.
    const unnamedIds: string[] = [...new Set(
      [...(aggregations?.affiliationIds || []), ...(aggregations?.funderIds || [])]
        .map((entry) => String(entry.key))
        .filter((id) => id && !displayNamesMap.has(id))
    )];
    if (unnamedIds.length > 0) {
      const uris = unnamedIds.map((id) => (/^https?:\/\//i.test(id) ? id : `${generalConfig.rorBaseURL}${id}`));
      const affiliations: Affiliation[] = await Affiliation.findByURIs(reference, context, uris) ?? [];
      for (const affiliation of affiliations) {
        const name = affiliation?.displayName || affiliation?.name;
        if (affiliation?.uri && name) {
          displayNamesMap.set(stripIdentifierBaseURL(affiliation.uri).trim(), name);
        }
      }
    }

    const researchDomainIds: string[] = aggregations?.researchDomainId?.map((entry) => String(entry.key)) || [];
    const researchDomains: ResearchDomain[] = await ResearchDomain.findByURIs(reference, context, researchDomainIds);
    const researchDomainMap = new Map<string, string>(researchDomains.map((domain) => [domain.uri, domain.name]));

    // Convert the OpenSearch aggregations into facets with descriptive names for the GraphQL response
    const facets = {
      affiliationIds: (aggregations?.affiliationIds || []).map((entry) => {
        const id = String(entry.key);
        return { id, name: displayNamesMap.get(id) || '', count: entry.docCount };
      }),
      funderIds: (aggregations?.funderIds || []).map((entry) => {
        const id = String(entry.key);
        return { id, name: displayNamesMap.get(id) || '', count: entry.docCount };
      }),
      subjects: (aggregations?.researchDomainId || []).map((entry) => {
        return { id: String(entry.key), name: researchDomainMap.get(entry.key) || '', count: entry.docCount };
      }),
      languages: (aggregations?.language || []).map((entry) => {
        return {
          id: String(entry.key),
          name: supportedLanguageMap.get(String(entry.key)) || '',
          count: entry.docCount
        };
      }),
    };

    return {
      items,
      totalCount: response.total,
      facets
    };
  } catch (error) {
    context.logger.error({ reference, error, query }, 'Error searching Plan index');
    throw error;
  }
};

/**
 * Generate the index item for a Plan and Project
 *
 * @param project the research project
 * @param plan the plan
 * @param affiliations the affiliations and funders as a Map
 * @param projectMembers the project members
 * @param projectFunding the project funding
 * @param planMembers the plan members
 * @param planFunding the plan funding
 * @param planAnswers the plan answers
 * @param alternateIdentifierIds the alternate identifiers
 * @param relatedWorkIds the related works DOIs
 * @param researchDomainURI the research domain (aka subject) URI (optional)
 * @returns the index document for the plan
 */
export const generateIndexItem = (
  project: Partial<Project>,
  plan: Partial<Plan>,
  affiliations: Map<string, Affiliation>,
  projectMembers: ProjectMember[],
  projectFunding: ProjectFunding[],
  planMembers: PlanMember[],
  planFunding: PlanFunding[],
  planAnswers: Answer[],
  alternateIdentifierIds: string[],
  relatedWorkIds: string[],
  researchDomainURI?: string
): PlanIndexDocumentInterface => {
  const {
    members,
    institutions,
    funding,
    datasets,
    contactIds,
    metadataStandardIds,
    licenseRefs,
    hostIds,
    hostNames,
    personalData,
    sensitiveData,
    ethicalIssuesExist
  } = reconcileAssociatedObjects(
    affiliations,
    projectMembers,
    projectFunding,
    planAnswers,
    planMembers,
    planFunding,
    plan.affiliationId,
  );

  // Extract all the repository info
  const repositoryIds: string[] = [];
  const repositoryFacets: string[] = [];
  const repositorySearchTerms: string[] = [];
  for (const obj of datasets.displayObjects) {
    // Get the repository ids
    if (Array.isArray(obj.repository_ids)) {
      for (const id of obj.repository_ids) {
        if (id) repositoryIds.push(id);
      }
    }

    // Get the facet and search terms
    if (Array.isArray(obj.repositories_display)) {
      for (const repo of obj.repositories_display) {
        if (repo?.name) {
          const facetName = repo.name;
          repositoryFacets.push(facetName);

          const terms = generateSearchTerms(facetName.slice(0, 128));
          if (Array.isArray(terms)) {
            repositorySearchTerms.push(...terms);
          }
        }
      }
    }
  }

  return  {
    dmp_id: stripIdentifierBaseURL(plan.dmpId),
    project_id: project.id,
    plan_id: plan.id,
    affiliation_id: plan.affiliationId,
    created: new Date(plan.created).toISOString(),
    modified: new Date(plan.modified).toISOString(),
    title: plan.title?.trim().slice(0, 256),
    language: plan.languageId?.trim() || defaultLanguageId,
    research_domain_id: researchDomainURI,

    project_title: project.title?.trim().slice(0, 256) || undefined,
    abstract: project.abstractText?.trim().slice(0, 512) || undefined,
    project_start: validateDate(project.startDate) ? new Date(project.startDate).toISOString() : undefined,
    project_end: validateDate(project.endDate) ? new Date(project.endDate).toISOString() : undefined,
    registered: validateDate(plan.registered) ? new Date(plan.registered).toISOString() : undefined,

    visibility: plan.visibility || PlanVisibility.PRIVATE.toLowerCase(),
    is_test: !!project.isTestProject,
    featured: !!plan.featured,

    alternate_identifier_ids: alternateIdentifierIds ?? [],
    contributor_ids: members.ids,
    institution_ids: institutions.ids,
    funder_ids: funding.ids,
    grant_ids: funding.grantIds,
    opportunity_ids: funding.opportunityIds,
    funder_project_ids: funding.funderProjectIds,
    repository_ids: repositoryIds,
    related_identifier_ids: relatedWorkIds ?? [],
    contact_ids: contactIds,
    dataset_ids: [],
    output_formats: [],
    metadata_standard_ids: metadataStandardIds,
    license_refs: licenseRefs,
    host_ids: hostIds,
    host_names: hostNames,
    personal_data: personalData,
    sensitive_data: sensitiveData,
    ethical_issues_exist: ethicalIssuesExist,

    funding_facets: funding.facets,
    institutions_facets: institutions.facets,
    repositories_facets: repositoryFacets,

    funding_search: funding.search_terms,
    contributors_search: members.search_terms,
    institutions_search: institutions.search_terms,
    repositories_search: repositorySearchTerms,

    contributors_display: members.displayObjects,
    funding_display: funding.displayObjects,
    institutions_display: institutions.displayObjects,
    datasets_display: datasets.displayObjects,
  };
}

/**
 * Update the OpenSearch index with the latest information from the project and plan
 *
 * @param reference the string reference for logging
 * @param context the Apollo server context
 * @param plan the plan
 * @param project the research project (will be fetched if not provided)
 */
export const updateIndexItem = async (
  reference: string,
  context: MyContext,
  plan: Plan,
  project?: Project,
): Promise<void> => {
  const dmpId: string = stripIdentifierBaseURL(plan.dmpId).trim();
  const openSearch: OpenSearch = context.dataSources.openSearchServerlessDataSource;
  // If no project was passed in, look it up
  if (!project) project = await Project.findById(reference, context, plan.projectId);

  const associatedObjects: AssociatedObjectInterface = await fetchAssociatedObjects(
    reference,
    context,
    [project.id],
    [plan.id],
    plan.affiliationId ? [plan.affiliationId] : [],
  );

  // Fetch the research domain for the project
  const researchDomain: ResearchDomain | undefined = await ResearchDomain.findById(
    reference,
    context,
    project.researchDomainId
  );

  const item: PlanIndexDocumentInterface = generateIndexItem(
    project,
    plan,
    associatedObjects.affiliations,
    associatedObjects.projectMembers,
    associatedObjects.projectFunding,
    associatedObjects.planMembers,
    associatedObjects.planFunding,
    associatedObjects.answers,
    associatedObjects.alternateIdentifiersByPlan.get(plan.id) ?? [],
    associatedObjects.relatedWorksByPlan.get(plan.id) ?? [],
    researchDomain?.uri
  );

  // Fire off the OpenSearch update
  context.logger.debug({ reference, index: DMP_INDEX_NAME, item }, "Indexing Plan");
  await openSearch.updateIndexItem(DMP_INDEX_NAME, PlanIndexPropertyDefinition, dmpId, item);
};

/**
 * Remove the OpenSearch index for the plan
 *
 * @param reference the reference for logging
 * @param context the Apollo server context
 * @param plan the plan
 */
export const removeIndexItem = async (
  reference: string,
  context: MyContext,
  plan: Plan
): Promise<void> => {
  const dmpId: string = stripIdentifierBaseURL(plan.dmpId).trim();
  const openSearch: OpenSearch = context.dataSources.openSearchServerlessDataSource;

  context.logger.debug({ reference, DMP_INDEX_NAME, dmpId }, 'Removing Plan from index');
  await openSearch.removeIndexItem(DMP_INDEX_NAME, dmpId);
}
