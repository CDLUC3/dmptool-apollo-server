import { MySqlModel } from "./MySqlModel.js";
import { MyContext } from "../context.js";
import { isNullOrUndefined } from "../utils/helpers.js";

/**
 * A snapshot version of the affiliation's customizations to a funder template
 *
 * The `active` field indicates whether this version is currently published. There
 * can be only one published version at a time.
 */
export class VersionedTemplateCustomization extends MySqlModel {
  // Pointer to the affiliation that owns this customization
  public affiliationId: string;
  // Pointer to the base customization object
  // Empty once the customization this was published from is deleted
  public templateCustomizationId: number | null;
  // Pointer to the published version template that this object tracks
  public currentVersionedTemplateId: number;
  // Whether this version is currently published
  public active: boolean;

  static tableName = 'versionedTemplateCustomizations';

  constructor(options) {
    super(options.id, options.created, options.createdById, options.modified, options.modifiedById, options.errors);

    this.affiliationId = options.affiliationId;
    this.templateCustomizationId = options.templateCustomizationId;
    this.currentVersionedTemplateId = options.currentVersionedTemplateId;
    this.active = options.active ?? false;
  }

  /**
   * Make sure the published customization is valid. Any errors will be added to the
   * errors object.
   *
   * @returns true if the customization is valid, false otherwise.
   */
  async isValid(): Promise<boolean> {
    await super.isValid();

    if (isNullOrUndefined(this.affiliationId)) {
      this.addError('affiliationId', 'Affiliation can\'t be blank');
    }
    if (isNullOrUndefined(this.templateCustomizationId)) {
      this.addError('templateCustomizationId', 'Template customization can\'t be blank');
    }
    if (isNullOrUndefined(this.currentVersionedTemplateId)) {
      this.addError('currentVersionedTemplateId', 'Funder template can\'t be blank');
    }

    return Object.keys(this.errors).length === 0;
  }

  /**
   * Create the published version of the customization
   *
   * @param context The Apollo context.
   * @returns The newly created version of the customization.
   */
  async create(context: MyContext): Promise<VersionedTemplateCustomization> {
    const ref = 'VersionedTemplateCustomization.create';

    // Make sure the record is valid
    if (await this.isValid()) {
      // Set the active flag to true by default.
      this.active = true;

      // Save the record and then fetch it
      const newId: number = await VersionedTemplateCustomization.insert(
        context,
        VersionedTemplateCustomization.tableName,
        this,
        ref
      );

      if (newId) {
        const created: VersionedTemplateCustomization = await VersionedTemplateCustomization.findById(
          ref,
          context,
          newId
        );

        if (!isNullOrUndefined(created) && !isNullOrUndefined(created.id)) {
          // Unpublish all other versions of the customization.
          await created.unpublishOtherVersions(ref, context)

          return created;
        } else {
          this.addError('general', 'Unable to load newly created version');
        }
      } else {
        this.addError('general', 'Unable to create version');
      }
    }

    // Otherwise return as-is with all the errors
    return new VersionedTemplateCustomization(this);
  }

  /**
   * Update the record
   *
   * @param context The Apollo context
   * @param noTouch Whether or not the modification timestamp should be updated
   * @returns The updated version of the customization.
   */
  async update(context: MyContext, noTouch = false): Promise<VersionedTemplateCustomization> {
    const ref = 'VersionedTemplateCustomization.update';

    if (!this.id) {
      // We cannot update it if the version has never been saved!
      this.addError('general', 'Version has never been saved');
    } else {
      // Make sure the record is valid
      if (await this.isValid()) {
        const result = await VersionedTemplateCustomization.update(
          context,
          VersionedTemplateCustomization.tableName,
          this,
          ref,
          [],
          noTouch
        ) as unknown as { affectedRows: number } | null;

        if (result && result.affectedRows > 0) {
          return await VersionedTemplateCustomization.findById(ref, context, this.id);
        } else {
          this.addError('general', 'Unable to update version');
        }
      }
    }
    return new VersionedTemplateCustomization(this);
  }

  /**
   * Unpublish all other versions of the customization.
   *
   * @param reference The reference to use for logging errors.
   * @param context The Apollo context.
   * @returns boolean.
   */
  async unpublishOtherVersions(
    reference: string,
    context: MyContext
  ): Promise<boolean> {
    return await VersionedTemplateCustomization.deactivateAll(
      reference,
      context,
      this.templateCustomizationId,
      this.id
    );
  }

  /**
   * Take the versions of a customization out of use: all of them when the customization is
   * deleted (its versions are kept), or all but the new one when it is published.
   *
   * @param reference The reference to use for logging errors.
   * @param context The Apollo context.
   * @param templateCustomizationId The customization whose versions to take out of use.
   * @param exceptVersionId A version to leave as it is.
   * @returns Whether the update ran.
   */
  static async deactivateAll(
    reference: string,
    context: MyContext,
    templateCustomizationId: number,
    exceptVersionId?: number
  ): Promise<boolean> {
    const values = [templateCustomizationId?.toString()];
    let exceptClause = '';
    if (!isNullOrUndefined(exceptVersionId)) {
      exceptClause = ' AND id != ?';
      values.push(exceptVersionId.toString());
    }
    const results = await VersionedTemplateCustomization.query(
      context,
      `UPDATE ${VersionedTemplateCustomization.tableName} SET active = 0
        WHERE templateCustomizationId = ?${exceptClause}`,
      values,
      reference
    );
    return VersionedTemplateCustomization.statementRan(results);
  }

  /**
   * Whether any plan is written on a published version of the customization.
   *
   * @param reference The reference to use for logging errors.
   * @param context The Apollo context.
   * @param templateCustomizationId The customization to look for plans on.
   * @returns boolean.
   */
  static async hasAssociatedPlans(
    reference: string,
    context: MyContext,
    templateCustomizationId: number
  ): Promise<boolean> {
    const results = await VersionedTemplateCustomization.query(
      context,
      `SELECT p.id FROM plans AS p
         JOIN ${VersionedTemplateCustomization.tableName} AS vtc ON p.versionedTemplateCustomizationId = vtc.id
        WHERE vtc.templateCustomizationId = ? LIMIT 1`,
      [templateCustomizationId?.toString()],
      reference
    );
    return Array.isArray(results) && results.length > 0;
  }

  /**
   * Find the version by its id
   *
   * @param reference The reference to use for logging errors.
   * @param context The Apollo context.
   * @param versionedTemplateCustomizationId The versioned template customization id.
   * @returns The Template customization.
   */
  static async findById(
    reference: string,
    context: MyContext,
    versionedTemplateCustomizationId: number
  ): Promise<VersionedTemplateCustomization> {
    const results = await VersionedTemplateCustomization.query(
      context,
      `SELECT * FROM ${VersionedTemplateCustomization.tableName} WHERE id = ?`,
      [versionedTemplateCustomizationId?.toString()],
      reference
    );
    return Array.isArray(results) && results.length > 0
      ? new VersionedTemplateCustomization(results[0])
      : undefined;
  }

  /**
   * Find the version by the customization and published template ids
   *
   * @param reference The reference to use for logging errors.
   * @param context The Apollo context.
   * @param templateCustomizationId The customization id.
   * @param versionedTemplateId The published version of the template id.
   * @returns The version of the customization.
   */
  static async findByCustomizationAndTemplate(
    reference: string,
    context: MyContext,
    templateCustomizationId: number,
    versionedTemplateId: number
  ): Promise<VersionedTemplateCustomization> {
    const results = await VersionedTemplateCustomization.query(
      context,
      `SELECT * FROM ${VersionedTemplateCustomization.tableName}
         WHERE templateCustomizationId = ? AND currentVersionedTemplateId = ?
         AND active = 1`,
      [templateCustomizationId.toString(), versionedTemplateId.toString()],
      reference
    );
    return Array.isArray(results) && results.length > 0
      ? new VersionedTemplateCustomization(results[0])
      : undefined;
  }

  /**
   * Find the active (published) customization of a published template for an affiliation
   *
   * @param reference The reference to use for logging errors.
   * @param context The Apollo context.
   * @param versionedTemplateId The published version of the template id.
   * @param affiliationId The affiliation that customized the template.
   * @returns The active version of the customization, or undefined if there isn't one.
   */
  static async findActiveByTemplateAndAffiliation(
    reference: string,
    context: MyContext,
    versionedTemplateId: number,
    affiliationId: string
  ): Promise<VersionedTemplateCustomization> {
    const results = await VersionedTemplateCustomization.query(
      context,
      `SELECT * FROM ${VersionedTemplateCustomization.tableName}
         WHERE currentVersionedTemplateId = ? AND affiliationId = ?
         AND active = 1
         LIMIT 1`,
      [versionedTemplateId.toString(), affiliationId],
      reference
    );
    return Array.isArray(results) && results.length > 0
      ? new VersionedTemplateCustomization(results[0])
      : undefined;
  }
}
