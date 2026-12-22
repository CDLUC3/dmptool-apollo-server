import { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
import { MyContext } from './context.js';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  DateTimeISO: { input: unknown; output: unknown; }
  DmspId: { input: unknown; output: unknown; }
  EmailAddress: { input: unknown; output: unknown; }
  MD5: { input: unknown; output: unknown; }
  Orcid: { input: unknown; output: unknown; }
  /**
   * Repository type values follow the re3data standard:
   * - disciplinary: A discipline specific repository (e.g. GeneCards, Arctic Data Centre, etc.)
   * - institutional: An institution specific repository (e.g. ASU Library Research Data Repository, etc.)
   * - other: A repository that doesn't fit into any of the other categories
   * - multidisciplinary: A repository that accepts any type of dataset, from any discipline
   * - project-related: A repository created to support a specific project or initiative (e.g. Human Genome Project)
   * - governmental: A repository owned and managed by a government entity (e.g. NCBI, NASA)
   */
  RepositoryTypeValue: { input: unknown; output: unknown; }
  Ror: { input: unknown; output: unknown; }
  URL: { input: string; output: string; }
};

/** Represents a Related Work that has been accepted/verified as an association to a Plan */
export type AcceptedWork = {
  __typename?: 'AcceptedWork';
  /** The abstract of the work */
  abstractText?: Maybe<Scalars['String']['output']>;
  /** The authors of the work */
  authors?: Maybe<Array<Author>>;
  /** Awards that funded the work */
  awards?: Maybe<Array<Award>>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object. Null if the work was automatically found */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The Digital Object Identifier (DOI) of the work */
  doi?: Maybe<Scalars['String']['output']>;
  /** The funders of the work */
  funders?: Maybe<Array<Funder>>;
  /** The Work Version id */
  id?: Maybe<Scalars['Int']['output']>;
  /** The unique institutions of the authors of the work */
  institutions?: Maybe<Array<Institution>>;
  /** The timestamp when the Object was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The id of the Plan the work is associated with */
  planId?: Maybe<Scalars['Int']['output']>;
  /** The date that the work was published YYYY-MM-DD */
  publicationDate?: Maybe<Scalars['String']['output']>;
  /** The venue where the work was published, e.g. IEEE Transactions on Software Engineering, Zenodo etc */
  publicationVenue?: Maybe<Scalars['String']['output']>;
  /** The id of the underlying Related Work */
  relatedWorkId?: Maybe<Scalars['Int']['output']>;
  /** The type of relationship the work has to the Plan (e.g. the plan references the work) */
  relationType?: Maybe<RelationType>;
  /** The name of the source where the work was found */
  sourceName?: Maybe<Scalars['String']['output']>;
  /** The URL for the source of the work */
  sourceUrl?: Maybe<Scalars['String']['output']>;
  /** The title of the work */
  title?: Maybe<Scalars['String']['output']>;
  /** The type of the work */
  workType?: Maybe<WorkType>;
};

export type AddAnswerInput = {
  json: Scalars['String']['input'];
  planId: Scalars['Int']['input'];
  versionedCustomQuestionId?: InputMaybe<Scalars['Int']['input']>;
  versionedCustomSectionId?: InputMaybe<Scalars['Int']['input']>;
  versionedQuestionId?: InputMaybe<Scalars['Int']['input']>;
  versionedSectionId?: InputMaybe<Scalars['Int']['input']>;
};

/** Input parameters for adding a custom section to a funder template */
export type AddCustomQuestionInput = {
  /** Guidance to complete the question */
  guidanceText?: InputMaybe<Scalars['String']['input']>;
  /** The JSON representation of the question type */
  json?: InputMaybe<Scalars['String']['input']>;
  /** The identifier of the question this new custom question should appear after (null means it is the first question in the section) */
  pinnedQuestionId?: InputMaybe<Scalars['Int']['input']>;
  /** The type of the question this new custom question should appear after (null means it is the first question in the section) */
  pinnedQuestionType?: InputMaybe<CustomizableObjectOwnership>;
  /** This will be used as a sort of title for the Question */
  questionText?: InputMaybe<Scalars['String']['input']>;
  /** To indicate whether the question is required to be completed */
  required?: InputMaybe<Scalars['Boolean']['input']>;
  /** Requirements associated with the Question */
  requirementText?: InputMaybe<Scalars['String']['input']>;
  /** Sample text to possibly provide a starting point or example to answer question */
  sampleText?: InputMaybe<Scalars['String']['input']>;
  /** The identifier of the section this new custom question should appear within */
  sectionId: Scalars['Int']['input'];
  /** The type of the section this new custom question should appear within */
  sectionType: CustomizableObjectOwnership;
  /** The identifier of the parent template customization */
  templateCustomizationId: Scalars['Int']['input'];
  /** Boolean indicating whether we should use content from sampleText as the default answer */
  useSampleTextAsDefault?: InputMaybe<Scalars['Boolean']['input']>;
};

/** Input parameters for adding a custom section to a funder template */
export type AddCustomSectionInput = {
  /** The custom guidance for the custom section */
  guidance?: InputMaybe<Scalars['String']['input']>;
  /** The introduction to the custom section */
  introduction?: InputMaybe<Scalars['String']['input']>;
  /** The custom section name */
  name: Scalars['String']['input'];
  /** The identifier of the section this new custom section should appear after */
  pinnedSectionId?: InputMaybe<Scalars['Int']['input']>;
  /** The type of the section this new custom section should appear after */
  pinnedSectionType?: InputMaybe<CustomizableObjectOwnership>;
  /** The requirements for the custom section */
  requirements?: InputMaybe<Scalars['String']['input']>;
  /** The identifier of the parent template customization */
  templateCustomizationId: Scalars['Int']['input'];
};

/** Input to create an entire Plan (and Project if applicable) */
export type AddEntirePlanInput = {
  /** Related Works associated with the plan */
  acceptedWorks?: InputMaybe<Array<EntirePlanAcceptedWorkFragment>>;
  /** External identifiers for the plan (for use when integrating with external systems) */
  alternateIdentifiers?: InputMaybe<Array<Scalars['String']['input']>>;
  /** The answers to the questions in the plan's narrative */
  answers?: InputMaybe<Array<EntirePlanAnswerFragment>>;
  /** The funding sources associated with the data described in the plan */
  funding?: InputMaybe<Array<EntirePlanFundingFragment>>;
  /** The language of the plan */
  languageId: Scalars['String']['input'];
  /** The project members involved with the data described in the plan */
  members?: InputMaybe<Array<EntirePlanMemberFragment>>;
  /** The research project this plan is associated with */
  project: EntirePlanProjectFragment;
  /** The status of the plan */
  status: PlanStatus;
  /** The title of the plan */
  title: Scalars['String']['input'];
  /** The id of the template being used (the default template will be used if not provided) */
  versionedTemplateId?: InputMaybe<Scalars['Int']['input']>;
  /** The visibility of the plan */
  visibility: PlanVisibility;
};

/** Input for adding a new GuidanceGroup */
export type AddGuidanceGroupInput = {
  /** The affiliation (organization ror) that owns this GuidanceGroup. Optional: super-admins may set this; regular admins should omit it (their own affiliation will be used). */
  affiliationId?: InputMaybe<Scalars['String']['input']>;
  /** Whether this is a best practice GuidanceGroup */
  bestPractice?: InputMaybe<Scalars['Boolean']['input']>;
  /** The description of the GuidanceGroup */
  description?: InputMaybe<Scalars['String']['input']>;
  /** The name of the GuidanceGroup */
  name: Scalars['String']['input'];
  /** Whether this is an optional subset for departmental use */
  optionalSubset?: InputMaybe<Scalars['Boolean']['input']>;
};

/** Input for adding a new Guidance item */
export type AddGuidanceInput = {
  /** The GuidanceGroup this Guidance belongs to */
  guidanceGroupId: Scalars['Int']['input'];
  /** The guidance text content */
  guidanceText?: InputMaybe<Scalars['String']['input']>;
  /** The Tags associated with this Guidance */
  tagId?: InputMaybe<Scalars['Int']['input']>;
};

export type AddMetadataStandardInput = {
  /** A description of the metadata standard */
  description?: InputMaybe<Scalars['String']['input']>;
  /** Keywords to assist in finding the metadata standard */
  keywords?: InputMaybe<Array<Scalars['String']['input']>>;
  /** The name of the metadata standard */
  name: Scalars['String']['input'];
  /** Research domains associated with the metadata standard */
  researchDomainIds?: InputMaybe<Array<Scalars['Int']['input']>>;
  /** The taxonomy URL (do not make this up! should resolve to an HTML/JSON representation of the object) */
  uri?: InputMaybe<Scalars['String']['input']>;
};

export type AddProjectFundingInput = {
  /** The funder URI */
  affiliationId: Scalars['String']['input'];
  /** The funder's unique id/url for the call for submissions to apply for a grant */
  funderOpportunityNumber?: InputMaybe<Scalars['String']['input']>;
  /** The funder's unique id/url for the research project (normally assigned after the grant has been awarded) */
  funderProjectNumber?: InputMaybe<Scalars['String']['input']>;
  /** The funder's unique id/url for the award/grant (normally assigned after the grant has been awarded) */
  grantId?: InputMaybe<Scalars['String']['input']>;
  /** The project */
  projectId?: InputMaybe<Scalars['Int']['input']>;
  /** The status of the funding resquest */
  status?: InputMaybe<ProjectFundingStatus>;
};

export type AddProjectInput = {
  /** The research project description/abstract */
  abstractText?: InputMaybe<Scalars['String']['input']>;
  /** The actual or anticipated end date of the project */
  endDate?: InputMaybe<Scalars['String']['input']>;
  /** Optional id of project */
  id?: InputMaybe<Scalars['Int']['input']>;
  /** Whether or not the project is a mock/test */
  isTestProject?: InputMaybe<Scalars['Boolean']['input']>;
  /** The id of the research domain */
  researchDomainId?: InputMaybe<Scalars['Int']['input']>;
  /** The actual or anticipated start date for the project */
  startDate?: InputMaybe<Scalars['String']['input']>;
  /** The title of the research project */
  title: Scalars['String']['input'];
};

export type AddProjectMemberInput = {
  /** The Member's affiliation URI */
  affiliationId?: InputMaybe<Scalars['String']['input']>;
  /** The Member's affiliation name */
  affiliationName?: InputMaybe<Scalars['String']['input']>;
  /** The Member's email address */
  email?: InputMaybe<Scalars['String']['input']>;
  /** The Member's first/given name */
  givenName?: InputMaybe<Scalars['String']['input']>;
  /** The roles the Member has on the research project */
  memberRoleIds?: InputMaybe<Array<Scalars['Int']['input']>>;
  /** The Member's ORCID */
  orcid?: InputMaybe<Scalars['String']['input']>;
  /** The research project */
  projectId?: InputMaybe<Scalars['Int']['input']>;
  /** The Member's last/sur name */
  surName?: InputMaybe<Scalars['String']['input']>;
};

/** Input parameters for adding custom guidance and sample text to a funder question */
export type AddQuestionCustomizationInput = {
  /** The custom guidance for the question */
  guidanceText?: InputMaybe<Scalars['String']['input']>;
  /** The custom sample answer for the question */
  sampleText?: InputMaybe<Scalars['String']['input']>;
  /** The identifier of the parent template customization */
  templateCustomizationId: Scalars['Int']['input'];
  /** The identifier of the published funder question */
  versionedQuestionId: Scalars['Int']['input'];
};

export type AddQuestionInput = {
  /** The display order of the question */
  displayOrder?: InputMaybe<Scalars['Int']['input']>;
  /** Guidance to complete the question */
  guidanceText?: InputMaybe<Scalars['String']['input']>;
  /** Whether or not the Question has had any changes since it was last published */
  isDirty?: InputMaybe<Scalars['Boolean']['input']>;
  /** The JSON representation of the question type */
  json?: InputMaybe<Scalars['String']['input']>;
  /** This will be used as a sort of title for the Question */
  questionText?: InputMaybe<Scalars['String']['input']>;
  /** To indicate whether the question is required to be completed */
  required?: InputMaybe<Scalars['Boolean']['input']>;
  /** Requirements associated with the Question */
  requirementText?: InputMaybe<Scalars['String']['input']>;
  /** Sample text to possibly provide a starting point or example to answer question */
  sampleText?: InputMaybe<Scalars['String']['input']>;
  /** The unique id of the Section that the question belongs to */
  sectionId: Scalars['Int']['input'];
  /** The Tags associated with this question. A question might not have any tags */
  tags?: InputMaybe<Array<TagInput>>;
  /** The unique id of the Template that the question belongs to */
  templateId: Scalars['Int']['input'];
  /** Boolean indicating whether we should use content from sampleText as the default answer */
  useSampleTextAsDefault?: InputMaybe<Scalars['Boolean']['input']>;
};

export type AddRelatedWorkManualInput = {
  /** The abstract of the work */
  abstractText?: InputMaybe<Scalars['String']['input']>;
  /** The authors of the work */
  authors: Array<AuthorInput>;
  /** The awards that funded the work */
  awards: Array<AwardInput>;
  /** The Digital Object Identifier (DOI) of the work */
  doi: Scalars['String']['input'];
  /** The funders of the work */
  funders: Array<FunderInput>;
  /** A hash of the content of this version of a work */
  hash: Scalars['MD5']['input'];
  /** The unique institutions of the authors of the work */
  institutions: Array<InstitutionInput>;
  /** The unique identifier of the plan that this related work has been matched to */
  planId?: InputMaybe<Scalars['Int']['input']>;
  /** The date that the work was published YYYY-MM-DD */
  publicationDate?: InputMaybe<Scalars['String']['input']>;
  /** The venue where the work was published, e.g. IEEE Transactions on Software Engineering, Zenodo etc */
  publicationVenue?: InputMaybe<Scalars['String']['input']>;
  /** How the work is associated with the DMP (e.g. the work cites the DMP) */
  relationType?: InputMaybe<RelationType>;
  /** The name of the source where the work was found */
  sourceName: Scalars['String']['input'];
  /** The URL for the source of the work */
  sourceUrl: Scalars['String']['input'];
  /** The title of the work */
  title?: InputMaybe<Scalars['String']['input']>;
  /** The type of the work */
  workType: WorkType;
};

export type AddRepositoryInput = {
  /** A description of the repository */
  description?: InputMaybe<Scalars['String']['input']>;
  /** Keywords to assist in finding the repository */
  keywords?: InputMaybe<Array<Scalars['String']['input']>>;
  /** The name of the repository */
  name: Scalars['String']['input'];
  /** The re3data identifier if this is a local copy of re3data information (e.g. 'r3d100014782') */
  re3dataId?: InputMaybe<Scalars['String']['input']>;
  /** The Categories/Types of the repository */
  repositoryTypes?: InputMaybe<Array<Scalars['String']['input']>>;
  /** Research domains associated with the repository */
  researchDomainIds?: InputMaybe<Array<Scalars['Int']['input']>>;
  /** The taxonomy URL (do not make this up! should resolve to an HTML/JSON representation of the object) */
  uri?: InputMaybe<Scalars['String']['input']>;
  /** The website URL */
  website?: InputMaybe<Scalars['String']['input']>;
};

/** Input parameters for adding custom guidance to a funder section */
export type AddSectionCustomizationInput = {
  /** The identifier of the parent template customization */
  templateCustomizationId: Scalars['Int']['input'];
  /** The identifier of the published funder section */
  versionedSectionId: Scalars['Int']['input'];
};

/** Input for adding a new section */
export type AddSectionInput = {
  /** The Section you want to copy from */
  copyFromVersionedSectionId?: InputMaybe<Scalars['Int']['input']>;
  /** The order in which the section will be displayed in the template */
  displayOrder?: InputMaybe<Scalars['Int']['input']>;
  /** The guidance to help user with section */
  guidance?: InputMaybe<Scalars['String']['input']>;
  /** The section introduction */
  introduction?: InputMaybe<Scalars['String']['input']>;
  /** The section name */
  name: Scalars['String']['input'];
  /** Requirements that a user must consider in this section */
  requirements?: InputMaybe<Scalars['String']['input']>;
  /** The id of the template that the section belongs to */
  templateId: Scalars['Int']['input'];
};

/** Input parameters for adding a new Template Customization */
export type AddTemplateCustomizationInput = {
  /** The status of the customization. Defaults to DRAFT if not specified */
  status: TemplateCustomizationStatus;
  /** The id of the published funder template */
  versionedTemplateId: Scalars['Int']['input'];
};

/** A collection of errors related to the Section */
export type AdminNotificationErrors = {
  __typename?: 'AdminNotificationErrors';
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
};

export type AdminNotificationMetadata = {
  __typename?: 'AdminNotificationMetadata';
  /** The associated feedback round Id for the notification, if applicable */
  feedbackId?: Maybe<Scalars['Int']['output']>;
  /** The associated plan Id for the notification, if applicable */
  planId?: Maybe<Scalars['Int']['output']>;
  /** The associated template customization Id for the notification, if applicable */
  templateCustomizationId?: Maybe<Scalars['Int']['output']>;
  /** The associated template Id for the notification, if applicable */
  templateId?: Maybe<Scalars['Int']['output']>;
};

export type AdminNotificationMetadataInput = {
  /** The associated feedback round Id for the notification, if applicable */
  feedbackId?: InputMaybe<Scalars['Int']['input']>;
  /** The associated plan Id for the notification, if applicable */
  planId?: InputMaybe<Scalars['Int']['input']>;
  /** The associated template customization Id for the notification, if applicable */
  templateCustomizationId?: InputMaybe<Scalars['Int']['input']>;
  /** The associated template Id for the notification, if applicable */
  templateId?: InputMaybe<Scalars['Int']['input']>;
};

export type AdminNotificationResults = {
  __typename?: 'AdminNotificationResults';
  /** The affiliation associated with the notification */
  affiliationId?: Maybe<Scalars['String']['output']>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the notification */
  createdBy?: Maybe<UserSummary>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<AdminNotificationErrors>;
  /** The feedback round associated with the notification (the round that was open when the notification was created) */
  feedback?: Maybe<PlanFeedback>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Whether the notification has been read */
  isRead?: Maybe<Scalars['Boolean']['output']>;
  /** Additional data providing the associated Ids for the notification */
  metadata?: Maybe<AdminNotificationMetadata>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The notification type */
  notificationType?: Maybe<AdminNotificationType>;
  /** The plan associated with the notification if metadata contains a planId */
  plan?: Maybe<Plan>;
  /** The template associated with the notification if metadata contains a templateId */
  template?: Maybe<Template>;
  /** The template customization associated with the notification if metadata contains a templateCustomizationId */
  templateCustomization?: Maybe<TemplateCustomization>;
  /** The userId of the user associated with the notification */
  userId?: Maybe<Scalars['Int']['output']>;
};

export type AdminNotificationResultsPage = {
  __typename?: 'AdminNotificationResultsPage';
  currentOffset?: Maybe<Scalars['Int']['output']>;
  hasNextPage: Scalars['Boolean']['output'];
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  items: Array<AdminNotificationResults>;
  nextCursor?: Maybe<Scalars['String']['output']>;
  totalCount?: Maybe<Scalars['Int']['output']>;
};

/** The types of notifications for Admin Notification */
export type AdminNotificationType =
  /** When feedback is requested on a plan */
  | 'FEEDBACK_REQUESTED'
  /** When a template is created */
  | 'TEMPLATE_CREATED'
  /** When customization to a template has changed */
  | 'TEMPLATE_CUSTOMIZATION_CHANGED';

/** A respresentation of an institution, organization or company */
export type Affiliation = {
  __typename?: 'Affiliation';
  /** Acronyms for the affiliation */
  acronyms?: Maybe<Array<Scalars['String']['output']>>;
  /** Whether or not the affiliation is active. Inactive records should not appear in typeaheads! */
  active: Scalars['Boolean']['output'];
  /** Alias names for the affiliation */
  aliases?: Maybe<Array<Scalars['String']['output']>>;
  /** The API URL that can be used to search for project/award information */
  apiTarget?: Maybe<Scalars['String']['output']>;
  /** The primary contact email */
  contactEmail?: Maybe<Scalars['String']['output']>;
  /** The primary contact name */
  contactName?: Maybe<Scalars['String']['output']>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The abbreviation to display in the UI */
  displayAbbreviation?: Maybe<Scalars['String']['output']>;
  /** The domain name of the affiliation to display in the UI */
  displayDomain?: Maybe<Scalars['String']['output']>;
  /** The display name to help disambiguate similar names (typically with domain or country appended) */
  displayName: Scalars['String']['output'];
  /** Any errors with the Object */
  errors?: Maybe<AffiliationErrors>;
  /** The email address(es) to notify when feedback has been requested (stored as JSON array) */
  feedbackEmails?: Maybe<Array<Scalars['String']['output']>>;
  /** Whether or not the affiliation wants to use the feedback workflow */
  feedbackEnabled: Scalars['Boolean']['output'];
  /** The message to display to users when they request feedback */
  feedbackMessage?: Maybe<Scalars['String']['output']>;
  /** Whether or not this affiliation is a funder */
  funder: Scalars['Boolean']['output'];
  /** The Crossref Funder id */
  fundrefId?: Maybe<Scalars['String']['output']>;
  guidanceGroups?: Maybe<Array<GuidanceGroup>>;
  /** The official homepage for the affiliation */
  homepage?: Maybe<Scalars['String']['output']>;
  /** The unique identifer for the affiliation (assigned by the Database) */
  id?: Maybe<Scalars['Int']['output']>;
  /** The logo file name */
  logoName?: Maybe<Scalars['String']['output']>;
  /** The URI of the logo */
  logoURI?: Maybe<Scalars['String']['output']>;
  /** Whether or not the affiliation is allowed to have administrators */
  managed: Scalars['Boolean']['output'];
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The official name for the affiliation (defined by the system of provenance) */
  name: Scalars['String']['output'];
  /** The system the affiliation's data came from (e.g. ROR, DMPTool, etc.) */
  provenance: Scalars['String']['output'];
  /** The combined name, homepage, aliases and acronyms to facilitate search */
  searchName: Scalars['String']['output'];
  /** The email domains associated with the affiliation (for SSO) */
  ssoEmailDomains?: Maybe<Array<Scalars['String']['output']>>;
  /** The SSO entityId */
  ssoEntityId?: Maybe<Scalars['String']['output']>;
  /** The links the affiliation's users can use to get help */
  subHeaderLinks?: Maybe<Array<AffiliationLink>>;
  /** The types of the affiliation (e.g. Company, Education, Government, etc.) */
  types: Array<AffiliationType>;
  /** The unique identifer for the affiliation (assigned by the provenance e.g. https://ror.org/12345) */
  uri: Scalars['String']['output'];
};

/** A collection of errors related to the Affiliation */
export type AffiliationErrors = {
  __typename?: 'AffiliationErrors';
  acronyms?: Maybe<Scalars['String']['output']>;
  aliases?: Maybe<Scalars['String']['output']>;
  contactEmail?: Maybe<Scalars['String']['output']>;
  contactName?: Maybe<Scalars['String']['output']>;
  displayAbbreviation?: Maybe<Scalars['String']['output']>;
  displayDomain?: Maybe<Scalars['String']['output']>;
  displayName?: Maybe<Scalars['String']['output']>;
  feedbackEmails?: Maybe<Scalars['String']['output']>;
  feedbackMessage?: Maybe<Scalars['String']['output']>;
  fundrefId?: Maybe<Scalars['String']['output']>;
  /** General error messages such as affiliation already exists */
  general?: Maybe<Scalars['String']['output']>;
  homepage?: Maybe<Scalars['String']['output']>;
  logoName?: Maybe<Scalars['String']['output']>;
  logoURI?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  provenance?: Maybe<Scalars['String']['output']>;
  rorId?: Maybe<Scalars['String']['output']>;
  searchName?: Maybe<Scalars['String']['output']>;
  ssoEmailDomains?: Maybe<Scalars['String']['output']>;
  ssoEntityId?: Maybe<Scalars['String']['output']>;
  subHeaderLinks?: Maybe<Scalars['String']['output']>;
  types?: Maybe<Scalars['String']['output']>;
  uri?: Maybe<Scalars['String']['output']>;
};

/** Input options for adding an Affiliation */
export type AffiliationInput = {
  /** Acronyms for the affiliation */
  acronyms?: InputMaybe<Array<Scalars['String']['input']>>;
  /** Whether or not the Affiliation is active and available in search results (SuperAdmin only) */
  active?: InputMaybe<Scalars['Boolean']['input']>;
  /** Alias names for the affiliation */
  aliases?: InputMaybe<Array<Scalars['String']['input']>>;
  /** The URI of the affiliation's API to use for project search */
  apiTarget?: InputMaybe<Scalars['String']['input']>;
  /** The primary contact email */
  contactEmail?: InputMaybe<Scalars['String']['input']>;
  /** The primary contact name */
  contactName?: InputMaybe<Scalars['String']['input']>;
  /** The abbreviation to display in the UI */
  displayAbbreviation?: InputMaybe<Scalars['String']['input']>;
  /** The domain name of the affiliation to display in the UI */
  displayDomain?: InputMaybe<Scalars['String']['input']>;
  /** The display name that users see */
  displayName: Scalars['String']['input'];
  /** The email address(es) to notify when feedback has been requested (stored as JSON array) */
  feedbackEmails?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  /** Whether or not the affiliation wants to use the feedback workflow */
  feedbackEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  /** The message to display to users when they request feedback */
  feedbackMessage?: InputMaybe<Scalars['String']['input']>;
  /** Whether or not this affiliation should be considered a funder within the DMP Tool */
  funder?: InputMaybe<Scalars['Boolean']['input']>;
  /** The Crossref funder id */
  fundrefId?: InputMaybe<Scalars['String']['input']>;
  /** The official homepage for the affiliation */
  homepage?: InputMaybe<Scalars['String']['input']>;
  /** The id of the affiliation */
  id?: InputMaybe<Scalars['Int']['input']>;
  /** The name of the logo file (S3 key) */
  logoName?: InputMaybe<Scalars['String']['input']>;
  /** Whether or not the affiliation is allowed to have administrators (SuperAdmin only) */
  managed?: InputMaybe<Scalars['Boolean']['input']>;
  /** The official name for the affiliation (defined by the system of provenance or a SuperAdmin)) */
  name?: InputMaybe<Scalars['String']['input']>;
  /** The ROR id */
  rorId?: InputMaybe<Scalars['String']['input']>;
  /** The email domains associated with the affiliation (for SSO) (SuperAdmin only) */
  ssoEmailDomains?: InputMaybe<Array<Scalars['String']['input']>>;
  /** The SSO entityId (SuperAdmin only) */
  ssoEntityId?: InputMaybe<Scalars['String']['input']>;
  /** The links the affiliation's users can use to get help */
  subHeaderLinks?: InputMaybe<Array<AffiliationLinkInput>>;
  /** The types of the affiliation (e.g. Company, Education, etc.) (defined by the system of provenance or a SuperAdmin) */
  types?: InputMaybe<Array<AffiliationType>>;
};

/** A hyperlink displayed in the sub-header of the UI for the afiliation's users */
export type AffiliationLink = {
  __typename?: 'AffiliationLink';
  /** Unique identifier for the link */
  id?: Maybe<Scalars['Int']['output']>;
  /** The text to display (e.g. Helpdesk, Grants Office, etc.) */
  text?: Maybe<Scalars['String']['output']>;
  /** The URL */
  url: Scalars['String']['output'];
};

/** Input for a hyperlink displayed in the sub-header of the UI for the afiliation's users */
export type AffiliationLinkInput = {
  /** Unique identifier for the link */
  id?: InputMaybe<Scalars['Int']['input']>;
  /** The text to display (e.g. Helpdesk, Grants Office, etc.) */
  text?: InputMaybe<Scalars['String']['input']>;
  /** The URL */
  url: Scalars['String']['input'];
};

export type AffiliationLogoUpload = {
  __typename?: 'AffiliationLogoUpload';
  /** Any errors related to generating the logo upload URL */
  errors?: Maybe<AffiliationLogoUploadErrors>;
  /** The fields that should be included in the body of the POST request to upload the logo (e.g. policy, signature, etc.) stored as a JSON string */
  fields: Scalars['String']['output'];
  /** The URL to which the affiliation logo should be uploaded */
  url: Scalars['String']['output'];
};

export type AffiliationLogoUploadErrors = {
  __typename?: 'AffiliationLogoUploadErrors';
  /** General error message related to generating the logo upload URL */
  general: Scalars['String']['output'];
};

/** The provenance of an Affiliation record */
export type AffiliationProvenance =
  /** Created and managed within the DMPTool */
  | 'DMPTOOL'
  /** Created and managed by the Research Organization Registry (ROR) https://ror.org */
  | 'ROR';

/** Search result - An abbreviated version of an Affiliation */
export type AffiliationSearch = {
  __typename?: 'AffiliationSearch';
  /** The acronyms for the affiliation */
  acronyms?: Maybe<Array<Scalars['String']['output']>>;
  /** The aliases for the affiliation */
  aliases?: Maybe<Array<Scalars['String']['output']>>;
  /** Has an API that be used to search for project/award information */
  apiTarget?: Maybe<Scalars['String']['output']>;
  /** The abbreviation to display in the UI */
  displayAbbreviation?: Maybe<Scalars['String']['output']>;
  /** A user display name for the affiliation (typically the name with domain or country appended) */
  displayName: Scalars['String']['output'];
  /** Whether or not this affiliation is a funder */
  funder: Scalars['Boolean']['output'];
  /** The homepage of the affiliation */
  homepage?: Maybe<Scalars['String']['output']>;
  /** The unique identifer for the affiliation */
  id: Scalars['Int']['output'];
  /** The official name for the affiliation (defined by the system of provenance) */
  name: Scalars['String']['output'];
  /** The categories the Affiliation belongs to */
  types?: Maybe<Array<AffiliationType>>;
  /** The URI of the affiliation (typically the ROR id) */
  uri: Scalars['String']['output'];
};

export type AffiliationSearchResults = PaginatedQueryResults & {
  __typename?: 'AffiliationSearchResults';
  /** The sortFields that are available for this query (for standard offset pagination only!) */
  availableSortFields?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** The current offset of the results (for standard offset pagination) */
  currentOffset?: Maybe<Scalars['Int']['output']>;
  /** Whether or not there is a next page */
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not there is a previous page */
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  /** The TemplateSearchResults that match the search criteria */
  items?: Maybe<Array<Maybe<AffiliationSearch>>>;
  /** The number of items returned */
  limit?: Maybe<Scalars['Int']['output']>;
  /** The cursor to use for the next page of results (for infinite scroll/load more) */
  nextCursor?: Maybe<Scalars['String']['output']>;
  /** The total number of possible items */
  totalCount?: Maybe<Scalars['Int']['output']>;
};

/** Categories for Affiliation */
export type AffiliationType =
  | 'ARCHIVE'
  | 'COMPANY'
  | 'EDUCATION'
  | 'FACILITY'
  | 'GOVERNMENT'
  | 'HEALTHCARE'
  | 'NONPROFIT'
  | 'OTHER';

export type AlternateIdentifier = {
  __typename?: 'AlternateIdentifier';
  /** The alternate identifier */
  alternateIdentifier?: Maybe<Scalars['String']['output']>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<AlternateIdentifierErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The plan associated with the alternate identifier */
  plan?: Maybe<Plan>;
  /** The user who created the plan */
  planCreator?: Maybe<UserSummary>;
};

/** Errors associated with the AlternateIdentifier */
export type AlternateIdentifierErrors = {
  __typename?: 'AlternateIdentifierErrors';
  alternateIdentifier?: Maybe<Scalars['String']['output']>;
  general?: Maybe<Scalars['String']['output']>;
  planId?: Maybe<Scalars['String']['output']>;
};

/** An answer to a question on a Data Managament Plan (DMP) */
export type Answer = {
  __typename?: 'Answer';
  /** The comments associated with the answer */
  comments?: Maybe<Array<AnswerComment>>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<AnswerErrors>;
  /** The feedback comments associated with the answer */
  feedbackComments?: Maybe<Array<PlanFeedbackComment>>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The answer to the question */
  json?: Maybe<Scalars['String']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The DMP that the answer belongs to */
  plan?: Maybe<Plan>;
  /** The custom question the answer is for */
  versionedCustomQuestion?: Maybe<VersionedCustomQuestion>;
  /** The custom section the answer is for */
  versionedCustomSection?: Maybe<VersionedCustomSection>;
  /** The question in the template the answer is for */
  versionedQuestion?: Maybe<VersionedQuestion>;
  /** The question in the template the answer is for */
  versionedSection?: Maybe<VersionedSection>;
};

export type AnswerComment = {
  __typename?: 'AnswerComment';
  /** The answer the comment is associated with */
  answerId: Scalars['Int']['output'];
  /** The comment */
  commentText: Scalars['String']['output'];
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<AnswerCommentErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** User who made the comment */
  user?: Maybe<UserSummary>;
};

/** A collection of errors related to the Answer Comment */
export type AnswerCommentErrors = {
  __typename?: 'AnswerCommentErrors';
  answerId?: Maybe<Scalars['String']['output']>;
  commentText?: Maybe<Scalars['String']['output']>;
  /** General error messages such as affiliation already exists */
  general?: Maybe<Scalars['String']['output']>;
};

/** A collection of errors related to the Answer */
export type AnswerErrors = {
  __typename?: 'AnswerErrors';
  /** General error messages such as answer already exists */
  general?: Maybe<Scalars['String']['output']>;
  json?: Maybe<Scalars['String']['output']>;
  planId?: Maybe<Scalars['String']['output']>;
  versionedQuestionId?: Maybe<Scalars['String']['output']>;
  versionedSectionId?: Maybe<Scalars['String']['output']>;
};

/** An author of a work */
export type Author = {
  __typename?: 'Author';
  /** The author's first initial */
  firstInitial?: Maybe<Scalars['String']['output']>;
  /** The author's full name */
  full?: Maybe<Scalars['String']['output']>;
  /** The author's given name */
  givenName?: Maybe<Scalars['String']['output']>;
  /** The author's middle initials */
  middleInitials?: Maybe<Scalars['String']['output']>;
  /** The author's middle names */
  middleNames?: Maybe<Scalars['String']['output']>;
  /** The author's ORCID ID */
  orcid?: Maybe<Scalars['String']['output']>;
  /** The author's surname */
  surname?: Maybe<Scalars['String']['output']>;
};

/** An author of a work */
export type AuthorInput = {
  /** The author's first initial */
  firstInitial?: InputMaybe<Scalars['String']['input']>;
  /** The author's full name */
  full?: InputMaybe<Scalars['String']['input']>;
  /** The author's given name */
  givenName?: InputMaybe<Scalars['String']['input']>;
  /** The author's middle initials */
  middleInitials?: InputMaybe<Scalars['String']['input']>;
  /** The author's middle names */
  middleNames?: InputMaybe<Scalars['String']['input']>;
  /** The author's ORCID ID */
  orcid?: InputMaybe<Scalars['String']['input']>;
  /** The author's surname */
  surname?: InputMaybe<Scalars['String']['input']>;
};

/** An award that funded a work */
export type Award = {
  __typename?: 'Award';
  /** The Award ID */
  awardId?: Maybe<Scalars['String']['output']>;
};

/** An award that funded a work */
export type AwardInput = {
  /** The Award ID */
  awardId: Scalars['String']['input'];
};

/** The result of the findCollaborator query */
export type CollaboratorSearchResult = {
  __typename?: 'CollaboratorSearchResult';
  /** The collaborator's affiliation ID (ROR URL) */
  affiliationId?: Maybe<Scalars['String']['output']>;
  /** The collaborator's affiliation name */
  affiliationName?: Maybe<Scalars['String']['output']>;
  /** The affiliation's ROR ID */
  affiliationRORId?: Maybe<Scalars['String']['output']>;
  /** The affiliation's ROR URL */
  affiliationURL?: Maybe<Scalars['String']['output']>;
  /** The collaborator's email */
  email?: Maybe<Scalars['String']['output']>;
  /** The collaborator's first/given name */
  givenName?: Maybe<Scalars['String']['output']>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The collaborator's ORCID */
  orcid?: Maybe<Scalars['String']['output']>;
  /** The collaborator's last/sur name */
  surName?: Maybe<Scalars['String']['output']>;
};

export type CollaboratorSearchResults = PaginatedQueryResults & {
  __typename?: 'CollaboratorSearchResults';
  /** The sortFields that are available for this query (for standard offset pagination only!) */
  availableSortFields?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** The current offset of the results (for standard offset pagination) */
  currentOffset?: Maybe<Scalars['Int']['output']>;
  /** Whether or not there is a next page */
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not there is a previous page */
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  /** The TemplateSearchResults that match the search criteria */
  items?: Maybe<Array<Maybe<CollaboratorSearchResult>>>;
  /** The number of items returned */
  limit?: Maybe<Scalars['Int']['output']>;
  /** The cursor to use for the next page of results (for infinite scroll/load more) */
  nextCursor?: Maybe<Scalars['String']['output']>;
  /** The total number of possible items */
  totalCount?: Maybe<Scalars['Int']['output']>;
};

export type ContactFormInput = {
  /** The submitter's email address */
  email: Scalars['String']['input'];
  /** The message body */
  message: Scalars['String']['input'];
  /** The submitter's name */
  name: Scalars['String']['input'];
  /** The subject of the message */
  subject: Scalars['String']['input'];
};

export type ContentMatch = {
  __typename?: 'ContentMatch';
  /** Highlighted fragments from the abstract showing relevant matched terms */
  abstractHighlights: Array<Scalars['String']['output']>;
  /** The confidence score indicating how well the work content matches the plan content */
  score: Scalars['Float']['output'];
  /** Highlighted title showing relevant matched terms */
  titleHighlight?: Maybe<Scalars['String']['output']>;
};

/** A question created/owned by the affiliation that owns the customization */
export type CustomQuestion = {
  __typename?: 'CustomQuestion';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<CustomQuestionErrors>;
  /** Guidance to help the user answer the question */
  guidanceText?: Maybe<Scalars['String']['output']>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The JSON representation of the question type */
  json?: Maybe<Scalars['String']['output']>;
  /** The current status of the customization with regard to the base funder template */
  migrationStatus: TemplateCustomizationMigrationStatus;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The id of the VersionedQuestion or CustomQuestion this CustomQuestion is pinned to (null means it is the first question in the section) */
  pinnedQuestionId?: Maybe<Scalars['Int']['output']>;
  /** The type (BASE: VersionedQuestion, CUSTOM: CustomQuestion) this CustomQuestion is pinned to (null means it is the first question in the section) */
  pinnedQuestionType?: Maybe<CustomizableObjectOwnership>;
  /** The question text */
  questionText?: Maybe<Scalars['String']['output']>;
  /** Whether the user is required to answer the question */
  required?: Maybe<Scalars['Boolean']['output']>;
  /** Requirements a user must consider when answering this question */
  requirementText?: Maybe<Scalars['String']['output']>;
  /** An example answer for the question */
  sampleText?: Maybe<Scalars['String']['output']>;
  /** The id of the section this question belongs to */
  sectionId: Scalars['Int']['output'];
  /** The type of the section (VersionedSection or CustomSection) this question belongs to */
  sectionType: CustomizableObjectOwnership;
  /** The identifier of the parent template customization */
  templateCustomizationId: Scalars['Int']['output'];
  /** Whether the sample answer should be used as the default answer */
  useSampleTextAsDefault?: Maybe<Scalars['Boolean']['output']>;
};

/** Errors related to the CustomSection */
export type CustomQuestionErrors = {
  __typename?: 'CustomQuestionErrors';
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  guidanceText?: Maybe<Scalars['String']['output']>;
  json?: Maybe<Scalars['String']['output']>;
  migrationStatus?: Maybe<Scalars['String']['output']>;
  pinnedQuestionId?: Maybe<Scalars['String']['output']>;
  pinnedQuestionType?: Maybe<Scalars['String']['output']>;
  questionText?: Maybe<Scalars['String']['output']>;
  required?: Maybe<Scalars['String']['output']>;
  requirementText?: Maybe<Scalars['String']['output']>;
  sampleText?: Maybe<Scalars['String']['output']>;
  sectionId?: Maybe<Scalars['String']['output']>;
  sectionType?: Maybe<Scalars['String']['output']>;
  templateCustomizationId?: Maybe<Scalars['String']['output']>;
  useSampleTextAsDefault?: Maybe<Scalars['String']['output']>;
};

/** A custom repository where research outputs are preserved (database-backed) */
export type CustomRepository = {
  __typename?: 'CustomRepository';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** A description of the repository */
  description?: Maybe<Scalars['String']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<RepositoryErrors>;
  /** The unique identifer for the Object (returns as String for compatibility with Re3DataRepository) */
  id: Scalars['String']['output'];
  /** Keywords to assist in finding the repository */
  keywords?: Maybe<Array<Scalars['String']['output']>>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The name of the repository */
  name: Scalars['String']['output'];
  /** The re3data identifier if this is a local copy of re3data information (e.g. 'r3d100014782') */
  re3dataId?: Maybe<Scalars['String']['output']>;
  /** The Categories/Types of the repository */
  repositoryTypes?: Maybe<Array<Scalars['String']['output']>>;
  /** Research domains associated with the repository */
  researchDomains?: Maybe<Array<ResearchDomain>>;
  /** The source of this repository */
  source: RepositorySource;
  /** The taxonomy URL of the repository */
  uri?: Maybe<Scalars['String']['output']>;
  /** The website URL */
  website?: Maybe<Scalars['String']['output']>;
};

/** A section created/owned by the affiliation that owns the customization */
export type CustomSection = {
  __typename?: 'CustomSection';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<CustomSectionErrors>;
  /** The guidance to help user with answering questions in this section */
  guidance?: Maybe<Scalars['String']['output']>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** An introduction to the section */
  introduction?: Maybe<Scalars['String']['output']>;
  /** The current status of the customization with regard to the base funder template */
  migrationStatus?: Maybe<TemplateCustomizationMigrationStatus>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The section title */
  name?: Maybe<Scalars['String']['output']>;
  /** The id of the VersionedSection or CustomSection this CustomSection is pinned to (null means it is the first section) */
  pinnedSectionId?: Maybe<Scalars['Int']['output']>;
  /** The type (BASE: VersionedSection, CUSTOM: CustomSection) this CustomSection is pinned to (null means it is the first section) */
  pinnedSectionType?: Maybe<CustomizableObjectOwnership>;
  /** Requirements that a user must consider in this section */
  requirements?: Maybe<Scalars['String']['output']>;
  /** The identifier of the parent template customization */
  templateCustomizationId: Scalars['Int']['output'];
};

/** Errors related to the CustomSection */
export type CustomSectionErrors = {
  __typename?: 'CustomSectionErrors';
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  guidance?: Maybe<Scalars['String']['output']>;
  introduction?: Maybe<Scalars['String']['output']>;
  migrationStatus?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  pinnedSectionId?: Maybe<Scalars['String']['output']>;
  pinnedSectionType?: Maybe<Scalars['String']['output']>;
  requirements?: Maybe<Scalars['String']['output']>;
  templateCustomizationId?: Maybe<Scalars['String']['output']>;
};

/** Whether the object is pinned to an object on the base template or a custom object */
export type CustomizableObjectOwnership =
  /** A Section/Question managed by the funder */
  | 'BASE'
  /** A Section/Question managed by the affiliation that owns the customization */
  | 'CUSTOM';

export type CustomizableTemplateSearchResult = {
  __typename?: 'CustomizableTemplateSearchResult';
  /** The id of the template customization (undefined means the template has not been customized yet) */
  customizationId?: Maybe<Scalars['Int']['output']>;
  /** Whether the customization has unpublished changes (if applicable) */
  customizationIsDirty?: Maybe<Scalars['Boolean']['output']>;
  /** The timestamp when the customization was last modified (if applicable) */
  customizationLastCustomized?: Maybe<Scalars['String']['output']>;
  /** The id of the user who customized the template (if applicable) */
  customizationLastCustomizedById?: Maybe<Scalars['Int']['output']>;
  /** The name of the user who last modified the customization (if applicable) */
  customizationLastCustomizedByName?: Maybe<Scalars['String']['output']>;
  /** The status of the customization with regard to the published template (if applicable) */
  customizationMigrationStatus?: Maybe<TemplateCustomizationMigrationStatus>;
  /** The status of the customization (if applicable) */
  customizationStatus?: Maybe<TemplateCustomizationStatus>;
  /** The affiliation uri that owns the published template */
  versionedTemplateAffiliationId: Scalars['String']['output'];
  /** The affiliation name that owns the published template */
  versionedTemplateAffiliationName: Scalars['String']['output'];
  /** Whether the published template is a best practice template */
  versionedTemplateBestPractice: Scalars['Boolean']['output'];
  /** The description of the published template */
  versionedTemplateDescription?: Maybe<Scalars['String']['output']>;
  /** The id of the published template */
  versionedTemplateId: Scalars['Int']['output'];
  /** The timestamp when the published template was last modified */
  versionedTemplateLastModified: Scalars['String']['output'];
  /** The name of the published template */
  versionedTemplateName: Scalars['String']['output'];
  /** The version number of the published template */
  versionedTemplateVersion: Scalars['String']['output'];
};

export type CustomizableTemplateSearchResults = PaginatedQueryResults & {
  __typename?: 'CustomizableTemplateSearchResults';
  /** The sortFields that are available for this query (for standard offset pagination only!) */
  availableSortFields?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** The current offset of the results (for standard offset pagination) */
  currentOffset?: Maybe<Scalars['Int']['output']>;
  /** Whether or not there is a next page */
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not there is a previous page */
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  /** The CustomizableTemplateSearchResult that match the search criteria */
  items?: Maybe<Array<Maybe<CustomizableTemplateSearchResult>>>;
  /** The number of items returned */
  limit?: Maybe<Scalars['Int']['output']>;
  /** The cursor to use for the next page of results (for infinite scroll/load more) */
  nextCursor?: Maybe<Scalars['String']['output']>;
  /** The total number of possible items */
  totalCount?: Maybe<Scalars['Int']['output']>;
};

export type DoiMatch = {
  __typename?: 'DoiMatch';
  /** Indicates whether the work's DOI was found on a funder award page associated with the plan */
  found: Scalars['Boolean']['output'];
  /** A confidence score representing the strength or reliability of the DOI match */
  score: Scalars['Float']['output'];
  /** The funder award entries and specific award pages where the DOI was found */
  sources: Array<DoiMatchSource>;
};

export type DoiMatchSource = {
  __typename?: 'DoiMatchSource';
  /** The award ID */
  awardId: Scalars['String']['output'];
  /** The award URL */
  awardUrl: Scalars['String']['output'];
  /** The parent award ID, if the award has a parent */
  parentAwardId?: Maybe<Scalars['String']['output']>;
};

/** Input to create/replace an Accepted Work */
export type EntirePlanAcceptedWorkFragment = {
  doi: Scalars['String']['input'];
  relationType: RelationType;
  workType: WorkType;
};

/** Input to create/replace a Plan answer */
export type EntirePlanAnswerFragment = {
  json: Scalars['String']['input'];
  versionedCustomQuestion?: InputMaybe<Scalars['Int']['input']>;
  versionedCustomSectionId?: InputMaybe<Scalars['Int']['input']>;
  versionedQuestionId?: InputMaybe<Scalars['Int']['input']>;
  versionedSectionId?: InputMaybe<Scalars['Int']['input']>;
};

/** Input to create/replace a Project/Plan funding */
export type EntirePlanFundingFragment = {
  funder: Scalars['String']['input'];
  funderOpportunityNumber?: InputMaybe<Scalars['String']['input']>;
  funderProjectNumber?: InputMaybe<Scalars['String']['input']>;
  grantId?: InputMaybe<Scalars['String']['input']>;
  projectFundingId?: InputMaybe<Scalars['Int']['input']>;
  status?: InputMaybe<ProjectFundingStatus>;
};

/** Input to create/replace a Project/Plan member */
export type EntirePlanMemberFragment = {
  affiliation?: InputMaybe<Scalars['String']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  givenName?: InputMaybe<Scalars['String']['input']>;
  isPrimaryContact?: InputMaybe<Scalars['Boolean']['input']>;
  memberRoles?: InputMaybe<Array<Scalars['String']['input']>>;
  orcid?: InputMaybe<Scalars['String']['input']>;
  projectMemberId?: InputMaybe<Scalars['Int']['input']>;
  surname?: InputMaybe<Scalars['String']['input']>;
};

/** Input to create/replace a research Project */
export type EntirePlanProjectFragment = {
  abstractText?: InputMaybe<Scalars['String']['input']>;
  endDate?: InputMaybe<Scalars['String']['input']>;
  isTestProject?: InputMaybe<Scalars['Boolean']['input']>;
  researchDomainUrl?: InputMaybe<Scalars['String']['input']>;
  startDate?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};

export type ExternalFunding = {
  __typename?: 'ExternalFunding';
  /** The funder's unique id/url for the call for submissions to apply for a grant */
  funderOpportunityNumber?: Maybe<Scalars['String']['output']>;
  /** The funder's unique id/url for the research project (normally assigned after the grant has been awarded) */
  funderProjectNumber?: Maybe<Scalars['String']['output']>;
  /** The funder's unique id/url for the award/grant (normally assigned after the grant has been awarded) */
  grantId?: Maybe<Scalars['String']['output']>;
};

export type ExternalMember = {
  __typename?: 'ExternalMember';
  /** The ROR ID of the member's institution */
  affiliationId?: Maybe<Scalars['String']['output']>;
  /** The member's email address */
  email?: Maybe<Scalars['String']['output']>;
  /** The member's first/given name */
  givenName?: Maybe<Scalars['String']['output']>;
  /** The member's ORCID */
  orcid?: Maybe<Scalars['String']['output']>;
  /** The member's role(s) in the project (e.g. PI, Co-PI, Research Assistant, etc.) */
  role?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** The member's last/sur name */
  surName?: Maybe<Scalars['String']['output']>;
};

/** External Project type */
export type ExternalProject = {
  __typename?: 'ExternalProject';
  /** The project description */
  abstractText?: Maybe<Scalars['String']['output']>;
  /** The project end date */
  endDate?: Maybe<Scalars['String']['output']>;
  /** Funding information for this project */
  fundings?: Maybe<Array<ExternalFunding>>;
  /** Member information for this project */
  members?: Maybe<Array<ExternalMember>>;
  /** The project start date */
  startDate?: Maybe<Scalars['String']['output']>;
  /** The project title */
  title?: Maybe<Scalars['String']['output']>;
};

export type ExternalSearchInput = {
  /** The URI of the funder we are using to search for projects */
  affiliationId: Scalars['String']['input'];
  /** The funder award/grant id/url (optional) */
  awardId?: InputMaybe<Scalars['String']['input']>;
  /** The funder award/grant name (optional) */
  awardName?: InputMaybe<Scalars['String']['input']>;
  /** The funder award/grant year (optional) as YYYY */
  awardYear?: InputMaybe<Scalars['String']['input']>;
  /** The principal investigator names (optional) can be any combination of first/middle/last names */
  piNames?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};

/** A funder of a work */
export type Funder = {
  __typename?: 'Funder';
  /** The name of the funder */
  name?: Maybe<Scalars['String']['output']>;
  /** The ROR ID of the funder */
  ror?: Maybe<Scalars['String']['output']>;
};

/** A funder of a work */
export type FunderInput = {
  /** The name of the funder */
  name?: InputMaybe<Scalars['String']['input']>;
  /** The ROR ID of the funder */
  ror?: InputMaybe<Scalars['String']['input']>;
};

/** A result of the most popular funders */
export type FunderPopularityResult = {
  __typename?: 'FunderPopularityResult';
  /** The apiTarget for the affiliation (if available) */
  apiTarget?: Maybe<Scalars['String']['output']>;
  /** The official display name */
  displayName: Scalars['String']['output'];
  /** The unique identifer for the affiliation */
  id: Scalars['Int']['output'];
  /** The number of plans associated with this funder in the past year */
  nbrPlans: Scalars['Int']['output'];
  /** The URI of the affiliation (typically the ROR id) */
  uri: Scalars['String']['output'];
};

/** The public details of a published Template, for the Funder Requirements page */
export type FunderTemplateSearchResult = {
  __typename?: 'FunderTemplateSearchResult';
  /** A description of the purpose of the template */
  description?: Maybe<Scalars['String']['output']>;
  /** The id of the VersionedTemplate (use this to download the Template) */
  id: Scalars['Int']['output'];
  /** The funder and sample plan links captured when the Template was published (optionally filtered by type) */
  links?: Maybe<Array<VersionedTemplateLink>>;
  /** The timestamp when the Template was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** The name/title of the template */
  name: Scalars['String']['output'];
  /** The display name of the affiliation that owns the Template */
  ownerDisplayName?: Maybe<Scalars['String']['output']>;
  /** The URI of the affiliation that owns the Template */
  ownerURI?: Maybe<Scalars['String']['output']>;
  /** The id of the template that this version is based on */
  templateId?: Maybe<Scalars['Int']['output']>;
  /** The major.minor semantic version */
  version?: Maybe<Scalars['String']['output']>;
};


/** The public details of a published Template, for the Funder Requirements page */
export type FunderTemplateSearchResultLinksArgs = {
  linkType?: InputMaybe<TemplateLinkType>;
};

export type FunderTemplateSearchResults = PaginatedQueryResults & {
  __typename?: 'FunderTemplateSearchResults';
  /** The sortFields that are available for this query (for standard offset pagination only!) */
  availableSortFields?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** The current offset of the results (for standard offset pagination) */
  currentOffset?: Maybe<Scalars['Int']['output']>;
  /** Whether or not there is a next page */
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not there is a previous page */
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  /** The FunderTemplateSearchResults that match the search criteria */
  items?: Maybe<Array<Maybe<FunderTemplateSearchResult>>>;
  /** The number of items returned */
  limit?: Maybe<Scalars['Int']['output']>;
  /** The cursor to use for the next page of results (for infinite scroll/load more) */
  nextCursor?: Maybe<Scalars['String']['output']>;
  /** The total number of possible items */
  totalCount?: Maybe<Scalars['Int']['output']>;
};

/** A Guidance item contains guidance text and associated tag id */
export type Guidance = {
  __typename?: 'Guidance';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<GuidanceErrors>;
  /** The GuidanceGroup this Guidance belongs to */
  guidanceGroup?: Maybe<GuidanceGroup>;
  /** The GuidanceGroup this Guidance belongs to */
  guidanceGroupId: Scalars['Int']['output'];
  /** The guidance text content */
  guidanceText?: Maybe<Scalars['String']['output']>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** User who modified the guidance last */
  modifiedBy?: Maybe<UserSummary>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The Tag associated with the guidance */
  tag?: Maybe<Tag>;
  /** The tag id associated with this Guidance */
  tagId?: Maybe<Scalars['Int']['output']>;
};

/** A collection of errors related to Guidance */
export type GuidanceErrors = {
  __typename?: 'GuidanceErrors';
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  guidanceGroupId?: Maybe<Scalars['String']['output']>;
  guidanceText?: Maybe<Scalars['String']['output']>;
  tagId?: Maybe<Scalars['String']['output']>;
};

/** A GuidanceGroup contains a collection of Guidance items for an organization */
export type GuidanceGroup = {
  __typename?: 'GuidanceGroup';
  /** The affiliation (organization) that owns this GuidanceGroup */
  affiliationId: Scalars['String']['output'];
  /** Whether this is a best practice GuidanceGroup */
  bestPractice: Scalars['Boolean']['output'];
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The description of the GuidanceGroup */
  description?: Maybe<Scalars['String']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<GuidanceGroupErrors>;
  /** The Guidance items in this group */
  guidance?: Maybe<Array<Guidance>>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Whether this GuidanceGroup has been modified since last publish */
  isDirty: Scalars['Boolean']['output'];
  /** The date when this was last published */
  latestPublishedDate?: Maybe<Scalars['String']['output']>;
  /** The version identifier of the latest published version */
  latestPublishedVersion?: Maybe<Scalars['String']['output']>;
  /** The timestamp when the Object was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** User who modified the guidance group last */
  modifiedBy?: Maybe<UserSummary>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The name of the GuidanceGroup */
  name: Scalars['String']['output'];
  /** Whether this is an optional subset for departmental use */
  optionalSubset: Scalars['Boolean']['output'];
  /** VersionedGuidanceGroups associated with this GuidanceGroup */
  versionedGuidanceGroup?: Maybe<Array<Maybe<VersionedGuidanceGroup>>>;
};

/** A collection of errors related to the GuidanceGroup */
export type GuidanceGroupErrors = {
  __typename?: 'GuidanceGroupErrors';
  affiliationId?: Maybe<Scalars['String']['output']>;
  bestPractice?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

/** A single guidance item with its content */
export type GuidanceItem = {
  __typename?: 'GuidanceItem';
  /** The guidance text content (HTML) */
  guidanceText: Scalars['String']['output'];
  /** Tag ID this guidance is associated with */
  id?: Maybe<Scalars['Int']['output']>;
  /** The sample text content (HTML) */
  sampleText?: Maybe<Scalars['String']['output']>;
  /** Title/name of the tag */
  title?: Maybe<Scalars['String']['output']>;
};

/** A source of guidance (organization, best practice, etc.) */
export type GuidanceSource = {
  __typename?: 'GuidanceSource';
  /** Whether this source has any guidance */
  hasGuidance: Scalars['Boolean']['output'];
  /** Unique identifier for this guidance source */
  id: Scalars['String']['output'];
  /** Guidance items from this source */
  items: Array<GuidanceItem>;
  /** Full label/name of the organization */
  label: Scalars['String']['output'];
  /** Organization URI (ROR ID) */
  orgURI: Scalars['String']['output'];
  /** Short name or acronym */
  shortName: Scalars['String']['output'];
  /** The type of guidance source */
  type: GuidanceSourceType;
};

/** Types of guidance sources */
export type GuidanceSourceType =
  /** Best practice guidance, from any guidance group marked as best practice */
  | 'BEST_PRACTICE'
  /** Guidance from another affiliation that has not yet been selected by the user */
  | 'OTHER_AFFILIATION'
  /** Guidance from the affiliation the plan was created for */
  | 'PLAN_AFFILIATION'
  /** Guidance from the affiliation that customized the template the plan was created from */
  | 'TEMPLATE_CUSTOMIZER'
  /** Guidance from the template owner affiliation */
  | 'TEMPLATE_OWNER'
  /** Guidance from user-selected affiliations */
  | 'USER_SELECTED';

/** An institution of an author of a work */
export type Institution = {
  __typename?: 'Institution';
  /** The name of the institution */
  name?: Maybe<Scalars['String']['output']>;
  /** The ROR ID of the institution */
  ror?: Maybe<Scalars['String']['output']>;
};

/** An institution of an author of a work */
export type InstitutionInput = {
  /** The name of the institution */
  name?: InputMaybe<Scalars['String']['input']>;
  /** The ROR ID of the institution */
  ror?: InputMaybe<Scalars['String']['input']>;
};

/** The types of object a User can be invited to Collaborate on */
export type InvitedToType =
  | 'PLAN'
  | 'TEMPLATE';

export type ItemMatch = {
  __typename?: 'ItemMatch';
  /** The specific fields that contributed to the match (e.g. name, orcid etc) */
  fields?: Maybe<Array<Scalars['String']['output']>>;
  /** The position of the matched item within the work (zero-based index) */
  index: Scalars['Int']['output'];
  /** A confidence score representing how strongly this item matches the corresponding item in the plan */
  score: Scalars['Float']['output'];
};

/** A Language supported by the system */
export type Language = {
  __typename?: 'Language';
  /** The unique identifer for the Language using the 2 character (ISO 639-1) language code and optionally the 2 character (ISO 3166-1) country code */
  id: Scalars['String']['output'];
  /** Whether or not the language is the default */
  isDefault: Scalars['Boolean']['output'];
  /** A displayable name for the language */
  name: Scalars['String']['output'];
};

/** A license associated with a research output (e.g. CC0, MIT, etc.) */
export type License = {
  __typename?: 'License';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** A description of the license */
  description?: Maybe<Scalars['String']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<LicenseErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The name of the license */
  name: Scalars['String']['output'];
  /** Whether or not the license is recommended */
  recommended: Scalars['Boolean']['output'];
  /** The taxonomy URL of the license */
  uri: Scalars['String']['output'];
};

/** A collection of errors related to the License */
export type LicenseErrors = {
  __typename?: 'LicenseErrors';
  description?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  uri?: Maybe<Scalars['String']['output']>;
};

export type MemberRole = {
  __typename?: 'MemberRole';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** A longer description of the member role useful for tooltips */
  description?: Maybe<Scalars['String']['output']>;
  /** The order in which to display these items when displayed in the UI */
  displayOrder: Scalars['Int']['output'];
  /** Errors associated with the Object */
  errors?: Maybe<MemberRoleErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Whether this is the default role */
  isDefault?: Maybe<Scalars['Boolean']['output']>;
  /** The Ui label to display for the member role */
  label: Scalars['String']['output'];
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The taxonomy URL for the member role */
  uri: Scalars['String']['output'];
};

/** A collection of errors related to the member role */
export type MemberRoleErrors = {
  __typename?: 'MemberRoleErrors';
  description?: Maybe<Scalars['String']['output']>;
  displayOrder?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  label?: Maybe<Scalars['String']['output']>;
  uri?: Maybe<Scalars['String']['output']>;
};

/** A metadata standard used when describing a research output */
export type MetadataStandard = {
  __typename?: 'MetadataStandard';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** A description of the metadata standard */
  description?: Maybe<Scalars['String']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<MetadataStandardErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Keywords to assist in finding the metadata standard */
  keywords?: Maybe<Array<Scalars['String']['output']>>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The name of the metadata standard */
  name: Scalars['String']['output'];
  /** Research domains associated with the metadata standard */
  researchDomains?: Maybe<Array<ResearchDomain>>;
  /** The taxonomy URL of the metadata standard */
  uri: Scalars['String']['output'];
};

/** A collection of errors related to the MetadataStandard */
export type MetadataStandardErrors = {
  __typename?: 'MetadataStandardErrors';
  description?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  keywords?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  researchDomainIds?: Maybe<Scalars['String']['output']>;
  uri?: Maybe<Scalars['String']['output']>;
};

export type MetadataStandardSearchResults = PaginatedQueryResults & {
  __typename?: 'MetadataStandardSearchResults';
  /** The sortFields that are available for this query (for standard offset pagination only!) */
  availableSortFields?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** The current offset of the results (for standard offset pagination) */
  currentOffset?: Maybe<Scalars['Int']['output']>;
  /** Whether or not there is a next page */
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not there is a previous page */
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  /** The TemplateSearchResults that match the search criteria */
  items?: Maybe<Array<Maybe<MetadataStandard>>>;
  /** The number of items returned */
  limit?: Maybe<Scalars['Int']['output']>;
  /** The cursor to use for the next page of results (for infinite scroll/load more) */
  nextCursor?: Maybe<Scalars['String']['output']>;
  /** The total number of possible items */
  totalCount?: Maybe<Scalars['Int']['output']>;
};

/** Direction to move a custom question relative to the pinned question */
export type MoveCustomQuestionDirection =
  /** Move the question below the pinned question */
  | 'DOWN'
  /** Move the question above the pinned question */
  | 'UP';

/** Move a custom question to a different position within the section (null means move to the top of the section) */
export type MoveCustomQuestionInput = {
  /** the id of the custom question to move */
  customQuestionId: Scalars['Int']['input'];
  /** Direction to move the question relative to the pinnedQuestion (UP or DOWN) */
  direction: MoveCustomQuestionDirection;
  /** The identifier of the question this new custom question should appear after (null means it is the first question in the section) */
  pinnedQuestionId?: InputMaybe<Scalars['Int']['input']>;
  /** The type of the question this new custom question should appear after (null means it is the first question in the section) */
  pinnedQuestionType?: InputMaybe<CustomizableObjectOwnership>;
  /** The identifier of the section this new custom question should appear within */
  sectionId: Scalars['Int']['input'];
  /** The type of the section this new custom question should appear within */
  sectionType: CustomizableObjectOwnership;
};

/** Move a custom section to a different position in the template (null means move to the top of the template) */
export type MoveCustomSectionInput = {
  /** the id of the custom section to move */
  customSectionId: Scalars['Int']['input'];
  /** The id of the section this CustomSection will be pinned to (null means it is the first section in the template) */
  newSectionId?: InputMaybe<Scalars['Int']['input']>;
  /** The type of the section (BASE: VersionedSection, CUSTOM: CustomSection) this CustomSection will be pinned to (null means it is the first section in the template) */
  newSectionType?: InputMaybe<CustomizableObjectOwnership>;
};

export type Mutation = {
  __typename?: 'Mutation';
  _empty?: Maybe<Scalars['String']['output']>;
  /** Reactivate the specified user Account (Admin only) */
  activateUser?: Maybe<User>;
  /** Create a new Affiliation */
  addAffiliation?: Maybe<Affiliation>;
  /** Assign an alternate identifier to the plan */
  addAlternateIdentifierToPlan?: Maybe<AlternateIdentifier>;
  /** Answer a question */
  addAnswer?: Maybe<Answer>;
  /** Add comment for an answer  */
  addAnswerComment?: Maybe<AnswerComment>;
  /** Add a custom question to a funder section */
  addCustomQuestion: CustomQuestion;
  /** Add a custom section to a funder template */
  addCustomSection: CustomSection;
  /** Create an entire plan (and project if applicable) in one shot */
  addEntirePlan?: Maybe<Plan>;
  /** Add feedback comment for an answer within a round of feedback */
  addFeedbackComment?: Maybe<PlanFeedbackComment>;
  /** Create a new Guidance item */
  addGuidance: Guidance;
  /** Create a new GuidanceGroup */
  addGuidanceGroup: GuidanceGroup;
  /** Add a new License (don't make the URI up! should resolve to an taxonomy HTML/JSON representation of the object) */
  addLicense?: Maybe<License>;
  /** Add a new member role (URL and label must be unique!) */
  addMemberRole?: Maybe<MemberRole>;
  /** Add a new MetadataStandard */
  addMetadataStandard?: Maybe<MetadataStandard>;
  /** Create a plan */
  addPlan?: Maybe<Plan>;
  /** Add Funding information to a Plan */
  addPlanFunding?: Maybe<Plan>;
  /** Add Plan Guidance affiliation for current user */
  addPlanGuidance: PlanGuidance;
  /** Add a Member to a Plan */
  addPlanMember?: Maybe<PlanMember>;
  /** Create a project */
  addProject?: Maybe<Project>;
  /** Add a collaborator to a Plan */
  addProjectCollaborator?: Maybe<ProjectCollaborator>;
  /** Add Funding information to a research project */
  addProjectFunding?: Maybe<ProjectFunding>;
  /** Add a Member to a research project */
  addProjectMember?: Maybe<ProjectMember>;
  /** Create a new Question */
  addQuestion: Question;
  /** Add custom guidance and sample answer to a funder question */
  addQuestionCustomization: QuestionCustomization;
  /** Add a related work manually, by specifying all work details */
  addRelatedWorkManual?: Maybe<RelatedWorkSearchResult>;
  /** Add a new Repository */
  addRepository?: Maybe<CustomRepository>;
  /** Add a new research output type (name must be unique!) */
  addResearchOutputType?: Maybe<ResearchOutputType>;
  /** Create a new Section. Leave the 'copyFromVersionedSectionId' blank to create a new section from scratch */
  addSection: Section;
  /** Add custom guidance to a funder section */
  addSectionCustomization: SectionCustomization;
  /** Add a new tag to available list of tags */
  addTag?: Maybe<Tag>;
  /** Create a new Template. Leave the 'copyFromTemplateId' blank to create a new template from scratch */
  addTemplate?: Maybe<Template>;
  /** Add a collaborator to a Template */
  addTemplateCollaborator?: Maybe<TemplateCollaborator>;
  /** Add a new customization to a funder template (user must be an Admin) */
  addTemplateCustomization: TemplateCustomizationOverview;
  /** Add a funder or sample plan link to a Template (user must be an Admin with access to the Template, and the Template must be owned by a funder) */
  addTemplateLink?: Maybe<TemplateLink>;
  /** Add an email address for the current user */
  addUserEmail?: Maybe<UserEmail>;
  /** Archive a plan */
  archivePlan?: Maybe<Plan>;
  /** Download the plan */
  archiveProject?: Maybe<Project>;
  /** Archive a Template (unpublishes any associated PublishedTemplate */
  archiveTemplate?: Maybe<Template>;
  /** Archive the specified user and anonymize their data (Admin only) */
  archiveUser?: Maybe<User>;
  /** Mark the feedback round as complete */
  completeFeedback?: Maybe<PlanFeedback>;
  /** Publish the template or save as a draft */
  createTemplateVersion?: Maybe<Template>;
  /** Deactivate the specified user Account (Admin only) */
  deactivateUser?: Maybe<User>;
  /** Disconnect the current user from their ORCID */
  disconnectOrcid?: Maybe<User>;
  /** Disconnect the current user from their affiliation's SSO */
  disconnectSSO?: Maybe<User>;
  /** Finalizes the upload of an affiliation logo to the CloudFront CDN S3 bucket. The logoName should equal the 'key' from the fields returned by the generateLogoUploadURL mutation. */
  finalizeLogoUpload: Affiliation;
  /** Generate a presigned URL to upload an affiliation logo to the CloudFront CDN S3 bucket. The URL and fields returned are used to upload the logo to S3. */
  generateLogoUploadURL?: Maybe<AffiliationLogoUpload>;
  /** The custom guidance for the custom section */
  guidance?: Maybe<Scalars['String']['output']>;
  /** The introduction to the custom section */
  introduction?: Maybe<Scalars['String']['output']>;
  /** Designates the specified Template as the default (SuperAdmin only) */
  markAsDefaultTemplate?: Maybe<Template>;
  /** Mark a notification as read */
  markNotificationAsRead: Scalars['Boolean']['output'];
  /** Mark a notification as unread */
  markNotificationAsUnRead: Scalars['Boolean']['output'];
  /** Merge two licenses */
  mergeLicenses?: Maybe<License>;
  /** Merge two metadata standards */
  mergeMetadataStandards?: Maybe<MetadataStandard>;
  /** Merge two repositories */
  mergeRepositories?: Maybe<CustomRepository>;
  /** Merge the 2 user accounts (Admin only) */
  mergeUsers?: Maybe<User>;
  /** Move a custom question to a different position within the section (null means move to the top of the section) */
  moveCustomQuestion: CustomQuestion;
  /** Move a custom section to a different position in the template (null means move to the top of the template) */
  moveCustomSection: CustomSection;
  /** The custom section name */
  name: Scalars['String']['output'];
  /** Import a project from an external source */
  projectImport?: Maybe<Project>;
  /** Publish a GuidanceGroup (creates a VersionedGuidanceGroup snapshot) */
  publishGuidanceGroup: GuidanceGroup;
  /** Publish a plan (changes status to PUBLISHED) */
  publishPlan?: Maybe<Plan>;
  /** Publish a customization (user must be an Admin) */
  publishTemplateCustomization: TemplateCustomizationOverview;
  /** Delete an Affiliation (only applicable to AffiliationProvenance == DMPTOOL) */
  removeAffiliation?: Maybe<Affiliation>;
  /** Assign an alternate identifier to the plan */
  removeAlternateIdentifierFromPlan?: Maybe<AlternateIdentifier>;
  /** Remove answer comment */
  removeAnswerComment?: Maybe<AnswerComment>;
  /** Remove a custom question */
  removeCustomQuestion: CustomQuestion;
  /** Remove a custom section */
  removeCustomSection: CustomSection;
  /** Delete/tomb-stone an entire plan (and project if applicable) in one shot */
  removeEntirePlanByDMPId?: Maybe<Scalars['Boolean']['output']>;
  /** Remove feedback comment for an answer within a round of feedback */
  removeFeedbackComment?: Maybe<PlanFeedbackComment>;
  /** Delete a Guidance item */
  removeGuidance: Guidance;
  /** Delete a GuidanceGroup */
  removeGuidanceGroup: GuidanceGroup;
  /** Delete a License */
  removeLicense?: Maybe<License>;
  /** Delete the member role */
  removeMemberRole?: Maybe<MemberRole>;
  /** Delete a MetadataStandard */
  removeMetadataStandard?: Maybe<MetadataStandard>;
  /** Remove a Funding from a Plan */
  removePlanFunding?: Maybe<PlanFunding>;
  /** Remove Plan Guidance affiliation for current user */
  removePlanGuidance?: Maybe<PlanGuidance>;
  /** Remove a PlanMember from a Plan */
  removePlanMember?: Maybe<PlanMember>;
  /** Remove a ProjectCollaborator from a Plan */
  removeProjectCollaborator?: Maybe<ProjectCollaborator>;
  /** Remove Funding from the research project */
  removeProjectFunding?: Maybe<ProjectFunding>;
  /** Remove a research project Member */
  removeProjectMember?: Maybe<ProjectMember>;
  /** Delete a Question */
  removeQuestion?: Maybe<Question>;
  /** Remove custom guidance and sample answer from a funder question */
  removeQuestionCustomization: QuestionCustomization;
  /** Remove all display logic (all groups and their conditions) for a question */
  removeQuestionDisplayLogic: Scalars['Boolean']['output'];
  /** Delete a Repository */
  removeRepository?: Maybe<CustomRepository>;
  /** Delete the research output type */
  removeResearchOutputType?: Maybe<ResearchOutputType>;
  /** Delete a section */
  removeSection: Section;
  /** Remove custom guidance from a funder section */
  removeSectionCustomization: SectionCustomization;
  /** Delete a tag */
  removeTag?: Maybe<Tag>;
  /** Remove a TemplateCollaborator from a Template */
  removeTemplateCollaborator?: Maybe<TemplateCollaborator>;
  /** Remove a customization (user must be an Admin) */
  removeTemplateCustomization: TemplateCustomization;
  /** Remove a link from a Template (user must be an Admin with access to the Template) */
  removeTemplateLink?: Maybe<TemplateLink>;
  /** Anonymize the current user's account (essentially deletes their account without orphaning things) */
  removeUser?: Maybe<User>;
  /** Remove an email address from the current user */
  removeUserEmail?: Maybe<UserEmail>;
  /** Request a round of admin feedback */
  requestFeedback?: Maybe<PlanFeedback>;
  /** The requirements for the custom section */
  requirements?: Maybe<Scalars['String']['output']>;
  /** Resend an invite to a ProjectCollaborator */
  resendInviteToProjectCollaborator?: Maybe<ProjectCollaborator>;
  /** Reset the user's password using the reset token */
  resetPassword?: Maybe<Scalars['Boolean']['output']>;
  /**
   * Replace all display logic for a question in one transactional operation:
   * sets the question's action/matchType and replaces its groups/conditions
   * wholesale with the ones provided.
   */
  saveQuestionDisplayLogic: Question;
  /** Send a password reset email to the user */
  sendPasswordResetEmail?: Maybe<Scalars['Boolean']['output']>;
  /** Designate the email as the current user's primary email address */
  setPrimaryUserEmail?: Maybe<Array<Maybe<UserEmail>>>;
  /** Set the user's ORCID */
  setUserOrcid?: Maybe<User>;
  /** Submit a contact us form — sends an email to the help desk */
  submitContactForm: Scalars['Boolean']['output'];
  /** Initialize a PLanVersion record in the DynamoDB for all Plans that do not have one */
  superSyncPlanMaDMP: Scalars['Boolean']['output'];
  /** Unpublish a GuidanceGroup (sets active flag to false on current version) */
  unpublishGuidanceGroup: GuidanceGroup;
  /** Unpublish a customization (user must be an Admin) */
  unpublishTemplateCustomization: TemplateCustomizationOverview;
  /** Update an Affiliation */
  updateAffiliation?: Maybe<Affiliation>;
  /** Edit an answer */
  updateAnswer?: Maybe<Answer>;
  /** Update comment for an answer  */
  updateAnswerComment?: Maybe<AnswerComment>;
  /** Update a custom question */
  updateCustomQuestion: CustomQuestion;
  /** Update a custom section */
  updateCustomSection: CustomSection;
  /** Replace an entire plan (and update components of the project) in one shot */
  updateEntirePlan?: Maybe<Plan>;
  /** Update feedback comment for an answer within a round of feedback */
  updateFeedbackComment?: Maybe<PlanFeedbackComment>;
  /** Update an existing Guidance item */
  updateGuidance: Guidance;
  /** Update an existing GuidanceGroup */
  updateGuidanceGroup: GuidanceGroup;
  /** Update a License record */
  updateLicense?: Maybe<License>;
  /** Update the member role */
  updateMemberRole?: Maybe<MemberRole>;
  /** Update a MetadataStandard record */
  updateMetadataStandard?: Maybe<MetadataStandard>;
  /** Update a plan */
  updatePlan?: Maybe<Plan>;
  /** Mark plan as featured/unfeatured */
  updatePlanFeatured?: Maybe<Plan>;
  /** Update multiple Plan Fundings passing in an array of projectFundingIds */
  updatePlanFunding?: Maybe<Array<Maybe<PlanFunding>>>;
  /** Chnage a Member's accessLevel on a Plan */
  updatePlanMember?: Maybe<PlanMember>;
  /** Change the plan's status */
  updatePlanStatus?: Maybe<Plan>;
  /** Change the plan's title */
  updatePlanTitle?: Maybe<Plan>;
  /** Edit a project */
  updateProject?: Maybe<Project>;
  /** Change a collaborator's accessLevel on a Plan */
  updateProjectCollaborator?: Maybe<ProjectCollaborator>;
  /** Update Funding information on the research project */
  updateProjectFunding?: Maybe<ProjectFunding>;
  /** Update a Member on the research project */
  updateProjectMember?: Maybe<ProjectMember>;
  /** Update a Question */
  updateQuestion: Question;
  /** Update custom guidance and sample answer for a funder question */
  updateQuestionCustomization: QuestionCustomization;
  /** Change the question's display order */
  updateQuestionDisplayOrder: ReorderQuestionsResult;
  /** Update the status of a related work */
  updateRelatedWorkStatus?: Maybe<RelatedWorkSearchResult>;
  /** Update a Repository record */
  updateRepository?: Maybe<CustomRepository>;
  /** Update the research output type */
  updateResearchOutputType?: Maybe<ResearchOutputType>;
  /** Update a Section */
  updateSection: Section;
  /** Update custom guidance on a funder section */
  updateSectionCustomization: SectionCustomization;
  /** Change the section's display order */
  updateSectionDisplayOrder: ReorderSectionsResult;
  /** Update a tag */
  updateTag?: Maybe<Tag>;
  /** Update a Template */
  updateTemplate?: Maybe<Template>;
  /** Update a customization (user must be an Admin) */
  updateTemplateCustomization: TemplateCustomizationOverview;
  /** Update the URL and/or text of a Template link (user must be an Admin with access to the Template, and the Template must be owned by a funder) */
  updateTemplateLink?: Maybe<TemplateLink>;
  /** Update the specified user's information (SuperAdmin only) */
  updateUserInfo?: Maybe<User>;
  /** Update the current user's email notifications */
  updateUserNotifications?: Maybe<User>;
  /** Update the current user's information */
  updateUserProfile?: Maybe<User>;
  /**  Update the specified user's role (SuperAdmin and Admin only) */
  updateUserRole?: Maybe<User>;
  /** Upload a plan */
  uploadPlan?: Maybe<Plan>;
  /** Insert or update a related work, the work is looked up in OpenSearch and details added */
  upsertRelatedWork?: Maybe<RelatedWorkSearchResult>;
};


export type MutationActivateUserArgs = {
  userId: Scalars['Int']['input'];
};


export type MutationAddAffiliationArgs = {
  input: AffiliationInput;
};


export type MutationAddAlternateIdentifierToPlanArgs = {
  alternateIdentifier: Scalars['String']['input'];
  planId: Scalars['Int']['input'];
};


export type MutationAddAnswerArgs = {
  json?: InputMaybe<Scalars['String']['input']>;
  planId: Scalars['Int']['input'];
  versionedCustomQuestionId?: InputMaybe<Scalars['Int']['input']>;
  versionedCustomSectionId?: InputMaybe<Scalars['Int']['input']>;
  versionedQuestionId?: InputMaybe<Scalars['Int']['input']>;
  versionedSectionId?: InputMaybe<Scalars['Int']['input']>;
};


export type MutationAddAnswerCommentArgs = {
  answerId: Scalars['Int']['input'];
  commentText: Scalars['String']['input'];
};


export type MutationAddCustomQuestionArgs = {
  input: AddCustomQuestionInput;
};


export type MutationAddCustomSectionArgs = {
  input: AddCustomSectionInput;
};


export type MutationAddEntirePlanArgs = {
  input: AddEntirePlanInput;
};


export type MutationAddFeedbackCommentArgs = {
  answerId: Scalars['Int']['input'];
  commentText: Scalars['String']['input'];
  planFeedbackId: Scalars['Int']['input'];
  planId: Scalars['Int']['input'];
};


export type MutationAddGuidanceArgs = {
  input: AddGuidanceInput;
};


export type MutationAddGuidanceGroupArgs = {
  input: AddGuidanceGroupInput;
};


export type MutationAddLicenseArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  recommended?: InputMaybe<Scalars['Boolean']['input']>;
  uri?: InputMaybe<Scalars['String']['input']>;
};


export type MutationAddMemberRoleArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  displayOrder: Scalars['Int']['input'];
  label: Scalars['String']['input'];
  url: Scalars['URL']['input'];
};


export type MutationAddMetadataStandardArgs = {
  input: AddMetadataStandardInput;
};


export type MutationAddPlanArgs = {
  projectId: Scalars['Int']['input'];
  versionedTemplateId: Scalars['Int']['input'];
};


export type MutationAddPlanFundingArgs = {
  planId: Scalars['Int']['input'];
  projectFundingIds: Array<Scalars['Int']['input']>;
};


export type MutationAddPlanGuidanceArgs = {
  affiliationId: Scalars['String']['input'];
  planId: Scalars['Int']['input'];
};


export type MutationAddPlanMemberArgs = {
  planId: Scalars['Int']['input'];
  projectMemberId: Scalars['Int']['input'];
  roleIds?: InputMaybe<Array<Scalars['Int']['input']>>;
};


export type MutationAddProjectArgs = {
  isTestProject?: InputMaybe<Scalars['Boolean']['input']>;
  title: Scalars['String']['input'];
};


export type MutationAddProjectCollaboratorArgs = {
  accessLevel?: InputMaybe<ProjectCollaboratorAccessLevel>;
  email: Scalars['String']['input'];
  projectId: Scalars['Int']['input'];
};


export type MutationAddProjectFundingArgs = {
  input: AddProjectFundingInput;
};


export type MutationAddProjectMemberArgs = {
  input: AddProjectMemberInput;
};


export type MutationAddQuestionArgs = {
  input: AddQuestionInput;
};


export type MutationAddQuestionCustomizationArgs = {
  input: AddQuestionCustomizationInput;
};


export type MutationAddRelatedWorkManualArgs = {
  input: AddRelatedWorkManualInput;
};


export type MutationAddRepositoryArgs = {
  input?: InputMaybe<AddRepositoryInput>;
};


export type MutationAddResearchOutputTypeArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationAddSectionArgs = {
  input: AddSectionInput;
};


export type MutationAddSectionCustomizationArgs = {
  input: AddSectionCustomizationInput;
};


export type MutationAddTagArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};


export type MutationAddTemplateArgs = {
  copyFromTemplateId?: InputMaybe<Scalars['Int']['input']>;
  copyFromVersionedTemplateId?: InputMaybe<Scalars['Int']['input']>;
  name: Scalars['String']['input'];
};


export type MutationAddTemplateCollaboratorArgs = {
  email: Scalars['String']['input'];
  templateId: Scalars['Int']['input'];
};


export type MutationAddTemplateCustomizationArgs = {
  input: AddTemplateCustomizationInput;
};


export type MutationAddTemplateLinkArgs = {
  linkType: TemplateLinkType;
  templateId: Scalars['Int']['input'];
  text?: InputMaybe<Scalars['String']['input']>;
  url: Scalars['String']['input'];
};


export type MutationAddUserEmailArgs = {
  email: Scalars['String']['input'];
  isPrimary: Scalars['Boolean']['input'];
};


export type MutationArchivePlanArgs = {
  planId: Scalars['Int']['input'];
};


export type MutationArchiveProjectArgs = {
  projectId: Scalars['Int']['input'];
};


export type MutationArchiveTemplateArgs = {
  templateId: Scalars['Int']['input'];
};


export type MutationArchiveUserArgs = {
  userId: Scalars['Int']['input'];
};


export type MutationCompleteFeedbackArgs = {
  planFeedbackId: Scalars['Int']['input'];
  planId: Scalars['Int']['input'];
  sendEmail?: InputMaybe<Scalars['Boolean']['input']>;
  summaryText?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateTemplateVersionArgs = {
  comment?: InputMaybe<Scalars['String']['input']>;
  latestPublishVisibility: TemplateVisibility;
  templateId: Scalars['Int']['input'];
  versionType?: InputMaybe<TemplateVersionType>;
};


export type MutationDeactivateUserArgs = {
  userId: Scalars['Int']['input'];
};


export type MutationFinalizeLogoUploadArgs = {
  affiliationURI: Scalars['String']['input'];
  logoName: Scalars['String']['input'];
};


export type MutationGenerateLogoUploadUrlArgs = {
  affiliationURI: Scalars['String']['input'];
  contentType: Scalars['String']['input'];
  fileName: Scalars['String']['input'];
};


export type MutationMarkAsDefaultTemplateArgs = {
  templateId: Scalars['Int']['input'];
};


export type MutationMarkNotificationAsReadArgs = {
  id: Scalars['Int']['input'];
};


export type MutationMarkNotificationAsUnReadArgs = {
  id: Scalars['Int']['input'];
};


export type MutationMergeLicensesArgs = {
  licenseToKeepId: Scalars['Int']['input'];
  licenseToRemoveId: Scalars['Int']['input'];
};


export type MutationMergeMetadataStandardsArgs = {
  metadataStandardToKeepId: Scalars['Int']['input'];
  metadataStandardToRemoveId: Scalars['Int']['input'];
};


export type MutationMergeRepositoriesArgs = {
  repositoryToKeepId: Scalars['Int']['input'];
  repositoryToRemoveId: Scalars['Int']['input'];
};


export type MutationMergeUsersArgs = {
  userIdToBeMerged: Scalars['Int']['input'];
  userIdToKeep: Scalars['Int']['input'];
};


export type MutationMoveCustomQuestionArgs = {
  input: MoveCustomQuestionInput;
};


export type MutationMoveCustomSectionArgs = {
  input: MoveCustomSectionInput;
};


export type MutationProjectImportArgs = {
  input?: InputMaybe<ProjectImportInput>;
};


export type MutationPublishGuidanceGroupArgs = {
  guidanceGroupId: Scalars['Int']['input'];
};


export type MutationPublishPlanArgs = {
  planId: Scalars['Int']['input'];
  visibility?: InputMaybe<PlanVisibility>;
};


export type MutationPublishTemplateCustomizationArgs = {
  templateCustomizationId: Scalars['Int']['input'];
};


export type MutationRemoveAffiliationArgs = {
  affiliationId: Scalars['Int']['input'];
};


export type MutationRemoveAlternateIdentifierFromPlanArgs = {
  alternateIdentifier: Scalars['String']['input'];
  planId: Scalars['Int']['input'];
};


export type MutationRemoveAnswerCommentArgs = {
  answerCommentId: Scalars['Int']['input'];
  answerId: Scalars['Int']['input'];
};


export type MutationRemoveCustomQuestionArgs = {
  customQuestionId: Scalars['Int']['input'];
};


export type MutationRemoveCustomSectionArgs = {
  customSectionId: Scalars['Int']['input'];
};


export type MutationRemoveEntirePlanByDmpIdArgs = {
  dmpId: Scalars['String']['input'];
};


export type MutationRemoveFeedbackCommentArgs = {
  planFeedbackCommentId: Scalars['Int']['input'];
  planId: Scalars['Int']['input'];
};


export type MutationRemoveGuidanceArgs = {
  guidanceId: Scalars['Int']['input'];
};


export type MutationRemoveGuidanceGroupArgs = {
  guidanceGroupId: Scalars['Int']['input'];
};


export type MutationRemoveLicenseArgs = {
  uri: Scalars['String']['input'];
};


export type MutationRemoveMemberRoleArgs = {
  id: Scalars['Int']['input'];
};


export type MutationRemoveMetadataStandardArgs = {
  uri: Scalars['String']['input'];
};


export type MutationRemovePlanFundingArgs = {
  planFundingId: Scalars['Int']['input'];
};


export type MutationRemovePlanGuidanceArgs = {
  affiliationId: Scalars['String']['input'];
  planId: Scalars['Int']['input'];
};


export type MutationRemovePlanMemberArgs = {
  planMemberId: Scalars['Int']['input'];
};


export type MutationRemoveProjectCollaboratorArgs = {
  projectCollaboratorId: Scalars['Int']['input'];
};


export type MutationRemoveProjectFundingArgs = {
  projectFundingId: Scalars['Int']['input'];
};


export type MutationRemoveProjectMemberArgs = {
  projectMemberId: Scalars['Int']['input'];
};


export type MutationRemoveQuestionArgs = {
  questionId: Scalars['Int']['input'];
};


export type MutationRemoveQuestionCustomizationArgs = {
  questionCustomizationId: Scalars['Int']['input'];
};


export type MutationRemoveQuestionDisplayLogicArgs = {
  questionId: Scalars['Int']['input'];
};


export type MutationRemoveRepositoryArgs = {
  repositoryId: Scalars['Int']['input'];
};


export type MutationRemoveResearchOutputTypeArgs = {
  id: Scalars['Int']['input'];
};


export type MutationRemoveSectionArgs = {
  sectionId: Scalars['Int']['input'];
};


export type MutationRemoveSectionCustomizationArgs = {
  sectionCustomizationId: Scalars['Int']['input'];
};


export type MutationRemoveTagArgs = {
  tagId: Scalars['Int']['input'];
};


export type MutationRemoveTemplateCollaboratorArgs = {
  email: Scalars['String']['input'];
  templateId: Scalars['Int']['input'];
};


export type MutationRemoveTemplateCustomizationArgs = {
  templateCustomizationId: Scalars['Int']['input'];
};


export type MutationRemoveTemplateLinkArgs = {
  templateLinkId: Scalars['Int']['input'];
};


export type MutationRemoveUserEmailArgs = {
  email: Scalars['String']['input'];
};


export type MutationRequestFeedbackArgs = {
  messageToOrg?: InputMaybe<Scalars['String']['input']>;
  planId: Scalars['Int']['input'];
};


export type MutationResendInviteToProjectCollaboratorArgs = {
  projectCollaboratorId: Scalars['Int']['input'];
};


export type MutationResetPasswordArgs = {
  newPassword: Scalars['String']['input'];
  token: Scalars['String']['input'];
};


export type MutationSaveQuestionDisplayLogicArgs = {
  input: SaveQuestionDisplayLogicInput;
};


export type MutationSendPasswordResetEmailArgs = {
  email: Scalars['String']['input'];
};


export type MutationSetPrimaryUserEmailArgs = {
  email: Scalars['String']['input'];
};


export type MutationSetUserOrcidArgs = {
  orcid: Scalars['String']['input'];
};


export type MutationSubmitContactFormArgs = {
  input: ContactFormInput;
};


export type MutationSuperSyncPlanMaDmpArgs = {
  planId: Scalars['Int']['input'];
};


export type MutationUnpublishGuidanceGroupArgs = {
  guidanceGroupId: Scalars['Int']['input'];
};


export type MutationUnpublishTemplateCustomizationArgs = {
  templateCustomizationId: Scalars['Int']['input'];
};


export type MutationUpdateAffiliationArgs = {
  input: AffiliationInput;
};


export type MutationUpdateAnswerArgs = {
  answerId: Scalars['Int']['input'];
  json?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateAnswerCommentArgs = {
  answerCommentId: Scalars['Int']['input'];
  answerId: Scalars['Int']['input'];
  commentText: Scalars['String']['input'];
};


export type MutationUpdateCustomQuestionArgs = {
  input: UpdateCustomQuestionInput;
};


export type MutationUpdateCustomSectionArgs = {
  input: UpdateCustomSectionInput;
};


export type MutationUpdateEntirePlanArgs = {
  input: UpdateEntirePlanInput;
};


export type MutationUpdateFeedbackCommentArgs = {
  commentText: Scalars['String']['input'];
  planFeedbackCommentId: Scalars['Int']['input'];
  planId: Scalars['Int']['input'];
};


export type MutationUpdateGuidanceArgs = {
  input: UpdateGuidanceInput;
};


export type MutationUpdateGuidanceGroupArgs = {
  input: UpdateGuidanceGroupInput;
};


export type MutationUpdateLicenseArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  recommended?: InputMaybe<Scalars['Boolean']['input']>;
  uri: Scalars['String']['input'];
};


export type MutationUpdateMemberRoleArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  displayOrder: Scalars['Int']['input'];
  id: Scalars['Int']['input'];
  label: Scalars['String']['input'];
  url: Scalars['URL']['input'];
};


export type MutationUpdateMetadataStandardArgs = {
  input: UpdateMetadataStandardInput;
};


export type MutationUpdatePlanArgs = {
  input: UpdatePlanInput;
};


export type MutationUpdatePlanFeaturedArgs = {
  featured: Scalars['Boolean']['input'];
  planId: Scalars['Int']['input'];
};


export type MutationUpdatePlanFundingArgs = {
  planId: Scalars['Int']['input'];
  projectFundingIds: Array<Scalars['Int']['input']>;
};


export type MutationUpdatePlanMemberArgs = {
  isPrimaryContact?: InputMaybe<Scalars['Boolean']['input']>;
  memberRoleIds?: InputMaybe<Array<Scalars['Int']['input']>>;
  planId: Scalars['Int']['input'];
  planMemberId: Scalars['Int']['input'];
};


export type MutationUpdatePlanStatusArgs = {
  planId: Scalars['Int']['input'];
  status: PlanStatus;
};


export type MutationUpdatePlanTitleArgs = {
  planId: Scalars['Int']['input'];
  title: Scalars['String']['input'];
};


export type MutationUpdateProjectArgs = {
  input?: InputMaybe<UpdateProjectInput>;
};


export type MutationUpdateProjectCollaboratorArgs = {
  accessLevel: ProjectCollaboratorAccessLevel;
  projectCollaboratorId: Scalars['Int']['input'];
};


export type MutationUpdateProjectFundingArgs = {
  input: UpdateProjectFundingInput;
};


export type MutationUpdateProjectMemberArgs = {
  input: UpdateProjectMemberInput;
};


export type MutationUpdateQuestionArgs = {
  input: UpdateQuestionInput;
};


export type MutationUpdateQuestionCustomizationArgs = {
  input: UpdateQuestionCustomizationInput;
};


export type MutationUpdateQuestionDisplayOrderArgs = {
  newDisplayOrder: Scalars['Int']['input'];
  questionId: Scalars['Int']['input'];
};


export type MutationUpdateRelatedWorkStatusArgs = {
  input: UpdateRelatedWorkStatusInput;
};


export type MutationUpdateRepositoryArgs = {
  input?: InputMaybe<UpdateRepositoryInput>;
};


export type MutationUpdateResearchOutputTypeArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['Int']['input'];
  name: Scalars['String']['input'];
};


export type MutationUpdateSectionArgs = {
  input: UpdateSectionInput;
};


export type MutationUpdateSectionCustomizationArgs = {
  input: UpdateSectionCustomizationInput;
};


export type MutationUpdateSectionDisplayOrderArgs = {
  newDisplayOrder: Scalars['Int']['input'];
  sectionId: Scalars['Int']['input'];
};


export type MutationUpdateTagArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  tagId: Scalars['Int']['input'];
};


export type MutationUpdateTemplateArgs = {
  bestPractice?: InputMaybe<Scalars['Boolean']['input']>;
  name: Scalars['String']['input'];
  templateId: Scalars['Int']['input'];
};


export type MutationUpdateTemplateCustomizationArgs = {
  input: UpdateTemplateCustomizationInput;
};


export type MutationUpdateTemplateLinkArgs = {
  templateLinkId: Scalars['Int']['input'];
  text?: InputMaybe<Scalars['String']['input']>;
  url: Scalars['String']['input'];
};


export type MutationUpdateUserInfoArgs = {
  input: UpdateUserInfoInput;
};


export type MutationUpdateUserNotificationsArgs = {
  input: UpdateUserNotificationsInput;
};


export type MutationUpdateUserProfileArgs = {
  input: UpdateUserProfileInput;
};


export type MutationUpdateUserRoleArgs = {
  input: UpdateUserRoleInput;
};


export type MutationUploadPlanArgs = {
  fileContent?: InputMaybe<Scalars['String']['input']>;
  fileName?: InputMaybe<Scalars['String']['input']>;
  projectId: Scalars['Int']['input'];
};


export type MutationUpsertRelatedWorkArgs = {
  input: UpsertRelatedWorkInput;
};

/** Work metadata returned by the OpenSearch works-index */
export type OpenSearchWork = {
  __typename?: 'OpenSearchWork';
  /** The abstract of the work */
  abstractText?: Maybe<Scalars['String']['output']>;
  /** The authors of the work */
  authors: Array<Author>;
  /** The awards that funded the work */
  awards: Array<Award>;
  /** The DOI of the work */
  doi: Scalars['String']['output'];
  /** The funders of the work */
  funders: Array<Funder>;
  /** A hash of the content of this version of a work */
  hash: Scalars['MD5']['output'];
  /** The unique institutions of the authors of the work */
  institutions: Array<Institution>;
  /** The date that the work was published YYYY-MM-DD */
  publicationDate?: Maybe<Scalars['String']['output']>;
  /** The venue where the work was published, e.g. IEEE Transactions on Software Engineering, Zenodo etc */
  publicationVenue?: Maybe<Scalars['String']['output']>;
  /** The source of the work */
  source: OpenSearchWorkSource;
  /** The title of the work */
  title?: Maybe<Scalars['String']['output']>;
  /** The date that the work was updated YYYY-MM-DD */
  updatedDate?: Maybe<Scalars['String']['output']>;
  /** The type of the work */
  workType: WorkType;
};

export type OpenSearchWorkSource = {
  __typename?: 'OpenSearchWorkSource';
  /** The name of the source where the work was found */
  name: Scalars['String']['output'];
  /** The URL for the source of the work */
  url?: Maybe<Scalars['String']['output']>;
};

export type PaginatedPlanResults = PaginatedQueryResults & {
  __typename?: 'PaginatedPlanResults';
  /** The sortFields that are available for this query (for standard offset pagination only!) */
  availableSortFields?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** The current offset of the results (for standard offset pagination) */
  currentOffset?: Maybe<Scalars['Int']['output']>;
  /** Whether or not there is a next page */
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not there is a previous page */
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  /** The plans that match the search criteria */
  items?: Maybe<Array<Maybe<PlanSearchResult>>>;
  /** The number of items returned */
  limit?: Maybe<Scalars['Int']['output']>;
  /** The cursor to use for the next page of results (for infinite scroll/load more) */
  nextCursor?: Maybe<Scalars['String']['output']>;
  /** The total number of possible items */
  totalCount?: Maybe<Scalars['Int']['output']>;
};

export type PaginatedQueryResults = {
  /** The sortFields that are available for this query (for standard offset pagination only!) */
  availableSortFields?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** The current offset of the results (for standard offset pagination only!) */
  currentOffset?: Maybe<Scalars['Int']['output']>;
  /** Whether or not there is a next page */
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not there is a previous page (standard offset pagination only!) */
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  /** The number of items returned */
  limit?: Maybe<Scalars['Int']['output']>;
  /** The cursor to use for the next page of results (for infinite scroll/load more only!) */
  nextCursor?: Maybe<Scalars['String']['output']>;
  /** The total number of possible items */
  totalCount?: Maybe<Scalars['Int']['output']>;
};

/** Pagination options, either cursor-based (inifite-scroll) or offset-based pagination (standard first, next, etc.) */
export type PaginationOptions = {
  /** Request just the bestPractice templates */
  bestPractice?: InputMaybe<Scalars['Boolean']['input']>;
  /** The cursor to start the pagination from (used for cursor infinite scroll/load more only!) */
  cursor?: InputMaybe<Scalars['String']['input']>;
  /** The number of items to return */
  limit?: InputMaybe<Scalars['Int']['input']>;
  /** The number of items to skip before starting the pagination (used for standard offset pagination only!) */
  offset?: InputMaybe<Scalars['Int']['input']>;
  /** Request templates whose ownerIds match the provided array of ownerURIs */
  selectOwnerURIs?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  /** The sort order (used for standard offset pagination only!) */
  sortDir?: InputMaybe<Scalars['String']['input']>;
  /** The sort field (used for standard offset pagination only!) */
  sortField?: InputMaybe<Scalars['String']['input']>;
  /** The type of pagination to use (cursor or offset) */
  type?: InputMaybe<Scalars['String']['input']>;
};

export type PaginationType =
  /** Cursor-based pagination (infinite scroll/load more) */
  | 'CURSOR'
  /** Standard pagination using offsets (first, next, previous, last) */
  | 'OFFSET';

/** A Data Management Plan (DMP) */
export type Plan = {
  __typename?: 'Plan';
  /** Related works that have been accepted/verified as associated with the plan */
  acceptedWorks?: Maybe<Array<AcceptedWork>>;
  /** The affiliation that owns the plan */
  affiliationId?: Maybe<Scalars['String']['output']>;
  /** Alternate identifiers for the plan */
  alternateIdentifiers?: Maybe<Array<AlternateIdentifier>>;
  /** Answers associated with the plan */
  answers?: Maybe<Array<Answer>>;
  /** The guidance sources available to the Plan */
  availableGuidanceSources?: Maybe<Array<GuidanceSource>>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The DMP ID/DOI for the plan */
  dmpId?: Maybe<Scalars['String']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<PlanErrors>;
  /** Whether or not the plan is featured on the public plans page */
  featured?: Maybe<Scalars['Boolean']['output']>;
  /** Feedback associated with the plan */
  feedback?: Maybe<Array<PlanFeedback>>;
  /** Feedback status */
  feedbackStatus?: Maybe<PlanFeedbackStatus>;
  /** The funding for the plan */
  fundings?: Maybe<Array<PlanFunding>>;
  /** The versionedQuestionIds of the questions hidden by their display logic, based on the plan's saved answers */
  hiddenVersionedQuestionIds?: Maybe<Array<Scalars['Int']['output']>>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The language of the plan */
  languageId?: Maybe<Scalars['String']['output']>;
  /** The members for the plan */
  members?: Maybe<Array<PlanMember>>;
  /** The timestamp when the Object was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The current user's access level for the plan */
  myAccessLevel?: Maybe<ProjectCollaboratorAccessLevel>;
  /** The affiliation that owns the plan */
  owner?: Maybe<Affiliation>;
  /** The user who created the plan */
  planCreator?: Maybe<UserSummary>;
  /** The progress the user has made within the plan */
  progress?: Maybe<PlanProgress>;
  /** The project the plan is associated with */
  project?: Maybe<Project>;
  /** Indicates that the plan is not editable by the user (i.e. readOnly = true means the user cannot edit the plan) */
  readOnly?: Maybe<Scalars['Boolean']['output']>;
  /** The timestamp for when the Plan was registered */
  registered?: Maybe<Scalars['String']['output']>;
  /** The individual who registered the plan */
  registeredById?: Maybe<Scalars['Int']['output']>;
  /** Other works related to this plan's project (e.g. publications, datasets) */
  relatedWorks?: Maybe<Array<RelatedWorkSearchResult>>;
  /** The sections of the plan (full detail for each section) */
  sections?: Maybe<Array<PlanSection>>;
  /** The status/state of the plan */
  status?: Maybe<PlanStatus>;
  /** The title of the plan */
  title?: Maybe<Scalars['String']['output']>;
  /** The section search results (high level progress information for the section) */
  versionedSections?: Maybe<Array<PlanSectionProgress>>;
  /** The template the plan is based on */
  versionedTemplate?: Maybe<VersionedTemplate>;
  /** Prior versions of the plan */
  versions?: Maybe<Array<PlanVersion>>;
  /** The visibility/privacy setting for the plan */
  visibility?: Maybe<PlanVisibility>;
};

export type PlanDownloadFormat =
  | 'CSV'
  | 'DOCX'
  | 'HTML'
  | 'JSON'
  | 'PDF'
  | 'TEXT';

/** The error messages for the plan */
export type PlanErrors = {
  __typename?: 'PlanErrors';
  acceptedWorks?: Maybe<Scalars['String']['output']>;
  alternateIdentifiers?: Maybe<Scalars['String']['output']>;
  dmp_id?: Maybe<Scalars['String']['output']>;
  featured?: Maybe<Scalars['String']['output']>;
  funding?: Maybe<Scalars['String']['output']>;
  general?: Maybe<Scalars['String']['output']>;
  languageId?: Maybe<Scalars['String']['output']>;
  members?: Maybe<Scalars['String']['output']>;
  projectId?: Maybe<Scalars['String']['output']>;
  registered?: Maybe<Scalars['String']['output']>;
  registeredById?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  versionedTemplateId?: Maybe<Scalars['String']['output']>;
  visibility?: Maybe<Scalars['String']['output']>;
};

/** A round of administrative feedback for a Data Managament Plan (DMP) */
export type PlanFeedback = {
  __typename?: 'PlanFeedback';
  /** The timestamp that the feedback was marked as complete */
  completed?: Maybe<Scalars['String']['output']>;
  /** The admin who completed the feedback round */
  completedBy?: Maybe<UserSummary>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<PlanFeedbackErrors>;
  /** The specific contextual commentary */
  feedbackComments?: Maybe<Array<PlanFeedbackComment>>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Message user sent to org when requesting feedback, which can be NULL */
  messageToOrg?: Maybe<Scalars['String']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The plan the user wants feedback on */
  plan?: Maybe<Plan>;
  /** The timestamp of when the user requested the feedback */
  requested?: Maybe<Scalars['String']['output']>;
  /** The user who requested the round of feedback */
  requestedBy?: Maybe<UserSummary>;
  /** An overall summary that can be sent to the user upon completion */
  summaryText?: Maybe<Scalars['String']['output']>;
};

export type PlanFeedbackComment = {
  __typename?: 'PlanFeedbackComment';
  /** The round of plan feedback the comment belongs to */
  PlanFeedback?: Maybe<PlanFeedback>;
  /** The answerId the comment is related to */
  answerId?: Maybe<Scalars['Int']['output']>;
  /** The comment */
  commentText?: Maybe<Scalars['String']['output']>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<PlanFeedbackCommentErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** User who made the comment */
  user?: Maybe<UserSummary>;
};

/** A collection of errors related to the PlanFeedbackComment */
export type PlanFeedbackCommentErrors = {
  __typename?: 'PlanFeedbackCommentErrors';
  answer?: Maybe<Scalars['String']['output']>;
  comment?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  planFeedback?: Maybe<Scalars['String']['output']>;
};

/** A collection of errors related to the PlanFeedback */
export type PlanFeedbackErrors = {
  __typename?: 'PlanFeedbackErrors';
  completedById?: Maybe<Scalars['String']['output']>;
  feedbackComments?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  planId?: Maybe<Scalars['String']['output']>;
  requestedById?: Maybe<Scalars['String']['output']>;
  summaryText?: Maybe<Scalars['String']['output']>;
};

/** Info on the Plan Feedback Status */
export type PlanFeedbackStatus = {
  __typename?: 'PlanFeedbackStatus';
  /** The id of the feedback request if it exists */
  id?: Maybe<Scalars['Int']['output']>;
  /** The status of the plan feedback (NONE, REQUESTED, COMPLETED) */
  status?: Maybe<PlanFeedbackStatusEnum>;
};

export type PlanFeedbackStatusEnum =
  | 'COMPLETED'
  | 'NONE'
  | 'REQUESTED';

/** Funding associated with a plan */
export type PlanFunding = {
  __typename?: 'PlanFunding';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<PlanFundingErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The plan that is seeking (or has aquired) funding */
  plan?: Maybe<Plan>;
  /** The project funder */
  projectFunding?: Maybe<ProjectFunding>;
};

/** A collection of errors related to the PlanFunding */
export type PlanFundingErrors = {
  __typename?: 'PlanFundingErrors';
  ProjectFundingId?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  planId?: Maybe<Scalars['String']['output']>;
};

/** Guidance items for a plan and user */
export type PlanGuidance = {
  __typename?: 'PlanGuidance';
  /** The affiliation the guidance is associated with */
  affiliation?: Maybe<Affiliation>;
  /** The id of the affiliation who has the guidance */
  affiliationId: Scalars['String']['output'];
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<PlanGuidanceErrors>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The plan the guidance is associated with */
  plan?: Maybe<Plan>;
  /** The id of the plan */
  planId: Scalars['Int']['output'];
  /** The user who selected the guidance */
  user?: Maybe<UserSummary>;
  /** The id of the user in the plan who selected the guidance */
  userId: Scalars['Int']['output'];
};

/** A collection of errors related to PlanGuidance */
export type PlanGuidanceErrors = {
  __typename?: 'PlanGuidanceErrors';
  affiliationId?: Maybe<Scalars['String']['output']>;
  /** General error messages */
  general?: Maybe<Scalars['String']['output']>;
  planId?: Maybe<Scalars['String']['output']>;
  userId?: Maybe<Scalars['String']['output']>;
};

/** A plan index result is a summary of a plan's data for use in search results */
export type PlanIndexResult = {
  __typename?: 'PlanIndexResult';
  affiliationId?: Maybe<Scalars['String']['output']>;
  created?: Maybe<Scalars['String']['output']>;
  dmpId?: Maybe<Scalars['String']['output']>;
  language?: Maybe<Scalars['String']['output']>;
  modified?: Maybe<Scalars['String']['output']>;
  planId?: Maybe<Scalars['Int']['output']>;
  projectId?: Maybe<Scalars['Int']['output']>;
  projectTitle?: Maybe<Scalars['String']['output']>;
  registered?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  visibility?: Maybe<Scalars['String']['output']>;
};

/** A Member associated with a plan */
export type PlanMember = {
  __typename?: 'PlanMember';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<PlanMemberErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Whether or not the Member the primary contact for the Plan */
  isPrimaryContact?: Maybe<Scalars['Boolean']['output']>;
  /** The roles associated with the Member */
  memberRoles?: Maybe<Array<MemberRole>>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The plan that the Member is associated with */
  plan?: Maybe<Plan>;
  /** The project Member */
  projectMember?: Maybe<ProjectMember>;
};

/** A collection of errors related to the PlanMember */
export type PlanMemberErrors = {
  __typename?: 'PlanMemberErrors';
  /** General error messages such as affiliation already exists */
  general?: Maybe<Scalars['String']['output']>;
  /** The roles associated with the Member */
  memberRoleIds?: Maybe<Scalars['String']['output']>;
  /** The isPrimaryContact flag */
  primaryContact?: Maybe<Scalars['String']['output']>;
  /** The project that the Member is associated with */
  projectId?: Maybe<Scalars['String']['output']>;
  /** The project Member */
  projectMemberId?: Maybe<Scalars['String']['output']>;
};

export type PlanProgress = {
  __typename?: 'PlanProgress';
  /** The total number of questions the user has answered */
  answeredQuestions: Scalars['Int']['output'];
  /** The percentage of questions the user has answered */
  percentComplete: Scalars['Float']['output'];
  /** The total number of questions in the plan */
  totalQuestions: Scalars['Int']['output'];
};

/** The versioned question view required by the EntirePlan type */
export type PlanQuestion = {
  __typename?: 'PlanQuestion';
  /** The answer to the question */
  answer?: Maybe<Answer>;
  /** The unique identifier for the Custom Question (if applicable) */
  customQuestionId?: Maybe<Scalars['Int']['output']>;
  /** The type of action to take when the display logic matches (e.g. show, hide, send email, etc.) */
  displayLogicAction?: Maybe<QuestionConditionActionType>;
  /** Whether ANY or ALL of the groups must match for the display logic to be applied */
  displayLogicMatchType?: Maybe<QuestionConditionMatchType>;
  /** The display order of the VersionedQuestion */
  displayOrder?: Maybe<Scalars['Int']['output']>;
  /** The guidance sources for the versioned question */
  guidanceSources?: Maybe<Array<GuidanceSource>>;
  /** Whether or not the question has been answered */
  hasAnswer?: Maybe<Scalars['Boolean']['output']>;
  /** Whether the question is hidden by its display logic, based on the plan's saved answers */
  isHidden?: Maybe<Scalars['Boolean']['output']>;
  /** The JSON representation of the question type */
  json?: Maybe<Scalars['String']['output']>;
  /** This will be used as a sort of title for the Question */
  questionText?: Maybe<Scalars['String']['output']>;
  /** The type of question (customization or template question) */
  questionType: Scalars['String']['output'];
  /** To indicate whether the question is required to be completed */
  required?: Maybe<Scalars['Boolean']['output']>;
  /** Requirements associated with the Question */
  requirementText?: Maybe<Scalars['String']['output']>;
  /** Whether or not the sample text should be used as the default answer for this question */
  useSampleTextAsDefault?: Maybe<Scalars['Boolean']['output']>;
  /** The unique identifier for the Template Question (if applicable) */
  versionedQuestionId?: Maybe<Scalars['Int']['output']>;
};

/** The options for searching/filtering/sorting plans */
export type PlanSearchOptions = {
  affiliationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  alternateIdentifier?: InputMaybe<Array<Scalars['String']['input']>>;
  contactIds?: InputMaybe<Array<Scalars['String']['input']>>;
  contributorIds?: InputMaybe<Array<Scalars['String']['input']>>;
  count?: InputMaybe<Scalars['Int']['input']>;
  createdAfter?: InputMaybe<Scalars['String']['input']>;
  createdBefore?: InputMaybe<Scalars['String']['input']>;
  datasetIds?: InputMaybe<Array<Scalars['String']['input']>>;
  datasetPersonalData?: InputMaybe<Array<Scalars['String']['input']>>;
  datasetSensitiveData?: InputMaybe<Array<Scalars['String']['input']>>;
  distributionDataAccess?: InputMaybe<Array<Scalars['String']['input']>>;
  distributionFormats?: InputMaybe<Array<Scalars['String']['input']>>;
  dmpIds?: InputMaybe<Array<Scalars['String']['input']>>;
  ethicalIssuesExist?: InputMaybe<Array<Scalars['String']['input']>>;
  funderIds?: InputMaybe<Array<Scalars['String']['input']>>;
  fundingStatus?: InputMaybe<Array<Scalars['String']['input']>>;
  grantIds?: InputMaybe<Array<Scalars['String']['input']>>;
  hostIds?: InputMaybe<Array<Scalars['String']['input']>>;
  hostTitles?: InputMaybe<Array<Scalars['String']['input']>>;
  languages?: InputMaybe<Array<Scalars['String']['input']>>;
  licenseRefs?: InputMaybe<Array<Scalars['String']['input']>>;
  metadataStandardIds?: InputMaybe<Array<Scalars['String']['input']>>;
  modifiedAfter?: InputMaybe<Scalars['String']['input']>;
  modifiedBefore?: InputMaybe<Scalars['String']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  query?: InputMaybe<Array<Scalars['String']['input']>>;
  scope?: InputMaybe<PlanSearchScope>;
  sort?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type PlanSearchResult = {
  __typename?: 'PlanSearchResult';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdBy?: Maybe<Scalars['String']['output']>;
  /** The DMP ID/DOI for the plan */
  dmpId?: Maybe<Scalars['String']['output']>;
  /** The funding information for the plan */
  funding?: Maybe<Scalars['String']['output']>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The names of the members */
  members?: Maybe<Scalars['String']['output']>;
  /** The timestamp when the Object was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedBy?: Maybe<Scalars['String']['output']>;
  /** The user who created the plan */
  planCreator?: Maybe<UserSummary>;
  /** The timestamp for when the Plan was registered/published */
  registered?: Maybe<Scalars['String']['output']>;
  /** The person who published/registered the plan */
  registeredBy?: Maybe<Scalars['String']['output']>;
  /** The current status of the plan */
  status?: Maybe<PlanStatus>;
  /** The name of the affiliation that owns the template the plan is based on */
  templateOwnerAffiliationName?: Maybe<Scalars['String']['output']>;
  /** The name of the template the plan is based on */
  templateTitle?: Maybe<Scalars['String']['output']>;
  /** The title of the plan */
  title?: Maybe<Scalars['String']['output']>;
  /** The section search results */
  versionedSections?: Maybe<Array<PlanSectionProgress>>;
  /** The versioned template id the plan is based on */
  versionedTemplateId?: Maybe<Scalars['Int']['output']>;
  /** The visibility/permission setting */
  visibility?: Maybe<PlanVisibility>;
};

/** The results of a plan search */
export type PlanSearchResults = {
  __typename?: 'PlanSearchResults';
  count: Scalars['Int']['output'];
  items: Array<PlanIndexResult>;
  offset: Scalars['Int']['output'];
  totalCount: Scalars['Int']['output'];
};

export type PlanSearchScope =
  | 'private'
  | 'public';

/** The view of a versioned section required by the EntirePlan type */
export type PlanSection = {
  __typename?: 'PlanSection';
  /** The number of questions that have been answered in this VersionedSection */
  answeredQuestions: Scalars['Int']['output'];
  /** The unique identifier for the Custom Section (if applicable) */
  customSectionId?: Maybe<Scalars['Int']['output']>;
  /** The displayOrder of this VersionedSection */
  displayOrder: Scalars['Int']['output'];
  /** The VersionedSection introduction */
  introduction?: Maybe<Scalars['String']['output']>;
  /** The VersionedQuestions and CustomQuestions associated with this VersionedSection */
  questions?: Maybe<Array<PlanQuestion>>;
  /** Requirements that a user must consider in this VersionedSection */
  requirements?: Maybe<Scalars['String']['output']>;
  /** The type of section (customization or template section) */
  sectionType: Scalars['String']['output'];
  /** The VersionedSection name/title */
  title: Scalars['String']['output'];
  /** The total number of questions in this VersionedSection */
  totalQuestions: Scalars['Int']['output'];
  /** The unique identifier for the Template Section (if applicable) */
  versionedSectionId?: Maybe<Scalars['Int']['output']>;
};

/** The progress the user has made within a section of the plan */
export type PlanSectionProgress = {
  __typename?: 'PlanSectionProgress';
  /** The number of questions the user has answered */
  answeredQuestions: Scalars['Int']['output'];
  /** The number of required questions the user has answered */
  answeredRequiredQuestions: Scalars['Int']['output'];
  /** The custom section id if the section is a customization, otherwise null */
  customSectionId?: Maybe<Scalars['Int']['output']>;
  /** The display order of the section */
  displayOrder: Scalars['Int']['output'];
  /** Whether or not the section is a customization (i.e. added by the user and not part of the original template) */
  sectionType: CustomizableObjectOwnership;
  /** Tags associated with the section */
  tags?: Maybe<Array<Tag>>;
  /** The title of the section */
  title: Scalars['String']['output'];
  /** The number of questions in the section */
  totalQuestions: Scalars['Int']['output'];
  /** The number of required questions in the section */
  totalRequiredQuestions: Scalars['Int']['output'];
  /** The id of the Section */
  versionedSectionId?: Maybe<Scalars['Int']['output']>;
};

/** The status/state of the plan */
export type PlanStatus =
  /** The Plan has been archived */
  | 'ARCHIVED'
  /** The Plan is ready for submission or download */
  | 'COMPLETE'
  /** The Plan is still being written and reviewed */
  | 'DRAFT';

/** A version of the plan */
export type PlanVersion = {
  __typename?: 'PlanVersion';
  /** The DMP ID for the version */
  dmpId?: Maybe<Scalars['String']['output']>;
  /** The timestamp of the version, equates to the plan's modified date */
  modified?: Maybe<Scalars['String']['output']>;
};

export type PlanVersionSnapshot = {
  __typename?: 'PlanVersionSnapshot';
  answers?: Maybe<Array<PlanVersionSnapshotAnswer>>;
  created?: Maybe<Scalars['String']['output']>;
  dmpId?: Maybe<Scalars['String']['output']>;
  fundings?: Maybe<Array<PlanVersionSnapshotFunding>>;
  isHistoricalVersion: Scalars['Boolean']['output'];
  latestVersionTimestamp: Scalars['String']['output'];
  members?: Maybe<Array<PlanVersionSnapshotMember>>;
  modified?: Maybe<Scalars['String']['output']>;
  owner?: Maybe<PlanVersionSnapshotOwner>;
  project?: Maybe<PlanVersionSnapshotProject>;
  registered?: Maybe<Scalars['String']['output']>;
  /** Bare related-work identifiers only — full citation metadata isn't preserved in archived snapshots */
  relatedWorkIdentifiers?: Maybe<Array<Scalars['String']['output']>>;
  relatedWorks?: Maybe<Array<PlanVersionSnapshotRelatedWork>>;
  title?: Maybe<Scalars['String']['output']>;
  versionTimestamp: Scalars['String']['output'];
  versionedTemplate?: Maybe<PlanVersionSnapshotTemplate>;
  versions?: Maybe<Array<PlanVersionSnapshotVersion>>;
  visibility?: Maybe<PlanVisibility>;
};

export type PlanVersionSnapshotAnswer = {
  __typename?: 'PlanVersionSnapshotAnswer';
  id?: Maybe<Scalars['Int']['output']>;
  json?: Maybe<Scalars['String']['output']>;
  questionText?: Maybe<Scalars['String']['output']>;
};

export type PlanVersionSnapshotFunding = {
  __typename?: 'PlanVersionSnapshotFunding';
  funderName?: Maybe<Scalars['String']['output']>;
  funderOpportunityNumber?: Maybe<Scalars['String']['output']>;
  funderProjectNumber?: Maybe<Scalars['String']['output']>;
  funderUri?: Maybe<Scalars['String']['output']>;
  grantId?: Maybe<Scalars['String']['output']>;
  status?: Maybe<ProjectFundingStatus>;
};

export type PlanVersionSnapshotMember = {
  __typename?: 'PlanVersionSnapshotMember';
  affiliationName?: Maybe<Scalars['String']['output']>;
  isPrimaryContact?: Maybe<Scalars['Boolean']['output']>;
  memberRoles?: Maybe<Array<PlanVersionSnapshotMemberRole>>;
  name?: Maybe<Scalars['String']['output']>;
  orcid?: Maybe<Scalars['String']['output']>;
};

export type PlanVersionSnapshotMemberRole = {
  __typename?: 'PlanVersionSnapshotMemberRole';
  id?: Maybe<Scalars['Int']['output']>;
  label?: Maybe<Scalars['String']['output']>;
  uri?: Maybe<Scalars['String']['output']>;
};

export type PlanVersionSnapshotOwner = {
  __typename?: 'PlanVersionSnapshotOwner';
  displayName?: Maybe<Scalars['String']['output']>;
  homepage?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['Int']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  uri?: Maybe<Scalars['String']['output']>;
};

export type PlanVersionSnapshotProject = {
  __typename?: 'PlanVersionSnapshotProject';
  abstractText?: Maybe<Scalars['String']['output']>;
  endDate?: Maybe<Scalars['String']['output']>;
  researchDomain?: Maybe<PlanVersionSnapshotResearchDomain>;
  startDate?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type PlanVersionSnapshotRelatedWork = {
  __typename?: 'PlanVersionSnapshotRelatedWork';
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The version of the work */
  workVersion: PlanVersionSnapshotWorkVersion;
};

export type PlanVersionSnapshotResearchDomain = {
  __typename?: 'PlanVersionSnapshotResearchDomain';
  name?: Maybe<Scalars['String']['output']>;
};

export type PlanVersionSnapshotTemplate = {
  __typename?: 'PlanVersionSnapshotTemplate';
  id?: Maybe<Scalars['Int']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['String']['output']>;
};

export type PlanVersionSnapshotVersion = {
  __typename?: 'PlanVersionSnapshotVersion';
  timestamp?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

/** A lighter-weight view of a Work for use within a plan version snapshot. */
export type PlanVersionSnapshotWork = {
  __typename?: 'PlanVersionSnapshotWork';
  /** The Digital Object Identifier (DOI) of the work */
  doi: Scalars['String']['output'];
};

/**
 * A lighter-weight view of a WorkVersion for use within a plan version snapshot —
 *  only the fields needed for citation display, since full work-version metadata
 *  (hash, institutions, funders, awards, timestamps) isn't preserved in archived snapshots.
 */
export type PlanVersionSnapshotWorkVersion = {
  __typename?: 'PlanVersionSnapshotWorkVersion';
  /** The authors of the work */
  authors: Array<Author>;
  /** The date that the work was published YYYY-MM-DD */
  publicationDate?: Maybe<Scalars['String']['output']>;
  /** The venue where the work was published, e.g. IEEE Transactions on Software Engineering, Zenodo etc */
  publicationVenue?: Maybe<Scalars['String']['output']>;
  /** The name of the source where the work was found */
  sourceName: Scalars['String']['output'];
  /** The URL for the source of the work */
  sourceUrl?: Maybe<Scalars['String']['output']>;
  /** The title of the work */
  title?: Maybe<Scalars['String']['output']>;
  /** The work */
  work: PlanVersionSnapshotWork;
  /** The type of the work */
  workType: WorkType;
};

/** The visibility/privacy setting for the plan */
export type PlanVisibility =
  /** Visible only to people at the user's (or editor's) affiliation */
  | 'ORGANIZATIONAL'
  /** Visible only to people who have been invited to collaborate (or provide feedback) */
  | 'PRIVATE'
  /** Visible to anyone */
  | 'PUBLIC';

/** DMP Tool Project type */
export type Project = {
  __typename?: 'Project';
  /** The research project abstract */
  abstractText?: Maybe<Scalars['String']['output']>;
  /** People who have access to modify or comment on the Project */
  collaborators?: Maybe<Array<ProjectCollaborator>>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The estimated date the research project will end (use YYYY-MM-DD format) */
  endDate?: Maybe<Scalars['String']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<ProjectErrors>;
  /** The funders who are supporting the research project */
  fundings?: Maybe<Array<ProjectFunding>>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Whether or not this is test/mock research project */
  isTestProject?: Maybe<Scalars['Boolean']['output']>;
  /** People who are contributing to the research project (not just the DMP) */
  members?: Maybe<Array<ProjectMember>>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The plans that are associated with the research project */
  plans?: Maybe<Array<PlanSearchResult>>;
  /** Indicates that the project is not editable by the user (i.e. readOnly = true means the user cannot edit the project) */
  readOnly?: Maybe<Scalars['Boolean']['output']>;
  /** The type of research being done */
  researchDomain?: Maybe<ResearchDomain>;
  /** The estimated date the research project will begin (use YYYY-MM-DD format) */
  startDate?: Maybe<Scalars['String']['output']>;
  /** The name/title of the research project */
  title: Scalars['String']['output'];
};

/** A user that that belongs to a different affiliation that can edit the Plan */
export type ProjectCollaborator = {
  __typename?: 'ProjectCollaborator';
  /** The user's access level */
  accessLevel?: Maybe<ProjectCollaboratorAccessLevel>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The collaborator's email */
  email: Scalars['String']['output'];
  /** Errors associated with the Object */
  errors?: Maybe<ProjectCollaboratorErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The user who invited the collaborator */
  invitedBy?: Maybe<UserSummary>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The project the collaborator may edit */
  project?: Maybe<Project>;
  /** The project member id */
  projectMemberId?: Maybe<Scalars['Int']['output']>;
  /** The collaborator (if they have an account) */
  user?: Maybe<UserSummary>;
};

export type ProjectCollaboratorAccessLevel =
  /** The user is ONLY able to comment on the Plan's answers */
  | 'COMMENT'
  /** The user is able to perform most actions on a Project/Plan except (publish, mark as complete and change access) */
  | 'EDIT'
  /** Has admin rights to project (can invite other users, edit the plans and publish them) */
  | 'OWN'
  /** The user is able to perform all actions on a Plan (typically restricted to the owner/creator) */
  | 'PRIMARY';

/** A collection of errors related to the ProjectCollaborator */
export type ProjectCollaboratorErrors = {
  __typename?: 'ProjectCollaboratorErrors';
  accessLevel?: Maybe<Scalars['String']['output']>;
  email?: Maybe<Scalars['String']['output']>;
  /** General error messages such as affiliation already exists */
  general?: Maybe<Scalars['String']['output']>;
  invitedById?: Maybe<Scalars['String']['output']>;
  planId?: Maybe<Scalars['String']['output']>;
  userId?: Maybe<Scalars['String']['output']>;
};

/** A collection of errors related to the Project */
export type ProjectErrors = {
  __typename?: 'ProjectErrors';
  abstractText?: Maybe<Scalars['String']['output']>;
  endDate?: Maybe<Scalars['String']['output']>;
  fundingIds?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  memberIds?: Maybe<Scalars['String']['output']>;
  researchDomainId?: Maybe<Scalars['String']['output']>;
  startDate?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

/** Project search filter options */
export type ProjectFilterOptions = {
  /** Filter results by the current user's access level on the project */
  accessLevel?: InputMaybe<ProjectCollaboratorAccessLevel>;
  /** Filter results by the plan's status */
  status?: InputMaybe<PlanStatus>;
};

/** Funding that is supporting a research project */
export type ProjectFunding = {
  __typename?: 'ProjectFunding';
  /** The funder */
  affiliation?: Maybe<Affiliation>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<ProjectFundingErrors>;
  /** The funder's unique id/url for the call for submissions to apply for a grant */
  funderOpportunityNumber?: Maybe<Scalars['String']['output']>;
  /** The funder's unique id/url for the research project (normally assigned after the grant has been awarded) */
  funderProjectNumber?: Maybe<Scalars['String']['output']>;
  /** The funder's unique id/url for the award/grant (normally assigned after the grant has been awarded) */
  grantId?: Maybe<Scalars['String']['output']>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The project that is seeking (or has aquired) funding */
  project?: Maybe<Project>;
  /** The status of the funding resquest */
  status?: Maybe<ProjectFundingStatus>;
};

/** A collection of errors related to the ProjectFunding */
export type ProjectFundingErrors = {
  __typename?: 'ProjectFundingErrors';
  affiliationId?: Maybe<Scalars['String']['output']>;
  funderOpportunityNumber?: Maybe<Scalars['String']['output']>;
  funderProjectNumber?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  grantId?: Maybe<Scalars['String']['output']>;
  projectId?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
};

/** The status of the funding */
export type ProjectFundingStatus =
  /** The funder did not award the project */
  | 'DENIED'
  /** The funding has been awarded to the project */
  | 'GRANTED'
  /** The project will be submitting a grant, or has not yet heard back from the funder */
  | 'PLANNED';

export type ProjectImportInput = {
  /** The external funding data */
  funding?: InputMaybe<Array<AddProjectFundingInput>>;
  /** The external member data */
  members?: InputMaybe<Array<AddProjectMemberInput>>;
  /** The external project data */
  project: UpdateProjectInput;
};

/** A person involved with a research project */
export type ProjectMember = {
  __typename?: 'ProjectMember';
  /** The Member's affiliation */
  affiliation?: Maybe<Affiliation>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The Member's email address */
  email?: Maybe<Scalars['String']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<ProjectMemberErrors>;
  /** The Member's first/given name */
  givenName?: Maybe<Scalars['String']['output']>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Whether or not the Member the primary contact for the Plan */
  isPrimaryContact?: Maybe<Scalars['Boolean']['output']>;
  /** The roles the Member has on the research project */
  memberRoles?: Maybe<Array<MemberRole>>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The Member's ORCID */
  orcid?: Maybe<Scalars['String']['output']>;
  /** The research project */
  project?: Maybe<Project>;
  /** The Member's last/sur name */
  surName?: Maybe<Scalars['String']['output']>;
};

/** A collection of errors related to the ProjectMember */
export type ProjectMemberErrors = {
  __typename?: 'ProjectMemberErrors';
  affiliationId?: Maybe<Scalars['String']['output']>;
  email?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  givenName?: Maybe<Scalars['String']['output']>;
  memberRoleIds?: Maybe<Scalars['String']['output']>;
  orcid?: Maybe<Scalars['String']['output']>;
  projectId?: Maybe<Scalars['String']['output']>;
  surName?: Maybe<Scalars['String']['output']>;
};

export type ProjectSearchResult = {
  __typename?: 'ProjectSearchResult';
  /** The research project abstract */
  abstractText?: Maybe<Scalars['String']['output']>;
  /** The names and access levels of the collaborators */
  collaborators?: Maybe<Array<ProjectSearchResultCollaborator>>;
  /** The timestamp when the project was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The id of the person who created the project */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The name of the person who created the project */
  createdByName?: Maybe<Scalars['String']['output']>;
  /** The estimated date the research project will end (use YYYY-MM-DD format) */
  endDate?: Maybe<Scalars['String']['output']>;
  /** Search results errors */
  errors?: Maybe<ProjectErrors>;
  /** The names of the funders */
  fundings?: Maybe<Array<ProjectSearchResultFunding>>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Whether or not this is test/mock research project */
  isTestProject?: Maybe<Scalars['Boolean']['output']>;
  /** The names and roles of the members */
  members?: Maybe<Array<ProjectSearchResultMember>>;
  /** The timestamp when the project was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** The id of the person who last modified the project */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The name of the person who last modified the project */
  modifiedByName?: Maybe<Scalars['String']['output']>;
  /** The current user's access level on the project (null if they are not a collaborator) */
  myAccessLevel?: Maybe<ProjectCollaboratorAccessLevel>;
  /** The plans in the project */
  plans?: Maybe<Array<PlanSearchResult>>;
  /** The number of accepted related works across all plans for the project */
  relatedWorksCount?: Maybe<Scalars['Int']['output']>;
  /** The type of research being done */
  researchDomain?: Maybe<Scalars['String']['output']>;
  /** The estimated date the research project will begin (use YYYY-MM-DD format) */
  startDate?: Maybe<Scalars['String']['output']>;
  /** The name/title of the research project */
  title?: Maybe<Scalars['String']['output']>;
};

export type ProjectSearchResultCollaborator = {
  __typename?: 'ProjectSearchResultCollaborator';
  /** The access level of the collaborator */
  accessLevel?: Maybe<Scalars['String']['output']>;
  /** The name of the collaborator */
  name?: Maybe<Scalars['String']['output']>;
  /** The ORCiD ID */
  orcid?: Maybe<Scalars['String']['output']>;
};

export type ProjectSearchResultFunding = {
  __typename?: 'ProjectSearchResultFunding';
  /** The grant id/url */
  grantId?: Maybe<Scalars['String']['output']>;
  /** The name of the funder */
  name?: Maybe<Scalars['String']['output']>;
};

export type ProjectSearchResultMember = {
  __typename?: 'ProjectSearchResultMember';
  /** The name of the member */
  name?: Maybe<Scalars['String']['output']>;
  /** The ORCiD ID */
  orcid?: Maybe<Scalars['String']['output']>;
  /** The role of the member */
  role?: Maybe<Scalars['String']['output']>;
};

export type ProjectSearchResults = PaginatedQueryResults & {
  __typename?: 'ProjectSearchResults';
  /** The sortFields that are available for this query (for standard offset pagination only!) */
  availableSortFields?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** The current offset of the results (for standard offset pagination) */
  currentOffset?: Maybe<Scalars['Int']['output']>;
  /** Whether or not there is a next page */
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not there is a previous page */
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  /** The TemplateSearchResults that match the search criteria */
  items?: Maybe<Array<Maybe<ProjectSearchResult>>>;
  /** The number of items returned */
  limit?: Maybe<Scalars['Int']['output']>;
  /** The cursor to use for the next page of results (for infinite scroll/load more) */
  nextCursor?: Maybe<Scalars['String']['output']>;
  /** The total number of possible items */
  totalCount?: Maybe<Scalars['Int']['output']>;
};

/** The options for searching/filtering/sorting public plans */
export type PublicPlanSearchOptions = {
  /** The affiliation ids to filter the public plans search results by */
  affiliationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  /** The funder ids to filter the public plans search results by */
  funderIds?: InputMaybe<Array<Scalars['String']['input']>>;
  /** The languages to filter the public plans search results by */
  languages?: InputMaybe<Array<Scalars['String']['input']>>;
  /** The number of items to return */
  limit?: InputMaybe<Scalars['Int']['input']>;
  /** The offset to start the search from (used for standard offset pagination only!) */
  offset?: InputMaybe<Scalars['Int']['input']>;
  /** The search term to use for the public plans search */
  query?: InputMaybe<Scalars['String']['input']>;
  /** The sort field and direction. Options are 'featured', 'created,desc', 'created,asc', 'title,asc'. Default is 'featured' */
  sort?: InputMaybe<Scalars['String']['input']>;
  /** The subjects to filter the public plans search results by */
  subjects?: InputMaybe<Array<Scalars['String']['input']>>;
};

/** A public representation of a plan for use in the public plans search results */
export type PublicPlanSearchResult = {
  __typename?: 'PublicPlanSearchResult';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The DMP id/DOI for the plan (applicable if the plan has been registered/published) */
  dmpId?: Maybe<Scalars['String']['output']>;
  /** Whether the plan is featured on the public plans page */
  featured?: Maybe<Scalars['Boolean']['output']>;
  /** The human readable language name for the plan */
  language?: Maybe<Scalars['String']['output']>;
  /** The language code for the plan */
  languageCode?: Maybe<Scalars['String']['output']>;
  /** The URI for the owner of the plan */
  ownerAffiliationName?: Maybe<Scalars['String']['output']>;
  /** The URI for the affiliation that owns the plan */
  ownerAffiliationURI?: Maybe<Scalars['String']['output']>;
  /** The name of the primary contact for the plan (the project's PRIMARY collaborator), e.g. Jane Doe */
  ownerName?: Maybe<Scalars['String']['output']>;
  /** The ORCID of the owner of the plan */
  ownerORCID?: Maybe<Scalars['String']['output']>;
  /** The unique identifier for the Object */
  planId?: Maybe<Scalars['Int']['output']>;
  /** The unique identifier for the Project */
  projectId?: Maybe<Scalars['Int']['output']>;
  /** The name of the affiliation that owns the template the plan is based on */
  templateOwnerAffiliationName?: Maybe<Scalars['String']['output']>;
  /** The URI for the affiliation that owns the template the plan is based on */
  templateOwnerAffiliationURI?: Maybe<Scalars['String']['output']>;
  /** The name of the template the plan is based on */
  templateTitle?: Maybe<Scalars['String']['output']>;
  /** The title of the plan */
  title?: Maybe<Scalars['String']['output']>;
};

/** A facet for the public plans search results */
export type PublicPlanSearchResultFacet = {
  __typename?: 'PublicPlanSearchResultFacet';
  /** The number of plans that match the facet */
  count: Scalars['Int']['output'];
  /** The unique identifier for the facet */
  id: Scalars['String']['output'];
  /** The name of the facet */
  name: Scalars['String']['output'];
};

/** Faceting information for the public plans search results */
export type PublicPlanSearchResultFacets = {
  __typename?: 'PublicPlanSearchResultFacets';
  /** The affiliations contained within the public plans search results */
  affiliationIds: Array<PublicPlanSearchResultFacet>;
  /** The funder ids contained within the public plans search results */
  funderIds: Array<PublicPlanSearchResultFacet>;
  /** The languages contained within the public plans search results */
  languages: Array<PublicPlanSearchResultFacet>;
  /** The subjects contained within the public plans search results */
  subjects: Array<PublicPlanSearchResultFacet>;
};

/** Results from the public plans search */
export type PublicPlanSearchResults = {
  __typename?: 'PublicPlanSearchResults';
  /** The sortFields that are available for this query (for standard offset pagination only!) */
  availableSortFields: Array<Scalars['String']['output']>;
  /** The faceting information for the public plans search results */
  facets: PublicPlanSearchResultFacets;
  /** The public plans that match the search criteria */
  items: Array<PublicPlanSearchResult>;
  /** The number of items returned */
  limit: Scalars['Int']['output'];
  /** The current offset of the results (for standard offset pagination only!) */
  offset: Scalars['Int']['output'];
  /** The total number of possible items */
  totalCount: Scalars['Int']['output'];
};

/** A normalized question result covering both base and custom questions, with answer status */
export type PublishedQuestion = {
  __typename?: 'PublishedQuestion';
  /** Present when questionType is CUSTOM */
  customQuestionId?: Maybe<Scalars['Int']['output']>;
  /** Guidance to complete the question */
  guidanceText?: Maybe<Scalars['String']['output']>;
  /** Indicates whether the question has an answer */
  hasAnswer?: Maybe<Scalars['Boolean']['output']>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The JSON representation of the question type */
  json?: Maybe<Scalars['String']['output']>;
  /** This will be used as a sort of title for the Question */
  questionText?: Maybe<Scalars['String']['output']>;
  /** Whether this is a BASE or CUSTOM question */
  questionType?: Maybe<Scalars['String']['output']>;
  /** To indicate whether the question is required to be completed */
  required?: Maybe<Scalars['Boolean']['output']>;
  /** Requirements associated with the Question */
  requirementText?: Maybe<Scalars['String']['output']>;
  /** Sample text to possibly provide a starting point or example to answer question */
  sampleText?: Maybe<Scalars['String']['output']>;
  /** Whether or not the sample text should be used as the default answer for this question */
  useSampleTextAsDefault?: Maybe<Scalars['Boolean']['output']>;
  /** Present when questionType is BASE */
  versionedQuestionId?: Maybe<Scalars['Int']['output']>;
};

export type PublishedTemplateMetaDataResults = {
  __typename?: 'PublishedTemplateMetaDataResults';
  /** The available affiliations in the result set */
  availableAffiliations?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** Whether the result set includes bestPractice templates */
  hasBestPracticeTemplates?: Maybe<Scalars['Boolean']['output']>;
};

export type PublishedTemplateSearchResults = PaginatedQueryResults & {
  __typename?: 'PublishedTemplateSearchResults';
  /** The sortFields that are available for this query (for standard offset pagination only!) */
  availableSortFields?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** The current offset of the results (for standard offset pagination) */
  currentOffset?: Maybe<Scalars['Int']['output']>;
  /** Whether or not there is a next page */
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not there is a previous page */
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  /** The TemplateSearchResults that match the search criteria */
  items?: Maybe<Array<Maybe<VersionedTemplateSearchResult>>>;
  /** The number of items returned */
  limit?: Maybe<Scalars['Int']['output']>;
  /** The cursor to use for the next page of results (for infinite scroll/load more) */
  nextCursor?: Maybe<Scalars['String']['output']>;
  /** The total number of possible items */
  totalCount?: Maybe<Scalars['Int']['output']>;
};

export type Query = {
  __typename?: 'Query';
  _empty?: Maybe<Scalars['String']['output']>;
  /** Retrieve all notifications for a specific affiliation */
  adminNotifications?: Maybe<AdminNotificationResultsPage>;
  /** Retrieve all read notifications for a specific affiliation */
  adminNotificationsRead?: Maybe<AdminNotificationResultsPage>;
  /** Retrieve all unread notifications for a specific affiliation */
  adminNotificationsUnread?: Maybe<AdminNotificationResultsPage>;
  /** Retrieve a specific Affiliation by its ID */
  affiliationById?: Maybe<Affiliation>;
  /** Retrieve a specific Affiliation by its URI */
  affiliationByURI?: Maybe<Affiliation>;
  /** Retrieve all of the valid Affiliation types */
  affiliationTypes?: Maybe<Array<Scalars['String']['output']>>;
  /** Perform a search for Affiliations matching the specified name */
  affiliations?: Maybe<AffiliationSearchResults>;
  /** Get all projects for the Admin based on their role */
  allProjects?: Maybe<ProjectSearchResults>;
  /** Get the specific answer */
  answer?: Maybe<Answer>;
  /** Get an answer by versionedQuestionId */
  answerByVersionedQuestionId?: Maybe<Answer>;
  /** Get all answers for the given project and plan and section */
  answers?: Maybe<Array<Maybe<Answer>>>;
  /** Get the best practice VersionedGuidance for given Tag IDs */
  bestPracticeGuidance: Array<VersionedGuidance>;
  /** Get all of the best practice VersionedSection */
  bestPracticeSections?: Maybe<Array<Maybe<VersionedSection>>>;
  /** Get all of the research domains related to the specified top level domain (more nuanced ones) */
  childResearchDomains?: Maybe<Array<Maybe<ResearchDomain>>>;
  /** Get the custom question the affiliation has added to a funder section or custom section (user must be an Admin) */
  customQuestion?: Maybe<CustomQuestion>;
  /** Get the specified custom section an affiliation has added to a funder template (user must be an Admin) */
  customSection?: Maybe<CustomSection>;
  /** Get all of the customizable templates for the current user's affiliation (user must be an Admin) */
  customizableTemplates?: Maybe<CustomizableTemplateSearchResults>;
  /** Get all of the research output types */
  defaultResearchOutputTypes?: Maybe<Array<Maybe<ResearchOutputType>>>;
  /** Get the default best practice template. */
  defaultTemplate?: Maybe<VersionedTemplate>;
  /** Search for a User to add as a collaborator */
  findCollaborator?: Maybe<CollaboratorSearchResults>;
  /** Find a work with an identifier */
  findWorkByIdentifier?: Maybe<RelatedWorkSearchResults>;
  /** Get a specific Guidance item by ID */
  guidance?: Maybe<Guidance>;
  /** Get all Guidance items for a specific GuidanceGroup */
  guidanceByGroup: Array<Guidance>;
  /** Get a specific GuidanceGroup by ID */
  guidanceGroup?: Maybe<GuidanceGroup>;
  /** Get all GuidanceGroups for the user's organization (or for a specified affiliationId if provided and permitted) */
  guidanceGroups: Array<GuidanceGroup>;
  /** Get all guidance sources for a plan, optionally filtered by section */
  guidanceSourcesForPlan: Array<GuidanceSource>;
  /** Get all of the supported Languages */
  languages?: Maybe<Array<Maybe<Language>>>;
  /** Fetch a specific license */
  license?: Maybe<License>;
  /** Return all licenses */
  licenses?: Maybe<Array<Maybe<License>>>;
  /** Perform a search for managed Affiliations with published guidance for a specific template */
  managedAffiliationsWithGuidance?: Maybe<AffiliationSearchResults>;
  /** Returns the currently logged in user's information */
  me?: Maybe<User>;
  /** Get the member role by it's id */
  memberRoleById?: Maybe<MemberRole>;
  /** Get the member role by it's URL */
  memberRoleByURL?: Maybe<MemberRole>;
  /** Get all of the member role types */
  memberRoles?: Maybe<Array<Maybe<MemberRole>>>;
  /** Fetch a specific metadata standard */
  metadataStandard?: Maybe<MetadataStandard>;
  /** Search for a metadata standard */
  metadataStandards?: Maybe<MetadataStandardSearchResults>;
  /** return all metadata standards whose unique uri values are provided */
  metadataStandardsByURIs?: Maybe<Array<MetadataStandard>>;
  /** Get all of the user's projects */
  myProjects?: Maybe<ProjectSearchResults>;
  /** Get the Templates that belong to the current user's affiliation (user must be an Admin) */
  myTemplates?: Maybe<TemplateSearchResults>;
  /** Get the VersionedTemplates that belong to the current user's affiliation (user must be an Admin) */
  myVersionedTemplates?: Maybe<Array<Maybe<VersionedTemplateSearchResult>>>;
  /** Returns the list of participating affiliations (those that are managed) */
  participatingAffiliations?: Maybe<Array<Maybe<Affiliation>>>;
  /** Get a specific plan */
  plan?: Maybe<Plan>;
  /** Lookup a plan by an alternate identifier */
  planByAlternateIdentifier?: Maybe<Plan>;
  /** Lookup a plan by its DMP id */
  planByDMPId?: Maybe<Plan>;
  /** Get all rounds of admin feedback for the plan */
  planFeedback?: Maybe<Array<Maybe<PlanFeedback>>>;
  /** Get all of the comments associated with the round of admin feedback */
  planFeedbackComments?: Maybe<Array<Maybe<PlanFeedbackComment>>>;
  /** Get the feedback status for a plan (NONE, REQUESTED, COMPLETED) */
  planFeedbackStatus?: Maybe<PlanFeedbackStatus>;
  /** Get all of the Funding information for the specific Plan */
  planFundings?: Maybe<Array<Maybe<PlanFunding>>>;
  /** Get all of the Users that are Members for the specific Plan */
  planMembers?: Maybe<Array<Maybe<PlanMember>>>;
  /** Search/filter plans */
  planSearch: PlanSearchResults;
  /** Get all plans for the research project with pagination support */
  plans?: Maybe<PaginatedPlanResults>;
  /** Get all of the plans for a specific Project */
  plansByProjectId?: Maybe<Array<Maybe<Plan>>>;
  /** Returns a list of the top 20 funders ranked by popularity (nbr of plans) for the past year */
  popularFunders?: Maybe<Array<Maybe<FunderPopularityResult>>>;
  /** Get a specific project */
  project?: Maybe<Project>;
  /** Get all of the Users that are collaborators for the Project */
  projectCollaborators?: Maybe<Array<Maybe<ProjectCollaborator>>>;
  /** Get a specific ProjectFunding */
  projectFunding?: Maybe<ProjectFunding>;
  /** Get all of the Funding information for the research project */
  projectFundings?: Maybe<Array<Maybe<ProjectFunding>>>;
  /** Get a specific Member on the research project */
  projectMember?: Maybe<ProjectMember>;
  /** Get all of the Users that a Members to the research project */
  projectMembers?: Maybe<Array<Maybe<ProjectMember>>>;
  /** Get data for a specific version of a plan */
  publicPlanVersionByDMPId?: Maybe<PlanVersionSnapshot>;
  /** Search for public plans with pagination support */
  publicPlansSearch: PublicPlanSearchResults;
  /** Get the published VersionedQuestionConditionGroups (and their nested conditions) for the specified versioned question */
  publishedConditionGroupsForQuestion?: Maybe<Array<Maybe<VersionedQuestionConditionGroup>>>;
  /** Get a specific published custom question based on versionedCustomQuestionId */
  publishedCustomQuestion?: Maybe<VersionedCustomQuestion>;
  /** Fetch all published custom questions for the specified versioned section */
  publishedCustomQuestions?: Maybe<Array<Maybe<PublishedQuestion>>>;
  /** Fetch a specific VersionedCustomSection for a plan - resolved via the caller's affiliation */
  publishedCustomSection?: Maybe<VersionedCustomSection>;
  /** Search the published, public Templates owned by a funder, plus the published default Template if it is public (no login required, used by the Funder Requirements page) */
  publishedFunderTemplates?: Maybe<FunderTemplateSearchResults>;
  /** Get a specific VersionedQuestion based on versionedQuestionId */
  publishedQuestion?: Maybe<VersionedQuestion>;
  /** Search for VersionedQuestions that belong to Section specified by sectionId and answer status for a plan */
  publishedQuestions?: Maybe<Array<Maybe<PublishedQuestion>>>;
  /** Fetch a specific VersionedSection */
  publishedSection?: Maybe<VersionedSection>;
  /** Search for VersionedSection whose name contains the search term */
  publishedSections?: Maybe<VersionedSectionSearchResults>;
  /** Search for VersionedTemplate whose name or owning Org's name contains the search term */
  publishedTemplates?: Maybe<PublishedTemplateSearchResults>;
  /** Search for templates for lightweight info on what unique affiliations are in the data set, and whether any of them have best practice */
  publishedTemplatesMetaData?: Maybe<PublishedTemplateMetaDataResults>;
  /** Get the specific Question based on questionId */
  question?: Maybe<Question>;
  /** Get the QuestionConditionGroups (and their nested conditions) that belong to a specific question */
  questionConditionGroups?: Maybe<Array<Maybe<QuestionConditionGroup>>>;
  /** Get the custom guidance and sample text the affiliation has added to a funder question question (user must be an Admin) */
  questionCustomization?: Maybe<QuestionCustomization>;
  /** Get the custom guidance and sample text the affiliation has added to a funder question question (user must be an Admin) */
  questionCustomizationByVersionedQuestion?: Maybe<QuestionCustomization>;
  /** Get the Questions that belong to the associated sectionId */
  questions?: Maybe<Array<Maybe<Question>>>;
  /** return all distinct repository types from re3data with optional counts */
  re3RepositoryTypesList: Re3RepositoryTypesListResults;
  /** return all distinct subject strings from re3data with optional counts */
  re3SubjectList: Re3SubjectListResults;
  /** return all re3data repositories whose unique uri values are provided */
  re3byURIs?: Maybe<Array<Re3DataRepository>>;
  /** Return the recommended Licenses */
  recommendedLicenses?: Maybe<Array<Maybe<License>>>;
  /** Get all of the related works for a project or plan */
  relatedWorks?: Maybe<RelatedWorkSearchResults>;
  /** Get summary statistics for related works by plan */
  relatedWorksByPlanStats?: Maybe<RelatedWorkStatsResults>;
  /** Get summary statistics for related works by project */
  relatedWorksByProjectStats?: Maybe<RelatedWorkStatsResults>;
  /** Search for repositories from custom database and re3data combined */
  repositories?: Maybe<RepositorySearchResults>;
  /** return all repositories whose unique uri values are provided */
  repositoriesByURIs?: Maybe<Array<CustomRepository>>;
  /** Fetch a specific custom repository */
  repository?: Maybe<CustomRepository>;
  /** return all distinct subject area keywords across all repositories */
  repositorySubjectAreas?: Maybe<Array<Scalars['String']['output']>>;
  /** Get for research domains by its URI */
  researchDomainByURI?: Maybe<ResearchDomain>;
  /** Get the research output type by it's id */
  researchOutputType?: Maybe<ResearchOutputType>;
  /** Get the research output type by it's name */
  researchOutputTypeByName?: Maybe<ResearchOutputType>;
  /** Search for projects within external APIs */
  searchExternalProjects?: Maybe<Array<Maybe<ExternalProject>>>;
  /** Get the specified section */
  section?: Maybe<Section>;
  /** Get the custom guidance an affiliation has applied to a funder section (user must be an Admin) */
  sectionCustomization?: Maybe<SectionCustomization>;
  /** Get the custom guidance using the parent template customization and funder section (user must be an Admin) */
  sectionCustomizationByVersionedSection?: Maybe<SectionCustomization>;
  /** Get all of the VersionedSection for the specified Section ID */
  sectionVersions?: Maybe<Array<Maybe<VersionedSection>>>;
  /** Get the Sections that belong to the associated templateId */
  sections?: Maybe<Array<Maybe<Section>>>;
  /** Get all available tags to display */
  tags: Array<Tag>;
  tagsBySectionId?: Maybe<Array<Maybe<Tag>>>;
  /** Get the specified Template (user must be an Admin) */
  template?: Maybe<Template>;
  /** Get all of the Users that belong to another affiliation that can edit the Template */
  templateCollaborators?: Maybe<Array<Maybe<TemplateCollaborator>>>;
  /** Get the overview of the template customization (user must be an Admin) */
  templateCustomizationOverview?: Maybe<TemplateCustomizationOverview>;
  /** Check whether a Template name is available for the current user's affiliation (user must be an Admin) */
  templateNameAvailable: Scalars['Boolean']['output'];
  /** Get all of the VersionedTemplate for the specified Template (a.k. the Template history) */
  templateVersions?: Maybe<Array<Maybe<VersionedTemplate>>>;
  /** Get all of the top level research domains (the most generic ones) */
  topLevelResearchDomains?: Maybe<Array<Maybe<ResearchDomain>>>;
  /** Get all prior option-type questions across the template for display-logic triggers */
  triggerQuestionsForQuestion?: Maybe<Array<Maybe<Question>>>;
  /** Returns the specified user (Admin only) */
  user?: Maybe<User>;
  /** Get all projects for a specified user (Admin only!) */
  userProjects?: Maybe<ProjectSearchResults>;
  /** Returns all of the users associated with the current admin's affiliation (Super admins get everything) */
  users?: Maybe<UserSearchResults>;
  /** Validates the password reset token and returns the user if valid */
  validatePasswordResetToken?: Maybe<Scalars['Boolean']['output']>;
  /** Get all VersionedGuidance for a given affiliation and Tag IDs */
  versionedGuidance: Array<VersionedGuidance>;
  /** Get a VersionedTemplate by its id */
  versionedTemplate?: Maybe<VersionedTemplate>;
};


export type QueryAdminNotificationsArgs = {
  paginationOptions?: InputMaybe<PaginationOptions>;
};


export type QueryAdminNotificationsReadArgs = {
  paginationOptions?: InputMaybe<PaginationOptions>;
};


export type QueryAdminNotificationsUnreadArgs = {
  paginationOptions?: InputMaybe<PaginationOptions>;
};


export type QueryAffiliationByIdArgs = {
  affiliationId: Scalars['Int']['input'];
};


export type QueryAffiliationByUriArgs = {
  uri: Scalars['String']['input'];
};


export type QueryAffiliationsArgs = {
  funderOnly?: InputMaybe<Scalars['Boolean']['input']>;
  name: Scalars['String']['input'];
  paginationOptions?: InputMaybe<PaginationOptions>;
};


export type QueryAllProjectsArgs = {
  filterOptions?: InputMaybe<ProjectFilterOptions>;
  paginationOptions?: InputMaybe<PaginationOptions>;
  term?: InputMaybe<Scalars['String']['input']>;
};


export type QueryAnswerArgs = {
  answerId: Scalars['Int']['input'];
  projectId: Scalars['Int']['input'];
};


export type QueryAnswerByVersionedQuestionIdArgs = {
  planId: Scalars['Int']['input'];
  projectId: Scalars['Int']['input'];
  versionedCustomQuestionId?: InputMaybe<Scalars['Int']['input']>;
  versionedQuestionId?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryAnswersArgs = {
  planId: Scalars['Int']['input'];
  projectId: Scalars['Int']['input'];
  versionedSectionId: Scalars['Int']['input'];
};


export type QueryBestPracticeGuidanceArgs = {
  tagIds: Array<Scalars['Int']['input']>;
};


export type QueryChildResearchDomainsArgs = {
  parentResearchDomainId: Scalars['Int']['input'];
};


export type QueryCustomQuestionArgs = {
  customQuestionId: Scalars['Int']['input'];
};


export type QueryCustomSectionArgs = {
  customSectionId: Scalars['Int']['input'];
};


export type QueryCustomizableTemplatesArgs = {
  migrationStatus?: InputMaybe<Scalars['String']['input']>;
  paginationOptions?: InputMaybe<PaginationOptions>;
  status?: InputMaybe<Scalars['String']['input']>;
  term?: InputMaybe<Scalars['String']['input']>;
};


export type QueryFindCollaboratorArgs = {
  options?: InputMaybe<PaginationOptions>;
  term: Scalars['String']['input'];
};


export type QueryFindWorkByIdentifierArgs = {
  doi?: InputMaybe<Scalars['String']['input']>;
  paginationOptions?: InputMaybe<PaginationOptions>;
  planId?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryGuidanceArgs = {
  guidanceId: Scalars['Int']['input'];
};


export type QueryGuidanceByGroupArgs = {
  guidanceGroupId: Scalars['Int']['input'];
};


export type QueryGuidanceGroupArgs = {
  guidanceGroupId: Scalars['Int']['input'];
};


export type QueryGuidanceGroupsArgs = {
  affiliationId?: InputMaybe<Scalars['String']['input']>;
};


export type QueryGuidanceSourcesForPlanArgs = {
  customQuestionId?: InputMaybe<Scalars['Int']['input']>;
  customSectionId?: InputMaybe<Scalars['Int']['input']>;
  planId: Scalars['Int']['input'];
  versionedQuestionId?: InputMaybe<Scalars['Int']['input']>;
  versionedSectionId?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryLicenseArgs = {
  uri: Scalars['String']['input'];
};


export type QueryManagedAffiliationsWithGuidanceArgs = {
  name?: InputMaybe<Scalars['String']['input']>;
  paginationOptions?: InputMaybe<PaginationOptions>;
  versionedTemplateId: Scalars['Int']['input'];
};


export type QueryMemberRoleByIdArgs = {
  memberRoleId: Scalars['Int']['input'];
};


export type QueryMemberRoleByUrlArgs = {
  memberRoleURL: Scalars['URL']['input'];
};


export type QueryMetadataStandardArgs = {
  uri: Scalars['String']['input'];
};


export type QueryMetadataStandardsArgs = {
  paginationOptions?: InputMaybe<PaginationOptions>;
  researchDomainId?: InputMaybe<Scalars['Int']['input']>;
  term?: InputMaybe<Scalars['String']['input']>;
};


export type QueryMetadataStandardsByUrIsArgs = {
  uris: Array<Scalars['String']['input']>;
};


export type QueryMyProjectsArgs = {
  filterOptions?: InputMaybe<ProjectFilterOptions>;
  paginationOptions?: InputMaybe<PaginationOptions>;
  term?: InputMaybe<Scalars['String']['input']>;
};


export type QueryMyTemplatesArgs = {
  paginationOptions?: InputMaybe<PaginationOptions>;
  term?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPlanArgs = {
  planId: Scalars['Int']['input'];
};


export type QueryPlanByAlternateIdentifierArgs = {
  alternateIdentifier: Scalars['String']['input'];
};


export type QueryPlanByDmpIdArgs = {
  dmpId: Scalars['String']['input'];
};


export type QueryPlanFeedbackArgs = {
  planId: Scalars['Int']['input'];
};


export type QueryPlanFeedbackCommentsArgs = {
  planFeedbackId: Scalars['Int']['input'];
  planId: Scalars['Int']['input'];
};


export type QueryPlanFeedbackStatusArgs = {
  planId: Scalars['Int']['input'];
};


export type QueryPlanFundingsArgs = {
  planId: Scalars['Int']['input'];
};


export type QueryPlanMembersArgs = {
  planId: Scalars['Int']['input'];
};


export type QueryPlanSearchArgs = {
  options: PlanSearchOptions;
};


export type QueryPlansArgs = {
  paginationOptions?: InputMaybe<PaginationOptions>;
  term?: InputMaybe<Scalars['String']['input']>;
  userId: Scalars['Int']['input'];
};


export type QueryPlansByProjectIdArgs = {
  projectId: Scalars['Int']['input'];
};


export type QueryProjectArgs = {
  projectId: Scalars['Int']['input'];
};


export type QueryProjectCollaboratorsArgs = {
  projectId: Scalars['Int']['input'];
};


export type QueryProjectFundingArgs = {
  projectFundingId: Scalars['Int']['input'];
};


export type QueryProjectFundingsArgs = {
  projectId: Scalars['Int']['input'];
};


export type QueryProjectMemberArgs = {
  projectMemberId: Scalars['Int']['input'];
};


export type QueryProjectMembersArgs = {
  projectId: Scalars['Int']['input'];
};


export type QueryPublicPlanVersionByDmpIdArgs = {
  dmpId: Scalars['String']['input'];
  version: Scalars['String']['input'];
};


export type QueryPublicPlansSearchArgs = {
  options: PublicPlanSearchOptions;
};


export type QueryPublishedConditionGroupsForQuestionArgs = {
  versionedQuestionId: Scalars['Int']['input'];
};


export type QueryPublishedCustomQuestionArgs = {
  versionedCustomQuestionId: Scalars['Int']['input'];
};


export type QueryPublishedCustomQuestionsArgs = {
  planId: Scalars['Int']['input'];
  versionedCustomSectionId: Scalars['Int']['input'];
};


export type QueryPublishedCustomSectionArgs = {
  customSectionId: Scalars['Int']['input'];
  planId: Scalars['Int']['input'];
};


export type QueryPublishedFunderTemplatesArgs = {
  paginationOptions?: InputMaybe<PaginationOptions>;
  term?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPublishedQuestionArgs = {
  planId?: InputMaybe<Scalars['Int']['input']>;
  versionedQuestionId: Scalars['Int']['input'];
};


export type QueryPublishedQuestionsArgs = {
  planId: Scalars['Int']['input'];
  versionedSectionId: Scalars['Int']['input'];
};


export type QueryPublishedSectionArgs = {
  versionedSectionId: Scalars['Int']['input'];
};


export type QueryPublishedSectionsArgs = {
  paginationOptions?: InputMaybe<PaginationOptions>;
  term: Scalars['String']['input'];
};


export type QueryPublishedTemplatesArgs = {
  paginationOptions?: InputMaybe<PaginationOptions>;
  term?: InputMaybe<Scalars['String']['input']>;
};


export type QueryPublishedTemplatesMetaDataArgs = {
  paginationOptions?: InputMaybe<PaginationOptions>;
  term?: InputMaybe<Scalars['String']['input']>;
};


export type QueryQuestionArgs = {
  questionId: Scalars['Int']['input'];
};


export type QueryQuestionConditionGroupsArgs = {
  questionId: Scalars['Int']['input'];
};


export type QueryQuestionCustomizationArgs = {
  questionCustomizationId: Scalars['Int']['input'];
};


export type QueryQuestionCustomizationByVersionedQuestionArgs = {
  templateCustomizationId: Scalars['Int']['input'];
  versionedQuestionId: Scalars['Int']['input'];
};


export type QueryQuestionsArgs = {
  sectionId: Scalars['Int']['input'];
};


export type QueryRe3RepositoryTypesListArgs = {
  input?: InputMaybe<Re3RepositoryTypesListInput>;
};


export type QueryRe3SubjectListArgs = {
  input?: InputMaybe<Re3SubjectListInput>;
};


export type QueryRe3byUrIsArgs = {
  uris: Array<Scalars['String']['input']>;
};


export type QueryRecommendedLicensesArgs = {
  recommended: Scalars['Boolean']['input'];
};


export type QueryRelatedWorksArgs = {
  filterOptions?: InputMaybe<RelatedWorksFilterOptions>;
  id: Scalars['Int']['input'];
  idType: RelatedWorksIdentifierType;
  paginationOptions?: InputMaybe<PaginationOptions>;
};


export type QueryRelatedWorksByPlanStatsArgs = {
  planId: Scalars['Int']['input'];
};


export type QueryRelatedWorksByProjectStatsArgs = {
  projectId: Scalars['Int']['input'];
};


export type QueryRepositoriesArgs = {
  input: RepositorySearchInput;
};


export type QueryRepositoriesByUrIsArgs = {
  uris: Array<Scalars['String']['input']>;
};


export type QueryRepositoryArgs = {
  uri: Scalars['String']['input'];
};


export type QueryResearchDomainByUriArgs = {
  uri: Scalars['String']['input'];
};


export type QueryResearchOutputTypeArgs = {
  id: Scalars['Int']['input'];
};


export type QueryResearchOutputTypeByNameArgs = {
  name: Scalars['String']['input'];
};


export type QuerySearchExternalProjectsArgs = {
  input: ExternalSearchInput;
};


export type QuerySectionArgs = {
  sectionId: Scalars['Int']['input'];
};


export type QuerySectionCustomizationArgs = {
  sectionCustomizationId: Scalars['Int']['input'];
};


export type QuerySectionCustomizationByVersionedSectionArgs = {
  templateCustomizationId: Scalars['Int']['input'];
  versionedSectionId: Scalars['Int']['input'];
};


export type QuerySectionVersionsArgs = {
  sectionId: Scalars['Int']['input'];
};


export type QuerySectionsArgs = {
  templateId: Scalars['Int']['input'];
};


export type QueryTagsBySectionIdArgs = {
  sectionId: Scalars['Int']['input'];
};


export type QueryTemplateArgs = {
  templateId: Scalars['Int']['input'];
};


export type QueryTemplateCollaboratorsArgs = {
  templateId: Scalars['Int']['input'];
};


export type QueryTemplateCustomizationOverviewArgs = {
  templateCustomizationId: Scalars['Int']['input'];
};


export type QueryTemplateNameAvailableArgs = {
  name: Scalars['String']['input'];
};


export type QueryTemplateVersionsArgs = {
  templateId: Scalars['Int']['input'];
};


export type QueryTriggerQuestionsForQuestionArgs = {
  questionId: Scalars['Int']['input'];
};


export type QueryUserArgs = {
  userId: Scalars['Int']['input'];
};


export type QueryUserProjectsArgs = {
  filterOptions?: InputMaybe<ProjectFilterOptions>;
  paginationOptions?: InputMaybe<PaginationOptions>;
  term?: InputMaybe<Scalars['String']['input']>;
  userId: Scalars['Int']['input'];
};


export type QueryUsersArgs = {
  affiliationId?: InputMaybe<Scalars['String']['input']>;
  paginationOptions?: InputMaybe<PaginationOptions>;
  role?: InputMaybe<UserRole>;
  term?: InputMaybe<Scalars['String']['input']>;
};


export type QueryValidatePasswordResetTokenArgs = {
  token: Scalars['String']['input'];
};


export type QueryVersionedGuidanceArgs = {
  affiliationId: Scalars['String']['input'];
  tagIds: Array<Scalars['Int']['input']>;
};


export type QueryVersionedTemplateArgs = {
  id: Scalars['Int']['input'];
};

/** Question always belongs to a Section, which always belongs to a Template */
export type Question = {
  __typename?: 'Question';
  /** The conditional logic triggered by this question */
  conditionGroups?: Maybe<Array<Maybe<QuestionConditionGroup>>>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Whether to show or hide the question (or send an email) when its display logic conditions match */
  displayLogicAction?: Maybe<QuestionConditionActionType>;
  /** Whether ANY or ALL of the question's condition groups must match */
  displayLogicMatchType?: Maybe<QuestionConditionMatchType>;
  /** The display order of the question */
  displayOrder?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<QuestionErrors>;
  /** Guidance to complete the question */
  guidanceText?: Maybe<Scalars['String']['output']>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Whether or not the Question has had any changes since the related template was last published */
  isDirty?: Maybe<Scalars['Boolean']['output']>;
  /** The JSON representation of the question type */
  json?: Maybe<Scalars['String']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** This will be used as a sort of title for the Question */
  questionText?: Maybe<Scalars['String']['output']>;
  /** To indicate whether the question is required to be completed */
  required?: Maybe<Scalars['Boolean']['output']>;
  /** Requirements associated with the Question */
  requirementText?: Maybe<Scalars['String']['output']>;
  /** Sample text to possibly provide a starting point or example to answer question */
  sampleText?: Maybe<Scalars['String']['output']>;
  /** The unique id of the Section that the question belongs to */
  sectionId: Scalars['Int']['output'];
  /** The original question id if this question is a copy of another */
  sourceQestionId?: Maybe<Scalars['Int']['output']>;
  /** The Tags associated with this question. A question might not have any tags */
  tags?: Maybe<Array<Maybe<Tag>>>;
  /** The unique id of the Template that the question belongs to */
  templateId: Scalars['Int']['output'];
  /** Boolean indicating whether we should use content from sampleText as the default answer */
  useSampleTextAsDefault?: Maybe<Scalars['Boolean']['output']>;
};

/**
 * A single condition (operator + value) within a QuestionConditionGroup,
 * e.g. "is 'Charlie'" or "is NOT 'Apples'".
 */
export type QuestionCondition = {
  __typename?: 'QuestionCondition';
  /** The value(s) to match on */
  conditionMatch?: Maybe<Scalars['String']['output']>;
  /** The type of condition/operator to evaluate */
  conditionType: QuestionConditionCondition;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<QuestionConditionErrors>;
  /** The QuestionConditionGroup this condition belongs to */
  groupId: Scalars['Int']['output'];
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
};

/** QuestionCondition action — now set once per Question, not per condition */
export type QuestionConditionActionType =
  /** Hide the question */
  | 'HIDE_QUESTION'
  /** Send email */
  | 'SEND_EMAIL'
  /** Show the question */
  | 'SHOW_QUESTION';

/** QuestionCondition types */
export type QuestionConditionCondition =
  /** When a question does not equal a specific value */
  | 'DOES_NOT_EQUAL'
  /** When a question (multi-value) does not include a specific value */
  | 'DOES_NOT_INCLUDE'
  /** When a question equals a specific value */
  | 'EQUAL'
  /** When a question (multi-value) includes a specific value */
  | 'INCLUDES';

/** A collection of errors related to the QuestionCondition */
export type QuestionConditionErrors = {
  __typename?: 'QuestionConditionErrors';
  conditionMatch?: Maybe<Scalars['String']['output']>;
  conditionType?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  groupId?: Maybe<Scalars['String']['output']>;
};

/**
 * One "trigger question" box in the Display Logic UI: groups together the
 * conditions (option checks) that apply to a single prior question
 * (triggerQuestionId). A Question's overall display logic is the combination
 * of all its QuestionConditionGroups, joined by its matchType (ANY/ALL).
 */
export type QuestionConditionGroup = {
  __typename?: 'QuestionConditionGroup';
  /** The individual conditions (option checks) within this group — combined with OR */
  conditions?: Maybe<Array<Maybe<QuestionCondition>>>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<QuestionConditionGroupErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The question id that this group's display logic applies to */
  questionId: Scalars['Int']['output'];
  /** The prior question whose answer is being checked */
  triggerQuestion?: Maybe<Question>;
  /** The id of the prior question whose answer is being checked */
  triggerQuestionId: Scalars['Int']['output'];
};

/** A collection of errors related to the QuestionConditionGroup */
export type QuestionConditionGroupErrors = {
  __typename?: 'QuestionConditionGroupErrors';
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  questionId?: Maybe<Scalars['String']['output']>;
  triggerQuestionId?: Maybe<Scalars['String']['output']>;
};

/** Input for a single trigger-question group, used by saveQuestionDisplayLogic */
export type QuestionConditionGroupInput = {
  /** The conditions (option checks) within this group — combined with OR */
  conditions: Array<QuestionConditionInput>;
  /** The id of the prior question whose answer is being checked */
  triggerQuestionId: Scalars['Int']['input'];
};

/** Input for a single condition within a group, used by saveQuestionDisplayLogic */
export type QuestionConditionInput = {
  /** The value(s) to match on */
  conditionMatch: Scalars['String']['input'];
  /** The type of condition/operator to evaluate */
  conditionType: QuestionConditionCondition;
};

/** How multiple QuestionConditionGroups combine to determine the overall match */
export type QuestionConditionMatchType =
  /** All groups must match */
  | 'ALL'
  /** Any one group matching is sufficient */
  | 'ANY';

/** Customization of a funder question */
export type QuestionCustomization = {
  __typename?: 'QuestionCustomization';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<QuestionCustomizationErrors>;
  /** Guidance specific to the customizing affiliation's users */
  guidanceText?: Maybe<Scalars['String']['output']>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The current status of the customization with regard to the base funder template */
  migrationStatus?: Maybe<TemplateCustomizationMigrationStatus>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The funder question this customization applies to */
  questionId: Scalars['Int']['output'];
  /** A sample answer specific to the customizing affiliation's users */
  sampleText?: Maybe<Scalars['String']['output']>;
  /** The identifier of the parent template customization */
  templateCustomizationId: Scalars['Int']['output'];
  /** The version of the funder question this customization applies to */
  versionedQuestion?: Maybe<VersionedQuestion>;
};

/** Errors related to the SectionCustomization */
export type QuestionCustomizationErrors = {
  __typename?: 'QuestionCustomizationErrors';
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  guidanceText?: Maybe<Scalars['String']['output']>;
  migrationStatus?: Maybe<Scalars['String']['output']>;
  questionId?: Maybe<Scalars['String']['output']>;
  sampleText?: Maybe<Scalars['String']['output']>;
  templateCustomizationId?: Maybe<Scalars['String']['output']>;
};

/** An overview of a Question Customization */
export type QuestionCustomizationOverview = {
  __typename?: 'QuestionCustomizationOverview';
  /** The position of the question within the section */
  displayOrder: Scalars['Int']['output'];
  /** Whether the question has custom guidance (only applicable to base funder questions) */
  hasCustomGuidance?: Maybe<Scalars['Boolean']['output']>;
  /** Whether the question has a custom sample answer (only applicable to base funder questions) */
  hasCustomSampleAnswer?: Maybe<Scalars['Boolean']['output']>;
  /** The unique identifier for the Question (either a CustomQuestion or VersionedQuestion for funder) */
  id: Scalars['Int']['output'];
  /** The status of the customization with regard to the base template (if applicable) */
  migrationStatus?: Maybe<TemplateCustomizationMigrationStatus>;
  /** The id of the question customization (customized guidance and sample text for the funder question) */
  questionCustomizationId?: Maybe<Scalars['Int']['output']>;
  /** The question text */
  questionText: Scalars['String']['output'];
  /** Whether the question belongs to a base funder template or to the customizing affiliation */
  questionType: CustomizableObjectOwnership;
};

/** A collection of errors related to the Question */
export type QuestionErrors = {
  __typename?: 'QuestionErrors';
  displayOrder?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  guidanceText?: Maybe<Scalars['String']['output']>;
  json?: Maybe<Scalars['String']['output']>;
  questionConditionIds?: Maybe<Scalars['String']['output']>;
  questionText?: Maybe<Scalars['String']['output']>;
  requirementText?: Maybe<Scalars['String']['output']>;
  sampleText?: Maybe<Scalars['String']['output']>;
  sectionId?: Maybe<Scalars['String']['output']>;
  sourceQestionId?: Maybe<Scalars['String']['output']>;
  templateId?: Maybe<Scalars['String']['output']>;
};

/** A preset repository from re3data (external source) */
export type Re3DataRepository = {
  __typename?: 'Re3DataRepository';
  /** Access restrictions */
  access?: Maybe<Scalars['String']['output']>;
  /** Certifications held */
  certificates?: Maybe<Array<Scalars['String']['output']>>;
  /** Contact information */
  contact?: Maybe<Scalars['String']['output']>;
  /** When the repository record was created */
  created?: Maybe<Scalars['String']['output']>;
  /** A description of the repository */
  description?: Maybe<Scalars['String']['output']>;
  /** The unique identifier from re3data */
  id: Scalars['String']['output'];
  /** Keywords to assist in finding the repository */
  keywords?: Maybe<Array<Scalars['String']['output']>>;
  /** When the repository record was last updated */
  modified?: Maybe<Scalars['String']['output']>;
  /** The name of the repository */
  name: Scalars['String']['output'];
  /** Persistent identifier systems supported */
  pidSystem?: Maybe<Array<Scalars['String']['output']>>;
  /** Data policies */
  policies?: Maybe<Array<Scalars['String']['output']>>;
  /** Provider types */
  providerTypes?: Maybe<Array<Scalars['String']['output']>>;
  /** The Categories/Types of the repository */
  repositoryTypes?: Maybe<Array<Scalars['String']['output']>>;
  /** Software used */
  software?: Maybe<Array<Scalars['String']['output']>>;
  /** The source of this repository */
  source: RepositorySource;
  /** Subject areas covered by the repository */
  subjects?: Maybe<Array<Scalars['String']['output']>>;
  /** Upload types supported */
  uploadTypes?: Maybe<Array<Scalars['String']['output']>>;
  /** The taxonomy URL of the repository */
  uri?: Maybe<Scalars['String']['output']>;
  /** The website URL */
  website?: Maybe<Scalars['String']['output']>;
};

/** A repository type from re3data with optional count */
export type Re3RepositoryType = {
  __typename?: 'Re3RepositoryType';
  /** The count of repositories with this type (if requested) */
  count?: Maybe<Scalars['Int']['output']>;
  /** The repository type string */
  type: Scalars['String']['output'];
};

export type Re3RepositoryTypesListInput = {
  /** Whether to include the count of repositories for each type */
  includeCount?: InputMaybe<Scalars['Boolean']['input']>;
  /** Maximum number of distinct types to return (default: 100) */
  maxResults?: InputMaybe<Scalars['Int']['input']>;
};

/** Results from re3data repository types list query */
export type Re3RepositoryTypesListResults = {
  __typename?: 'Re3RepositoryTypesListResults';
  /** The total number of distinct repository types found */
  totalCount: Scalars['Int']['output'];
  /** The list of distinct repository types from re3data */
  types: Array<Re3RepositoryType>;
};

/** A subject area from re3data with optional count */
export type Re3Subject = {
  __typename?: 'Re3Subject';
  /** The count of repositories with this subject (if requested) */
  count?: Maybe<Scalars['Int']['output']>;
  /** The subject string */
  subject: Scalars['String']['output'];
};

export type Re3SubjectListInput = {
  /** Whether to include the count of repositories for each subject */
  includeCount?: InputMaybe<Scalars['Boolean']['input']>;
  /** Maximum number of distinct subjects to return (default: 100) */
  maxResults?: InputMaybe<Scalars['Int']['input']>;
};

/** Results from re3data subject list query */
export type Re3SubjectListResults = {
  __typename?: 'Re3SubjectListResults';
  /** The list of distinct subjects from re3data */
  subjects: Array<Re3Subject>;
  /** The total number of distinct subjects found */
  totalCount: Scalars['Int']['output'];
};

/** The confidence of the related work match */
export type RelatedWorkConfidence =
  /** High confidence */
  | 'HIGH'
  /** Low confidence */
  | 'LOW'
  /** Medium confidence */
  | 'MEDIUM';

export type RelatedWorkSearchResult = {
  __typename?: 'RelatedWorkSearchResult';
  /** Details which authors matched from the work and the fields they matched on */
  authorMatches?: Maybe<Array<ItemMatch>>;
  /** Details which awards matched from the work and the fields they matched on */
  awardMatches?: Maybe<Array<ItemMatch>>;
  /** The confidence of the related work match */
  confidence?: Maybe<RelatedWorkConfidence>;
  /** Details how relevant the title and abstract of the work were to the plan */
  contentMatch?: Maybe<ContentMatch>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object. Null if the related work was automatically found */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Details whether the work's DOI was found on a funder award page */
  doiMatch?: Maybe<DoiMatch>;
  /** Details which funders matched from the work and the fields they matched on */
  funderMatches?: Maybe<Array<ItemMatch>>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Details which institutions matched from the work and the fields they matched on */
  institutionMatches?: Maybe<Array<ItemMatch>>;
  /** The timestamp when the Object was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The unique identifier of the plan that this related work has been matched to */
  planId?: Maybe<Scalars['Int']['output']>;
  /** The title of the plan that this related work has been matched to */
  planTitle?: Maybe<Scalars['String']['output']>;
  /** The unique identifier of the project that this related work has been matched to */
  projectId?: Maybe<Scalars['Int']['output']>;
  /** The confidence score indicating how well the work matches the plan */
  score?: Maybe<Scalars['Float']['output']>;
  /** The maximum confidence score returned when this work was matched to the plan */
  scoreMax?: Maybe<Scalars['Float']['output']>;
  /** The normalised confidence score from 0.0-1.0 */
  scoreNorm?: Maybe<Scalars['Float']['output']>;
  /** Whether the related work was automatically or manually added */
  sourceType?: Maybe<RelatedWorkSourceType>;
  /** The status of the related work */
  status: RelatedWorkStatus;
  /** The version of the work that the plan was matched to */
  workVersion: WorkVersion;
};

export type RelatedWorkSearchResults = PaginatedQueryResults & {
  __typename?: 'RelatedWorkSearchResults';
  /** The sortFields that are available for this query (for standard offset pagination only!) */
  availableSortFields?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** Count of confidence values returned in the query */
  confidenceCounts?: Maybe<Array<TypeCount>>;
  /** The current offset of the results (for standard offset pagination) */
  currentOffset?: Maybe<Scalars['Int']['output']>;
  /** Whether or not there is a next page */
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not there is a previous page */
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  /** The TemplateSearchResults that match the search criteria */
  items?: Maybe<Array<Maybe<RelatedWorkSearchResult>>>;
  /** The number of items returned */
  limit?: Maybe<Scalars['Int']['output']>;
  /** The cursor to use for the next page of results (for infinite scroll/load more) */
  nextCursor?: Maybe<Scalars['String']['output']>;
  /** The count of the number of related works after the status filter is applied but doesn't include any other filters */
  statusOnlyCount?: Maybe<Scalars['Int']['output']>;
  /** The total number of possible items */
  totalCount?: Maybe<Scalars['Int']['output']>;
  /** Counts of work types returned in the query */
  workTypeCounts?: Maybe<Array<TypeCount>>;
};

/** The origin of the related work entry */
export type RelatedWorkSourceType =
  | 'SYSTEM_MATCHED'
  | 'USER_ADDED';

export type RelatedWorkStatsResults = {
  __typename?: 'RelatedWorkStatsResults';
  /** Count of accepted related works */
  acceptedCount?: Maybe<Scalars['Int']['output']>;
  /** Whether the plan is published (if request was for a plan) or whether any plan is published (if request was for a project) */
  hasPublishedPlan?: Maybe<Scalars['Boolean']['output']>;
  /** Count of pending related works */
  pendingCount?: Maybe<Scalars['Int']['output']>;
  /** Count of rejected related works */
  rejectedCount?: Maybe<Scalars['Int']['output']>;
  /** The total number of related works */
  totalCount?: Maybe<Scalars['Int']['output']>;
};

/** The status of the related work */
export type RelatedWorkStatus =
  /** The related work has been marked as related to a plan by a user */
  | 'ACCEPTED'
  /** The related work is pending assessment by a user */
  | 'PENDING'
  /** The related work has been marked as not related to a plan by a user */
  | 'REJECTED';

/** Related work search filter options */
export type RelatedWorksFilterOptions = {
  /** The confidence of the match */
  confidence?: InputMaybe<RelatedWorkConfidence>;
  /** Filter by Plan ID */
  planId?: InputMaybe<Scalars['Int']['input']>;
  /** Filter results by the related work status */
  status?: InputMaybe<RelatedWorkStatus>;
  /** The type of work to filter by */
  workType?: InputMaybe<WorkType>;
};

/** Identifier type for calling related works endpoints */
export type RelatedWorksIdentifierType =
  | 'PLAN_ID'
  | 'PROJECT_ID';

export type RelationType =
  | 'CITES'
  | 'COLLECTS'
  | 'COMPILES'
  | 'CONTINUES'
  | 'DESCRIBES'
  | 'DOCUMENTS'
  | 'HAS_METADATA'
  | 'HAS_PART'
  | 'HAS_VERSION'
  | 'IS_CITED_BY'
  | 'IS_COLLECTED_BY'
  | 'IS_COMPILED_BY'
  | 'IS_CONTINUED_BY'
  | 'IS_DERIVED_FROM'
  | 'IS_DESCRIBED_BY'
  | 'IS_DOCUMENTED_BY'
  | 'IS_IDENTICAL_TO'
  | 'IS_METADATA_FOR'
  | 'IS_NEW_VERSION_OF'
  | 'IS_OBSOLETED_BY'
  | 'IS_ORIGINAL_FORM_OF'
  | 'IS_PART_OF'
  | 'IS_PREVIOUS_VERSION_OF'
  | 'IS_PUBLISHED_IN'
  | 'IS_REFERENCED_BY'
  | 'IS_REQUIRED_BY'
  | 'IS_REVIEWED_BY'
  | 'IS_SOURCE_OF'
  | 'IS_SUPPLEMENTED_BY'
  | 'IS_SUPPLEMENT_TO'
  | 'IS_VARIANT_FORM_OF'
  | 'IS_VERSION_OF'
  | 'OBSOLETES'
  | 'REFERENCES'
  | 'REQUIRES'
  | 'REVIEWS';

/** The results of reordering the questions */
export type ReorderQuestionsResult = {
  __typename?: 'ReorderQuestionsResult';
  /** Error messages */
  errors?: Maybe<QuestionErrors>;
  /** The reordered sections */
  questions?: Maybe<Array<Question>>;
};

/** The results of reordering the sections */
export type ReorderSectionsResult = {
  __typename?: 'ReorderSectionsResult';
  /** Error messages */
  errors?: Maybe<SectionErrors>;
  /** The reordered sections */
  sections?: Maybe<Array<Section>>;
};

/** Union type for repository search results (can be custom or re3data) */
export type Repository = CustomRepository | Re3DataRepository;

/** A collection of errors related to the Repository */
export type RepositoryErrors = {
  __typename?: 'RepositoryErrors';
  description?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  keywords?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  re3dataId?: Maybe<Scalars['String']['output']>;
  repositoryTypes?: Maybe<Scalars['String']['output']>;
  researchDomainIds?: Maybe<Scalars['String']['output']>;
  uri?: Maybe<Scalars['String']['output']>;
  website?: Maybe<Scalars['String']['output']>;
};

export type RepositorySearchInput = {
  /** The keyword to filter custom repositories by */
  keyword?: InputMaybe<Scalars['String']['input']>;
  /** The pagination options */
  paginationOptions?: InputMaybe<PaginationOptions>;
  /** The repository category/type (for custom and re3data repositories). Accepts values: disciplinary, institutional, other, multidisciplinary, project-related, governmental */
  repositoryType?: InputMaybe<Scalars['String']['input']>;
  /** The subject areas from re3data (for re3data repositories). Repositories matching ANY of the provided subjects will be returned. Custom repositories have no subject matching. */
  subjects?: InputMaybe<Array<Scalars['String']['input']>>;
  /** The search term */
  term?: InputMaybe<Scalars['String']['input']>;
};

export type RepositorySearchResults = PaginatedQueryResults & {
  __typename?: 'RepositorySearchResults';
  /** The sortFields that are available for this query (for standard offset pagination only!) */
  availableSortFields?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** The current offset of the results (for standard offset pagination) */
  currentOffset?: Maybe<Scalars['Int']['output']>;
  /** Whether or not there is a next page */
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not there is a previous page */
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  /** The Repository search results that match the search criteria */
  items?: Maybe<Array<Maybe<Repository>>>;
  /** The number of items returned */
  limit?: Maybe<Scalars['Int']['output']>;
  /** The cursor to use for the next page of results (for infinite scroll/load more) */
  nextCursor?: Maybe<Scalars['String']['output']>;
  /** The total number of possible items */
  totalCount?: Maybe<Scalars['Int']['output']>;
};

export type RepositorySource =
  /** A custom repository managed in this system */
  | 'CUSTOM'
  /** A preset repository from re3data */
  | 'RE3DATA';

/** An aread of research (e.g. Electrical Engineering, Cellular biology, etc.) */
export type ResearchDomain = {
  __typename?: 'ResearchDomain';
  /** The child research domains (if applicable) */
  childResearchDomains?: Maybe<Array<ResearchDomain>>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** A description of the type of research covered by the domain */
  description?: Maybe<Scalars['String']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<ResearchDomainErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The name of the domain */
  name: Scalars['String']['output'];
  /** The parent research domain (if applicable). If this is blank then it is a top level domain. */
  parentResearchDomain?: Maybe<ResearchDomain>;
  /** The ID of the parent research domain (if applicable) */
  parentResearchDomainId?: Maybe<Scalars['Int']['output']>;
  /** The taxonomy URL of the research domain */
  uri: Scalars['String']['output'];
};

/** A collection of errors related to the ResearchDomain */
export type ResearchDomainErrors = {
  __typename?: 'ResearchDomainErrors';
  childResearchDomainIds?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  parentResearchDomainId?: Maybe<Scalars['String']['output']>;
  uri?: Maybe<Scalars['String']['output']>;
};

export type ResearchDomainSearchResults = PaginatedQueryResults & {
  __typename?: 'ResearchDomainSearchResults';
  /** The sortFields that are available for this query (for standard offset pagination only!) */
  availableSortFields?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** The current offset of the results (for standard offset pagination) */
  currentOffset?: Maybe<Scalars['Int']['output']>;
  /** Whether or not there is a next page */
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not there is a previous page */
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  /** The TemplateSearchResults that match the search criteria */
  items?: Maybe<Array<Maybe<ResearchDomain>>>;
  /** The number of items returned */
  limit?: Maybe<Scalars['Int']['output']>;
  /** The cursor to use for the next page of results (for infinite scroll/load more) */
  nextCursor?: Maybe<Scalars['String']['output']>;
  /** The total number of possible items */
  totalCount?: Maybe<Scalars['Int']['output']>;
};

export type ResearchOutputType = {
  __typename?: 'ResearchOutputType';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** A longer description of the research output type useful for tooltips */
  description?: Maybe<Scalars['String']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<ResearchOutputTypeErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The name/label of the research output type */
  name: Scalars['String']['output'];
  /** The value/slug of the research output type */
  value: Scalars['String']['output'];
};

/** A collection of errors related to the research output type */
export type ResearchOutputTypeErrors = {
  __typename?: 'ResearchOutputTypeErrors';
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['String']['output']>;
};

/** Input for replacing a question's entire display logic configuration */
export type SaveQuestionDisplayLogicInput = {
  /** Whether to show or hide the question (or send an email) when the logic matches */
  action: QuestionConditionActionType;
  /** The full set of trigger-question groups replacing any existing ones */
  groups: Array<QuestionConditionGroupInput>;
  /** Whether ANY or ALL of the groups must match */
  matchType: QuestionConditionMatchType;
  /** The id of the question this display logic applies to */
  questionId: Scalars['Int']['input'];
};

/** A Section that contains a list of questions in a template */
export type Section = {
  __typename?: 'Section';
  /** Whether or not this Section is designated as a 'Best Practice' section */
  bestPractice?: Maybe<Scalars['Boolean']['output']>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The order in which the section will be displayed in the template */
  displayOrder?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<SectionErrors>;
  /** The guidance to help user with section */
  guidance?: Maybe<Scalars['String']['output']>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The section introduction */
  introduction?: Maybe<Scalars['String']['output']>;
  /** Indicates whether or not the section has changed since the template was last published */
  isDirty: Scalars['Boolean']['output'];
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The section title */
  name: Scalars['String']['output'];
  /** The questions associated with this section */
  questions?: Maybe<Array<Question>>;
  /** Requirements that a user must consider in this section */
  requirements?: Maybe<Scalars['String']['output']>;
  /** The Tags associated with this section. A section might not have any tags */
  tags?: Maybe<Array<Maybe<Tag>>>;
  /** The template that the section is associated with */
  template?: Maybe<Template>;
};

/** Customization of a funder section */
export type SectionCustomization = {
  __typename?: 'SectionCustomization';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<SectionCustomizationErrors>;
  /** Guidance specific to the customizing affiliation's users */
  guidance?: Maybe<Scalars['String']['output']>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The current status of the customization with regard to the base funder template */
  migrationStatus?: Maybe<TemplateCustomizationMigrationStatus>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The identifier of the published funder section */
  sectionId: Scalars['Int']['output'];
  /** The identifier of the parent template customization */
  templateCustomizationId: Scalars['Int']['output'];
  /** The versioned section that this customization applies to */
  versionedSection?: Maybe<VersionedSection>;
};

/** Errors related to the SectionCustomization */
export type SectionCustomizationErrors = {
  __typename?: 'SectionCustomizationErrors';
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  guidance?: Maybe<Scalars['String']['output']>;
  migrationStatus?: Maybe<Scalars['String']['output']>;
  sectionId?: Maybe<Scalars['String']['output']>;
  templateCustomizationId?: Maybe<Scalars['String']['output']>;
};

/** An overview of a Section Customization */
export type SectionCustomizationOverview = {
  __typename?: 'SectionCustomizationOverview';
  /** The order of the section within the template */
  displayOrder: Scalars['Int']['output'];
  /** Whether the question has custom guidance (only applicable to base funder questions) */
  hasCustomGuidance?: Maybe<Scalars['Boolean']['output']>;
  /** The unique identifier for the Section (either a CustomSection or VersionedSection for funder) */
  id: Scalars['Int']['output'];
  /** The status of the customization with regard to the base template (if applicable) */
  migrationStatus?: Maybe<TemplateCustomizationMigrationStatus>;
  /** The section title */
  name: Scalars['String']['output'];
  /** The questions associated with this section */
  questions?: Maybe<Array<QuestionCustomizationOverview>>;
  /** The id of the section customization (customized guidance for the funder section) */
  sectionCustomizationId?: Maybe<Scalars['Int']['output']>;
  /** Whether the section belongs to a base funder template or to the customizing affiliation */
  sectionType: CustomizableObjectOwnership;
};

/** A collection of errors related to the Section */
export type SectionErrors = {
  __typename?: 'SectionErrors';
  displayOrder?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  guidance?: Maybe<Scalars['String']['output']>;
  introduction?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  questionIds?: Maybe<Scalars['String']['output']>;
  requirements?: Maybe<Scalars['String']['output']>;
  tags?: Maybe<Scalars['String']['output']>;
  templateId?: Maybe<Scalars['String']['output']>;
};

/** Section version type */
export type SectionVersionType =
  /** Draft - saved state for internal review */
  | 'DRAFT'
  /** Published - saved state for use when creating DMPs */
  | 'PUBLISHED';

/** A Tag is a way to group similar types of categories together */
export type Tag = {
  __typename?: 'Tag';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The tag description */
  description?: Maybe<Scalars['String']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<TagErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The tag name */
  name: Scalars['String']['output'];
  /** The slug */
  slug: Scalars['String']['output'];
};

/** A collection of errors related to the Tag */
export type TagErrors = {
  __typename?: 'TagErrors';
  description?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

/** Input for Tag operations */
export type TagInput = {
  /** The description of the Tag */
  description?: InputMaybe<Scalars['String']['input']>;
  /** The unique identifier for the Tag */
  id?: InputMaybe<Scalars['Int']['input']>;
  /** The name of the Tag */
  name?: InputMaybe<Scalars['String']['input']>;
  /** The slug of the Tag */
  slug?: InputMaybe<Scalars['String']['input']>;
};

/** A Template used to create DMPs */
export type Template = {
  __typename?: 'Template';
  /** Admin users associated with the template's owner */
  admins?: Maybe<Array<UserSummary>>;
  /** Whether or not this Template is designated as a 'Best Practice' template */
  bestPractice: Scalars['Boolean']['output'];
  /** Users from different affiliations who have been invited to collaborate on this template */
  collaborators?: Maybe<Array<TemplateCollaborator>>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** A description of the purpose of the template */
  description?: Maybe<Scalars['String']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<TemplateErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Whether or not this is the default template */
  isDefault?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not the Template has had any changes since it was last published */
  isDirty: Scalars['Boolean']['output'];
  /** The template's language */
  languageId: Scalars['String']['output'];
  /** The last published date */
  latestPublishDate?: Maybe<Scalars['String']['output']>;
  /** The last published version */
  latestPublishVersion?: Maybe<Scalars['String']['output']>;
  /** Visibility set for the last published template */
  latestPublishVisibility?: Maybe<TemplateVisibility>;
  /** The funder and sample plan links associated with the Template (optionally filtered by type) */
  links?: Maybe<Array<TemplateLink>>;
  /** The maximum number of links of the specified type that the Template can have */
  maxLinks?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The name/title of the template */
  name: Scalars['String']['output'];
  /** The affiliation that the template belongs to */
  owner?: Maybe<Affiliation>;
  /** The Sections associated with the template */
  sections?: Maybe<Array<Maybe<Section>>>;
  /** The template that this one was derived from */
  sourceTemplateId?: Maybe<Scalars['Int']['output']>;
  /** The versioned template that this one was derived from */
  sourceVersionedTemplateId?: Maybe<Scalars['Int']['output']>;
};


/** A Template used to create DMPs */
export type TemplateLinksArgs = {
  linkType?: InputMaybe<TemplateLinkType>;
};


/** A Template used to create DMPs */
export type TemplateMaxLinksArgs = {
  linkType: TemplateLinkType;
};

/** A user that that belongs to a different affiliation that can edit the Template */
export type TemplateCollaborator = {
  __typename?: 'TemplateCollaborator';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The collaborator's email */
  email: Scalars['String']['output'];
  /** Errors associated with the Object */
  errors?: Maybe<TemplateCollaboratorErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The user who invited the collaborator */
  invitedBy?: Maybe<UserSummary>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The template the collaborator may edit */
  template?: Maybe<Template>;
  /** The collaborator (if they have an account) */
  user?: Maybe<UserSummary>;
};

/** A collection of errors related to the TemplateCollaborator */
export type TemplateCollaboratorErrors = {
  __typename?: 'TemplateCollaboratorErrors';
  email?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  invitedById?: Maybe<Scalars['String']['output']>;
  templateId?: Maybe<Scalars['String']['output']>;
  userId?: Maybe<Scalars['String']['output']>;
};

/** A Customization of a funder template */
export type TemplateCustomization = {
  __typename?: 'TemplateCustomization';
  /** The affiliation that the customization belongs to */
  affiliationId: Scalars['String']['output'];
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The current published version of the base funder template */
  currentVersionedTemplateId: Scalars['Int']['output'];
  /** Errors associated with the Object */
  errors?: Maybe<TemplateCustomizationErrors>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Whether the customization has been modified since it was last published */
  isDirty: Scalars['Boolean']['output'];
  /** The date this customization was last published */
  latestPublishedDate?: Maybe<Scalars['String']['output']>;
  /** The status of the customizations with regard to the base template */
  migrationStatus: TemplateCustomizationMigrationStatus;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The status of the customization */
  status: TemplateCustomizationStatus;
  /** The name of the parent template, included for convenience when fetching a customization with its template name */
  templateName?: Maybe<Scalars['String']['output']>;
};

/** A collection of errors related to the Template Customization */
export type TemplateCustomizationErrors = {
  __typename?: 'TemplateCustomizationErrors';
  affiliationId?: Maybe<Scalars['String']['output']>;
  currentVersionedTemplateId?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  templateId?: Maybe<Scalars['String']['output']>;
};

/** The status of a Template Customization with regard to the funder template */
export type TemplateCustomizationMigrationStatus =
  /** The customization is tracking the published version of the funder template */
  | 'OK'
  /** The customization is tracking a funder template that is no longer published */
  | 'ORPHANED'
  /** The customization is tracking an unpublished version of the funder template */
  | 'STALE';

/** An overview of a Template Customization */
export type TemplateCustomizationOverview = {
  __typename?: 'TemplateCustomizationOverview';
  customizationId: Scalars['Int']['output'];
  customizationIsDirty: Scalars['Boolean']['output'];
  customizationLastCustomized?: Maybe<Scalars['String']['output']>;
  customizationLastCustomizedById?: Maybe<Scalars['Int']['output']>;
  customizationLastCustomizedByName?: Maybe<Scalars['String']['output']>;
  customizationLastPublishedDate?: Maybe<Scalars['String']['output']>;
  customizationMigrationStatus: TemplateCustomizationMigrationStatus;
  customizationStatus: TemplateCustomizationStatus;
  errors?: Maybe<TemplateCustomizationErrors>;
  sections?: Maybe<Array<SectionCustomizationOverview>>;
  versionedTemplateAffiliationId: Scalars['String']['output'];
  versionedTemplateAffiliationName: Scalars['String']['output'];
  versionedTemplateDescription?: Maybe<Scalars['String']['output']>;
  versionedTemplateId: Scalars['Int']['output'];
  versionedTemplateLastModified: Scalars['String']['output'];
  versionedTemplateName: Scalars['String']['output'];
  versionedTemplateVersion: Scalars['String']['output'];
};

/** The status of a Template Customization */
export type TemplateCustomizationStatus =
  /** The customization has been archived */
  | 'ARCHIVED'
  /** The customization is not currently published */
  | 'DRAFT'
  /** The customization is published and can be used by researchers */
  | 'PUBLISHED';

/** A collection of errors related to the Template */
export type TemplateErrors = {
  __typename?: 'TemplateErrors';
  collaboratorIds?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  languageId?: Maybe<Scalars['String']['output']>;
  latestPublishVersion?: Maybe<Scalars['String']['output']>;
  latestPublishVisibility?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  ownerId?: Maybe<Scalars['String']['output']>;
  sectionIds?: Maybe<Scalars['String']['output']>;
  sourceTemplateId?: Maybe<Scalars['String']['output']>;
  sourceVersionedTemplateId?: Maybe<Scalars['String']['output']>;
};

/** A link that is displayed alongside a Template */
export type TemplateLink = {
  __typename?: 'TemplateLink';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<TemplateLinkErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The type of link */
  linkType: TemplateLinkType;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The id of the Template the link belongs to */
  templateId: Scalars['Int']['output'];
  /** The text to display for the link */
  text?: Maybe<Scalars['String']['output']>;
  /** The URL */
  url: Scalars['String']['output'];
};

/** A collection of errors related to the TemplateLink */
export type TemplateLinkErrors = {
  __typename?: 'TemplateLinkErrors';
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  linkType?: Maybe<Scalars['String']['output']>;
  templateId?: Maybe<Scalars['String']['output']>;
  text?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

/** The type of link */
export type TemplateLinkType =
  /** A link to the funder's website or guidance about the requirements for the Template */
  | 'FUNDER'
  /** A link to a sample plan provided by the funder */
  | 'SAMPLE_PLAN';

/** A search result for templates */
export type TemplateSearchResult = {
  __typename?: 'TemplateSearchResult';
  /** Whether or not this Template is designated as a 'Best Practice' template */
  bestPractice?: Maybe<Scalars['Boolean']['output']>;
  /** The timestamp when the Template was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The id of the person who created the template */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** the name of the person who created the template */
  createdByName?: Maybe<Scalars['String']['output']>;
  /** A description of the purpose of the template */
  description?: Maybe<Scalars['String']['output']>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Whether or not this is the default template */
  isDefault?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not the Template has had any changes since it was last published */
  isDirty?: Maybe<Scalars['Boolean']['output']>;
  /** The last published date */
  latestPublishDate?: Maybe<Scalars['String']['output']>;
  /** The last published version */
  latestPublishVersion?: Maybe<Scalars['String']['output']>;
  /** Visibility set for the last published template */
  latestPublishVisibility?: Maybe<TemplateVisibility>;
  /** The timestamp when the Template was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** The id of the person who last modified the template */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The name of the person who last modified the template */
  modifiedByName?: Maybe<Scalars['String']['output']>;
  /** The name/title of the template */
  name?: Maybe<Scalars['String']['output']>;
  /** The display name of the affiliation that owns the Template */
  ownerDisplayName?: Maybe<Scalars['String']['output']>;
  /** The id of the affiliation that owns the Template */
  ownerId?: Maybe<Scalars['String']['output']>;
};

/** Paginated results of a search for templates */
export type TemplateSearchResults = PaginatedQueryResults & {
  __typename?: 'TemplateSearchResults';
  /** The sortFields that are available for this query (for standard offset pagination only!) */
  availableSortFields?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** The current offset of the results (for standard offset pagination) */
  currentOffset?: Maybe<Scalars['Int']['output']>;
  /** Whether or not there is a next page */
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not there is a previous page */
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  /** The TemplateSearchResults that match the search criteria */
  items?: Maybe<Array<Maybe<TemplateSearchResult>>>;
  /** The number of items returned */
  limit?: Maybe<Scalars['Int']['output']>;
  /** The cursor to use for the next page of results (for infinite scroll/load more) */
  nextCursor?: Maybe<Scalars['String']['output']>;
  /** The total number of possible items */
  totalCount?: Maybe<Scalars['Int']['output']>;
};

/** Template version type */
export type TemplateVersionType =
  /** Draft - saved state for internal review */
  | 'DRAFT'
  /** Published - saved state for use when creating DMPs */
  | 'PUBLISHED';

/** Template visibility */
export type TemplateVisibility =
  /** Visible only to users of your institution/affiliation */
  | 'ORGANIZATION'
  /** Visible to all users */
  | 'PUBLIC';

export type TypeCount = {
  __typename?: 'TypeCount';
  count: Scalars['Int']['output'];
  typeId: Scalars['String']['output'];
};

export type UpdateAnswerInput = {
  id: Scalars['Int']['input'];
  json?: InputMaybe<Scalars['String']['input']>;
};

/** Input parameters for updating a custom section */
export type UpdateCustomQuestionInput = {
  /** The id of the custom question */
  customQuestionId: Scalars['Int']['input'];
  /** The custom question guidance */
  guidanceText?: InputMaybe<Scalars['String']['input']>;
  /** The custom question JSON */
  json: Scalars['String']['input'];
  /** The custom question text */
  questionText: Scalars['String']['input'];
  /** Whether the user is required to answer the question */
  required?: InputMaybe<Scalars['Boolean']['input']>;
  /** The custom question requirements */
  requirementText?: InputMaybe<Scalars['String']['input']>;
  /** The custom question sample answer */
  sampleText?: InputMaybe<Scalars['String']['input']>;
  /** Whether the sample answer should be used as the default answer */
  useSampleTextAsDefault?: InputMaybe<Scalars['Boolean']['input']>;
};

/** Input parameters for updating a custom section */
export type UpdateCustomSectionInput = {
  /** The id of the custom section */
  customSectionId: Scalars['Int']['input'];
  /** The custom guidance for the custom section */
  guidance?: InputMaybe<Scalars['String']['input']>;
  /** The introduction to the custom section */
  introduction?: InputMaybe<Scalars['String']['input']>;
  /** The custom section name */
  name: Scalars['String']['input'];
  /** The requirements for the custom section */
  requirements?: InputMaybe<Scalars['String']['input']>;
};

/** Input to update an entire Project and Plan */
export type UpdateEntirePlanInput = {
  /** Related Works associated with the plan */
  acceptedWorks?: InputMaybe<Array<EntirePlanAcceptedWorkFragment>>;
  /** External identifiers for the plan (for use when integrating with external systems) */
  alternateIdentifiers?: InputMaybe<Array<Scalars['String']['input']>>;
  /** The answers to the questions in the plan's narrative */
  answers?: InputMaybe<Array<EntirePlanAnswerFragment>>;
  /** The DMP id of the plan (required if no 'id' is provided) */
  dmpId?: InputMaybe<Scalars['String']['input']>;
  /** The funding sources associated with the data described in the plan */
  funding?: InputMaybe<Array<EntirePlanFundingFragment>>;
  /** The id of the plan (required if no 'dmpId' is provided) */
  id?: InputMaybe<Scalars['Int']['input']>;
  /** The language of the plan */
  languageId?: InputMaybe<Scalars['String']['input']>;
  /** The project members involved with the data described in the plan */
  members?: InputMaybe<Array<EntirePlanMemberFragment>>;
  /** The research project this plan is associated with */
  project: EntirePlanProjectFragment;
  /** The status of the plan */
  status?: InputMaybe<PlanStatus>;
  /** The title of the plan */
  title: Scalars['String']['input'];
  /** The visibility of the plan */
  visibility?: InputMaybe<PlanVisibility>;
};

/** Input for updating a GuidanceGroup */
export type UpdateGuidanceGroupInput = {
  /** Whether this is a best practice GuidanceGroup */
  bestPractice?: InputMaybe<Scalars['Boolean']['input']>;
  /** The description of the GuidanceGroup */
  description?: InputMaybe<Scalars['String']['input']>;
  /** The unique identifier for the GuidanceGroup to update */
  guidanceGroupId: Scalars['Int']['input'];
  /** The name of the GuidanceGroup */
  name?: InputMaybe<Scalars['String']['input']>;
  /** Whether this is an optional subset for departmental use */
  optionalSubset?: InputMaybe<Scalars['Boolean']['input']>;
};

/** Input for updating a Guidance item */
export type UpdateGuidanceInput = {
  /** The unique identifier for the Guidance */
  guidanceId: Scalars['Int']['input'];
  /** The guidance text content */
  guidanceText?: InputMaybe<Scalars['String']['input']>;
  /** The Tags associated with this Guidance */
  tagId?: InputMaybe<Scalars['Int']['input']>;
};

export type UpdateMetadataStandardInput = {
  /** A description of the metadata standard */
  description?: InputMaybe<Scalars['String']['input']>;
  /** The id of the MetadataStandard */
  id: Scalars['Int']['input'];
  /** Keywords to assist in finding the metadata standard */
  keywords?: InputMaybe<Array<Scalars['String']['input']>>;
  /** The name of the metadata standard */
  name: Scalars['String']['input'];
  /** Research domains associated with the metadata standard */
  researchDomainIds?: InputMaybe<Array<Scalars['Int']['input']>>;
  /** The taxonomy URL (do not make this up! should resolve to an HTML/JSON representation of the object) */
  uri?: InputMaybe<Scalars['String']['input']>;
};

export type UpdatePlanInput = {
  /** Alternate identifiers for the plan */
  alternateIdentifiers?: InputMaybe<Array<Scalars['String']['input']>>;
  /** Whether or not the plan is featured on the public plans page */
  featured?: InputMaybe<Scalars['Boolean']['input']>;
  /** The Plan id */
  id?: InputMaybe<Scalars['Int']['input']>;
  /** The language of the plan */
  languageId?: InputMaybe<Scalars['String']['input']>;
  /** The status of the plan */
  status?: InputMaybe<PlanStatus>;
  /** The title of the plan */
  title?: InputMaybe<Scalars['String']['input']>;
  /** The visibility of the plan */
  visibility?: InputMaybe<PlanVisibility>;
};

export type UpdateProjectFundingInput = {
  /** The funder's unique id/url for the call for submissions to apply for a grant */
  funderOpportunityNumber?: InputMaybe<Scalars['String']['input']>;
  /** The funder's unique id/url for the research project (normally assigned after the grant has been awarded) */
  funderProjectNumber?: InputMaybe<Scalars['String']['input']>;
  /** The funder's unique id/url for the award/grant (normally assigned after the grant has been awarded) */
  grantId?: InputMaybe<Scalars['String']['input']>;
  /** The project funder */
  projectFundingId: Scalars['Int']['input'];
  /** The status of the funding resquest */
  status?: InputMaybe<ProjectFundingStatus>;
};

export type UpdateProjectInput = {
  /** The research project description/abstract */
  abstractText?: InputMaybe<Scalars['String']['input']>;
  /** The actual or anticipated end date of the project */
  endDate?: InputMaybe<Scalars['String']['input']>;
  /** The project's id */
  id: Scalars['Int']['input'];
  /** Whether or not the project is a mock/test */
  isTestProject?: InputMaybe<Scalars['Boolean']['input']>;
  /** The id of the research domain */
  researchDomainId?: InputMaybe<Scalars['Int']['input']>;
  /** The actual or anticipated start date for the project */
  startDate?: InputMaybe<Scalars['String']['input']>;
  /** The title of the research project */
  title: Scalars['String']['input'];
};

export type UpdateProjectMemberInput = {
  /** The Member's affiliation URI */
  affiliationId?: InputMaybe<Scalars['String']['input']>;
  /** The Member's affiliation name */
  affiliationName?: InputMaybe<Scalars['String']['input']>;
  /** The Member's email address */
  email?: InputMaybe<Scalars['String']['input']>;
  /** The Member's first/given name */
  givenName?: InputMaybe<Scalars['String']['input']>;
  /** Whether or not the Member the primary contact for the Plan */
  isPrimaryContact?: InputMaybe<Scalars['Boolean']['input']>;
  /** The roles the Member has on the research project */
  memberRoleIds?: InputMaybe<Array<Scalars['Int']['input']>>;
  /** The Member's ORCID */
  orcid?: InputMaybe<Scalars['String']['input']>;
  /** The project Member */
  projectMemberId: Scalars['Int']['input'];
  /** The Member's last/sur name */
  surName?: InputMaybe<Scalars['String']['input']>;
};

/** Input parameters for updating custom guidance and sample text to a funder question */
export type UpdateQuestionCustomizationInput = {
  /** The custom guidance for the question */
  guidanceText?: InputMaybe<Scalars['String']['input']>;
  /** The identifier of the parent template customization */
  questionCustomizationId: Scalars['Int']['input'];
  /** The sample answer for the question */
  sampleText?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateQuestionInput = {
  /** The display order of the Question */
  displayOrder?: InputMaybe<Scalars['Int']['input']>;
  /** Guidance to complete the question */
  guidanceText?: InputMaybe<Scalars['String']['input']>;
  /** The JSON representation of the question type */
  json?: InputMaybe<Scalars['String']['input']>;
  /** The unique identifier for the Question */
  questionId: Scalars['Int']['input'];
  /** This will be used as a sort of title for the Question */
  questionText?: InputMaybe<Scalars['String']['input']>;
  /** To indicate whether the question is required to be completed */
  required?: InputMaybe<Scalars['Boolean']['input']>;
  /** Requirements associated with the Question */
  requirementText?: InputMaybe<Scalars['String']['input']>;
  /** Sample text to possibly provide a starting point or example to answer question */
  sampleText?: InputMaybe<Scalars['String']['input']>;
  /** The Tags associated with this question. A question might not have any tags */
  tags?: InputMaybe<Array<TagInput>>;
  /** Boolean indicating whether we should use content from sampleText as the default answer */
  useSampleTextAsDefault?: InputMaybe<Scalars['Boolean']['input']>;
};

export type UpdateRelatedWorkStatusInput = {
  /** The related work ID */
  id: Scalars['Int']['input'];
  /** The status of the related work */
  status?: InputMaybe<RelatedWorkStatus>;
};

export type UpdateRepositoryInput = {
  /** A description of the repository */
  description?: InputMaybe<Scalars['String']['input']>;
  /** The Repository id */
  id: Scalars['Int']['input'];
  /** Keywords to assist in finding the repository */
  keywords?: InputMaybe<Array<Scalars['String']['input']>>;
  /** The name of the repository */
  name: Scalars['String']['input'];
  /** The re3data identifier if this is a local copy of re3data information (e.g. 'r3d100014782') */
  re3dataId?: InputMaybe<Scalars['String']['input']>;
  /** The Categories/Types of the repository */
  repositoryTypes?: InputMaybe<Array<Scalars['String']['input']>>;
  /** Research domains associated with the repository */
  researchDomainIds?: InputMaybe<Array<Scalars['Int']['input']>>;
  /** The website URL */
  website?: InputMaybe<Scalars['String']['input']>;
};

/** Input parameters for updating custom guidance to a funder section */
export type UpdateSectionCustomizationInput = {
  /** The custom guidance for the section */
  guidance?: InputMaybe<Scalars['String']['input']>;
  /** The identifier of the parent template customization */
  sectionCustomizationId: Scalars['Int']['input'];
};

/** Input for updating a section */
export type UpdateSectionInput = {
  /** Whether or not this Section is designated as a 'Best Practice' section */
  bestPractice?: InputMaybe<Scalars['Boolean']['input']>;
  /** The order in which the section will be displayed in the template */
  displayOrder?: InputMaybe<Scalars['Int']['input']>;
  /** The guidance to help user with section */
  guidance?: InputMaybe<Scalars['String']['input']>;
  /** The section introduction */
  introduction?: InputMaybe<Scalars['String']['input']>;
  /** The section name */
  name?: InputMaybe<Scalars['String']['input']>;
  /** Requirements that a user must consider in this section */
  requirements?: InputMaybe<Scalars['String']['input']>;
  /** The unique identifer for the Section */
  sectionId: Scalars['Int']['input'];
};

/** Input parameters for updating a Template Customization */
export type UpdateTemplateCustomizationInput = {
  /** The status of the customization */
  status?: InputMaybe<TemplateCustomizationStatus>;
  /** The id of the published funder template */
  templateCustomizationId: Scalars['Int']['input'];
};

export type UpdateUserInfoInput = {
  /** The id of the affiliation if the user selected one from the typeahead list */
  affiliationId?: InputMaybe<Scalars['String']['input']>;
  /** The user's email address */
  email: Scalars['String']['input'];
  /** The user's given name */
  givenName: Scalars['String']['input'];
  /** The user's preferred language */
  languageId?: InputMaybe<Scalars['String']['input']>;
  /** The name of the affiliation if the user did not select one from the typeahead list */
  otherAffiliationName?: InputMaybe<Scalars['String']['input']>;
  /** The user's surname */
  surName: Scalars['String']['input'];
  /** The user's id */
  userId: Scalars['Int']['input'];
};

export type UpdateUserNotificationsInput = {
  /** Whether or not email notifications are on for when a Plan has a new comment */
  notify_on_comment_added: Scalars['Boolean']['input'];
  /** Whether or not email notifications are on for when feedback on a Plan is completed */
  notify_on_feedback_complete: Scalars['Boolean']['input'];
  /** Whether or not email notifications are on for when a Plan is shared with the user */
  notify_on_plan_shared: Scalars['Boolean']['input'];
  /** Whether or not email notifications are on for Plan visibility changes */
  notify_on_plan_visibility_change: Scalars['Boolean']['input'];
  /** Whether or not email notifications are on for when a Template is shared with the User (Admin only) */
  notify_on_template_shared: Scalars['Boolean']['input'];
};

export type UpdateUserProfileInput = {
  /** The id of the affiliation if the user selected one from the typeahead list */
  affiliationId?: InputMaybe<Scalars['String']['input']>;
  /** The user's first/given name */
  givenName: Scalars['String']['input'];
  /** The user's preferred language */
  languageId?: InputMaybe<Scalars['String']['input']>;
  /** The name of the affiliation if the user did not select one from the typeahead list */
  otherAffiliationName?: InputMaybe<Scalars['String']['input']>;
  /** The user's last/family name */
  surName: Scalars['String']['input'];
};

export type UpdateUserRoleInput = {
  /** The new role for the user */
  role: UserRole;
  /** The user's id */
  userId: Scalars['Int']['input'];
};

export type UpsertRelatedWorkInput = {
  /** The Digital Object Identifier (DOI) of the work */
  doi: Scalars['String']['input'];
  /** A hash of the content of this version of a work */
  hash: Scalars['MD5']['input'];
  /** The unique identifier of the plan that this related work has been matched to */
  planId?: InputMaybe<Scalars['Int']['input']>;
  /** The status to give the related work */
  status: RelatedWorkStatus;
};

/** A user of the DMPTool */
export type User = {
  __typename?: 'User';
  /** Whether the user has accepted the terms and conditions of having an account */
  acceptedTerms?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not account is active */
  active?: Maybe<Scalars['Boolean']['output']>;
  /** The user's organizational affiliation */
  affiliation?: Maybe<Affiliation>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The user's primary email address */
  email?: Maybe<Scalars['String']['output']>;
  /** The user's email addresses */
  emails?: Maybe<Array<Maybe<UserEmail>>>;
  /** Errors associated with the Object */
  errors?: Maybe<UserErrors>;
  /** The number of failed login attempts */
  failed_sign_in_attempts?: Maybe<Scalars['Int']['output']>;
  /** The user's first/given name */
  givenName?: Maybe<Scalars['String']['output']>;
  /** Whether the user has an SSO account connected to their account */
  hasSSO?: Maybe<Scalars['Boolean']['output']>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Whether or not account is archived */
  isArchived?: Maybe<Scalars['Boolean']['output']>;
  /** The user's preferred language */
  languageId: Scalars['String']['output'];
  /** The timestamp of the last login */
  last_sign_in?: Maybe<Scalars['String']['output']>;
  /** The method user for the last login: PASSWORD or SSO */
  last_sign_in_via?: Maybe<Scalars['String']['output']>;
  /** Whether or not the account is locked from failed login attempts */
  locked?: Maybe<Scalars['Boolean']['output']>;
  /** The timestamp when the Object was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** Whether or not email notifications are on for when a Plan has a new comment */
  notify_on_comment_added?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not email notifications are on for when feedback on a Plan is completed */
  notify_on_feedback_complete?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not email notifications are on for when a Plan is shared with the user */
  notify_on_plan_shared?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not email notifications are on for Plan visibility changes */
  notify_on_plan_visibility_change?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not email notifications are on for when a Template is shared with the User (Admin only) */
  notify_on_template_shared?: Maybe<Scalars['Boolean']['output']>;
  /** The user's ORCID */
  orcid?: Maybe<Scalars['Orcid']['output']>;
  /** The timestamp of when the user last changed their password */
  passwordChangedAt?: Maybe<Scalars['String']['output']>;
  /** The plans that the user created */
  plans?: Maybe<Array<Maybe<Plan>>>;
  /** The user's role within the DMPTool */
  role: UserRole;
  /** The SSO entityID for the user's affiliation */
  ssoEntityId?: Maybe<Scalars['String']['output']>;
  /** The user's last/family name */
  surName?: Maybe<Scalars['String']['output']>;
};

export type UserEmail = {
  __typename?: 'UserEmail';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The email address */
  email: Scalars['String']['output'];
  /** Errors associated with the Object */
  errors?: Maybe<UserEmailErrors>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Whether or not the email address has been confirmed */
  isConfirmed: Scalars['Boolean']['output'];
  /** Whether or not this is the primary email address */
  isPrimary: Scalars['Boolean']['output'];
  /** The timestamp when the Object was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The user the email belongs to */
  userId: Scalars['Int']['output'];
};

/** A collection of errors related to the UserEmail */
export type UserEmailErrors = {
  __typename?: 'UserEmailErrors';
  email?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  userId?: Maybe<Scalars['String']['output']>;
};

/** A collection of errors related to the User */
export type UserErrors = {
  __typename?: 'UserErrors';
  affiliationId?: Maybe<Scalars['String']['output']>;
  confirmPassword?: Maybe<Scalars['String']['output']>;
  email?: Maybe<Scalars['String']['output']>;
  emailIds?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  givenName?: Maybe<Scalars['String']['output']>;
  hasSSO?: Maybe<Scalars['String']['output']>;
  languageId?: Maybe<Scalars['String']['output']>;
  orcid?: Maybe<Scalars['String']['output']>;
  otherAffiliationName?: Maybe<Scalars['String']['output']>;
  password?: Maybe<Scalars['String']['output']>;
  role?: Maybe<Scalars['String']['output']>;
  surName?: Maybe<Scalars['String']['output']>;
};

/** The types of roles supported by the DMPTool */
export type UserRole =
  | 'ADMIN'
  | 'RESEARCHER'
  | 'SUPERADMIN';

export type UserSearchResults = PaginatedQueryResults & {
  __typename?: 'UserSearchResults';
  /** The sortFields that are available for this query (for standard offset pagination only!) */
  availableSortFields?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** The current offset of the results (for standard offset pagination) */
  currentOffset?: Maybe<Scalars['Int']['output']>;
  /** Whether or not there is a next page */
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not there is a previous page */
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  /** The TemplateSearchResults that match the search criteria */
  items?: Maybe<Array<Maybe<User>>>;
  /** The number of items returned */
  limit?: Maybe<Scalars['Int']['output']>;
  /** The cursor to use for the next page of results (for infinite scroll/load more) */
  nextCursor?: Maybe<Scalars['String']['output']>;
  /** The total number of possible items */
  totalCount?: Maybe<Scalars['Int']['output']>;
};

/**
 * A minimal view of a user for use when another object references them (e.g. a plan's creator).
 * It intentionally excludes plans, projects, notification settings, login details, etc. so that
 * traversing the graph from one object to a user can never expose other protected data.
 */
export type UserSummary = {
  __typename?: 'UserSummary';
  /** The user's organizational affiliation */
  affiliation?: Maybe<Affiliation>;
  /** The user's primary email address */
  email?: Maybe<Scalars['String']['output']>;
  /** The user's first/given name */
  givenName?: Maybe<Scalars['String']['output']>;
  /** The unique identifier for the user */
  id?: Maybe<Scalars['Int']['output']>;
  /** The user's role within the DMPTool */
  role?: Maybe<UserRole>;
  /** The user's last/family name */
  surName?: Maybe<Scalars['String']['output']>;
};

/** A snapshot of a CustomQuestion when the template customization was published. */
export type VersionedCustomQuestion = {
  __typename?: 'VersionedCustomQuestion';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The CustomQuestion this is a snapshot of, or null when that custom question has since been deleted */
  customQuestionId?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<VersionedCustomQuestionErrors>;
  /** Guidance to help the user answer this question */
  guidanceText?: Maybe<Scalars['String']['output']>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The question JSON schema definition */
  json: Scalars['String']['output'];
  /** The timestamp when the Object was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** Owner affiliation for the question */
  ownerAffiliation?: Maybe<Affiliation>;
  /** The id of the question this custom question is pinned after */
  pinnedVersionedQuestionId?: Maybe<Scalars['Int']['output']>;
  /** The type of question this custom question is pinned after (null = first question in section) */
  pinnedVersionedQuestionType?: Maybe<Scalars['String']['output']>;
  /** The question text */
  questionText: Scalars['String']['output'];
  /** Whether this question is required */
  required?: Maybe<Scalars['Boolean']['output']>;
  /** The requirement text for this question */
  requirementText?: Maybe<Scalars['String']['output']>;
  /** A sample answer for this question */
  sampleText?: Maybe<Scalars['String']['output']>;
  /** Whether the sample text should be pre-populated as the default answer */
  useSampleTextAsDefault?: Maybe<Scalars['Boolean']['output']>;
  /** The id of the section this question belongs to */
  versionedSectionId: Scalars['Int']['output'];
  /** Whether this question is pinned inside a BASE or CUSTOM section */
  versionedSectionType: Scalars['String']['output'];
  /** The VersionedTemplateCustomization this snapshot belongs to */
  versionedTemplateCustomizationId: Scalars['Int']['output'];
};

/** A collection of errors related to the VersionedCustomQuestion */
export type VersionedCustomQuestionErrors = {
  __typename?: 'VersionedCustomQuestionErrors';
  customQuestionId?: Maybe<Scalars['String']['output']>;
  /** General error messages */
  general?: Maybe<Scalars['String']['output']>;
  json?: Maybe<Scalars['String']['output']>;
  questionText?: Maybe<Scalars['String']['output']>;
  versionedSectionId?: Maybe<Scalars['String']['output']>;
  versionedTemplateCustomizationId?: Maybe<Scalars['String']['output']>;
};

/** A snapshot of a CustomSection when the template customization was published. */
export type VersionedCustomSection = {
  __typename?: 'VersionedCustomSection';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The CustomSection this is a snapshot of */
  customSectionId: Scalars['Int']['output'];
  /** Errors associated with the Object */
  errors?: Maybe<VersionedCustomSectionErrors>;
  /** Guidance to help the user with this section */
  guidance?: Maybe<Scalars['String']['output']>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The custom section introduction */
  introduction?: Maybe<Scalars['String']['output']>;
  /** The timestamp when the Object was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The custom section name/title */
  name: Scalars['String']['output'];
  /** The id of the base section this custom section is pinned after */
  pinnedVersionedSectionId?: Maybe<Scalars['Int']['output']>;
  /** The type of base section this custom section is pinned after (null = prepend to template) */
  pinnedVersionedSectionType?: Maybe<Scalars['String']['output']>;
  /** The custom questions associated with this VersionedCustomSection */
  questions?: Maybe<Array<VersionedCustomQuestion>>;
  /** Requirements that a user must consider in this section */
  requirements?: Maybe<Scalars['String']['output']>;
  /** The VersionedTemplateCustomization this snapshot belongs to */
  versionedTemplateCustomizationId: Scalars['Int']['output'];
};

/** A collection of errors related to the VersionedCustomSection */
export type VersionedCustomSectionErrors = {
  __typename?: 'VersionedCustomSectionErrors';
  customSectionId?: Maybe<Scalars['String']['output']>;
  /** General error messages */
  general?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  versionedTemplateCustomizationId?: Maybe<Scalars['String']['output']>;
};

/** A snapshot of a Guidance item when its GuidanceGroup was published */
export type VersionedGuidance = {
  __typename?: 'VersionedGuidance';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<VersionedGuidanceErrors>;
  /** The Guidance this is a snapshot of */
  guidance?: Maybe<Guidance>;
  /** The Guidance this is a snapshot of */
  guidanceId?: Maybe<Scalars['Int']['output']>;
  /** The guidance text content */
  guidanceText?: Maybe<Scalars['String']['output']>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The Tag ID (one of the associated tags) */
  tagId?: Maybe<Scalars['Int']['output']>;
  /** All Tags associated with this VersionedGuidance */
  tags?: Maybe<Array<Tag>>;
  /** The VersionedGuidanceGroup this belongs to */
  versionedGuidanceGroup?: Maybe<VersionedGuidanceGroup>;
  /** The VersionedGuidanceGroup this belongs to */
  versionedGuidanceGroupId: Scalars['Int']['output'];
};

/** A collection of errors related to VersionedGuidance */
export type VersionedGuidanceErrors = {
  __typename?: 'VersionedGuidanceErrors';
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  guidanceId?: Maybe<Scalars['String']['output']>;
  guidanceText?: Maybe<Scalars['String']['output']>;
  tagId?: Maybe<Scalars['String']['output']>;
  versionedGuidanceGroupId?: Maybe<Scalars['String']['output']>;
};

/** A snapshot of a GuidanceGroup when it was published */
export type VersionedGuidanceGroup = {
  __typename?: 'VersionedGuidanceGroup';
  /** Whether this is the currently active version */
  active: Scalars['Boolean']['output'];
  /** Whether this is a best practice VersionedGuidanceGroup */
  bestPractice: Scalars['Boolean']['output'];
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<VersionedGuidanceGroupErrors>;
  /** The GuidanceGroup this is a snapshot of */
  guidanceGroup?: Maybe<GuidanceGroup>;
  /** The GuidanceGroup this is a snapshot of, or null when that guidance group has since been deleted */
  guidanceGroupId?: Maybe<Scalars['Int']['output']>;
  /** The unique identifier for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The name of the VersionedGuidanceGroup */
  name: Scalars['String']['output'];
  /** Whether this is an optional subset for departmental use */
  optionalSubset: Scalars['Boolean']['output'];
  /** The version number of this snapshot */
  version?: Maybe<Scalars['Int']['output']>;
  /** The VersionedGuidance items in this group */
  versionedGuidance?: Maybe<Array<VersionedGuidance>>;
};

/** A collection of errors related to VersionedGuidanceGroup */
export type VersionedGuidanceGroupErrors = {
  __typename?: 'VersionedGuidanceGroupErrors';
  active?: Maybe<Scalars['String']['output']>;
  bestPractice?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  guidanceGroupId?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['String']['output']>;
};

/** A snapshot of a Question when it became published. */
export type VersionedQuestion = {
  __typename?: 'VersionedQuestion';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  customizationGuidanceText?: Maybe<Scalars['String']['output']>;
  /** For question customization info */
  customizationId?: Maybe<Scalars['Int']['output']>;
  customizationOwnerAffiliation?: Maybe<Affiliation>;
  customizationSampleText?: Maybe<Scalars['String']['output']>;
  /** Whether to show or hide the question (or send an email) when its display logic conditions match */
  displayLogicAction?: Maybe<QuestionConditionActionType>;
  /** Whether ANY or ALL of the question's condition groups must match */
  displayLogicMatchType?: Maybe<QuestionConditionMatchType>;
  /** The display order of the VersionedQuestion */
  displayOrder?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<VersionedQuestionErrors>;
  /** Guidance to complete the question */
  guidanceText?: Maybe<Scalars['String']['output']>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The JSON representation of the question type */
  json?: Maybe<Scalars['String']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** Owner affiliation for the question */
  ownerAffiliation?: Maybe<Affiliation>;
  /** Id of the original question that was versioned, or null when that question has since been deleted */
  questionId?: Maybe<Scalars['Int']['output']>;
  /** This will be used as a sort of title for the Question */
  questionText?: Maybe<Scalars['String']['output']>;
  /** To indicate whether the question is required to be completed */
  required?: Maybe<Scalars['Boolean']['output']>;
  /** Requirements associated with the Question */
  requirementText?: Maybe<Scalars['String']['output']>;
  /** Sample text to possibly provide a starting point or example to answer question */
  sampleText?: Maybe<Scalars['String']['output']>;
  /** The tags associated with this VersionedQuestion */
  tags?: Maybe<Array<Maybe<Tag>>>;
  /** Whether or not the sample text should be used as the default answer for this question */
  useSampleTextAsDefault?: Maybe<Scalars['Boolean']['output']>;
  /** The conditional logic associated with this VersionedQuestion */
  versionedQuestionConditions?: Maybe<Array<VersionedQuestionCondition>>;
  /** The unique id of the VersionedSection that the VersionedQuestion belongs to */
  versionedSectionId: Scalars['Int']['output'];
  /** The unique id of the VersionedTemplate that the VersionedQuestion belongs to */
  versionedTemplateId: Scalars['Int']['output'];
};

/**
 * Point-in-time snapshot of a single condition (operator + value) within a
 * VersionedQuestionConditionGroup, taken when a Question is versioned/published.
 */
export type VersionedQuestionCondition = {
  __typename?: 'VersionedQuestionCondition';
  /** The value(s) that were matched on at publish time */
  conditionMatch?: Maybe<Scalars['String']['output']>;
  /** The type of condition/operator that was evaluated at publish time */
  conditionType: VersionedQuestionConditionCondition;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<VersionedQuestionConditionErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The VersionedQuestionConditionGroup this condition belongs to */
  versionedQuestionConditionGroupId: Scalars['Int']['output'];
};

/** VersionedQuestionCondition types */
export type VersionedQuestionConditionCondition =
  /** When a question does not equal a specific value */
  | 'DOES_NOT_EQUAL'
  /** When a question (multi-value) does not include a specific value */
  | 'DOES_NOT_INCLUDE'
  /** When a question equals a specific value */
  | 'EQUAL'
  /** When a question (multi-value) includes a specific value */
  | 'INCLUDES';

/** A collection of errors related to the VersionedQuestionCondition */
export type VersionedQuestionConditionErrors = {
  __typename?: 'VersionedQuestionConditionErrors';
  conditionMatch?: Maybe<Scalars['String']['output']>;
  conditionType?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  versionedQuestionConditionGroupId?: Maybe<Scalars['String']['output']>;
};

/**
 * Point-in-time snapshot of a QuestionConditionGroup, taken when a Question
 * is versioned/published. Mirrors the live QuestionConditionGroup's shape:
 * one "trigger question" box, containing the individual conditions that
 * applied to it at publish time.
 */
export type VersionedQuestionConditionGroup = {
  __typename?: 'VersionedQuestionConditionGroup';
  /** The individual conditions (option checks) within this group at publish time — combined with OR */
  conditions?: Maybe<Array<Maybe<VersionedQuestionCondition>>>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<VersionedQuestionConditionGroupErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The prior question whose answer was being checked at publish time */
  triggerQuestion?: Maybe<Question>;
  /** The id of the prior question whose answer was being checked at publish time */
  triggerQuestionId: Scalars['Int']['output'];
  /** The versionedQuestion id that this group's display logic applied to */
  versionedQuestionId: Scalars['Int']['output'];
};

/** A collection of errors related to the VersionedQuestionConditionGroup */
export type VersionedQuestionConditionGroupErrors = {
  __typename?: 'VersionedQuestionConditionGroupErrors';
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  triggerQuestionId?: Maybe<Scalars['String']['output']>;
  versionedQuestionId?: Maybe<Scalars['String']['output']>;
};

/** A collection of errors related to the VersionedQuestion */
export type VersionedQuestionErrors = {
  __typename?: 'VersionedQuestionErrors';
  displayOrder?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  guidanceText?: Maybe<Scalars['String']['output']>;
  json?: Maybe<Scalars['String']['output']>;
  questionId?: Maybe<Scalars['String']['output']>;
  questionText?: Maybe<Scalars['String']['output']>;
  requirementText?: Maybe<Scalars['String']['output']>;
  sampleText?: Maybe<Scalars['String']['output']>;
  versionedQuestionConditionIds?: Maybe<Scalars['String']['output']>;
  versionedSectionId?: Maybe<Scalars['String']['output']>;
  versionedTemplateId?: Maybe<Scalars['String']['output']>;
};

/** A snapshot of a Section when it became published. */
export type VersionedSection = {
  __typename?: 'VersionedSection';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The displayOrder of this VersionedSection */
  displayOrder: Scalars['Int']['output'];
  /** Errors associated with the Object */
  errors?: Maybe<VersionedSectionErrors>;
  /** The guidance to help user with VersionedSection */
  guidance?: Maybe<Scalars['String']['output']>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The VersionedSection introduction */
  introduction?: Maybe<Scalars['String']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The VersionedSection name/title */
  name: Scalars['String']['output'];
  /** Requirements that a user must consider in this VersionedSection */
  requirements?: Maybe<Scalars['String']['output']>;
  /** The section that this is a snapshot of */
  section?: Maybe<Section>;
  /** The Tags associated with this VersionedSection */
  tags?: Maybe<Array<Maybe<Tag>>>;
  /** The questions associated with this VersionedSection */
  versionedQuestions?: Maybe<Array<VersionedQuestion>>;
  /** The parent VersionedTemplate */
  versionedTemplate: VersionedTemplate;
};

/** A collection of errors related to the VersionedSection */
export type VersionedSectionErrors = {
  __typename?: 'VersionedSectionErrors';
  displayOrder?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  guidance?: Maybe<Scalars['String']['output']>;
  introduction?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  requirements?: Maybe<Scalars['String']['output']>;
  sectionId?: Maybe<Scalars['String']['output']>;
  tagIds?: Maybe<Scalars['String']['output']>;
  versionedQuestionIds?: Maybe<Scalars['String']['output']>;
  versionedTemplateId?: Maybe<Scalars['String']['output']>;
};

export type VersionedSectionSearchResult = {
  __typename?: 'VersionedSectionSearchResult';
  /** Whether or not this VersionedSection is designated as a 'Best Practice' section */
  bestPractice?: Maybe<Scalars['Boolean']['output']>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The displayOrder of this VersionedSection */
  displayOrder: Scalars['Int']['output'];
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The VersionedSection introduction */
  introduction?: Maybe<Scalars['String']['output']>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The VersionedSection name/title */
  name: Scalars['String']['output'];
  /** The number of questions associated with this VersionedSection */
  versionedQuestionCount?: Maybe<Scalars['Int']['output']>;
  /** The id of the VersionedTemplate that this VersionedSection belongs to */
  versionedTemplateId?: Maybe<Scalars['Int']['output']>;
  /** The name of the VersionedTemplate that this VersionedSection belongs to */
  versionedTemplateName?: Maybe<Scalars['String']['output']>;
};

export type VersionedSectionSearchResults = PaginatedQueryResults & {
  __typename?: 'VersionedSectionSearchResults';
  /** The sortFields that are available for this query (for standard offset pagination only!) */
  availableSortFields?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** The current offset of the results (for standard offset pagination) */
  currentOffset?: Maybe<Scalars['Int']['output']>;
  /** Whether or not there is a next page */
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
  /** Whether or not there is a previous page */
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  /** The SectionSearchResults that match the search criteria */
  items?: Maybe<Array<Maybe<VersionedSectionSearchResult>>>;
  /** The number of items returned */
  limit?: Maybe<Scalars['Int']['output']>;
  /** The cursor to use for the next page of results (for infinite scroll/load more) */
  nextCursor?: Maybe<Scalars['String']['output']>;
  /** The total number of possible items */
  totalCount?: Maybe<Scalars['Int']['output']>;
};

/** A snapshot of a Template when it became published. DMPs are created from published templates */
export type VersionedTemplate = {
  __typename?: 'VersionedTemplate';
  /** Whether or not this is the version provided when users create a new DMP (default: false) */
  active: Scalars['Boolean']['output'];
  /** Whether or not this Template is designated as a 'Best Practice' template */
  bestPractice: Scalars['Boolean']['output'];
  /** A comment/note the user enters when publishing the Template */
  comment?: Maybe<Scalars['String']['output']>;
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The user who created the Object */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** A description of the purpose of the template */
  description?: Maybe<Scalars['String']['output']>;
  /** Errors associated with the Object */
  errors?: Maybe<VersionedTemplateErrors>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Whether or not this is the default template */
  isDefault?: Maybe<Scalars['Boolean']['output']>;
  /** The funder and sample plan links captured when the Template was versioned (optionally filtered by type) */
  links?: Maybe<Array<VersionedTemplateLink>>;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The name/title of the template */
  name: Scalars['String']['output'];
  /** The owner of the Template */
  owner?: Maybe<Affiliation>;
  /** The template that this published version stems from */
  template?: Maybe<Template>;
  /** The major.minor semantic version */
  version: Scalars['String']['output'];
  /** The type of version: Published or Draft (default: Draft) */
  versionType?: Maybe<TemplateVersionType>;
  /** The publisher of the Template */
  versionedBy?: Maybe<UserSummary>;
  /** The VersionedSections that go with the VersionedTemplate */
  versionedSections?: Maybe<Array<VersionedSection>>;
  /** The template's availability setting: Public is available to everyone, Private only your affiliation */
  visibility: TemplateVisibility;
};


/** A snapshot of a Template when it became published. DMPs are created from published templates */
export type VersionedTemplateLinksArgs = {
  linkType?: InputMaybe<TemplateLinkType>;
};

/** A collection of errors related to the VersionedTemplate */
export type VersionedTemplateErrors = {
  __typename?: 'VersionedTemplateErrors';
  comment?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  /** General error messages such as the object already exists */
  general?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  ownerId?: Maybe<Scalars['String']['output']>;
  templateId?: Maybe<Scalars['String']['output']>;
  version?: Maybe<Scalars['String']['output']>;
  versionType?: Maybe<Scalars['String']['output']>;
  versionedById?: Maybe<Scalars['String']['output']>;
  versionedSectionIds?: Maybe<Scalars['String']['output']>;
  visibility?: Maybe<Scalars['String']['output']>;
};

/** A snapshot of a TemplateLink at the time the Template was versioned */
export type VersionedTemplateLink = {
  __typename?: 'VersionedTemplateLink';
  /** The timestamp when the Object was created */
  created?: Maybe<Scalars['String']['output']>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** The type of link */
  linkType: TemplateLinkType;
  /** The timestamp when the Object was last modifed */
  modified?: Maybe<Scalars['String']['output']>;
  /** The text to display for the link */
  text?: Maybe<Scalars['String']['output']>;
  /** The URL */
  url: Scalars['String']['output'];
  /** The id of the VersionedTemplate the link belongs to */
  versionedTemplateId: Scalars['Int']['output'];
};

/** An abbreviated view of a Template for pages that allow search/filtering of published Templates */
export type VersionedTemplateSearchResult = {
  __typename?: 'VersionedTemplateSearchResult';
  /** Whether or not this Template is designated as a 'Best Practice' template */
  bestPractice?: Maybe<Scalars['Boolean']['output']>;
  /** A description of the purpose of the template */
  description?: Maybe<Scalars['String']['output']>;
  /** The unique identifer for the Object */
  id?: Maybe<Scalars['Int']['output']>;
  /** Whether or not this is the default template */
  isDefault?: Maybe<Scalars['Boolean']['output']>;
  /** The timestamp when the Template was last modified */
  modified?: Maybe<Scalars['String']['output']>;
  /** The name of the last person who modified the Template */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The name of the last person who modified the Template */
  modifiedByName?: Maybe<Scalars['String']['output']>;
  /** The name/title of the template */
  name?: Maybe<Scalars['String']['output']>;
  /** The display name of the affiliation that owns the Template */
  ownerDisplayName?: Maybe<Scalars['String']['output']>;
  /** The id of the affiliation that owns the Template */
  ownerId?: Maybe<Scalars['Int']['output']>;
  /** The search name of the affiliation that owns the Template */
  ownerSearchName?: Maybe<Scalars['String']['output']>;
  /** The URI of the affiliation that owns the Template */
  ownerURI?: Maybe<Scalars['String']['output']>;
  /** The id of the template that this version is based on */
  templateId?: Maybe<Scalars['Int']['output']>;
  /** The major.minor semantic version */
  version?: Maybe<Scalars['String']['output']>;
  /** The id of the template customization (undefined means the template has not been customized yet) */
  versionedTemplateCustomizationId?: Maybe<Scalars['Int']['output']>;
  /** The template's availability setting: Public is available to everyone, Private only your affiliation */
  visibility?: Maybe<TemplateVisibility>;
};

export type Work = {
  __typename?: 'Work';
  /** The timestamp when the Object was created */
  created: Scalars['String']['output'];
  /** The user who created the Object. Null if the work was automatically found */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The Digital Object Identifier (DOI) of the work */
  doi: Scalars['String']['output'];
  /** The unique identifier for the Object */
  id: Scalars['Int']['output'];
  /** The timestamp when the Object was last modified */
  modified: Scalars['String']['output'];
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
};

/** The type of work */
export type WorkType =
  | 'ARTICLE'
  | 'AUDIO_VISUAL'
  | 'BOOK'
  | 'BOOK_CHAPTER'
  | 'COLLECTION'
  | 'DATASET'
  | 'DATA_PAPER'
  | 'DISSERTATION'
  | 'EDITORIAL'
  | 'ERRATUM'
  | 'EVENT'
  | 'GRANT'
  | 'IMAGE'
  | 'INTERACTIVE_RESOURCE'
  | 'LETTER'
  | 'LIBGUIDES'
  | 'MODEL'
  | 'OTHER'
  | 'PARATEXT'
  | 'PEER_REVIEW'
  | 'PHYSICAL_OBJECT'
  | 'PREPRINT'
  | 'PRE_REGISTRATION'
  | 'PROTOCOL'
  | 'REFERENCE_ENTRY'
  | 'REPORT'
  | 'RETRACTION'
  | 'REVIEW'
  | 'SERVICE'
  | 'SOFTWARE'
  | 'SOUND'
  | 'STANDARD'
  | 'SUPPLEMENTARY_MATERIALS'
  | 'TEXT'
  | 'TRADITIONAL_KNOWLEDGE'
  | 'WORKFLOW';

export type WorkVersion = {
  __typename?: 'WorkVersion';
  /** The authors of the work */
  authors: Array<Author>;
  /** The awards that funded the work */
  awards: Array<Award>;
  /** The timestamp when the Object was created */
  created: Scalars['String']['output'];
  /** The user who created the Object. Null if the work was automatically found */
  createdById?: Maybe<Scalars['Int']['output']>;
  /** The funders of the work */
  funders: Array<Funder>;
  /** A hash of the content of this version of a work */
  hash: Scalars['MD5']['output'];
  /** The unique identifier for the Object */
  id: Scalars['Int']['output'];
  /** The unique institutions of the authors of the work */
  institutions: Array<Institution>;
  /** The timestamp when the Object was last modified */
  modified: Scalars['String']['output'];
  /** The user who last modified the Object */
  modifiedById?: Maybe<Scalars['Int']['output']>;
  /** The date that the work was published YYYY-MM-DD */
  publicationDate?: Maybe<Scalars['String']['output']>;
  /** The venue where the work was published, e.g. IEEE Transactions on Software Engineering, Zenodo etc */
  publicationVenue?: Maybe<Scalars['String']['output']>;
  /** The name of the source where the work was found */
  sourceName: Scalars['String']['output'];
  /** The URL for the source of the work */
  sourceUrl?: Maybe<Scalars['String']['output']>;
  /** The title of the work */
  title?: Maybe<Scalars['String']['output']>;
  /** The work */
  work: Work;
  /** The type of the work */
  workType: WorkType;
};



export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = Record<PropertyKey, never>, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;



/** Mapping of union types */
export type ResolversUnionTypes<_RefType extends Record<string, unknown>> = {
  Repository:
    | ( CustomRepository )
    | ( Re3DataRepository )
  ;
};

/** Mapping of interface types */
export type ResolversInterfaceTypes<_RefType extends Record<string, unknown>> = {
  PaginatedQueryResults:
    | ( AffiliationSearchResults )
    | ( CollaboratorSearchResults )
    | ( CustomizableTemplateSearchResults )
    | ( FunderTemplateSearchResults )
    | ( MetadataStandardSearchResults )
    | ( PaginatedPlanResults )
    | ( ProjectSearchResults )
    | ( PublishedTemplateSearchResults )
    | ( RelatedWorkSearchResults )
    | ( Omit<RepositorySearchResults, 'items'> & { items?: Maybe<Array<Maybe<_RefType['Repository']>>> } )
    | ( ResearchDomainSearchResults )
    | ( TemplateSearchResults )
    | ( UserSearchResults )
    | ( VersionedSectionSearchResults )
  ;
};

/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  AcceptedWork: ResolverTypeWrapper<AcceptedWork>;
  AddAnswerInput: AddAnswerInput;
  AddCustomQuestionInput: AddCustomQuestionInput;
  AddCustomSectionInput: AddCustomSectionInput;
  AddEntirePlanInput: AddEntirePlanInput;
  AddGuidanceGroupInput: AddGuidanceGroupInput;
  AddGuidanceInput: AddGuidanceInput;
  AddMetadataStandardInput: AddMetadataStandardInput;
  AddProjectFundingInput: AddProjectFundingInput;
  AddProjectInput: AddProjectInput;
  AddProjectMemberInput: AddProjectMemberInput;
  AddQuestionCustomizationInput: AddQuestionCustomizationInput;
  AddQuestionInput: AddQuestionInput;
  AddRelatedWorkManualInput: AddRelatedWorkManualInput;
  AddRepositoryInput: AddRepositoryInput;
  AddSectionCustomizationInput: AddSectionCustomizationInput;
  AddSectionInput: AddSectionInput;
  AddTemplateCustomizationInput: AddTemplateCustomizationInput;
  AdminNotificationErrors: ResolverTypeWrapper<AdminNotificationErrors>;
  AdminNotificationMetadata: ResolverTypeWrapper<AdminNotificationMetadata>;
  AdminNotificationMetadataInput: AdminNotificationMetadataInput;
  AdminNotificationResults: ResolverTypeWrapper<AdminNotificationResults>;
  AdminNotificationResultsPage: ResolverTypeWrapper<AdminNotificationResultsPage>;
  AdminNotificationType: AdminNotificationType;
  Affiliation: ResolverTypeWrapper<Affiliation>;
  AffiliationErrors: ResolverTypeWrapper<AffiliationErrors>;
  AffiliationInput: AffiliationInput;
  AffiliationLink: ResolverTypeWrapper<AffiliationLink>;
  AffiliationLinkInput: AffiliationLinkInput;
  AffiliationLogoUpload: ResolverTypeWrapper<AffiliationLogoUpload>;
  AffiliationLogoUploadErrors: ResolverTypeWrapper<AffiliationLogoUploadErrors>;
  AffiliationProvenance: AffiliationProvenance;
  AffiliationSearch: ResolverTypeWrapper<AffiliationSearch>;
  AffiliationSearchResults: ResolverTypeWrapper<AffiliationSearchResults>;
  AffiliationType: AffiliationType;
  AlternateIdentifier: ResolverTypeWrapper<AlternateIdentifier>;
  AlternateIdentifierErrors: ResolverTypeWrapper<AlternateIdentifierErrors>;
  Answer: ResolverTypeWrapper<Answer>;
  AnswerComment: ResolverTypeWrapper<AnswerComment>;
  AnswerCommentErrors: ResolverTypeWrapper<AnswerCommentErrors>;
  AnswerErrors: ResolverTypeWrapper<AnswerErrors>;
  Author: ResolverTypeWrapper<Author>;
  AuthorInput: AuthorInput;
  Award: ResolverTypeWrapper<Award>;
  AwardInput: AwardInput;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  CollaboratorSearchResult: ResolverTypeWrapper<CollaboratorSearchResult>;
  CollaboratorSearchResults: ResolverTypeWrapper<CollaboratorSearchResults>;
  ContactFormInput: ContactFormInput;
  ContentMatch: ResolverTypeWrapper<ContentMatch>;
  CustomQuestion: ResolverTypeWrapper<CustomQuestion>;
  CustomQuestionErrors: ResolverTypeWrapper<CustomQuestionErrors>;
  CustomRepository: ResolverTypeWrapper<CustomRepository>;
  CustomSection: ResolverTypeWrapper<CustomSection>;
  CustomSectionErrors: ResolverTypeWrapper<CustomSectionErrors>;
  CustomizableObjectOwnership: CustomizableObjectOwnership;
  CustomizableTemplateSearchResult: ResolverTypeWrapper<CustomizableTemplateSearchResult>;
  CustomizableTemplateSearchResults: ResolverTypeWrapper<CustomizableTemplateSearchResults>;
  DateTimeISO: ResolverTypeWrapper<Scalars['DateTimeISO']['output']>;
  DmspId: ResolverTypeWrapper<Scalars['DmspId']['output']>;
  DoiMatch: ResolverTypeWrapper<DoiMatch>;
  DoiMatchSource: ResolverTypeWrapper<DoiMatchSource>;
  EmailAddress: ResolverTypeWrapper<Scalars['EmailAddress']['output']>;
  EntirePlanAcceptedWorkFragment: EntirePlanAcceptedWorkFragment;
  EntirePlanAnswerFragment: EntirePlanAnswerFragment;
  EntirePlanFundingFragment: EntirePlanFundingFragment;
  EntirePlanMemberFragment: EntirePlanMemberFragment;
  EntirePlanProjectFragment: EntirePlanProjectFragment;
  ExternalFunding: ResolverTypeWrapper<ExternalFunding>;
  ExternalMember: ResolverTypeWrapper<ExternalMember>;
  ExternalProject: ResolverTypeWrapper<ExternalProject>;
  ExternalSearchInput: ExternalSearchInput;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  Funder: ResolverTypeWrapper<Funder>;
  FunderInput: FunderInput;
  FunderPopularityResult: ResolverTypeWrapper<FunderPopularityResult>;
  FunderTemplateSearchResult: ResolverTypeWrapper<FunderTemplateSearchResult>;
  FunderTemplateSearchResults: ResolverTypeWrapper<FunderTemplateSearchResults>;
  Guidance: ResolverTypeWrapper<Guidance>;
  GuidanceErrors: ResolverTypeWrapper<GuidanceErrors>;
  GuidanceGroup: ResolverTypeWrapper<GuidanceGroup>;
  GuidanceGroupErrors: ResolverTypeWrapper<GuidanceGroupErrors>;
  GuidanceItem: ResolverTypeWrapper<GuidanceItem>;
  GuidanceSource: ResolverTypeWrapper<GuidanceSource>;
  GuidanceSourceType: GuidanceSourceType;
  Institution: ResolverTypeWrapper<Institution>;
  InstitutionInput: InstitutionInput;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  InvitedToType: InvitedToType;
  ItemMatch: ResolverTypeWrapper<ItemMatch>;
  Language: ResolverTypeWrapper<Language>;
  License: ResolverTypeWrapper<License>;
  LicenseErrors: ResolverTypeWrapper<LicenseErrors>;
  MD5: ResolverTypeWrapper<Scalars['MD5']['output']>;
  MemberRole: ResolverTypeWrapper<MemberRole>;
  MemberRoleErrors: ResolverTypeWrapper<MemberRoleErrors>;
  MetadataStandard: ResolverTypeWrapper<MetadataStandard>;
  MetadataStandardErrors: ResolverTypeWrapper<MetadataStandardErrors>;
  MetadataStandardSearchResults: ResolverTypeWrapper<MetadataStandardSearchResults>;
  MoveCustomQuestionDirection: MoveCustomQuestionDirection;
  MoveCustomQuestionInput: MoveCustomQuestionInput;
  MoveCustomSectionInput: MoveCustomSectionInput;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  OpenSearchWork: ResolverTypeWrapper<OpenSearchWork>;
  OpenSearchWorkSource: ResolverTypeWrapper<OpenSearchWorkSource>;
  Orcid: ResolverTypeWrapper<Scalars['Orcid']['output']>;
  PaginatedPlanResults: ResolverTypeWrapper<PaginatedPlanResults>;
  PaginatedQueryResults: ResolverTypeWrapper<ResolversInterfaceTypes<ResolversTypes>['PaginatedQueryResults']>;
  PaginationOptions: PaginationOptions;
  PaginationType: PaginationType;
  Plan: ResolverTypeWrapper<Plan>;
  PlanDownloadFormat: PlanDownloadFormat;
  PlanErrors: ResolverTypeWrapper<PlanErrors>;
  PlanFeedback: ResolverTypeWrapper<PlanFeedback>;
  PlanFeedbackComment: ResolverTypeWrapper<PlanFeedbackComment>;
  PlanFeedbackCommentErrors: ResolverTypeWrapper<PlanFeedbackCommentErrors>;
  PlanFeedbackErrors: ResolverTypeWrapper<PlanFeedbackErrors>;
  PlanFeedbackStatus: ResolverTypeWrapper<PlanFeedbackStatus>;
  PlanFeedbackStatusEnum: PlanFeedbackStatusEnum;
  PlanFunding: ResolverTypeWrapper<PlanFunding>;
  PlanFundingErrors: ResolverTypeWrapper<PlanFundingErrors>;
  PlanGuidance: ResolverTypeWrapper<PlanGuidance>;
  PlanGuidanceErrors: ResolverTypeWrapper<PlanGuidanceErrors>;
  PlanIndexResult: ResolverTypeWrapper<PlanIndexResult>;
  PlanMember: ResolverTypeWrapper<PlanMember>;
  PlanMemberErrors: ResolverTypeWrapper<PlanMemberErrors>;
  PlanProgress: ResolverTypeWrapper<PlanProgress>;
  PlanQuestion: ResolverTypeWrapper<PlanQuestion>;
  PlanSearchOptions: PlanSearchOptions;
  PlanSearchResult: ResolverTypeWrapper<PlanSearchResult>;
  PlanSearchResults: ResolverTypeWrapper<PlanSearchResults>;
  PlanSearchScope: PlanSearchScope;
  PlanSection: ResolverTypeWrapper<PlanSection>;
  PlanSectionProgress: ResolverTypeWrapper<PlanSectionProgress>;
  PlanStatus: PlanStatus;
  PlanVersion: ResolverTypeWrapper<PlanVersion>;
  PlanVersionSnapshot: ResolverTypeWrapper<PlanVersionSnapshot>;
  PlanVersionSnapshotAnswer: ResolverTypeWrapper<PlanVersionSnapshotAnswer>;
  PlanVersionSnapshotFunding: ResolverTypeWrapper<PlanVersionSnapshotFunding>;
  PlanVersionSnapshotMember: ResolverTypeWrapper<PlanVersionSnapshotMember>;
  PlanVersionSnapshotMemberRole: ResolverTypeWrapper<PlanVersionSnapshotMemberRole>;
  PlanVersionSnapshotOwner: ResolverTypeWrapper<PlanVersionSnapshotOwner>;
  PlanVersionSnapshotProject: ResolverTypeWrapper<PlanVersionSnapshotProject>;
  PlanVersionSnapshotRelatedWork: ResolverTypeWrapper<PlanVersionSnapshotRelatedWork>;
  PlanVersionSnapshotResearchDomain: ResolverTypeWrapper<PlanVersionSnapshotResearchDomain>;
  PlanVersionSnapshotTemplate: ResolverTypeWrapper<PlanVersionSnapshotTemplate>;
  PlanVersionSnapshotVersion: ResolverTypeWrapper<PlanVersionSnapshotVersion>;
  PlanVersionSnapshotWork: ResolverTypeWrapper<PlanVersionSnapshotWork>;
  PlanVersionSnapshotWorkVersion: ResolverTypeWrapper<PlanVersionSnapshotWorkVersion>;
  PlanVisibility: PlanVisibility;
  Project: ResolverTypeWrapper<Project>;
  ProjectCollaborator: ResolverTypeWrapper<ProjectCollaborator>;
  ProjectCollaboratorAccessLevel: ProjectCollaboratorAccessLevel;
  ProjectCollaboratorErrors: ResolverTypeWrapper<ProjectCollaboratorErrors>;
  ProjectErrors: ResolverTypeWrapper<ProjectErrors>;
  ProjectFilterOptions: ProjectFilterOptions;
  ProjectFunding: ResolverTypeWrapper<ProjectFunding>;
  ProjectFundingErrors: ResolverTypeWrapper<ProjectFundingErrors>;
  ProjectFundingStatus: ProjectFundingStatus;
  ProjectImportInput: ProjectImportInput;
  ProjectMember: ResolverTypeWrapper<ProjectMember>;
  ProjectMemberErrors: ResolverTypeWrapper<ProjectMemberErrors>;
  ProjectSearchResult: ResolverTypeWrapper<ProjectSearchResult>;
  ProjectSearchResultCollaborator: ResolverTypeWrapper<ProjectSearchResultCollaborator>;
  ProjectSearchResultFunding: ResolverTypeWrapper<ProjectSearchResultFunding>;
  ProjectSearchResultMember: ResolverTypeWrapper<ProjectSearchResultMember>;
  ProjectSearchResults: ResolverTypeWrapper<ProjectSearchResults>;
  PublicPlanSearchOptions: PublicPlanSearchOptions;
  PublicPlanSearchResult: ResolverTypeWrapper<PublicPlanSearchResult>;
  PublicPlanSearchResultFacet: ResolverTypeWrapper<PublicPlanSearchResultFacet>;
  PublicPlanSearchResultFacets: ResolverTypeWrapper<PublicPlanSearchResultFacets>;
  PublicPlanSearchResults: ResolverTypeWrapper<PublicPlanSearchResults>;
  PublishedQuestion: ResolverTypeWrapper<PublishedQuestion>;
  PublishedTemplateMetaDataResults: ResolverTypeWrapper<PublishedTemplateMetaDataResults>;
  PublishedTemplateSearchResults: ResolverTypeWrapper<PublishedTemplateSearchResults>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Question: ResolverTypeWrapper<Question>;
  QuestionCondition: ResolverTypeWrapper<QuestionCondition>;
  QuestionConditionActionType: QuestionConditionActionType;
  QuestionConditionCondition: QuestionConditionCondition;
  QuestionConditionErrors: ResolverTypeWrapper<QuestionConditionErrors>;
  QuestionConditionGroup: ResolverTypeWrapper<QuestionConditionGroup>;
  QuestionConditionGroupErrors: ResolverTypeWrapper<QuestionConditionGroupErrors>;
  QuestionConditionGroupInput: QuestionConditionGroupInput;
  QuestionConditionInput: QuestionConditionInput;
  QuestionConditionMatchType: QuestionConditionMatchType;
  QuestionCustomization: ResolverTypeWrapper<QuestionCustomization>;
  QuestionCustomizationErrors: ResolverTypeWrapper<QuestionCustomizationErrors>;
  QuestionCustomizationOverview: ResolverTypeWrapper<QuestionCustomizationOverview>;
  QuestionErrors: ResolverTypeWrapper<QuestionErrors>;
  Re3DataRepository: ResolverTypeWrapper<Re3DataRepository>;
  Re3RepositoryType: ResolverTypeWrapper<Re3RepositoryType>;
  Re3RepositoryTypesListInput: Re3RepositoryTypesListInput;
  Re3RepositoryTypesListResults: ResolverTypeWrapper<Re3RepositoryTypesListResults>;
  Re3Subject: ResolverTypeWrapper<Re3Subject>;
  Re3SubjectListInput: Re3SubjectListInput;
  Re3SubjectListResults: ResolverTypeWrapper<Re3SubjectListResults>;
  RelatedWorkConfidence: RelatedWorkConfidence;
  RelatedWorkSearchResult: ResolverTypeWrapper<RelatedWorkSearchResult>;
  RelatedWorkSearchResults: ResolverTypeWrapper<RelatedWorkSearchResults>;
  RelatedWorkSourceType: RelatedWorkSourceType;
  RelatedWorkStatsResults: ResolverTypeWrapper<RelatedWorkStatsResults>;
  RelatedWorkStatus: RelatedWorkStatus;
  RelatedWorksFilterOptions: RelatedWorksFilterOptions;
  RelatedWorksIdentifierType: RelatedWorksIdentifierType;
  RelationType: RelationType;
  ReorderQuestionsResult: ResolverTypeWrapper<ReorderQuestionsResult>;
  ReorderSectionsResult: ResolverTypeWrapper<ReorderSectionsResult>;
  Repository: ResolverTypeWrapper<ResolversUnionTypes<ResolversTypes>['Repository']>;
  RepositoryErrors: ResolverTypeWrapper<RepositoryErrors>;
  RepositorySearchInput: RepositorySearchInput;
  RepositorySearchResults: ResolverTypeWrapper<Omit<RepositorySearchResults, 'items'> & { items?: Maybe<Array<Maybe<ResolversTypes['Repository']>>> }>;
  RepositorySource: RepositorySource;
  RepositoryTypeValue: ResolverTypeWrapper<Scalars['RepositoryTypeValue']['output']>;
  ResearchDomain: ResolverTypeWrapper<ResearchDomain>;
  ResearchDomainErrors: ResolverTypeWrapper<ResearchDomainErrors>;
  ResearchDomainSearchResults: ResolverTypeWrapper<ResearchDomainSearchResults>;
  ResearchOutputType: ResolverTypeWrapper<ResearchOutputType>;
  ResearchOutputTypeErrors: ResolverTypeWrapper<ResearchOutputTypeErrors>;
  Ror: ResolverTypeWrapper<Scalars['Ror']['output']>;
  SaveQuestionDisplayLogicInput: SaveQuestionDisplayLogicInput;
  Section: ResolverTypeWrapper<Section>;
  SectionCustomization: ResolverTypeWrapper<SectionCustomization>;
  SectionCustomizationErrors: ResolverTypeWrapper<SectionCustomizationErrors>;
  SectionCustomizationOverview: ResolverTypeWrapper<SectionCustomizationOverview>;
  SectionErrors: ResolverTypeWrapper<SectionErrors>;
  SectionVersionType: SectionVersionType;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  Tag: ResolverTypeWrapper<Tag>;
  TagErrors: ResolverTypeWrapper<TagErrors>;
  TagInput: TagInput;
  Template: ResolverTypeWrapper<Template>;
  TemplateCollaborator: ResolverTypeWrapper<TemplateCollaborator>;
  TemplateCollaboratorErrors: ResolverTypeWrapper<TemplateCollaboratorErrors>;
  TemplateCustomization: ResolverTypeWrapper<TemplateCustomization>;
  TemplateCustomizationErrors: ResolverTypeWrapper<TemplateCustomizationErrors>;
  TemplateCustomizationMigrationStatus: TemplateCustomizationMigrationStatus;
  TemplateCustomizationOverview: ResolverTypeWrapper<TemplateCustomizationOverview>;
  TemplateCustomizationStatus: TemplateCustomizationStatus;
  TemplateErrors: ResolverTypeWrapper<TemplateErrors>;
  TemplateLink: ResolverTypeWrapper<TemplateLink>;
  TemplateLinkErrors: ResolverTypeWrapper<TemplateLinkErrors>;
  TemplateLinkType: TemplateLinkType;
  TemplateSearchResult: ResolverTypeWrapper<TemplateSearchResult>;
  TemplateSearchResults: ResolverTypeWrapper<TemplateSearchResults>;
  TemplateVersionType: TemplateVersionType;
  TemplateVisibility: TemplateVisibility;
  TypeCount: ResolverTypeWrapper<TypeCount>;
  URL: ResolverTypeWrapper<Scalars['URL']['output']>;
  UpdateAnswerInput: UpdateAnswerInput;
  UpdateCustomQuestionInput: UpdateCustomQuestionInput;
  UpdateCustomSectionInput: UpdateCustomSectionInput;
  UpdateEntirePlanInput: UpdateEntirePlanInput;
  UpdateGuidanceGroupInput: UpdateGuidanceGroupInput;
  UpdateGuidanceInput: UpdateGuidanceInput;
  UpdateMetadataStandardInput: UpdateMetadataStandardInput;
  UpdatePlanInput: UpdatePlanInput;
  UpdateProjectFundingInput: UpdateProjectFundingInput;
  UpdateProjectInput: UpdateProjectInput;
  UpdateProjectMemberInput: UpdateProjectMemberInput;
  UpdateQuestionCustomizationInput: UpdateQuestionCustomizationInput;
  UpdateQuestionInput: UpdateQuestionInput;
  UpdateRelatedWorkStatusInput: UpdateRelatedWorkStatusInput;
  UpdateRepositoryInput: UpdateRepositoryInput;
  UpdateSectionCustomizationInput: UpdateSectionCustomizationInput;
  UpdateSectionInput: UpdateSectionInput;
  UpdateTemplateCustomizationInput: UpdateTemplateCustomizationInput;
  UpdateUserInfoInput: UpdateUserInfoInput;
  UpdateUserNotificationsInput: UpdateUserNotificationsInput;
  UpdateUserProfileInput: UpdateUserProfileInput;
  UpdateUserRoleInput: UpdateUserRoleInput;
  UpsertRelatedWorkInput: UpsertRelatedWorkInput;
  User: ResolverTypeWrapper<User>;
  UserEmail: ResolverTypeWrapper<UserEmail>;
  UserEmailErrors: ResolverTypeWrapper<UserEmailErrors>;
  UserErrors: ResolverTypeWrapper<UserErrors>;
  UserRole: UserRole;
  UserSearchResults: ResolverTypeWrapper<UserSearchResults>;
  UserSummary: ResolverTypeWrapper<UserSummary>;
  VersionedCustomQuestion: ResolverTypeWrapper<VersionedCustomQuestion>;
  VersionedCustomQuestionErrors: ResolverTypeWrapper<VersionedCustomQuestionErrors>;
  VersionedCustomSection: ResolverTypeWrapper<VersionedCustomSection>;
  VersionedCustomSectionErrors: ResolverTypeWrapper<VersionedCustomSectionErrors>;
  VersionedGuidance: ResolverTypeWrapper<VersionedGuidance>;
  VersionedGuidanceErrors: ResolverTypeWrapper<VersionedGuidanceErrors>;
  VersionedGuidanceGroup: ResolverTypeWrapper<VersionedGuidanceGroup>;
  VersionedGuidanceGroupErrors: ResolverTypeWrapper<VersionedGuidanceGroupErrors>;
  VersionedQuestion: ResolverTypeWrapper<VersionedQuestion>;
  VersionedQuestionCondition: ResolverTypeWrapper<VersionedQuestionCondition>;
  VersionedQuestionConditionCondition: VersionedQuestionConditionCondition;
  VersionedQuestionConditionErrors: ResolverTypeWrapper<VersionedQuestionConditionErrors>;
  VersionedQuestionConditionGroup: ResolverTypeWrapper<VersionedQuestionConditionGroup>;
  VersionedQuestionConditionGroupErrors: ResolverTypeWrapper<VersionedQuestionConditionGroupErrors>;
  VersionedQuestionErrors: ResolverTypeWrapper<VersionedQuestionErrors>;
  VersionedSection: ResolverTypeWrapper<VersionedSection>;
  VersionedSectionErrors: ResolverTypeWrapper<VersionedSectionErrors>;
  VersionedSectionSearchResult: ResolverTypeWrapper<VersionedSectionSearchResult>;
  VersionedSectionSearchResults: ResolverTypeWrapper<VersionedSectionSearchResults>;
  VersionedTemplate: ResolverTypeWrapper<VersionedTemplate>;
  VersionedTemplateErrors: ResolverTypeWrapper<VersionedTemplateErrors>;
  VersionedTemplateLink: ResolverTypeWrapper<VersionedTemplateLink>;
  VersionedTemplateSearchResult: ResolverTypeWrapper<VersionedTemplateSearchResult>;
  Work: ResolverTypeWrapper<Work>;
  WorkType: WorkType;
  WorkVersion: ResolverTypeWrapper<WorkVersion>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  AcceptedWork: AcceptedWork;
  AddAnswerInput: AddAnswerInput;
  AddCustomQuestionInput: AddCustomQuestionInput;
  AddCustomSectionInput: AddCustomSectionInput;
  AddEntirePlanInput: AddEntirePlanInput;
  AddGuidanceGroupInput: AddGuidanceGroupInput;
  AddGuidanceInput: AddGuidanceInput;
  AddMetadataStandardInput: AddMetadataStandardInput;
  AddProjectFundingInput: AddProjectFundingInput;
  AddProjectInput: AddProjectInput;
  AddProjectMemberInput: AddProjectMemberInput;
  AddQuestionCustomizationInput: AddQuestionCustomizationInput;
  AddQuestionInput: AddQuestionInput;
  AddRelatedWorkManualInput: AddRelatedWorkManualInput;
  AddRepositoryInput: AddRepositoryInput;
  AddSectionCustomizationInput: AddSectionCustomizationInput;
  AddSectionInput: AddSectionInput;
  AddTemplateCustomizationInput: AddTemplateCustomizationInput;
  AdminNotificationErrors: AdminNotificationErrors;
  AdminNotificationMetadata: AdminNotificationMetadata;
  AdminNotificationMetadataInput: AdminNotificationMetadataInput;
  AdminNotificationResults: AdminNotificationResults;
  AdminNotificationResultsPage: AdminNotificationResultsPage;
  Affiliation: Affiliation;
  AffiliationErrors: AffiliationErrors;
  AffiliationInput: AffiliationInput;
  AffiliationLink: AffiliationLink;
  AffiliationLinkInput: AffiliationLinkInput;
  AffiliationLogoUpload: AffiliationLogoUpload;
  AffiliationLogoUploadErrors: AffiliationLogoUploadErrors;
  AffiliationSearch: AffiliationSearch;
  AffiliationSearchResults: AffiliationSearchResults;
  AlternateIdentifier: AlternateIdentifier;
  AlternateIdentifierErrors: AlternateIdentifierErrors;
  Answer: Answer;
  AnswerComment: AnswerComment;
  AnswerCommentErrors: AnswerCommentErrors;
  AnswerErrors: AnswerErrors;
  Author: Author;
  AuthorInput: AuthorInput;
  Award: Award;
  AwardInput: AwardInput;
  Boolean: Scalars['Boolean']['output'];
  CollaboratorSearchResult: CollaboratorSearchResult;
  CollaboratorSearchResults: CollaboratorSearchResults;
  ContactFormInput: ContactFormInput;
  ContentMatch: ContentMatch;
  CustomQuestion: CustomQuestion;
  CustomQuestionErrors: CustomQuestionErrors;
  CustomRepository: CustomRepository;
  CustomSection: CustomSection;
  CustomSectionErrors: CustomSectionErrors;
  CustomizableTemplateSearchResult: CustomizableTemplateSearchResult;
  CustomizableTemplateSearchResults: CustomizableTemplateSearchResults;
  DateTimeISO: Scalars['DateTimeISO']['output'];
  DmspId: Scalars['DmspId']['output'];
  DoiMatch: DoiMatch;
  DoiMatchSource: DoiMatchSource;
  EmailAddress: Scalars['EmailAddress']['output'];
  EntirePlanAcceptedWorkFragment: EntirePlanAcceptedWorkFragment;
  EntirePlanAnswerFragment: EntirePlanAnswerFragment;
  EntirePlanFundingFragment: EntirePlanFundingFragment;
  EntirePlanMemberFragment: EntirePlanMemberFragment;
  EntirePlanProjectFragment: EntirePlanProjectFragment;
  ExternalFunding: ExternalFunding;
  ExternalMember: ExternalMember;
  ExternalProject: ExternalProject;
  ExternalSearchInput: ExternalSearchInput;
  Float: Scalars['Float']['output'];
  Funder: Funder;
  FunderInput: FunderInput;
  FunderPopularityResult: FunderPopularityResult;
  FunderTemplateSearchResult: FunderTemplateSearchResult;
  FunderTemplateSearchResults: FunderTemplateSearchResults;
  Guidance: Guidance;
  GuidanceErrors: GuidanceErrors;
  GuidanceGroup: GuidanceGroup;
  GuidanceGroupErrors: GuidanceGroupErrors;
  GuidanceItem: GuidanceItem;
  GuidanceSource: GuidanceSource;
  Institution: Institution;
  InstitutionInput: InstitutionInput;
  Int: Scalars['Int']['output'];
  ItemMatch: ItemMatch;
  Language: Language;
  License: License;
  LicenseErrors: LicenseErrors;
  MD5: Scalars['MD5']['output'];
  MemberRole: MemberRole;
  MemberRoleErrors: MemberRoleErrors;
  MetadataStandard: MetadataStandard;
  MetadataStandardErrors: MetadataStandardErrors;
  MetadataStandardSearchResults: MetadataStandardSearchResults;
  MoveCustomQuestionInput: MoveCustomQuestionInput;
  MoveCustomSectionInput: MoveCustomSectionInput;
  Mutation: Record<PropertyKey, never>;
  OpenSearchWork: OpenSearchWork;
  OpenSearchWorkSource: OpenSearchWorkSource;
  Orcid: Scalars['Orcid']['output'];
  PaginatedPlanResults: PaginatedPlanResults;
  PaginatedQueryResults: ResolversInterfaceTypes<ResolversParentTypes>['PaginatedQueryResults'];
  PaginationOptions: PaginationOptions;
  Plan: Plan;
  PlanErrors: PlanErrors;
  PlanFeedback: PlanFeedback;
  PlanFeedbackComment: PlanFeedbackComment;
  PlanFeedbackCommentErrors: PlanFeedbackCommentErrors;
  PlanFeedbackErrors: PlanFeedbackErrors;
  PlanFeedbackStatus: PlanFeedbackStatus;
  PlanFunding: PlanFunding;
  PlanFundingErrors: PlanFundingErrors;
  PlanGuidance: PlanGuidance;
  PlanGuidanceErrors: PlanGuidanceErrors;
  PlanIndexResult: PlanIndexResult;
  PlanMember: PlanMember;
  PlanMemberErrors: PlanMemberErrors;
  PlanProgress: PlanProgress;
  PlanQuestion: PlanQuestion;
  PlanSearchOptions: PlanSearchOptions;
  PlanSearchResult: PlanSearchResult;
  PlanSearchResults: PlanSearchResults;
  PlanSection: PlanSection;
  PlanSectionProgress: PlanSectionProgress;
  PlanVersion: PlanVersion;
  PlanVersionSnapshot: PlanVersionSnapshot;
  PlanVersionSnapshotAnswer: PlanVersionSnapshotAnswer;
  PlanVersionSnapshotFunding: PlanVersionSnapshotFunding;
  PlanVersionSnapshotMember: PlanVersionSnapshotMember;
  PlanVersionSnapshotMemberRole: PlanVersionSnapshotMemberRole;
  PlanVersionSnapshotOwner: PlanVersionSnapshotOwner;
  PlanVersionSnapshotProject: PlanVersionSnapshotProject;
  PlanVersionSnapshotRelatedWork: PlanVersionSnapshotRelatedWork;
  PlanVersionSnapshotResearchDomain: PlanVersionSnapshotResearchDomain;
  PlanVersionSnapshotTemplate: PlanVersionSnapshotTemplate;
  PlanVersionSnapshotVersion: PlanVersionSnapshotVersion;
  PlanVersionSnapshotWork: PlanVersionSnapshotWork;
  PlanVersionSnapshotWorkVersion: PlanVersionSnapshotWorkVersion;
  Project: Project;
  ProjectCollaborator: ProjectCollaborator;
  ProjectCollaboratorErrors: ProjectCollaboratorErrors;
  ProjectErrors: ProjectErrors;
  ProjectFilterOptions: ProjectFilterOptions;
  ProjectFunding: ProjectFunding;
  ProjectFundingErrors: ProjectFundingErrors;
  ProjectImportInput: ProjectImportInput;
  ProjectMember: ProjectMember;
  ProjectMemberErrors: ProjectMemberErrors;
  ProjectSearchResult: ProjectSearchResult;
  ProjectSearchResultCollaborator: ProjectSearchResultCollaborator;
  ProjectSearchResultFunding: ProjectSearchResultFunding;
  ProjectSearchResultMember: ProjectSearchResultMember;
  ProjectSearchResults: ProjectSearchResults;
  PublicPlanSearchOptions: PublicPlanSearchOptions;
  PublicPlanSearchResult: PublicPlanSearchResult;
  PublicPlanSearchResultFacet: PublicPlanSearchResultFacet;
  PublicPlanSearchResultFacets: PublicPlanSearchResultFacets;
  PublicPlanSearchResults: PublicPlanSearchResults;
  PublishedQuestion: PublishedQuestion;
  PublishedTemplateMetaDataResults: PublishedTemplateMetaDataResults;
  PublishedTemplateSearchResults: PublishedTemplateSearchResults;
  Query: Record<PropertyKey, never>;
  Question: Question;
  QuestionCondition: QuestionCondition;
  QuestionConditionErrors: QuestionConditionErrors;
  QuestionConditionGroup: QuestionConditionGroup;
  QuestionConditionGroupErrors: QuestionConditionGroupErrors;
  QuestionConditionGroupInput: QuestionConditionGroupInput;
  QuestionConditionInput: QuestionConditionInput;
  QuestionCustomization: QuestionCustomization;
  QuestionCustomizationErrors: QuestionCustomizationErrors;
  QuestionCustomizationOverview: QuestionCustomizationOverview;
  QuestionErrors: QuestionErrors;
  Re3DataRepository: Re3DataRepository;
  Re3RepositoryType: Re3RepositoryType;
  Re3RepositoryTypesListInput: Re3RepositoryTypesListInput;
  Re3RepositoryTypesListResults: Re3RepositoryTypesListResults;
  Re3Subject: Re3Subject;
  Re3SubjectListInput: Re3SubjectListInput;
  Re3SubjectListResults: Re3SubjectListResults;
  RelatedWorkSearchResult: RelatedWorkSearchResult;
  RelatedWorkSearchResults: RelatedWorkSearchResults;
  RelatedWorkStatsResults: RelatedWorkStatsResults;
  RelatedWorksFilterOptions: RelatedWorksFilterOptions;
  ReorderQuestionsResult: ReorderQuestionsResult;
  ReorderSectionsResult: ReorderSectionsResult;
  Repository: ResolversUnionTypes<ResolversParentTypes>['Repository'];
  RepositoryErrors: RepositoryErrors;
  RepositorySearchInput: RepositorySearchInput;
  RepositorySearchResults: Omit<RepositorySearchResults, 'items'> & { items?: Maybe<Array<Maybe<ResolversParentTypes['Repository']>>> };
  RepositoryTypeValue: Scalars['RepositoryTypeValue']['output'];
  ResearchDomain: ResearchDomain;
  ResearchDomainErrors: ResearchDomainErrors;
  ResearchDomainSearchResults: ResearchDomainSearchResults;
  ResearchOutputType: ResearchOutputType;
  ResearchOutputTypeErrors: ResearchOutputTypeErrors;
  Ror: Scalars['Ror']['output'];
  SaveQuestionDisplayLogicInput: SaveQuestionDisplayLogicInput;
  Section: Section;
  SectionCustomization: SectionCustomization;
  SectionCustomizationErrors: SectionCustomizationErrors;
  SectionCustomizationOverview: SectionCustomizationOverview;
  SectionErrors: SectionErrors;
  String: Scalars['String']['output'];
  Tag: Tag;
  TagErrors: TagErrors;
  TagInput: TagInput;
  Template: Template;
  TemplateCollaborator: TemplateCollaborator;
  TemplateCollaboratorErrors: TemplateCollaboratorErrors;
  TemplateCustomization: TemplateCustomization;
  TemplateCustomizationErrors: TemplateCustomizationErrors;
  TemplateCustomizationOverview: TemplateCustomizationOverview;
  TemplateErrors: TemplateErrors;
  TemplateLink: TemplateLink;
  TemplateLinkErrors: TemplateLinkErrors;
  TemplateSearchResult: TemplateSearchResult;
  TemplateSearchResults: TemplateSearchResults;
  TypeCount: TypeCount;
  URL: Scalars['URL']['output'];
  UpdateAnswerInput: UpdateAnswerInput;
  UpdateCustomQuestionInput: UpdateCustomQuestionInput;
  UpdateCustomSectionInput: UpdateCustomSectionInput;
  UpdateEntirePlanInput: UpdateEntirePlanInput;
  UpdateGuidanceGroupInput: UpdateGuidanceGroupInput;
  UpdateGuidanceInput: UpdateGuidanceInput;
  UpdateMetadataStandardInput: UpdateMetadataStandardInput;
  UpdatePlanInput: UpdatePlanInput;
  UpdateProjectFundingInput: UpdateProjectFundingInput;
  UpdateProjectInput: UpdateProjectInput;
  UpdateProjectMemberInput: UpdateProjectMemberInput;
  UpdateQuestionCustomizationInput: UpdateQuestionCustomizationInput;
  UpdateQuestionInput: UpdateQuestionInput;
  UpdateRelatedWorkStatusInput: UpdateRelatedWorkStatusInput;
  UpdateRepositoryInput: UpdateRepositoryInput;
  UpdateSectionCustomizationInput: UpdateSectionCustomizationInput;
  UpdateSectionInput: UpdateSectionInput;
  UpdateTemplateCustomizationInput: UpdateTemplateCustomizationInput;
  UpdateUserInfoInput: UpdateUserInfoInput;
  UpdateUserNotificationsInput: UpdateUserNotificationsInput;
  UpdateUserProfileInput: UpdateUserProfileInput;
  UpdateUserRoleInput: UpdateUserRoleInput;
  UpsertRelatedWorkInput: UpsertRelatedWorkInput;
  User: User;
  UserEmail: UserEmail;
  UserEmailErrors: UserEmailErrors;
  UserErrors: UserErrors;
  UserSearchResults: UserSearchResults;
  UserSummary: UserSummary;
  VersionedCustomQuestion: VersionedCustomQuestion;
  VersionedCustomQuestionErrors: VersionedCustomQuestionErrors;
  VersionedCustomSection: VersionedCustomSection;
  VersionedCustomSectionErrors: VersionedCustomSectionErrors;
  VersionedGuidance: VersionedGuidance;
  VersionedGuidanceErrors: VersionedGuidanceErrors;
  VersionedGuidanceGroup: VersionedGuidanceGroup;
  VersionedGuidanceGroupErrors: VersionedGuidanceGroupErrors;
  VersionedQuestion: VersionedQuestion;
  VersionedQuestionCondition: VersionedQuestionCondition;
  VersionedQuestionConditionErrors: VersionedQuestionConditionErrors;
  VersionedQuestionConditionGroup: VersionedQuestionConditionGroup;
  VersionedQuestionConditionGroupErrors: VersionedQuestionConditionGroupErrors;
  VersionedQuestionErrors: VersionedQuestionErrors;
  VersionedSection: VersionedSection;
  VersionedSectionErrors: VersionedSectionErrors;
  VersionedSectionSearchResult: VersionedSectionSearchResult;
  VersionedSectionSearchResults: VersionedSectionSearchResults;
  VersionedTemplate: VersionedTemplate;
  VersionedTemplateErrors: VersionedTemplateErrors;
  VersionedTemplateLink: VersionedTemplateLink;
  VersionedTemplateSearchResult: VersionedTemplateSearchResult;
  Work: Work;
  WorkVersion: WorkVersion;
};

export type AcceptedWorkResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['AcceptedWork'] = ResolversParentTypes['AcceptedWork']> = {
  abstractText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  authors?: Resolver<Maybe<Array<ResolversTypes['Author']>>, ParentType, ContextType>;
  awards?: Resolver<Maybe<Array<ResolversTypes['Award']>>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  doi?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  funders?: Resolver<Maybe<Array<ResolversTypes['Funder']>>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  institutions?: Resolver<Maybe<Array<ResolversTypes['Institution']>>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  planId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  publicationDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  publicationVenue?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  relatedWorkId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  relationType?: Resolver<Maybe<ResolversTypes['RelationType']>, ParentType, ContextType>;
  sourceName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sourceUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  workType?: Resolver<Maybe<ResolversTypes['WorkType']>, ParentType, ContextType>;
};

export type AdminNotificationErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['AdminNotificationErrors'] = ResolversParentTypes['AdminNotificationErrors']> = {
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type AdminNotificationMetadataResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['AdminNotificationMetadata'] = ResolversParentTypes['AdminNotificationMetadata']> = {
  feedbackId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  planId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  templateCustomizationId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  templateId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type AdminNotificationResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['AdminNotificationResults'] = ResolversParentTypes['AdminNotificationResults']> = {
  affiliationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Maybe<ResolversTypes['UserSummary']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['AdminNotificationErrors']>, ParentType, ContextType>;
  feedback?: Resolver<Maybe<ResolversTypes['PlanFeedback']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isRead?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  metadata?: Resolver<Maybe<ResolversTypes['AdminNotificationMetadata']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  notificationType?: Resolver<Maybe<ResolversTypes['AdminNotificationType']>, ParentType, ContextType>;
  plan?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType>;
  template?: Resolver<Maybe<ResolversTypes['Template']>, ParentType, ContextType>;
  templateCustomization?: Resolver<Maybe<ResolversTypes['TemplateCustomization']>, ParentType, ContextType>;
  userId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type AdminNotificationResultsPageResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['AdminNotificationResultsPage'] = ResolversParentTypes['AdminNotificationResultsPage']> = {
  currentOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hasNextPage?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  hasPreviousPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Array<ResolversTypes['AdminNotificationResults']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type AffiliationResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Affiliation'] = ResolversParentTypes['Affiliation']> = {
  acronyms?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  active?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  aliases?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  apiTarget?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactEmail?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  displayAbbreviation?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  displayDomain?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  displayName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['AffiliationErrors']>, ParentType, ContextType>;
  feedbackEmails?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  feedbackEnabled?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  feedbackMessage?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  funder?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  fundrefId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidanceGroups?: Resolver<Maybe<Array<ResolversTypes['GuidanceGroup']>>, ParentType, ContextType>;
  homepage?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  logoName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  logoURI?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  managed?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  provenance?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  searchName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  ssoEmailDomains?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  ssoEntityId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  subHeaderLinks?: Resolver<Maybe<Array<ResolversTypes['AffiliationLink']>>, ParentType, ContextType>;
  types?: Resolver<Array<ResolversTypes['AffiliationType']>, ParentType, ContextType>;
  uri?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type AffiliationErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['AffiliationErrors'] = ResolversParentTypes['AffiliationErrors']> = {
  acronyms?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  aliases?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactEmail?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  contactName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  displayAbbreviation?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  displayDomain?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  displayName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  feedbackEmails?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  feedbackMessage?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fundrefId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  homepage?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  logoName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  logoURI?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  provenance?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rorId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  searchName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ssoEmailDomains?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ssoEntityId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  subHeaderLinks?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  types?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  uri?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type AffiliationLinkResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['AffiliationLink'] = ResolversParentTypes['AffiliationLink']> = {
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  text?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type AffiliationLogoUploadResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['AffiliationLogoUpload'] = ResolversParentTypes['AffiliationLogoUpload']> = {
  errors?: Resolver<Maybe<ResolversTypes['AffiliationLogoUploadErrors']>, ParentType, ContextType>;
  fields?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  url?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type AffiliationLogoUploadErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['AffiliationLogoUploadErrors'] = ResolversParentTypes['AffiliationLogoUploadErrors']> = {
  general?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type AffiliationSearchResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['AffiliationSearch'] = ResolversParentTypes['AffiliationSearch']> = {
  acronyms?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  aliases?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  apiTarget?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  displayAbbreviation?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  displayName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  funder?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  homepage?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  types?: Resolver<Maybe<Array<ResolversTypes['AffiliationType']>>, ParentType, ContextType>;
  uri?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type AffiliationSearchResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['AffiliationSearchResults'] = ResolversParentTypes['AffiliationSearchResults']> = {
  availableSortFields?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  currentOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hasNextPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasPreviousPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Maybe<Array<Maybe<ResolversTypes['AffiliationSearch']>>>, ParentType, ContextType>;
  limit?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AlternateIdentifierResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['AlternateIdentifier'] = ResolversParentTypes['AlternateIdentifier']> = {
  alternateIdentifier?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['AlternateIdentifierErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  plan?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType>;
  planCreator?: Resolver<Maybe<ResolversTypes['UserSummary']>, ParentType, ContextType>;
};

export type AlternateIdentifierErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['AlternateIdentifierErrors'] = ResolversParentTypes['AlternateIdentifierErrors']> = {
  alternateIdentifier?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  planId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type AnswerResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Answer'] = ResolversParentTypes['Answer']> = {
  comments?: Resolver<Maybe<Array<ResolversTypes['AnswerComment']>>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['AnswerErrors']>, ParentType, ContextType>;
  feedbackComments?: Resolver<Maybe<Array<ResolversTypes['PlanFeedbackComment']>>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  json?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  plan?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType>;
  versionedCustomQuestion?: Resolver<Maybe<ResolversTypes['VersionedCustomQuestion']>, ParentType, ContextType>;
  versionedCustomSection?: Resolver<Maybe<ResolversTypes['VersionedCustomSection']>, ParentType, ContextType>;
  versionedQuestion?: Resolver<Maybe<ResolversTypes['VersionedQuestion']>, ParentType, ContextType>;
  versionedSection?: Resolver<Maybe<ResolversTypes['VersionedSection']>, ParentType, ContextType>;
};

export type AnswerCommentResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['AnswerComment'] = ResolversParentTypes['AnswerComment']> = {
  answerId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  commentText?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['AnswerCommentErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['UserSummary']>, ParentType, ContextType>;
};

export type AnswerCommentErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['AnswerCommentErrors'] = ResolversParentTypes['AnswerCommentErrors']> = {
  answerId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  commentText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type AnswerErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['AnswerErrors'] = ResolversParentTypes['AnswerErrors']> = {
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  json?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  planId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedQuestionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedSectionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type AuthorResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Author'] = ResolversParentTypes['Author']> = {
  firstInitial?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  full?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  givenName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  middleInitials?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  middleNames?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orcid?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  surname?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type AwardResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Award'] = ResolversParentTypes['Award']> = {
  awardId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type CollaboratorSearchResultResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['CollaboratorSearchResult'] = ResolversParentTypes['CollaboratorSearchResult']> = {
  affiliationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  affiliationName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  affiliationRORId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  affiliationURL?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  givenName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  orcid?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  surName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type CollaboratorSearchResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['CollaboratorSearchResults'] = ResolversParentTypes['CollaboratorSearchResults']> = {
  availableSortFields?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  currentOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hasNextPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasPreviousPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Maybe<Array<Maybe<ResolversTypes['CollaboratorSearchResult']>>>, ParentType, ContextType>;
  limit?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ContentMatchResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ContentMatch'] = ResolversParentTypes['ContentMatch']> = {
  abstractHighlights?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  score?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  titleHighlight?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type CustomQuestionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['CustomQuestion'] = ResolversParentTypes['CustomQuestion']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['CustomQuestionErrors']>, ParentType, ContextType>;
  guidanceText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  json?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  migrationStatus?: Resolver<ResolversTypes['TemplateCustomizationMigrationStatus'], ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  pinnedQuestionId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  pinnedQuestionType?: Resolver<Maybe<ResolversTypes['CustomizableObjectOwnership']>, ParentType, ContextType>;
  questionText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  required?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  requirementText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sampleText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sectionId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  sectionType?: Resolver<ResolversTypes['CustomizableObjectOwnership'], ParentType, ContextType>;
  templateCustomizationId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  useSampleTextAsDefault?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
};

export type CustomQuestionErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['CustomQuestionErrors'] = ResolversParentTypes['CustomQuestionErrors']> = {
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidanceText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  json?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  migrationStatus?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  pinnedQuestionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  pinnedQuestionType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  required?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requirementText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sampleText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sectionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sectionType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateCustomizationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  useSampleTextAsDefault?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type CustomRepositoryResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['CustomRepository'] = ResolversParentTypes['CustomRepository']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['RepositoryErrors']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  keywords?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  re3dataId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  repositoryTypes?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  researchDomains?: Resolver<Maybe<Array<ResolversTypes['ResearchDomain']>>, ParentType, ContextType>;
  source?: Resolver<ResolversTypes['RepositorySource'], ParentType, ContextType>;
  uri?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  website?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CustomSectionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['CustomSection'] = ResolversParentTypes['CustomSection']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['CustomSectionErrors']>, ParentType, ContextType>;
  guidance?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  introduction?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  migrationStatus?: Resolver<Maybe<ResolversTypes['TemplateCustomizationMigrationStatus']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  pinnedSectionId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  pinnedSectionType?: Resolver<Maybe<ResolversTypes['CustomizableObjectOwnership']>, ParentType, ContextType>;
  requirements?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateCustomizationId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type CustomSectionErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['CustomSectionErrors'] = ResolversParentTypes['CustomSectionErrors']> = {
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidance?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  introduction?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  migrationStatus?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  pinnedSectionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  pinnedSectionType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requirements?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateCustomizationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type CustomizableTemplateSearchResultResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['CustomizableTemplateSearchResult'] = ResolversParentTypes['CustomizableTemplateSearchResult']> = {
  customizationId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  customizationIsDirty?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  customizationLastCustomized?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  customizationLastCustomizedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  customizationLastCustomizedByName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  customizationMigrationStatus?: Resolver<Maybe<ResolversTypes['TemplateCustomizationMigrationStatus']>, ParentType, ContextType>;
  customizationStatus?: Resolver<Maybe<ResolversTypes['TemplateCustomizationStatus']>, ParentType, ContextType>;
  versionedTemplateAffiliationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  versionedTemplateAffiliationName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  versionedTemplateBestPractice?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  versionedTemplateDescription?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedTemplateId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  versionedTemplateLastModified?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  versionedTemplateName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  versionedTemplateVersion?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type CustomizableTemplateSearchResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['CustomizableTemplateSearchResults'] = ResolversParentTypes['CustomizableTemplateSearchResults']> = {
  availableSortFields?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  currentOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hasNextPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasPreviousPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Maybe<Array<Maybe<ResolversTypes['CustomizableTemplateSearchResult']>>>, ParentType, ContextType>;
  limit?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface DateTimeIsoScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['DateTimeISO'], any> {
  name: 'DateTimeISO';
}

export interface DmspIdScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['DmspId'], any> {
  name: 'DmspId';
}

export type DoiMatchResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['DoiMatch'] = ResolversParentTypes['DoiMatch']> = {
  found?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  score?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  sources?: Resolver<Array<ResolversTypes['DoiMatchSource']>, ParentType, ContextType>;
};

export type DoiMatchSourceResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['DoiMatchSource'] = ResolversParentTypes['DoiMatchSource']> = {
  awardId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  awardUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  parentAwardId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export interface EmailAddressScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['EmailAddress'], any> {
  name: 'EmailAddress';
}

export type ExternalFundingResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ExternalFunding'] = ResolversParentTypes['ExternalFunding']> = {
  funderOpportunityNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  funderProjectNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  grantId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ExternalMemberResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ExternalMember'] = ResolversParentTypes['ExternalMember']> = {
  affiliationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  givenName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orcid?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  role?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  surName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ExternalProjectResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ExternalProject'] = ResolversParentTypes['ExternalProject']> = {
  abstractText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  endDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fundings?: Resolver<Maybe<Array<ResolversTypes['ExternalFunding']>>, ParentType, ContextType>;
  members?: Resolver<Maybe<Array<ResolversTypes['ExternalMember']>>, ParentType, ContextType>;
  startDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type FunderResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Funder'] = ResolversParentTypes['Funder']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ror?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type FunderPopularityResultResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['FunderPopularityResult'] = ResolversParentTypes['FunderPopularityResult']> = {
  apiTarget?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  displayName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  nbrPlans?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  uri?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type FunderTemplateSearchResultResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['FunderTemplateSearchResult'] = ResolversParentTypes['FunderTemplateSearchResult']> = {
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  links?: Resolver<Maybe<Array<ResolversTypes['VersionedTemplateLink']>>, ParentType, ContextType, Partial<FunderTemplateSearchResultLinksArgs>>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  ownerDisplayName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerURI?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  version?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type FunderTemplateSearchResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['FunderTemplateSearchResults'] = ResolversParentTypes['FunderTemplateSearchResults']> = {
  availableSortFields?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  currentOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hasNextPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasPreviousPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Maybe<Array<Maybe<ResolversTypes['FunderTemplateSearchResult']>>>, ParentType, ContextType>;
  limit?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type GuidanceResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Guidance'] = ResolversParentTypes['Guidance']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['GuidanceErrors']>, ParentType, ContextType>;
  guidanceGroup?: Resolver<Maybe<ResolversTypes['GuidanceGroup']>, ParentType, ContextType>;
  guidanceGroupId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  guidanceText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedBy?: Resolver<Maybe<ResolversTypes['UserSummary']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  tag?: Resolver<Maybe<ResolversTypes['Tag']>, ParentType, ContextType>;
  tagId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type GuidanceErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['GuidanceErrors'] = ResolversParentTypes['GuidanceErrors']> = {
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidanceGroupId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidanceText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tagId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type GuidanceGroupResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['GuidanceGroup'] = ResolversParentTypes['GuidanceGroup']> = {
  affiliationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  bestPractice?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['GuidanceGroupErrors']>, ParentType, ContextType>;
  guidance?: Resolver<Maybe<Array<ResolversTypes['Guidance']>>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isDirty?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  latestPublishedDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  latestPublishedVersion?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedBy?: Resolver<Maybe<ResolversTypes['UserSummary']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  optionalSubset?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  versionedGuidanceGroup?: Resolver<Maybe<Array<Maybe<ResolversTypes['VersionedGuidanceGroup']>>>, ParentType, ContextType>;
};

export type GuidanceGroupErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['GuidanceGroupErrors'] = ResolversParentTypes['GuidanceGroupErrors']> = {
  affiliationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  bestPractice?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type GuidanceItemResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['GuidanceItem'] = ResolversParentTypes['GuidanceItem']> = {
  guidanceText?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sampleText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type GuidanceSourceResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['GuidanceSource'] = ResolversParentTypes['GuidanceSource']> = {
  hasGuidance?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  items?: Resolver<Array<ResolversTypes['GuidanceItem']>, ParentType, ContextType>;
  label?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  orgURI?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  shortName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['GuidanceSourceType'], ParentType, ContextType>;
};

export type InstitutionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Institution'] = ResolversParentTypes['Institution']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ror?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ItemMatchResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ItemMatch'] = ResolversParentTypes['ItemMatch']> = {
  fields?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  index?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  score?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
};

export type LanguageResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Language'] = ResolversParentTypes['Language']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  isDefault?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type LicenseResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['License'] = ResolversParentTypes['License']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['LicenseErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  recommended?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  uri?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type LicenseErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['LicenseErrors'] = ResolversParentTypes['LicenseErrors']> = {
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  uri?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export interface Md5ScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['MD5'], any> {
  name: 'MD5';
}

export type MemberRoleResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['MemberRole'] = ResolversParentTypes['MemberRole']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  displayOrder?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['MemberRoleErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isDefault?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  label?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  uri?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type MemberRoleErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['MemberRoleErrors'] = ResolversParentTypes['MemberRoleErrors']> = {
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  displayOrder?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  label?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  uri?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type MetadataStandardResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['MetadataStandard'] = ResolversParentTypes['MetadataStandard']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['MetadataStandardErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  keywords?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  researchDomains?: Resolver<Maybe<Array<ResolversTypes['ResearchDomain']>>, ParentType, ContextType>;
  uri?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type MetadataStandardErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['MetadataStandardErrors'] = ResolversParentTypes['MetadataStandardErrors']> = {
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  keywords?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  researchDomainIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  uri?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type MetadataStandardSearchResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['MetadataStandardSearchResults'] = ResolversParentTypes['MetadataStandardSearchResults']> = {
  availableSortFields?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  currentOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hasNextPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasPreviousPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Maybe<Array<Maybe<ResolversTypes['MetadataStandard']>>>, ParentType, ContextType>;
  limit?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type MutationResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  _empty?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  activateUser?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<MutationActivateUserArgs, 'userId'>>;
  addAffiliation?: Resolver<Maybe<ResolversTypes['Affiliation']>, ParentType, ContextType, RequireFields<MutationAddAffiliationArgs, 'input'>>;
  addAlternateIdentifierToPlan?: Resolver<Maybe<ResolversTypes['AlternateIdentifier']>, ParentType, ContextType, RequireFields<MutationAddAlternateIdentifierToPlanArgs, 'alternateIdentifier' | 'planId'>>;
  addAnswer?: Resolver<Maybe<ResolversTypes['Answer']>, ParentType, ContextType, RequireFields<MutationAddAnswerArgs, 'planId'>>;
  addAnswerComment?: Resolver<Maybe<ResolversTypes['AnswerComment']>, ParentType, ContextType, RequireFields<MutationAddAnswerCommentArgs, 'answerId' | 'commentText'>>;
  addCustomQuestion?: Resolver<ResolversTypes['CustomQuestion'], ParentType, ContextType, RequireFields<MutationAddCustomQuestionArgs, 'input'>>;
  addCustomSection?: Resolver<ResolversTypes['CustomSection'], ParentType, ContextType, RequireFields<MutationAddCustomSectionArgs, 'input'>>;
  addEntirePlan?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType, RequireFields<MutationAddEntirePlanArgs, 'input'>>;
  addFeedbackComment?: Resolver<Maybe<ResolversTypes['PlanFeedbackComment']>, ParentType, ContextType, RequireFields<MutationAddFeedbackCommentArgs, 'answerId' | 'commentText' | 'planFeedbackId' | 'planId'>>;
  addGuidance?: Resolver<ResolversTypes['Guidance'], ParentType, ContextType, RequireFields<MutationAddGuidanceArgs, 'input'>>;
  addGuidanceGroup?: Resolver<ResolversTypes['GuidanceGroup'], ParentType, ContextType, RequireFields<MutationAddGuidanceGroupArgs, 'input'>>;
  addLicense?: Resolver<Maybe<ResolversTypes['License']>, ParentType, ContextType, RequireFields<MutationAddLicenseArgs, 'name'>>;
  addMemberRole?: Resolver<Maybe<ResolversTypes['MemberRole']>, ParentType, ContextType, RequireFields<MutationAddMemberRoleArgs, 'displayOrder' | 'label' | 'url'>>;
  addMetadataStandard?: Resolver<Maybe<ResolversTypes['MetadataStandard']>, ParentType, ContextType, RequireFields<MutationAddMetadataStandardArgs, 'input'>>;
  addPlan?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType, RequireFields<MutationAddPlanArgs, 'projectId' | 'versionedTemplateId'>>;
  addPlanFunding?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType, RequireFields<MutationAddPlanFundingArgs, 'planId' | 'projectFundingIds'>>;
  addPlanGuidance?: Resolver<ResolversTypes['PlanGuidance'], ParentType, ContextType, RequireFields<MutationAddPlanGuidanceArgs, 'affiliationId' | 'planId'>>;
  addPlanMember?: Resolver<Maybe<ResolversTypes['PlanMember']>, ParentType, ContextType, RequireFields<MutationAddPlanMemberArgs, 'planId' | 'projectMemberId'>>;
  addProject?: Resolver<Maybe<ResolversTypes['Project']>, ParentType, ContextType, RequireFields<MutationAddProjectArgs, 'title'>>;
  addProjectCollaborator?: Resolver<Maybe<ResolversTypes['ProjectCollaborator']>, ParentType, ContextType, RequireFields<MutationAddProjectCollaboratorArgs, 'email' | 'projectId'>>;
  addProjectFunding?: Resolver<Maybe<ResolversTypes['ProjectFunding']>, ParentType, ContextType, RequireFields<MutationAddProjectFundingArgs, 'input'>>;
  addProjectMember?: Resolver<Maybe<ResolversTypes['ProjectMember']>, ParentType, ContextType, RequireFields<MutationAddProjectMemberArgs, 'input'>>;
  addQuestion?: Resolver<ResolversTypes['Question'], ParentType, ContextType, RequireFields<MutationAddQuestionArgs, 'input'>>;
  addQuestionCustomization?: Resolver<ResolversTypes['QuestionCustomization'], ParentType, ContextType, RequireFields<MutationAddQuestionCustomizationArgs, 'input'>>;
  addRelatedWorkManual?: Resolver<Maybe<ResolversTypes['RelatedWorkSearchResult']>, ParentType, ContextType, RequireFields<MutationAddRelatedWorkManualArgs, 'input'>>;
  addRepository?: Resolver<Maybe<ResolversTypes['CustomRepository']>, ParentType, ContextType, Partial<MutationAddRepositoryArgs>>;
  addResearchOutputType?: Resolver<Maybe<ResolversTypes['ResearchOutputType']>, ParentType, ContextType, RequireFields<MutationAddResearchOutputTypeArgs, 'name'>>;
  addSection?: Resolver<ResolversTypes['Section'], ParentType, ContextType, RequireFields<MutationAddSectionArgs, 'input'>>;
  addSectionCustomization?: Resolver<ResolversTypes['SectionCustomization'], ParentType, ContextType, RequireFields<MutationAddSectionCustomizationArgs, 'input'>>;
  addTag?: Resolver<Maybe<ResolversTypes['Tag']>, ParentType, ContextType, RequireFields<MutationAddTagArgs, 'name'>>;
  addTemplate?: Resolver<Maybe<ResolversTypes['Template']>, ParentType, ContextType, RequireFields<MutationAddTemplateArgs, 'name'>>;
  addTemplateCollaborator?: Resolver<Maybe<ResolversTypes['TemplateCollaborator']>, ParentType, ContextType, RequireFields<MutationAddTemplateCollaboratorArgs, 'email' | 'templateId'>>;
  addTemplateCustomization?: Resolver<ResolversTypes['TemplateCustomizationOverview'], ParentType, ContextType, RequireFields<MutationAddTemplateCustomizationArgs, 'input'>>;
  addTemplateLink?: Resolver<Maybe<ResolversTypes['TemplateLink']>, ParentType, ContextType, RequireFields<MutationAddTemplateLinkArgs, 'linkType' | 'templateId' | 'url'>>;
  addUserEmail?: Resolver<Maybe<ResolversTypes['UserEmail']>, ParentType, ContextType, RequireFields<MutationAddUserEmailArgs, 'email' | 'isPrimary'>>;
  archivePlan?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType, RequireFields<MutationArchivePlanArgs, 'planId'>>;
  archiveProject?: Resolver<Maybe<ResolversTypes['Project']>, ParentType, ContextType, RequireFields<MutationArchiveProjectArgs, 'projectId'>>;
  archiveTemplate?: Resolver<Maybe<ResolversTypes['Template']>, ParentType, ContextType, RequireFields<MutationArchiveTemplateArgs, 'templateId'>>;
  archiveUser?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<MutationArchiveUserArgs, 'userId'>>;
  completeFeedback?: Resolver<Maybe<ResolversTypes['PlanFeedback']>, ParentType, ContextType, RequireFields<MutationCompleteFeedbackArgs, 'planFeedbackId' | 'planId'>>;
  createTemplateVersion?: Resolver<Maybe<ResolversTypes['Template']>, ParentType, ContextType, RequireFields<MutationCreateTemplateVersionArgs, 'latestPublishVisibility' | 'templateId'>>;
  deactivateUser?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<MutationDeactivateUserArgs, 'userId'>>;
  disconnectOrcid?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  disconnectSSO?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  finalizeLogoUpload?: Resolver<ResolversTypes['Affiliation'], ParentType, ContextType, RequireFields<MutationFinalizeLogoUploadArgs, 'affiliationURI' | 'logoName'>>;
  generateLogoUploadURL?: Resolver<Maybe<ResolversTypes['AffiliationLogoUpload']>, ParentType, ContextType, RequireFields<MutationGenerateLogoUploadUrlArgs, 'affiliationURI' | 'contentType' | 'fileName'>>;
  guidance?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  introduction?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  markAsDefaultTemplate?: Resolver<Maybe<ResolversTypes['Template']>, ParentType, ContextType, RequireFields<MutationMarkAsDefaultTemplateArgs, 'templateId'>>;
  markNotificationAsRead?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationMarkNotificationAsReadArgs, 'id'>>;
  markNotificationAsUnRead?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationMarkNotificationAsUnReadArgs, 'id'>>;
  mergeLicenses?: Resolver<Maybe<ResolversTypes['License']>, ParentType, ContextType, RequireFields<MutationMergeLicensesArgs, 'licenseToKeepId' | 'licenseToRemoveId'>>;
  mergeMetadataStandards?: Resolver<Maybe<ResolversTypes['MetadataStandard']>, ParentType, ContextType, RequireFields<MutationMergeMetadataStandardsArgs, 'metadataStandardToKeepId' | 'metadataStandardToRemoveId'>>;
  mergeRepositories?: Resolver<Maybe<ResolversTypes['CustomRepository']>, ParentType, ContextType, RequireFields<MutationMergeRepositoriesArgs, 'repositoryToKeepId' | 'repositoryToRemoveId'>>;
  mergeUsers?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<MutationMergeUsersArgs, 'userIdToBeMerged' | 'userIdToKeep'>>;
  moveCustomQuestion?: Resolver<ResolversTypes['CustomQuestion'], ParentType, ContextType, RequireFields<MutationMoveCustomQuestionArgs, 'input'>>;
  moveCustomSection?: Resolver<ResolversTypes['CustomSection'], ParentType, ContextType, RequireFields<MutationMoveCustomSectionArgs, 'input'>>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  projectImport?: Resolver<Maybe<ResolversTypes['Project']>, ParentType, ContextType, Partial<MutationProjectImportArgs>>;
  publishGuidanceGroup?: Resolver<ResolversTypes['GuidanceGroup'], ParentType, ContextType, RequireFields<MutationPublishGuidanceGroupArgs, 'guidanceGroupId'>>;
  publishPlan?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType, RequireFields<MutationPublishPlanArgs, 'planId'>>;
  publishTemplateCustomization?: Resolver<ResolversTypes['TemplateCustomizationOverview'], ParentType, ContextType, RequireFields<MutationPublishTemplateCustomizationArgs, 'templateCustomizationId'>>;
  removeAffiliation?: Resolver<Maybe<ResolversTypes['Affiliation']>, ParentType, ContextType, RequireFields<MutationRemoveAffiliationArgs, 'affiliationId'>>;
  removeAlternateIdentifierFromPlan?: Resolver<Maybe<ResolversTypes['AlternateIdentifier']>, ParentType, ContextType, RequireFields<MutationRemoveAlternateIdentifierFromPlanArgs, 'alternateIdentifier' | 'planId'>>;
  removeAnswerComment?: Resolver<Maybe<ResolversTypes['AnswerComment']>, ParentType, ContextType, RequireFields<MutationRemoveAnswerCommentArgs, 'answerCommentId' | 'answerId'>>;
  removeCustomQuestion?: Resolver<ResolversTypes['CustomQuestion'], ParentType, ContextType, RequireFields<MutationRemoveCustomQuestionArgs, 'customQuestionId'>>;
  removeCustomSection?: Resolver<ResolversTypes['CustomSection'], ParentType, ContextType, RequireFields<MutationRemoveCustomSectionArgs, 'customSectionId'>>;
  removeEntirePlanByDMPId?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<MutationRemoveEntirePlanByDmpIdArgs, 'dmpId'>>;
  removeFeedbackComment?: Resolver<Maybe<ResolversTypes['PlanFeedbackComment']>, ParentType, ContextType, RequireFields<MutationRemoveFeedbackCommentArgs, 'planFeedbackCommentId' | 'planId'>>;
  removeGuidance?: Resolver<ResolversTypes['Guidance'], ParentType, ContextType, RequireFields<MutationRemoveGuidanceArgs, 'guidanceId'>>;
  removeGuidanceGroup?: Resolver<ResolversTypes['GuidanceGroup'], ParentType, ContextType, RequireFields<MutationRemoveGuidanceGroupArgs, 'guidanceGroupId'>>;
  removeLicense?: Resolver<Maybe<ResolversTypes['License']>, ParentType, ContextType, RequireFields<MutationRemoveLicenseArgs, 'uri'>>;
  removeMemberRole?: Resolver<Maybe<ResolversTypes['MemberRole']>, ParentType, ContextType, RequireFields<MutationRemoveMemberRoleArgs, 'id'>>;
  removeMetadataStandard?: Resolver<Maybe<ResolversTypes['MetadataStandard']>, ParentType, ContextType, RequireFields<MutationRemoveMetadataStandardArgs, 'uri'>>;
  removePlanFunding?: Resolver<Maybe<ResolversTypes['PlanFunding']>, ParentType, ContextType, RequireFields<MutationRemovePlanFundingArgs, 'planFundingId'>>;
  removePlanGuidance?: Resolver<Maybe<ResolversTypes['PlanGuidance']>, ParentType, ContextType, RequireFields<MutationRemovePlanGuidanceArgs, 'affiliationId' | 'planId'>>;
  removePlanMember?: Resolver<Maybe<ResolversTypes['PlanMember']>, ParentType, ContextType, RequireFields<MutationRemovePlanMemberArgs, 'planMemberId'>>;
  removeProjectCollaborator?: Resolver<Maybe<ResolversTypes['ProjectCollaborator']>, ParentType, ContextType, RequireFields<MutationRemoveProjectCollaboratorArgs, 'projectCollaboratorId'>>;
  removeProjectFunding?: Resolver<Maybe<ResolversTypes['ProjectFunding']>, ParentType, ContextType, RequireFields<MutationRemoveProjectFundingArgs, 'projectFundingId'>>;
  removeProjectMember?: Resolver<Maybe<ResolversTypes['ProjectMember']>, ParentType, ContextType, RequireFields<MutationRemoveProjectMemberArgs, 'projectMemberId'>>;
  removeQuestion?: Resolver<Maybe<ResolversTypes['Question']>, ParentType, ContextType, RequireFields<MutationRemoveQuestionArgs, 'questionId'>>;
  removeQuestionCustomization?: Resolver<ResolversTypes['QuestionCustomization'], ParentType, ContextType, RequireFields<MutationRemoveQuestionCustomizationArgs, 'questionCustomizationId'>>;
  removeQuestionDisplayLogic?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationRemoveQuestionDisplayLogicArgs, 'questionId'>>;
  removeRepository?: Resolver<Maybe<ResolversTypes['CustomRepository']>, ParentType, ContextType, RequireFields<MutationRemoveRepositoryArgs, 'repositoryId'>>;
  removeResearchOutputType?: Resolver<Maybe<ResolversTypes['ResearchOutputType']>, ParentType, ContextType, RequireFields<MutationRemoveResearchOutputTypeArgs, 'id'>>;
  removeSection?: Resolver<ResolversTypes['Section'], ParentType, ContextType, RequireFields<MutationRemoveSectionArgs, 'sectionId'>>;
  removeSectionCustomization?: Resolver<ResolversTypes['SectionCustomization'], ParentType, ContextType, RequireFields<MutationRemoveSectionCustomizationArgs, 'sectionCustomizationId'>>;
  removeTag?: Resolver<Maybe<ResolversTypes['Tag']>, ParentType, ContextType, RequireFields<MutationRemoveTagArgs, 'tagId'>>;
  removeTemplateCollaborator?: Resolver<Maybe<ResolversTypes['TemplateCollaborator']>, ParentType, ContextType, RequireFields<MutationRemoveTemplateCollaboratorArgs, 'email' | 'templateId'>>;
  removeTemplateCustomization?: Resolver<ResolversTypes['TemplateCustomization'], ParentType, ContextType, RequireFields<MutationRemoveTemplateCustomizationArgs, 'templateCustomizationId'>>;
  removeTemplateLink?: Resolver<Maybe<ResolversTypes['TemplateLink']>, ParentType, ContextType, RequireFields<MutationRemoveTemplateLinkArgs, 'templateLinkId'>>;
  removeUser?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  removeUserEmail?: Resolver<Maybe<ResolversTypes['UserEmail']>, ParentType, ContextType, RequireFields<MutationRemoveUserEmailArgs, 'email'>>;
  requestFeedback?: Resolver<Maybe<ResolversTypes['PlanFeedback']>, ParentType, ContextType, RequireFields<MutationRequestFeedbackArgs, 'planId'>>;
  requirements?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  resendInviteToProjectCollaborator?: Resolver<Maybe<ResolversTypes['ProjectCollaborator']>, ParentType, ContextType, RequireFields<MutationResendInviteToProjectCollaboratorArgs, 'projectCollaboratorId'>>;
  resetPassword?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<MutationResetPasswordArgs, 'newPassword' | 'token'>>;
  saveQuestionDisplayLogic?: Resolver<ResolversTypes['Question'], ParentType, ContextType, RequireFields<MutationSaveQuestionDisplayLogicArgs, 'input'>>;
  sendPasswordResetEmail?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<MutationSendPasswordResetEmailArgs, 'email'>>;
  setPrimaryUserEmail?: Resolver<Maybe<Array<Maybe<ResolversTypes['UserEmail']>>>, ParentType, ContextType, RequireFields<MutationSetPrimaryUserEmailArgs, 'email'>>;
  setUserOrcid?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<MutationSetUserOrcidArgs, 'orcid'>>;
  submitContactForm?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationSubmitContactFormArgs, 'input'>>;
  superSyncPlanMaDMP?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationSuperSyncPlanMaDmpArgs, 'planId'>>;
  unpublishGuidanceGroup?: Resolver<ResolversTypes['GuidanceGroup'], ParentType, ContextType, RequireFields<MutationUnpublishGuidanceGroupArgs, 'guidanceGroupId'>>;
  unpublishTemplateCustomization?: Resolver<ResolversTypes['TemplateCustomizationOverview'], ParentType, ContextType, RequireFields<MutationUnpublishTemplateCustomizationArgs, 'templateCustomizationId'>>;
  updateAffiliation?: Resolver<Maybe<ResolversTypes['Affiliation']>, ParentType, ContextType, RequireFields<MutationUpdateAffiliationArgs, 'input'>>;
  updateAnswer?: Resolver<Maybe<ResolversTypes['Answer']>, ParentType, ContextType, RequireFields<MutationUpdateAnswerArgs, 'answerId'>>;
  updateAnswerComment?: Resolver<Maybe<ResolversTypes['AnswerComment']>, ParentType, ContextType, RequireFields<MutationUpdateAnswerCommentArgs, 'answerCommentId' | 'answerId' | 'commentText'>>;
  updateCustomQuestion?: Resolver<ResolversTypes['CustomQuestion'], ParentType, ContextType, RequireFields<MutationUpdateCustomQuestionArgs, 'input'>>;
  updateCustomSection?: Resolver<ResolversTypes['CustomSection'], ParentType, ContextType, RequireFields<MutationUpdateCustomSectionArgs, 'input'>>;
  updateEntirePlan?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType, RequireFields<MutationUpdateEntirePlanArgs, 'input'>>;
  updateFeedbackComment?: Resolver<Maybe<ResolversTypes['PlanFeedbackComment']>, ParentType, ContextType, RequireFields<MutationUpdateFeedbackCommentArgs, 'commentText' | 'planFeedbackCommentId' | 'planId'>>;
  updateGuidance?: Resolver<ResolversTypes['Guidance'], ParentType, ContextType, RequireFields<MutationUpdateGuidanceArgs, 'input'>>;
  updateGuidanceGroup?: Resolver<ResolversTypes['GuidanceGroup'], ParentType, ContextType, RequireFields<MutationUpdateGuidanceGroupArgs, 'input'>>;
  updateLicense?: Resolver<Maybe<ResolversTypes['License']>, ParentType, ContextType, RequireFields<MutationUpdateLicenseArgs, 'name' | 'uri'>>;
  updateMemberRole?: Resolver<Maybe<ResolversTypes['MemberRole']>, ParentType, ContextType, RequireFields<MutationUpdateMemberRoleArgs, 'displayOrder' | 'id' | 'label' | 'url'>>;
  updateMetadataStandard?: Resolver<Maybe<ResolversTypes['MetadataStandard']>, ParentType, ContextType, RequireFields<MutationUpdateMetadataStandardArgs, 'input'>>;
  updatePlan?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType, RequireFields<MutationUpdatePlanArgs, 'input'>>;
  updatePlanFeatured?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType, RequireFields<MutationUpdatePlanFeaturedArgs, 'featured' | 'planId'>>;
  updatePlanFunding?: Resolver<Maybe<Array<Maybe<ResolversTypes['PlanFunding']>>>, ParentType, ContextType, RequireFields<MutationUpdatePlanFundingArgs, 'planId' | 'projectFundingIds'>>;
  updatePlanMember?: Resolver<Maybe<ResolversTypes['PlanMember']>, ParentType, ContextType, RequireFields<MutationUpdatePlanMemberArgs, 'planId' | 'planMemberId'>>;
  updatePlanStatus?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType, RequireFields<MutationUpdatePlanStatusArgs, 'planId' | 'status'>>;
  updatePlanTitle?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType, RequireFields<MutationUpdatePlanTitleArgs, 'planId' | 'title'>>;
  updateProject?: Resolver<Maybe<ResolversTypes['Project']>, ParentType, ContextType, Partial<MutationUpdateProjectArgs>>;
  updateProjectCollaborator?: Resolver<Maybe<ResolversTypes['ProjectCollaborator']>, ParentType, ContextType, RequireFields<MutationUpdateProjectCollaboratorArgs, 'accessLevel' | 'projectCollaboratorId'>>;
  updateProjectFunding?: Resolver<Maybe<ResolversTypes['ProjectFunding']>, ParentType, ContextType, RequireFields<MutationUpdateProjectFundingArgs, 'input'>>;
  updateProjectMember?: Resolver<Maybe<ResolversTypes['ProjectMember']>, ParentType, ContextType, RequireFields<MutationUpdateProjectMemberArgs, 'input'>>;
  updateQuestion?: Resolver<ResolversTypes['Question'], ParentType, ContextType, RequireFields<MutationUpdateQuestionArgs, 'input'>>;
  updateQuestionCustomization?: Resolver<ResolversTypes['QuestionCustomization'], ParentType, ContextType, RequireFields<MutationUpdateQuestionCustomizationArgs, 'input'>>;
  updateQuestionDisplayOrder?: Resolver<ResolversTypes['ReorderQuestionsResult'], ParentType, ContextType, RequireFields<MutationUpdateQuestionDisplayOrderArgs, 'newDisplayOrder' | 'questionId'>>;
  updateRelatedWorkStatus?: Resolver<Maybe<ResolversTypes['RelatedWorkSearchResult']>, ParentType, ContextType, RequireFields<MutationUpdateRelatedWorkStatusArgs, 'input'>>;
  updateRepository?: Resolver<Maybe<ResolversTypes['CustomRepository']>, ParentType, ContextType, Partial<MutationUpdateRepositoryArgs>>;
  updateResearchOutputType?: Resolver<Maybe<ResolversTypes['ResearchOutputType']>, ParentType, ContextType, RequireFields<MutationUpdateResearchOutputTypeArgs, 'id' | 'name'>>;
  updateSection?: Resolver<ResolversTypes['Section'], ParentType, ContextType, RequireFields<MutationUpdateSectionArgs, 'input'>>;
  updateSectionCustomization?: Resolver<ResolversTypes['SectionCustomization'], ParentType, ContextType, RequireFields<MutationUpdateSectionCustomizationArgs, 'input'>>;
  updateSectionDisplayOrder?: Resolver<ResolversTypes['ReorderSectionsResult'], ParentType, ContextType, RequireFields<MutationUpdateSectionDisplayOrderArgs, 'newDisplayOrder' | 'sectionId'>>;
  updateTag?: Resolver<Maybe<ResolversTypes['Tag']>, ParentType, ContextType, RequireFields<MutationUpdateTagArgs, 'name' | 'tagId'>>;
  updateTemplate?: Resolver<Maybe<ResolversTypes['Template']>, ParentType, ContextType, RequireFields<MutationUpdateTemplateArgs, 'name' | 'templateId'>>;
  updateTemplateCustomization?: Resolver<ResolversTypes['TemplateCustomizationOverview'], ParentType, ContextType, RequireFields<MutationUpdateTemplateCustomizationArgs, 'input'>>;
  updateTemplateLink?: Resolver<Maybe<ResolversTypes['TemplateLink']>, ParentType, ContextType, RequireFields<MutationUpdateTemplateLinkArgs, 'templateLinkId' | 'url'>>;
  updateUserInfo?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<MutationUpdateUserInfoArgs, 'input'>>;
  updateUserNotifications?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<MutationUpdateUserNotificationsArgs, 'input'>>;
  updateUserProfile?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<MutationUpdateUserProfileArgs, 'input'>>;
  updateUserRole?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<MutationUpdateUserRoleArgs, 'input'>>;
  uploadPlan?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType, RequireFields<MutationUploadPlanArgs, 'projectId'>>;
  upsertRelatedWork?: Resolver<Maybe<ResolversTypes['RelatedWorkSearchResult']>, ParentType, ContextType, RequireFields<MutationUpsertRelatedWorkArgs, 'input'>>;
};

export type OpenSearchWorkResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['OpenSearchWork'] = ResolversParentTypes['OpenSearchWork']> = {
  abstractText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  authors?: Resolver<Array<ResolversTypes['Author']>, ParentType, ContextType>;
  awards?: Resolver<Array<ResolversTypes['Award']>, ParentType, ContextType>;
  doi?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  funders?: Resolver<Array<ResolversTypes['Funder']>, ParentType, ContextType>;
  hash?: Resolver<ResolversTypes['MD5'], ParentType, ContextType>;
  institutions?: Resolver<Array<ResolversTypes['Institution']>, ParentType, ContextType>;
  publicationDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  publicationVenue?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  source?: Resolver<ResolversTypes['OpenSearchWorkSource'], ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  workType?: Resolver<ResolversTypes['WorkType'], ParentType, ContextType>;
};

export type OpenSearchWorkSourceResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['OpenSearchWorkSource'] = ResolversParentTypes['OpenSearchWorkSource']> = {
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  url?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export interface OrcidScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['Orcid'], any> {
  name: 'Orcid';
}

export type PaginatedPlanResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PaginatedPlanResults'] = ResolversParentTypes['PaginatedPlanResults']> = {
  availableSortFields?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  currentOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hasNextPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasPreviousPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Maybe<Array<Maybe<ResolversTypes['PlanSearchResult']>>>, ParentType, ContextType>;
  limit?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PaginatedQueryResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PaginatedQueryResults'] = ResolversParentTypes['PaginatedQueryResults']> = {
  __resolveType: TypeResolveFn<'AffiliationSearchResults' | 'CollaboratorSearchResults' | 'CustomizableTemplateSearchResults' | 'FunderTemplateSearchResults' | 'MetadataStandardSearchResults' | 'PaginatedPlanResults' | 'ProjectSearchResults' | 'PublishedTemplateSearchResults' | 'RelatedWorkSearchResults' | 'RepositorySearchResults' | 'ResearchDomainSearchResults' | 'TemplateSearchResults' | 'UserSearchResults' | 'VersionedSectionSearchResults', ParentType, ContextType>;
};

export type PlanResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Plan'] = ResolversParentTypes['Plan']> = {
  acceptedWorks?: Resolver<Maybe<Array<ResolversTypes['AcceptedWork']>>, ParentType, ContextType>;
  affiliationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  alternateIdentifiers?: Resolver<Maybe<Array<ResolversTypes['AlternateIdentifier']>>, ParentType, ContextType>;
  answers?: Resolver<Maybe<Array<ResolversTypes['Answer']>>, ParentType, ContextType>;
  availableGuidanceSources?: Resolver<Maybe<Array<ResolversTypes['GuidanceSource']>>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  dmpId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['PlanErrors']>, ParentType, ContextType>;
  featured?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  feedback?: Resolver<Maybe<Array<ResolversTypes['PlanFeedback']>>, ParentType, ContextType>;
  feedbackStatus?: Resolver<Maybe<ResolversTypes['PlanFeedbackStatus']>, ParentType, ContextType>;
  fundings?: Resolver<Maybe<Array<ResolversTypes['PlanFunding']>>, ParentType, ContextType>;
  hiddenVersionedQuestionIds?: Resolver<Maybe<Array<ResolversTypes['Int']>>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  languageId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  members?: Resolver<Maybe<Array<ResolversTypes['PlanMember']>>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  myAccessLevel?: Resolver<Maybe<ResolversTypes['ProjectCollaboratorAccessLevel']>, ParentType, ContextType>;
  owner?: Resolver<Maybe<ResolversTypes['Affiliation']>, ParentType, ContextType>;
  planCreator?: Resolver<Maybe<ResolversTypes['UserSummary']>, ParentType, ContextType>;
  progress?: Resolver<Maybe<ResolversTypes['PlanProgress']>, ParentType, ContextType>;
  project?: Resolver<Maybe<ResolversTypes['Project']>, ParentType, ContextType>;
  readOnly?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  registered?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  registeredById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  relatedWorks?: Resolver<Maybe<Array<ResolversTypes['RelatedWorkSearchResult']>>, ParentType, ContextType>;
  sections?: Resolver<Maybe<Array<ResolversTypes['PlanSection']>>, ParentType, ContextType>;
  status?: Resolver<Maybe<ResolversTypes['PlanStatus']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedSections?: Resolver<Maybe<Array<ResolversTypes['PlanSectionProgress']>>, ParentType, ContextType>;
  versionedTemplate?: Resolver<Maybe<ResolversTypes['VersionedTemplate']>, ParentType, ContextType>;
  versions?: Resolver<Maybe<Array<ResolversTypes['PlanVersion']>>, ParentType, ContextType>;
  visibility?: Resolver<Maybe<ResolversTypes['PlanVisibility']>, ParentType, ContextType>;
};

export type PlanErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanErrors'] = ResolversParentTypes['PlanErrors']> = {
  acceptedWorks?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  alternateIdentifiers?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dmp_id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  featured?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  funding?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  languageId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  members?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  projectId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  registered?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  registeredById?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedTemplateId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  visibility?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanFeedbackResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanFeedback'] = ResolversParentTypes['PlanFeedback']> = {
  completed?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  completedBy?: Resolver<Maybe<ResolversTypes['UserSummary']>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['PlanFeedbackErrors']>, ParentType, ContextType>;
  feedbackComments?: Resolver<Maybe<Array<ResolversTypes['PlanFeedbackComment']>>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  messageToOrg?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  plan?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType>;
  requested?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requestedBy?: Resolver<Maybe<ResolversTypes['UserSummary']>, ParentType, ContextType>;
  summaryText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanFeedbackCommentResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanFeedbackComment'] = ResolversParentTypes['PlanFeedbackComment']> = {
  PlanFeedback?: Resolver<Maybe<ResolversTypes['PlanFeedback']>, ParentType, ContextType>;
  answerId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  commentText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['PlanFeedbackCommentErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['UserSummary']>, ParentType, ContextType>;
};

export type PlanFeedbackCommentErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanFeedbackCommentErrors'] = ResolversParentTypes['PlanFeedbackCommentErrors']> = {
  answer?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  comment?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  planFeedback?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanFeedbackErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanFeedbackErrors'] = ResolversParentTypes['PlanFeedbackErrors']> = {
  completedById?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  feedbackComments?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  planId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requestedById?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  summaryText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanFeedbackStatusResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanFeedbackStatus'] = ResolversParentTypes['PlanFeedbackStatus']> = {
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  status?: Resolver<Maybe<ResolversTypes['PlanFeedbackStatusEnum']>, ParentType, ContextType>;
};

export type PlanFundingResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanFunding'] = ResolversParentTypes['PlanFunding']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['PlanFundingErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  plan?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType>;
  projectFunding?: Resolver<Maybe<ResolversTypes['ProjectFunding']>, ParentType, ContextType>;
};

export type PlanFundingErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanFundingErrors'] = ResolversParentTypes['PlanFundingErrors']> = {
  ProjectFundingId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  planId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanGuidanceResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanGuidance'] = ResolversParentTypes['PlanGuidance']> = {
  affiliation?: Resolver<Maybe<ResolversTypes['Affiliation']>, ParentType, ContextType>;
  affiliationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['PlanGuidanceErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  plan?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType>;
  planId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['UserSummary']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type PlanGuidanceErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanGuidanceErrors'] = ResolversParentTypes['PlanGuidanceErrors']> = {
  affiliationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  planId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanIndexResultResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanIndexResult'] = ResolversParentTypes['PlanIndexResult']> = {
  affiliationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dmpId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  language?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  planId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  projectId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  projectTitle?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  registered?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  visibility?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanMemberResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanMember'] = ResolversParentTypes['PlanMember']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['PlanMemberErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isPrimaryContact?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  memberRoles?: Resolver<Maybe<Array<ResolversTypes['MemberRole']>>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  plan?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType>;
  projectMember?: Resolver<Maybe<ResolversTypes['ProjectMember']>, ParentType, ContextType>;
};

export type PlanMemberErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanMemberErrors'] = ResolversParentTypes['PlanMemberErrors']> = {
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  memberRoleIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  primaryContact?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  projectId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  projectMemberId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanProgressResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanProgress'] = ResolversParentTypes['PlanProgress']> = {
  answeredQuestions?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  percentComplete?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  totalQuestions?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type PlanQuestionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanQuestion'] = ResolversParentTypes['PlanQuestion']> = {
  answer?: Resolver<Maybe<ResolversTypes['Answer']>, ParentType, ContextType>;
  customQuestionId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  displayLogicAction?: Resolver<Maybe<ResolversTypes['QuestionConditionActionType']>, ParentType, ContextType>;
  displayLogicMatchType?: Resolver<Maybe<ResolversTypes['QuestionConditionMatchType']>, ParentType, ContextType>;
  displayOrder?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  guidanceSources?: Resolver<Maybe<Array<ResolversTypes['GuidanceSource']>>, ParentType, ContextType>;
  hasAnswer?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isHidden?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  json?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionType?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  required?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  requirementText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  useSampleTextAsDefault?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  versionedQuestionId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type PlanSearchResultResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanSearchResult'] = ResolversParentTypes['PlanSearchResult']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdBy?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dmpId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  funding?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  members?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedBy?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  planCreator?: Resolver<Maybe<ResolversTypes['UserSummary']>, ParentType, ContextType>;
  registered?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  registeredBy?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Maybe<ResolversTypes['PlanStatus']>, ParentType, ContextType>;
  templateOwnerAffiliationName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateTitle?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedSections?: Resolver<Maybe<Array<ResolversTypes['PlanSectionProgress']>>, ParentType, ContextType>;
  versionedTemplateId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  visibility?: Resolver<Maybe<ResolversTypes['PlanVisibility']>, ParentType, ContextType>;
};

export type PlanSearchResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanSearchResults'] = ResolversParentTypes['PlanSearchResults']> = {
  count?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  items?: Resolver<Array<ResolversTypes['PlanIndexResult']>, ParentType, ContextType>;
  offset?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  totalCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type PlanSectionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanSection'] = ResolversParentTypes['PlanSection']> = {
  answeredQuestions?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  customSectionId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  displayOrder?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  introduction?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questions?: Resolver<Maybe<Array<ResolversTypes['PlanQuestion']>>, ParentType, ContextType>;
  requirements?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sectionType?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  totalQuestions?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  versionedSectionId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type PlanSectionProgressResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanSectionProgress'] = ResolversParentTypes['PlanSectionProgress']> = {
  answeredQuestions?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  answeredRequiredQuestions?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  customSectionId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  displayOrder?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  sectionType?: Resolver<ResolversTypes['CustomizableObjectOwnership'], ParentType, ContextType>;
  tags?: Resolver<Maybe<Array<ResolversTypes['Tag']>>, ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  totalQuestions?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  totalRequiredQuestions?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  versionedSectionId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type PlanVersionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanVersion'] = ResolversParentTypes['PlanVersion']> = {
  dmpId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanVersionSnapshotResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanVersionSnapshot'] = ResolversParentTypes['PlanVersionSnapshot']> = {
  answers?: Resolver<Maybe<Array<ResolversTypes['PlanVersionSnapshotAnswer']>>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dmpId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fundings?: Resolver<Maybe<Array<ResolversTypes['PlanVersionSnapshotFunding']>>, ParentType, ContextType>;
  isHistoricalVersion?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  latestVersionTimestamp?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  members?: Resolver<Maybe<Array<ResolversTypes['PlanVersionSnapshotMember']>>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  owner?: Resolver<Maybe<ResolversTypes['PlanVersionSnapshotOwner']>, ParentType, ContextType>;
  project?: Resolver<Maybe<ResolversTypes['PlanVersionSnapshotProject']>, ParentType, ContextType>;
  registered?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  relatedWorkIdentifiers?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  relatedWorks?: Resolver<Maybe<Array<ResolversTypes['PlanVersionSnapshotRelatedWork']>>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionTimestamp?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  versionedTemplate?: Resolver<Maybe<ResolversTypes['PlanVersionSnapshotTemplate']>, ParentType, ContextType>;
  versions?: Resolver<Maybe<Array<ResolversTypes['PlanVersionSnapshotVersion']>>, ParentType, ContextType>;
  visibility?: Resolver<Maybe<ResolversTypes['PlanVisibility']>, ParentType, ContextType>;
};

export type PlanVersionSnapshotAnswerResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanVersionSnapshotAnswer'] = ResolversParentTypes['PlanVersionSnapshotAnswer']> = {
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  json?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanVersionSnapshotFundingResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanVersionSnapshotFunding'] = ResolversParentTypes['PlanVersionSnapshotFunding']> = {
  funderName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  funderOpportunityNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  funderProjectNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  funderUri?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  grantId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Maybe<ResolversTypes['ProjectFundingStatus']>, ParentType, ContextType>;
};

export type PlanVersionSnapshotMemberResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanVersionSnapshotMember'] = ResolversParentTypes['PlanVersionSnapshotMember']> = {
  affiliationName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isPrimaryContact?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  memberRoles?: Resolver<Maybe<Array<ResolversTypes['PlanVersionSnapshotMemberRole']>>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orcid?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanVersionSnapshotMemberRoleResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanVersionSnapshotMemberRole'] = ResolversParentTypes['PlanVersionSnapshotMemberRole']> = {
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  label?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  uri?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanVersionSnapshotOwnerResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanVersionSnapshotOwner'] = ResolversParentTypes['PlanVersionSnapshotOwner']> = {
  displayName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  homepage?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  uri?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanVersionSnapshotProjectResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanVersionSnapshotProject'] = ResolversParentTypes['PlanVersionSnapshotProject']> = {
  abstractText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  endDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  researchDomain?: Resolver<Maybe<ResolversTypes['PlanVersionSnapshotResearchDomain']>, ParentType, ContextType>;
  startDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanVersionSnapshotRelatedWorkResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanVersionSnapshotRelatedWork'] = ResolversParentTypes['PlanVersionSnapshotRelatedWork']> = {
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  workVersion?: Resolver<ResolversTypes['PlanVersionSnapshotWorkVersion'], ParentType, ContextType>;
};

export type PlanVersionSnapshotResearchDomainResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanVersionSnapshotResearchDomain'] = ResolversParentTypes['PlanVersionSnapshotResearchDomain']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanVersionSnapshotTemplateResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanVersionSnapshotTemplate'] = ResolversParentTypes['PlanVersionSnapshotTemplate']> = {
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanVersionSnapshotVersionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanVersionSnapshotVersion'] = ResolversParentTypes['PlanVersionSnapshotVersion']> = {
  timestamp?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PlanVersionSnapshotWorkResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanVersionSnapshotWork'] = ResolversParentTypes['PlanVersionSnapshotWork']> = {
  doi?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type PlanVersionSnapshotWorkVersionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PlanVersionSnapshotWorkVersion'] = ResolversParentTypes['PlanVersionSnapshotWorkVersion']> = {
  authors?: Resolver<Array<ResolversTypes['Author']>, ParentType, ContextType>;
  publicationDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  publicationVenue?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sourceName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  sourceUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  work?: Resolver<ResolversTypes['PlanVersionSnapshotWork'], ParentType, ContextType>;
  workType?: Resolver<ResolversTypes['WorkType'], ParentType, ContextType>;
};

export type ProjectResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Project'] = ResolversParentTypes['Project']> = {
  abstractText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  collaborators?: Resolver<Maybe<Array<ResolversTypes['ProjectCollaborator']>>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  endDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['ProjectErrors']>, ParentType, ContextType>;
  fundings?: Resolver<Maybe<Array<ResolversTypes['ProjectFunding']>>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isTestProject?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  members?: Resolver<Maybe<Array<ResolversTypes['ProjectMember']>>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  plans?: Resolver<Maybe<Array<ResolversTypes['PlanSearchResult']>>, ParentType, ContextType>;
  readOnly?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  researchDomain?: Resolver<Maybe<ResolversTypes['ResearchDomain']>, ParentType, ContextType>;
  startDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type ProjectCollaboratorResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ProjectCollaborator'] = ResolversParentTypes['ProjectCollaborator']> = {
  accessLevel?: Resolver<Maybe<ResolversTypes['ProjectCollaboratorAccessLevel']>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  email?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['ProjectCollaboratorErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  invitedBy?: Resolver<Maybe<ResolversTypes['UserSummary']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  project?: Resolver<Maybe<ResolversTypes['Project']>, ParentType, ContextType>;
  projectMemberId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['UserSummary']>, ParentType, ContextType>;
};

export type ProjectCollaboratorErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ProjectCollaboratorErrors'] = ResolversParentTypes['ProjectCollaboratorErrors']> = {
  accessLevel?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  invitedById?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  planId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ProjectErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ProjectErrors'] = ResolversParentTypes['ProjectErrors']> = {
  abstractText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  endDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fundingIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  memberIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  researchDomainId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ProjectFundingResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ProjectFunding'] = ResolversParentTypes['ProjectFunding']> = {
  affiliation?: Resolver<Maybe<ResolversTypes['Affiliation']>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['ProjectFundingErrors']>, ParentType, ContextType>;
  funderOpportunityNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  funderProjectNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  grantId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  project?: Resolver<Maybe<ResolversTypes['Project']>, ParentType, ContextType>;
  status?: Resolver<Maybe<ResolversTypes['ProjectFundingStatus']>, ParentType, ContextType>;
};

export type ProjectFundingErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ProjectFundingErrors'] = ResolversParentTypes['ProjectFundingErrors']> = {
  affiliationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  funderOpportunityNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  funderProjectNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  grantId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  projectId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ProjectMemberResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ProjectMember'] = ResolversParentTypes['ProjectMember']> = {
  affiliation?: Resolver<Maybe<ResolversTypes['Affiliation']>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['ProjectMemberErrors']>, ParentType, ContextType>;
  givenName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isPrimaryContact?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  memberRoles?: Resolver<Maybe<Array<ResolversTypes['MemberRole']>>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  orcid?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  project?: Resolver<Maybe<ResolversTypes['Project']>, ParentType, ContextType>;
  surName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ProjectMemberErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ProjectMemberErrors'] = ResolversParentTypes['ProjectMemberErrors']> = {
  affiliationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  givenName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  memberRoleIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orcid?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  projectId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  surName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ProjectSearchResultResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ProjectSearchResult'] = ResolversParentTypes['ProjectSearchResult']> = {
  abstractText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  collaborators?: Resolver<Maybe<Array<ResolversTypes['ProjectSearchResultCollaborator']>>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  createdByName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  endDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['ProjectErrors']>, ParentType, ContextType>;
  fundings?: Resolver<Maybe<Array<ResolversTypes['ProjectSearchResultFunding']>>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isTestProject?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  members?: Resolver<Maybe<Array<ResolversTypes['ProjectSearchResultMember']>>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modifiedByName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  myAccessLevel?: Resolver<Maybe<ResolversTypes['ProjectCollaboratorAccessLevel']>, ParentType, ContextType>;
  plans?: Resolver<Maybe<Array<ResolversTypes['PlanSearchResult']>>, ParentType, ContextType>;
  relatedWorksCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  researchDomain?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ProjectSearchResultCollaboratorResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ProjectSearchResultCollaborator'] = ResolversParentTypes['ProjectSearchResultCollaborator']> = {
  accessLevel?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orcid?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ProjectSearchResultFundingResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ProjectSearchResultFunding'] = ResolversParentTypes['ProjectSearchResultFunding']> = {
  grantId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ProjectSearchResultMemberResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ProjectSearchResultMember'] = ResolversParentTypes['ProjectSearchResultMember']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orcid?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  role?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ProjectSearchResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ProjectSearchResults'] = ResolversParentTypes['ProjectSearchResults']> = {
  availableSortFields?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  currentOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hasNextPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasPreviousPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Maybe<Array<Maybe<ResolversTypes['ProjectSearchResult']>>>, ParentType, ContextType>;
  limit?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PublicPlanSearchResultResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PublicPlanSearchResult'] = ResolversParentTypes['PublicPlanSearchResult']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dmpId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  featured?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  language?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  languageCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerAffiliationName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerAffiliationURI?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerORCID?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  planId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  projectId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  templateOwnerAffiliationName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateOwnerAffiliationURI?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateTitle?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PublicPlanSearchResultFacetResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PublicPlanSearchResultFacet'] = ResolversParentTypes['PublicPlanSearchResultFacet']> = {
  count?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type PublicPlanSearchResultFacetsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PublicPlanSearchResultFacets'] = ResolversParentTypes['PublicPlanSearchResultFacets']> = {
  affiliationIds?: Resolver<Array<ResolversTypes['PublicPlanSearchResultFacet']>, ParentType, ContextType>;
  funderIds?: Resolver<Array<ResolversTypes['PublicPlanSearchResultFacet']>, ParentType, ContextType>;
  languages?: Resolver<Array<ResolversTypes['PublicPlanSearchResultFacet']>, ParentType, ContextType>;
  subjects?: Resolver<Array<ResolversTypes['PublicPlanSearchResultFacet']>, ParentType, ContextType>;
};

export type PublicPlanSearchResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PublicPlanSearchResults'] = ResolversParentTypes['PublicPlanSearchResults']> = {
  availableSortFields?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  facets?: Resolver<ResolversTypes['PublicPlanSearchResultFacets'], ParentType, ContextType>;
  items?: Resolver<Array<ResolversTypes['PublicPlanSearchResult']>, ParentType, ContextType>;
  limit?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  offset?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  totalCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type PublishedQuestionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PublishedQuestion'] = ResolversParentTypes['PublishedQuestion']> = {
  customQuestionId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  guidanceText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  hasAnswer?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  json?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  required?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  requirementText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sampleText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  useSampleTextAsDefault?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  versionedQuestionId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type PublishedTemplateMetaDataResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PublishedTemplateMetaDataResults'] = ResolversParentTypes['PublishedTemplateMetaDataResults']> = {
  availableAffiliations?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  hasBestPracticeTemplates?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
};

export type PublishedTemplateSearchResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['PublishedTemplateSearchResults'] = ResolversParentTypes['PublishedTemplateSearchResults']> = {
  availableSortFields?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  currentOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hasNextPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasPreviousPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Maybe<Array<Maybe<ResolversTypes['VersionedTemplateSearchResult']>>>, ParentType, ContextType>;
  limit?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type QueryResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  _empty?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  adminNotifications?: Resolver<Maybe<ResolversTypes['AdminNotificationResultsPage']>, ParentType, ContextType, Partial<QueryAdminNotificationsArgs>>;
  adminNotificationsRead?: Resolver<Maybe<ResolversTypes['AdminNotificationResultsPage']>, ParentType, ContextType, Partial<QueryAdminNotificationsReadArgs>>;
  adminNotificationsUnread?: Resolver<Maybe<ResolversTypes['AdminNotificationResultsPage']>, ParentType, ContextType, Partial<QueryAdminNotificationsUnreadArgs>>;
  affiliationById?: Resolver<Maybe<ResolversTypes['Affiliation']>, ParentType, ContextType, RequireFields<QueryAffiliationByIdArgs, 'affiliationId'>>;
  affiliationByURI?: Resolver<Maybe<ResolversTypes['Affiliation']>, ParentType, ContextType, RequireFields<QueryAffiliationByUriArgs, 'uri'>>;
  affiliationTypes?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  affiliations?: Resolver<Maybe<ResolversTypes['AffiliationSearchResults']>, ParentType, ContextType, RequireFields<QueryAffiliationsArgs, 'name'>>;
  allProjects?: Resolver<Maybe<ResolversTypes['ProjectSearchResults']>, ParentType, ContextType, Partial<QueryAllProjectsArgs>>;
  answer?: Resolver<Maybe<ResolversTypes['Answer']>, ParentType, ContextType, RequireFields<QueryAnswerArgs, 'answerId' | 'projectId'>>;
  answerByVersionedQuestionId?: Resolver<Maybe<ResolversTypes['Answer']>, ParentType, ContextType, RequireFields<QueryAnswerByVersionedQuestionIdArgs, 'planId' | 'projectId'>>;
  answers?: Resolver<Maybe<Array<Maybe<ResolversTypes['Answer']>>>, ParentType, ContextType, RequireFields<QueryAnswersArgs, 'planId' | 'projectId' | 'versionedSectionId'>>;
  bestPracticeGuidance?: Resolver<Array<ResolversTypes['VersionedGuidance']>, ParentType, ContextType, RequireFields<QueryBestPracticeGuidanceArgs, 'tagIds'>>;
  bestPracticeSections?: Resolver<Maybe<Array<Maybe<ResolversTypes['VersionedSection']>>>, ParentType, ContextType>;
  childResearchDomains?: Resolver<Maybe<Array<Maybe<ResolversTypes['ResearchDomain']>>>, ParentType, ContextType, RequireFields<QueryChildResearchDomainsArgs, 'parentResearchDomainId'>>;
  customQuestion?: Resolver<Maybe<ResolversTypes['CustomQuestion']>, ParentType, ContextType, RequireFields<QueryCustomQuestionArgs, 'customQuestionId'>>;
  customSection?: Resolver<Maybe<ResolversTypes['CustomSection']>, ParentType, ContextType, RequireFields<QueryCustomSectionArgs, 'customSectionId'>>;
  customizableTemplates?: Resolver<Maybe<ResolversTypes['CustomizableTemplateSearchResults']>, ParentType, ContextType, Partial<QueryCustomizableTemplatesArgs>>;
  defaultResearchOutputTypes?: Resolver<Maybe<Array<Maybe<ResolversTypes['ResearchOutputType']>>>, ParentType, ContextType>;
  defaultTemplate?: Resolver<Maybe<ResolversTypes['VersionedTemplate']>, ParentType, ContextType>;
  findCollaborator?: Resolver<Maybe<ResolversTypes['CollaboratorSearchResults']>, ParentType, ContextType, RequireFields<QueryFindCollaboratorArgs, 'term'>>;
  findWorkByIdentifier?: Resolver<Maybe<ResolversTypes['RelatedWorkSearchResults']>, ParentType, ContextType, Partial<QueryFindWorkByIdentifierArgs>>;
  guidance?: Resolver<Maybe<ResolversTypes['Guidance']>, ParentType, ContextType, RequireFields<QueryGuidanceArgs, 'guidanceId'>>;
  guidanceByGroup?: Resolver<Array<ResolversTypes['Guidance']>, ParentType, ContextType, RequireFields<QueryGuidanceByGroupArgs, 'guidanceGroupId'>>;
  guidanceGroup?: Resolver<Maybe<ResolversTypes['GuidanceGroup']>, ParentType, ContextType, RequireFields<QueryGuidanceGroupArgs, 'guidanceGroupId'>>;
  guidanceGroups?: Resolver<Array<ResolversTypes['GuidanceGroup']>, ParentType, ContextType, Partial<QueryGuidanceGroupsArgs>>;
  guidanceSourcesForPlan?: Resolver<Array<ResolversTypes['GuidanceSource']>, ParentType, ContextType, RequireFields<QueryGuidanceSourcesForPlanArgs, 'planId'>>;
  languages?: Resolver<Maybe<Array<Maybe<ResolversTypes['Language']>>>, ParentType, ContextType>;
  license?: Resolver<Maybe<ResolversTypes['License']>, ParentType, ContextType, RequireFields<QueryLicenseArgs, 'uri'>>;
  licenses?: Resolver<Maybe<Array<Maybe<ResolversTypes['License']>>>, ParentType, ContextType>;
  managedAffiliationsWithGuidance?: Resolver<Maybe<ResolversTypes['AffiliationSearchResults']>, ParentType, ContextType, RequireFields<QueryManagedAffiliationsWithGuidanceArgs, 'versionedTemplateId'>>;
  me?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  memberRoleById?: Resolver<Maybe<ResolversTypes['MemberRole']>, ParentType, ContextType, RequireFields<QueryMemberRoleByIdArgs, 'memberRoleId'>>;
  memberRoleByURL?: Resolver<Maybe<ResolversTypes['MemberRole']>, ParentType, ContextType, RequireFields<QueryMemberRoleByUrlArgs, 'memberRoleURL'>>;
  memberRoles?: Resolver<Maybe<Array<Maybe<ResolversTypes['MemberRole']>>>, ParentType, ContextType>;
  metadataStandard?: Resolver<Maybe<ResolversTypes['MetadataStandard']>, ParentType, ContextType, RequireFields<QueryMetadataStandardArgs, 'uri'>>;
  metadataStandards?: Resolver<Maybe<ResolversTypes['MetadataStandardSearchResults']>, ParentType, ContextType, Partial<QueryMetadataStandardsArgs>>;
  metadataStandardsByURIs?: Resolver<Maybe<Array<ResolversTypes['MetadataStandard']>>, ParentType, ContextType, RequireFields<QueryMetadataStandardsByUrIsArgs, 'uris'>>;
  myProjects?: Resolver<Maybe<ResolversTypes['ProjectSearchResults']>, ParentType, ContextType, Partial<QueryMyProjectsArgs>>;
  myTemplates?: Resolver<Maybe<ResolversTypes['TemplateSearchResults']>, ParentType, ContextType, Partial<QueryMyTemplatesArgs>>;
  myVersionedTemplates?: Resolver<Maybe<Array<Maybe<ResolversTypes['VersionedTemplateSearchResult']>>>, ParentType, ContextType>;
  participatingAffiliations?: Resolver<Maybe<Array<Maybe<ResolversTypes['Affiliation']>>>, ParentType, ContextType>;
  plan?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType, RequireFields<QueryPlanArgs, 'planId'>>;
  planByAlternateIdentifier?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType, RequireFields<QueryPlanByAlternateIdentifierArgs, 'alternateIdentifier'>>;
  planByDMPId?: Resolver<Maybe<ResolversTypes['Plan']>, ParentType, ContextType, RequireFields<QueryPlanByDmpIdArgs, 'dmpId'>>;
  planFeedback?: Resolver<Maybe<Array<Maybe<ResolversTypes['PlanFeedback']>>>, ParentType, ContextType, RequireFields<QueryPlanFeedbackArgs, 'planId'>>;
  planFeedbackComments?: Resolver<Maybe<Array<Maybe<ResolversTypes['PlanFeedbackComment']>>>, ParentType, ContextType, RequireFields<QueryPlanFeedbackCommentsArgs, 'planFeedbackId' | 'planId'>>;
  planFeedbackStatus?: Resolver<Maybe<ResolversTypes['PlanFeedbackStatus']>, ParentType, ContextType, RequireFields<QueryPlanFeedbackStatusArgs, 'planId'>>;
  planFundings?: Resolver<Maybe<Array<Maybe<ResolversTypes['PlanFunding']>>>, ParentType, ContextType, RequireFields<QueryPlanFundingsArgs, 'planId'>>;
  planMembers?: Resolver<Maybe<Array<Maybe<ResolversTypes['PlanMember']>>>, ParentType, ContextType, RequireFields<QueryPlanMembersArgs, 'planId'>>;
  planSearch?: Resolver<ResolversTypes['PlanSearchResults'], ParentType, ContextType, RequireFields<QueryPlanSearchArgs, 'options'>>;
  plans?: Resolver<Maybe<ResolversTypes['PaginatedPlanResults']>, ParentType, ContextType, RequireFields<QueryPlansArgs, 'userId'>>;
  plansByProjectId?: Resolver<Maybe<Array<Maybe<ResolversTypes['Plan']>>>, ParentType, ContextType, RequireFields<QueryPlansByProjectIdArgs, 'projectId'>>;
  popularFunders?: Resolver<Maybe<Array<Maybe<ResolversTypes['FunderPopularityResult']>>>, ParentType, ContextType>;
  project?: Resolver<Maybe<ResolversTypes['Project']>, ParentType, ContextType, RequireFields<QueryProjectArgs, 'projectId'>>;
  projectCollaborators?: Resolver<Maybe<Array<Maybe<ResolversTypes['ProjectCollaborator']>>>, ParentType, ContextType, RequireFields<QueryProjectCollaboratorsArgs, 'projectId'>>;
  projectFunding?: Resolver<Maybe<ResolversTypes['ProjectFunding']>, ParentType, ContextType, RequireFields<QueryProjectFundingArgs, 'projectFundingId'>>;
  projectFundings?: Resolver<Maybe<Array<Maybe<ResolversTypes['ProjectFunding']>>>, ParentType, ContextType, RequireFields<QueryProjectFundingsArgs, 'projectId'>>;
  projectMember?: Resolver<Maybe<ResolversTypes['ProjectMember']>, ParentType, ContextType, RequireFields<QueryProjectMemberArgs, 'projectMemberId'>>;
  projectMembers?: Resolver<Maybe<Array<Maybe<ResolversTypes['ProjectMember']>>>, ParentType, ContextType, RequireFields<QueryProjectMembersArgs, 'projectId'>>;
  publicPlanVersionByDMPId?: Resolver<Maybe<ResolversTypes['PlanVersionSnapshot']>, ParentType, ContextType, RequireFields<QueryPublicPlanVersionByDmpIdArgs, 'dmpId' | 'version'>>;
  publicPlansSearch?: Resolver<ResolversTypes['PublicPlanSearchResults'], ParentType, ContextType, RequireFields<QueryPublicPlansSearchArgs, 'options'>>;
  publishedConditionGroupsForQuestion?: Resolver<Maybe<Array<Maybe<ResolversTypes['VersionedQuestionConditionGroup']>>>, ParentType, ContextType, RequireFields<QueryPublishedConditionGroupsForQuestionArgs, 'versionedQuestionId'>>;
  publishedCustomQuestion?: Resolver<Maybe<ResolversTypes['VersionedCustomQuestion']>, ParentType, ContextType, RequireFields<QueryPublishedCustomQuestionArgs, 'versionedCustomQuestionId'>>;
  publishedCustomQuestions?: Resolver<Maybe<Array<Maybe<ResolversTypes['PublishedQuestion']>>>, ParentType, ContextType, RequireFields<QueryPublishedCustomQuestionsArgs, 'planId' | 'versionedCustomSectionId'>>;
  publishedCustomSection?: Resolver<Maybe<ResolversTypes['VersionedCustomSection']>, ParentType, ContextType, RequireFields<QueryPublishedCustomSectionArgs, 'customSectionId' | 'planId'>>;
  publishedFunderTemplates?: Resolver<Maybe<ResolversTypes['FunderTemplateSearchResults']>, ParentType, ContextType, Partial<QueryPublishedFunderTemplatesArgs>>;
  publishedQuestion?: Resolver<Maybe<ResolversTypes['VersionedQuestion']>, ParentType, ContextType, RequireFields<QueryPublishedQuestionArgs, 'versionedQuestionId'>>;
  publishedQuestions?: Resolver<Maybe<Array<Maybe<ResolversTypes['PublishedQuestion']>>>, ParentType, ContextType, RequireFields<QueryPublishedQuestionsArgs, 'planId' | 'versionedSectionId'>>;
  publishedSection?: Resolver<Maybe<ResolversTypes['VersionedSection']>, ParentType, ContextType, RequireFields<QueryPublishedSectionArgs, 'versionedSectionId'>>;
  publishedSections?: Resolver<Maybe<ResolversTypes['VersionedSectionSearchResults']>, ParentType, ContextType, RequireFields<QueryPublishedSectionsArgs, 'term'>>;
  publishedTemplates?: Resolver<Maybe<ResolversTypes['PublishedTemplateSearchResults']>, ParentType, ContextType, Partial<QueryPublishedTemplatesArgs>>;
  publishedTemplatesMetaData?: Resolver<Maybe<ResolversTypes['PublishedTemplateMetaDataResults']>, ParentType, ContextType, Partial<QueryPublishedTemplatesMetaDataArgs>>;
  question?: Resolver<Maybe<ResolversTypes['Question']>, ParentType, ContextType, RequireFields<QueryQuestionArgs, 'questionId'>>;
  questionConditionGroups?: Resolver<Maybe<Array<Maybe<ResolversTypes['QuestionConditionGroup']>>>, ParentType, ContextType, RequireFields<QueryQuestionConditionGroupsArgs, 'questionId'>>;
  questionCustomization?: Resolver<Maybe<ResolversTypes['QuestionCustomization']>, ParentType, ContextType, RequireFields<QueryQuestionCustomizationArgs, 'questionCustomizationId'>>;
  questionCustomizationByVersionedQuestion?: Resolver<Maybe<ResolversTypes['QuestionCustomization']>, ParentType, ContextType, RequireFields<QueryQuestionCustomizationByVersionedQuestionArgs, 'templateCustomizationId' | 'versionedQuestionId'>>;
  questions?: Resolver<Maybe<Array<Maybe<ResolversTypes['Question']>>>, ParentType, ContextType, RequireFields<QueryQuestionsArgs, 'sectionId'>>;
  re3RepositoryTypesList?: Resolver<ResolversTypes['Re3RepositoryTypesListResults'], ParentType, ContextType, Partial<QueryRe3RepositoryTypesListArgs>>;
  re3SubjectList?: Resolver<ResolversTypes['Re3SubjectListResults'], ParentType, ContextType, Partial<QueryRe3SubjectListArgs>>;
  re3byURIs?: Resolver<Maybe<Array<ResolversTypes['Re3DataRepository']>>, ParentType, ContextType, RequireFields<QueryRe3byUrIsArgs, 'uris'>>;
  recommendedLicenses?: Resolver<Maybe<Array<Maybe<ResolversTypes['License']>>>, ParentType, ContextType, RequireFields<QueryRecommendedLicensesArgs, 'recommended'>>;
  relatedWorks?: Resolver<Maybe<ResolversTypes['RelatedWorkSearchResults']>, ParentType, ContextType, RequireFields<QueryRelatedWorksArgs, 'id' | 'idType'>>;
  relatedWorksByPlanStats?: Resolver<Maybe<ResolversTypes['RelatedWorkStatsResults']>, ParentType, ContextType, RequireFields<QueryRelatedWorksByPlanStatsArgs, 'planId'>>;
  relatedWorksByProjectStats?: Resolver<Maybe<ResolversTypes['RelatedWorkStatsResults']>, ParentType, ContextType, RequireFields<QueryRelatedWorksByProjectStatsArgs, 'projectId'>>;
  repositories?: Resolver<Maybe<ResolversTypes['RepositorySearchResults']>, ParentType, ContextType, RequireFields<QueryRepositoriesArgs, 'input'>>;
  repositoriesByURIs?: Resolver<Maybe<Array<ResolversTypes['CustomRepository']>>, ParentType, ContextType, RequireFields<QueryRepositoriesByUrIsArgs, 'uris'>>;
  repository?: Resolver<Maybe<ResolversTypes['CustomRepository']>, ParentType, ContextType, RequireFields<QueryRepositoryArgs, 'uri'>>;
  repositorySubjectAreas?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  researchDomainByURI?: Resolver<Maybe<ResolversTypes['ResearchDomain']>, ParentType, ContextType, RequireFields<QueryResearchDomainByUriArgs, 'uri'>>;
  researchOutputType?: Resolver<Maybe<ResolversTypes['ResearchOutputType']>, ParentType, ContextType, RequireFields<QueryResearchOutputTypeArgs, 'id'>>;
  researchOutputTypeByName?: Resolver<Maybe<ResolversTypes['ResearchOutputType']>, ParentType, ContextType, RequireFields<QueryResearchOutputTypeByNameArgs, 'name'>>;
  searchExternalProjects?: Resolver<Maybe<Array<Maybe<ResolversTypes['ExternalProject']>>>, ParentType, ContextType, RequireFields<QuerySearchExternalProjectsArgs, 'input'>>;
  section?: Resolver<Maybe<ResolversTypes['Section']>, ParentType, ContextType, RequireFields<QuerySectionArgs, 'sectionId'>>;
  sectionCustomization?: Resolver<Maybe<ResolversTypes['SectionCustomization']>, ParentType, ContextType, RequireFields<QuerySectionCustomizationArgs, 'sectionCustomizationId'>>;
  sectionCustomizationByVersionedSection?: Resolver<Maybe<ResolversTypes['SectionCustomization']>, ParentType, ContextType, RequireFields<QuerySectionCustomizationByVersionedSectionArgs, 'templateCustomizationId' | 'versionedSectionId'>>;
  sectionVersions?: Resolver<Maybe<Array<Maybe<ResolversTypes['VersionedSection']>>>, ParentType, ContextType, RequireFields<QuerySectionVersionsArgs, 'sectionId'>>;
  sections?: Resolver<Maybe<Array<Maybe<ResolversTypes['Section']>>>, ParentType, ContextType, RequireFields<QuerySectionsArgs, 'templateId'>>;
  tags?: Resolver<Array<ResolversTypes['Tag']>, ParentType, ContextType>;
  tagsBySectionId?: Resolver<Maybe<Array<Maybe<ResolversTypes['Tag']>>>, ParentType, ContextType, RequireFields<QueryTagsBySectionIdArgs, 'sectionId'>>;
  template?: Resolver<Maybe<ResolversTypes['Template']>, ParentType, ContextType, RequireFields<QueryTemplateArgs, 'templateId'>>;
  templateCollaborators?: Resolver<Maybe<Array<Maybe<ResolversTypes['TemplateCollaborator']>>>, ParentType, ContextType, RequireFields<QueryTemplateCollaboratorsArgs, 'templateId'>>;
  templateCustomizationOverview?: Resolver<Maybe<ResolversTypes['TemplateCustomizationOverview']>, ParentType, ContextType, RequireFields<QueryTemplateCustomizationOverviewArgs, 'templateCustomizationId'>>;
  templateNameAvailable?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<QueryTemplateNameAvailableArgs, 'name'>>;
  templateVersions?: Resolver<Maybe<Array<Maybe<ResolversTypes['VersionedTemplate']>>>, ParentType, ContextType, RequireFields<QueryTemplateVersionsArgs, 'templateId'>>;
  topLevelResearchDomains?: Resolver<Maybe<Array<Maybe<ResolversTypes['ResearchDomain']>>>, ParentType, ContextType>;
  triggerQuestionsForQuestion?: Resolver<Maybe<Array<Maybe<ResolversTypes['Question']>>>, ParentType, ContextType, RequireFields<QueryTriggerQuestionsForQuestionArgs, 'questionId'>>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<QueryUserArgs, 'userId'>>;
  userProjects?: Resolver<Maybe<ResolversTypes['ProjectSearchResults']>, ParentType, ContextType, RequireFields<QueryUserProjectsArgs, 'userId'>>;
  users?: Resolver<Maybe<ResolversTypes['UserSearchResults']>, ParentType, ContextType, Partial<QueryUsersArgs>>;
  validatePasswordResetToken?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<QueryValidatePasswordResetTokenArgs, 'token'>>;
  versionedGuidance?: Resolver<Array<ResolversTypes['VersionedGuidance']>, ParentType, ContextType, RequireFields<QueryVersionedGuidanceArgs, 'affiliationId' | 'tagIds'>>;
  versionedTemplate?: Resolver<Maybe<ResolversTypes['VersionedTemplate']>, ParentType, ContextType, RequireFields<QueryVersionedTemplateArgs, 'id'>>;
};

export type QuestionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Question'] = ResolversParentTypes['Question']> = {
  conditionGroups?: Resolver<Maybe<Array<Maybe<ResolversTypes['QuestionConditionGroup']>>>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  displayLogicAction?: Resolver<Maybe<ResolversTypes['QuestionConditionActionType']>, ParentType, ContextType>;
  displayLogicMatchType?: Resolver<Maybe<ResolversTypes['QuestionConditionMatchType']>, ParentType, ContextType>;
  displayOrder?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['QuestionErrors']>, ParentType, ContextType>;
  guidanceText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isDirty?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  json?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  questionText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  required?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  requirementText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sampleText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sectionId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  sourceQestionId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  tags?: Resolver<Maybe<Array<Maybe<ResolversTypes['Tag']>>>, ParentType, ContextType>;
  templateId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  useSampleTextAsDefault?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
};

export type QuestionConditionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['QuestionCondition'] = ResolversParentTypes['QuestionCondition']> = {
  conditionMatch?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  conditionType?: Resolver<ResolversTypes['QuestionConditionCondition'], ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['QuestionConditionErrors']>, ParentType, ContextType>;
  groupId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type QuestionConditionErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['QuestionConditionErrors'] = ResolversParentTypes['QuestionConditionErrors']> = {
  conditionMatch?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  conditionType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  groupId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type QuestionConditionGroupResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['QuestionConditionGroup'] = ResolversParentTypes['QuestionConditionGroup']> = {
  conditions?: Resolver<Maybe<Array<Maybe<ResolversTypes['QuestionCondition']>>>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['QuestionConditionGroupErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  questionId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  triggerQuestion?: Resolver<Maybe<ResolversTypes['Question']>, ParentType, ContextType>;
  triggerQuestionId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type QuestionConditionGroupErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['QuestionConditionGroupErrors'] = ResolversParentTypes['QuestionConditionGroupErrors']> = {
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  triggerQuestionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type QuestionCustomizationResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['QuestionCustomization'] = ResolversParentTypes['QuestionCustomization']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['QuestionCustomizationErrors']>, ParentType, ContextType>;
  guidanceText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  migrationStatus?: Resolver<Maybe<ResolversTypes['TemplateCustomizationMigrationStatus']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  questionId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  sampleText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateCustomizationId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  versionedQuestion?: Resolver<Maybe<ResolversTypes['VersionedQuestion']>, ParentType, ContextType>;
};

export type QuestionCustomizationErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['QuestionCustomizationErrors'] = ResolversParentTypes['QuestionCustomizationErrors']> = {
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidanceText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  migrationStatus?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sampleText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateCustomizationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type QuestionCustomizationOverviewResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['QuestionCustomizationOverview'] = ResolversParentTypes['QuestionCustomizationOverview']> = {
  displayOrder?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  hasCustomGuidance?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasCustomSampleAnswer?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  migrationStatus?: Resolver<Maybe<ResolversTypes['TemplateCustomizationMigrationStatus']>, ParentType, ContextType>;
  questionCustomizationId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  questionText?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  questionType?: Resolver<ResolversTypes['CustomizableObjectOwnership'], ParentType, ContextType>;
};

export type QuestionErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['QuestionErrors'] = ResolversParentTypes['QuestionErrors']> = {
  displayOrder?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidanceText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  json?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionConditionIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requirementText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sampleText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sectionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sourceQestionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type Re3DataRepositoryResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Re3DataRepository'] = ResolversParentTypes['Re3DataRepository']> = {
  access?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  certificates?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  contact?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  keywords?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  pidSystem?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  policies?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  providerTypes?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  repositoryTypes?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  software?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  source?: Resolver<ResolversTypes['RepositorySource'], ParentType, ContextType>;
  subjects?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  uploadTypes?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  uri?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  website?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type Re3RepositoryTypeResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Re3RepositoryType'] = ResolversParentTypes['Re3RepositoryType']> = {
  count?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type Re3RepositoryTypesListResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Re3RepositoryTypesListResults'] = ResolversParentTypes['Re3RepositoryTypesListResults']> = {
  totalCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  types?: Resolver<Array<ResolversTypes['Re3RepositoryType']>, ParentType, ContextType>;
};

export type Re3SubjectResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Re3Subject'] = ResolversParentTypes['Re3Subject']> = {
  count?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  subject?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type Re3SubjectListResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Re3SubjectListResults'] = ResolversParentTypes['Re3SubjectListResults']> = {
  subjects?: Resolver<Array<ResolversTypes['Re3Subject']>, ParentType, ContextType>;
  totalCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type RelatedWorkSearchResultResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['RelatedWorkSearchResult'] = ResolversParentTypes['RelatedWorkSearchResult']> = {
  authorMatches?: Resolver<Maybe<Array<ResolversTypes['ItemMatch']>>, ParentType, ContextType>;
  awardMatches?: Resolver<Maybe<Array<ResolversTypes['ItemMatch']>>, ParentType, ContextType>;
  confidence?: Resolver<Maybe<ResolversTypes['RelatedWorkConfidence']>, ParentType, ContextType>;
  contentMatch?: Resolver<Maybe<ResolversTypes['ContentMatch']>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  doiMatch?: Resolver<Maybe<ResolversTypes['DoiMatch']>, ParentType, ContextType>;
  funderMatches?: Resolver<Maybe<Array<ResolversTypes['ItemMatch']>>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  institutionMatches?: Resolver<Maybe<Array<ResolversTypes['ItemMatch']>>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  planId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  planTitle?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  projectId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  score?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  scoreMax?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  scoreNorm?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  sourceType?: Resolver<Maybe<ResolversTypes['RelatedWorkSourceType']>, ParentType, ContextType>;
  status?: Resolver<ResolversTypes['RelatedWorkStatus'], ParentType, ContextType>;
  workVersion?: Resolver<ResolversTypes['WorkVersion'], ParentType, ContextType>;
};

export type RelatedWorkSearchResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['RelatedWorkSearchResults'] = ResolversParentTypes['RelatedWorkSearchResults']> = {
  availableSortFields?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  confidenceCounts?: Resolver<Maybe<Array<ResolversTypes['TypeCount']>>, ParentType, ContextType>;
  currentOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hasNextPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasPreviousPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Maybe<Array<Maybe<ResolversTypes['RelatedWorkSearchResult']>>>, ParentType, ContextType>;
  limit?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  statusOnlyCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  workTypeCounts?: Resolver<Maybe<Array<ResolversTypes['TypeCount']>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type RelatedWorkStatsResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['RelatedWorkStatsResults'] = ResolversParentTypes['RelatedWorkStatsResults']> = {
  acceptedCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hasPublishedPlan?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  pendingCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  rejectedCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type ReorderQuestionsResultResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ReorderQuestionsResult'] = ResolversParentTypes['ReorderQuestionsResult']> = {
  errors?: Resolver<Maybe<ResolversTypes['QuestionErrors']>, ParentType, ContextType>;
  questions?: Resolver<Maybe<Array<ResolversTypes['Question']>>, ParentType, ContextType>;
};

export type ReorderSectionsResultResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ReorderSectionsResult'] = ResolversParentTypes['ReorderSectionsResult']> = {
  errors?: Resolver<Maybe<ResolversTypes['SectionErrors']>, ParentType, ContextType>;
  sections?: Resolver<Maybe<Array<ResolversTypes['Section']>>, ParentType, ContextType>;
};

export type RepositoryResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Repository'] = ResolversParentTypes['Repository']> = {
  __resolveType: TypeResolveFn<'CustomRepository' | 'Re3DataRepository', ParentType, ContextType>;
};

export type RepositoryErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['RepositoryErrors'] = ResolversParentTypes['RepositoryErrors']> = {
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  keywords?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  re3dataId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  repositoryTypes?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  researchDomainIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  uri?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  website?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type RepositorySearchResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['RepositorySearchResults'] = ResolversParentTypes['RepositorySearchResults']> = {
  availableSortFields?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  currentOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hasNextPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasPreviousPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Maybe<Array<Maybe<ResolversTypes['Repository']>>>, ParentType, ContextType>;
  limit?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface RepositoryTypeValueScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['RepositoryTypeValue'], any> {
  name: 'RepositoryTypeValue';
}

export type ResearchDomainResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ResearchDomain'] = ResolversParentTypes['ResearchDomain']> = {
  childResearchDomains?: Resolver<Maybe<Array<ResolversTypes['ResearchDomain']>>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['ResearchDomainErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  parentResearchDomain?: Resolver<Maybe<ResolversTypes['ResearchDomain']>, ParentType, ContextType>;
  parentResearchDomainId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  uri?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type ResearchDomainErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ResearchDomainErrors'] = ResolversParentTypes['ResearchDomainErrors']> = {
  childResearchDomainIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  parentResearchDomainId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  uri?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ResearchDomainSearchResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ResearchDomainSearchResults'] = ResolversParentTypes['ResearchDomainSearchResults']> = {
  availableSortFields?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  currentOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hasNextPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasPreviousPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Maybe<Array<Maybe<ResolversTypes['ResearchDomain']>>>, ParentType, ContextType>;
  limit?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ResearchOutputTypeResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ResearchOutputType'] = ResolversParentTypes['ResearchOutputType']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['ResearchOutputTypeErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type ResearchOutputTypeErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['ResearchOutputTypeErrors'] = ResolversParentTypes['ResearchOutputTypeErrors']> = {
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export interface RorScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['Ror'], any> {
  name: 'Ror';
}

export type SectionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Section'] = ResolversParentTypes['Section']> = {
  bestPractice?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  displayOrder?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['SectionErrors']>, ParentType, ContextType>;
  guidance?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  introduction?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isDirty?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  questions?: Resolver<Maybe<Array<ResolversTypes['Question']>>, ParentType, ContextType>;
  requirements?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tags?: Resolver<Maybe<Array<Maybe<ResolversTypes['Tag']>>>, ParentType, ContextType>;
  template?: Resolver<Maybe<ResolversTypes['Template']>, ParentType, ContextType>;
};

export type SectionCustomizationResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['SectionCustomization'] = ResolversParentTypes['SectionCustomization']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['SectionCustomizationErrors']>, ParentType, ContextType>;
  guidance?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  migrationStatus?: Resolver<Maybe<ResolversTypes['TemplateCustomizationMigrationStatus']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sectionId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  templateCustomizationId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  versionedSection?: Resolver<Maybe<ResolversTypes['VersionedSection']>, ParentType, ContextType>;
};

export type SectionCustomizationErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['SectionCustomizationErrors'] = ResolversParentTypes['SectionCustomizationErrors']> = {
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidance?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  migrationStatus?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sectionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateCustomizationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type SectionCustomizationOverviewResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['SectionCustomizationOverview'] = ResolversParentTypes['SectionCustomizationOverview']> = {
  displayOrder?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  hasCustomGuidance?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  migrationStatus?: Resolver<Maybe<ResolversTypes['TemplateCustomizationMigrationStatus']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  questions?: Resolver<Maybe<Array<ResolversTypes['QuestionCustomizationOverview']>>, ParentType, ContextType>;
  sectionCustomizationId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sectionType?: Resolver<ResolversTypes['CustomizableObjectOwnership'], ParentType, ContextType>;
};

export type SectionErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['SectionErrors'] = ResolversParentTypes['SectionErrors']> = {
  displayOrder?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidance?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  introduction?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requirements?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tags?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type TagResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Tag'] = ResolversParentTypes['Tag']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['TagErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  slug?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type TagErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['TagErrors'] = ResolversParentTypes['TagErrors']> = {
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type TemplateResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Template'] = ResolversParentTypes['Template']> = {
  admins?: Resolver<Maybe<Array<ResolversTypes['UserSummary']>>, ParentType, ContextType>;
  bestPractice?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  collaborators?: Resolver<Maybe<Array<ResolversTypes['TemplateCollaborator']>>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['TemplateErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isDefault?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isDirty?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  languageId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  latestPublishDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  latestPublishVersion?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  latestPublishVisibility?: Resolver<Maybe<ResolversTypes['TemplateVisibility']>, ParentType, ContextType>;
  links?: Resolver<Maybe<Array<ResolversTypes['TemplateLink']>>, ParentType, ContextType, Partial<TemplateLinksArgs>>;
  maxLinks?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType, RequireFields<TemplateMaxLinksArgs, 'linkType'>>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  owner?: Resolver<Maybe<ResolversTypes['Affiliation']>, ParentType, ContextType>;
  sections?: Resolver<Maybe<Array<Maybe<ResolversTypes['Section']>>>, ParentType, ContextType>;
  sourceTemplateId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sourceVersionedTemplateId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type TemplateCollaboratorResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['TemplateCollaborator'] = ResolversParentTypes['TemplateCollaborator']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  email?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['TemplateCollaboratorErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  invitedBy?: Resolver<Maybe<ResolversTypes['UserSummary']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  template?: Resolver<Maybe<ResolversTypes['Template']>, ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['UserSummary']>, ParentType, ContextType>;
};

export type TemplateCollaboratorErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['TemplateCollaboratorErrors'] = ResolversParentTypes['TemplateCollaboratorErrors']> = {
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  invitedById?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type TemplateCustomizationResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['TemplateCustomization'] = ResolversParentTypes['TemplateCustomization']> = {
  affiliationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  currentVersionedTemplateId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['TemplateCustomizationErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isDirty?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  latestPublishedDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  migrationStatus?: Resolver<ResolversTypes['TemplateCustomizationMigrationStatus'], ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  status?: Resolver<ResolversTypes['TemplateCustomizationStatus'], ParentType, ContextType>;
  templateName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type TemplateCustomizationErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['TemplateCustomizationErrors'] = ResolversParentTypes['TemplateCustomizationErrors']> = {
  affiliationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  currentVersionedTemplateId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type TemplateCustomizationOverviewResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['TemplateCustomizationOverview'] = ResolversParentTypes['TemplateCustomizationOverview']> = {
  customizationId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  customizationIsDirty?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  customizationLastCustomized?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  customizationLastCustomizedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  customizationLastCustomizedByName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  customizationLastPublishedDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  customizationMigrationStatus?: Resolver<ResolversTypes['TemplateCustomizationMigrationStatus'], ParentType, ContextType>;
  customizationStatus?: Resolver<ResolversTypes['TemplateCustomizationStatus'], ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['TemplateCustomizationErrors']>, ParentType, ContextType>;
  sections?: Resolver<Maybe<Array<ResolversTypes['SectionCustomizationOverview']>>, ParentType, ContextType>;
  versionedTemplateAffiliationId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  versionedTemplateAffiliationName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  versionedTemplateDescription?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedTemplateId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  versionedTemplateLastModified?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  versionedTemplateName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  versionedTemplateVersion?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type TemplateErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['TemplateErrors'] = ResolversParentTypes['TemplateErrors']> = {
  collaboratorIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  languageId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  latestPublishVersion?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  latestPublishVisibility?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sectionIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sourceTemplateId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sourceVersionedTemplateId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type TemplateLinkResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['TemplateLink'] = ResolversParentTypes['TemplateLink']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['TemplateLinkErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  linkType?: Resolver<ResolversTypes['TemplateLinkType'], ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  templateId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  text?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type TemplateLinkErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['TemplateLinkErrors'] = ResolversParentTypes['TemplateLinkErrors']> = {
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  linkType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  text?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type TemplateSearchResultResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['TemplateSearchResult'] = ResolversParentTypes['TemplateSearchResult']> = {
  bestPractice?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  createdByName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isDefault?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isDirty?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  latestPublishDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  latestPublishVersion?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  latestPublishVisibility?: Resolver<Maybe<ResolversTypes['TemplateVisibility']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modifiedByName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerDisplayName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type TemplateSearchResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['TemplateSearchResults'] = ResolversParentTypes['TemplateSearchResults']> = {
  availableSortFields?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  currentOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hasNextPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasPreviousPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Maybe<Array<Maybe<ResolversTypes['TemplateSearchResult']>>>, ParentType, ContextType>;
  limit?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TypeCountResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['TypeCount'] = ResolversParentTypes['TypeCount']> = {
  count?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  typeId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export interface UrlScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['URL'], any> {
  name: 'URL';
}

export type UserResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['User'] = ResolversParentTypes['User']> = {
  acceptedTerms?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  active?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  affiliation?: Resolver<Maybe<ResolversTypes['Affiliation']>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  emails?: Resolver<Maybe<Array<Maybe<ResolversTypes['UserEmail']>>>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['UserErrors']>, ParentType, ContextType>;
  failed_sign_in_attempts?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  givenName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  hasSSO?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isArchived?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  languageId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  last_sign_in?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  last_sign_in_via?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  locked?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  notify_on_comment_added?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  notify_on_feedback_complete?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  notify_on_plan_shared?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  notify_on_plan_visibility_change?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  notify_on_template_shared?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  orcid?: Resolver<Maybe<ResolversTypes['Orcid']>, ParentType, ContextType>;
  passwordChangedAt?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  plans?: Resolver<Maybe<Array<Maybe<ResolversTypes['Plan']>>>, ParentType, ContextType>;
  role?: Resolver<ResolversTypes['UserRole'], ParentType, ContextType>;
  ssoEntityId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  surName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type UserEmailResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['UserEmail'] = ResolversParentTypes['UserEmail']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  email?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['UserEmailErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isConfirmed?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  isPrimary?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type UserEmailErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['UserEmailErrors'] = ResolversParentTypes['UserEmailErrors']> = {
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type UserErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['UserErrors'] = ResolversParentTypes['UserErrors']> = {
  affiliationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  confirmPassword?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  emailIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  givenName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  hasSSO?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  languageId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  orcid?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  otherAffiliationName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  password?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  role?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  surName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type UserSearchResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['UserSearchResults'] = ResolversParentTypes['UserSearchResults']> = {
  availableSortFields?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  currentOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hasNextPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasPreviousPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Maybe<Array<Maybe<ResolversTypes['User']>>>, ParentType, ContextType>;
  limit?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type UserSummaryResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['UserSummary'] = ResolversParentTypes['UserSummary']> = {
  affiliation?: Resolver<Maybe<ResolversTypes['Affiliation']>, ParentType, ContextType>;
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  givenName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  role?: Resolver<Maybe<ResolversTypes['UserRole']>, ParentType, ContextType>;
  surName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type VersionedCustomQuestionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedCustomQuestion'] = ResolversParentTypes['VersionedCustomQuestion']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  customQuestionId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['VersionedCustomQuestionErrors']>, ParentType, ContextType>;
  guidanceText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  json?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  ownerAffiliation?: Resolver<Maybe<ResolversTypes['Affiliation']>, ParentType, ContextType>;
  pinnedVersionedQuestionId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  pinnedVersionedQuestionType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionText?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  required?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  requirementText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sampleText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  useSampleTextAsDefault?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  versionedSectionId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  versionedSectionType?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  versionedTemplateCustomizationId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type VersionedCustomQuestionErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedCustomQuestionErrors'] = ResolversParentTypes['VersionedCustomQuestionErrors']> = {
  customQuestionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  json?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedSectionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedTemplateCustomizationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type VersionedCustomSectionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedCustomSection'] = ResolversParentTypes['VersionedCustomSection']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  customSectionId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['VersionedCustomSectionErrors']>, ParentType, ContextType>;
  guidance?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  introduction?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  pinnedVersionedSectionId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  pinnedVersionedSectionType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questions?: Resolver<Maybe<Array<ResolversTypes['VersionedCustomQuestion']>>, ParentType, ContextType>;
  requirements?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedTemplateCustomizationId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type VersionedCustomSectionErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedCustomSectionErrors'] = ResolversParentTypes['VersionedCustomSectionErrors']> = {
  customSectionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedTemplateCustomizationId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type VersionedGuidanceResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedGuidance'] = ResolversParentTypes['VersionedGuidance']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['VersionedGuidanceErrors']>, ParentType, ContextType>;
  guidance?: Resolver<Maybe<ResolversTypes['Guidance']>, ParentType, ContextType>;
  guidanceId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  guidanceText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  tagId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  tags?: Resolver<Maybe<Array<ResolversTypes['Tag']>>, ParentType, ContextType>;
  versionedGuidanceGroup?: Resolver<Maybe<ResolversTypes['VersionedGuidanceGroup']>, ParentType, ContextType>;
  versionedGuidanceGroupId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type VersionedGuidanceErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedGuidanceErrors'] = ResolversParentTypes['VersionedGuidanceErrors']> = {
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidanceId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidanceText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tagId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedGuidanceGroupId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type VersionedGuidanceGroupResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedGuidanceGroup'] = ResolversParentTypes['VersionedGuidanceGroup']> = {
  active?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  bestPractice?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['VersionedGuidanceGroupErrors']>, ParentType, ContextType>;
  guidanceGroup?: Resolver<Maybe<ResolversTypes['GuidanceGroup']>, ParentType, ContextType>;
  guidanceGroupId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  optionalSubset?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  version?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  versionedGuidance?: Resolver<Maybe<Array<ResolversTypes['VersionedGuidance']>>, ParentType, ContextType>;
};

export type VersionedGuidanceGroupErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedGuidanceGroupErrors'] = ResolversParentTypes['VersionedGuidanceGroupErrors']> = {
  active?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  bestPractice?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidanceGroupId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type VersionedQuestionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedQuestion'] = ResolversParentTypes['VersionedQuestion']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  customizationGuidanceText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  customizationId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  customizationOwnerAffiliation?: Resolver<Maybe<ResolversTypes['Affiliation']>, ParentType, ContextType>;
  customizationSampleText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  displayLogicAction?: Resolver<Maybe<ResolversTypes['QuestionConditionActionType']>, ParentType, ContextType>;
  displayLogicMatchType?: Resolver<Maybe<ResolversTypes['QuestionConditionMatchType']>, ParentType, ContextType>;
  displayOrder?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['VersionedQuestionErrors']>, ParentType, ContextType>;
  guidanceText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  json?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  ownerAffiliation?: Resolver<Maybe<ResolversTypes['Affiliation']>, ParentType, ContextType>;
  questionId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  questionText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  required?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  requirementText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sampleText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tags?: Resolver<Maybe<Array<Maybe<ResolversTypes['Tag']>>>, ParentType, ContextType>;
  useSampleTextAsDefault?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  versionedQuestionConditions?: Resolver<Maybe<Array<ResolversTypes['VersionedQuestionCondition']>>, ParentType, ContextType>;
  versionedSectionId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  versionedTemplateId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type VersionedQuestionConditionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedQuestionCondition'] = ResolversParentTypes['VersionedQuestionCondition']> = {
  conditionMatch?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  conditionType?: Resolver<ResolversTypes['VersionedQuestionConditionCondition'], ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['VersionedQuestionConditionErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  versionedQuestionConditionGroupId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type VersionedQuestionConditionErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedQuestionConditionErrors'] = ResolversParentTypes['VersionedQuestionConditionErrors']> = {
  conditionMatch?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  conditionType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedQuestionConditionGroupId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type VersionedQuestionConditionGroupResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedQuestionConditionGroup'] = ResolversParentTypes['VersionedQuestionConditionGroup']> = {
  conditions?: Resolver<Maybe<Array<Maybe<ResolversTypes['VersionedQuestionCondition']>>>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['VersionedQuestionConditionGroupErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  triggerQuestion?: Resolver<Maybe<ResolversTypes['Question']>, ParentType, ContextType>;
  triggerQuestionId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  versionedQuestionId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type VersionedQuestionConditionGroupErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedQuestionConditionGroupErrors'] = ResolversParentTypes['VersionedQuestionConditionGroupErrors']> = {
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  triggerQuestionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedQuestionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type VersionedQuestionErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedQuestionErrors'] = ResolversParentTypes['VersionedQuestionErrors']> = {
  displayOrder?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidanceText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  json?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  questionText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requirementText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sampleText?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedQuestionConditionIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedSectionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedTemplateId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type VersionedSectionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedSection'] = ResolversParentTypes['VersionedSection']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  displayOrder?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['VersionedSectionErrors']>, ParentType, ContextType>;
  guidance?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  introduction?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  requirements?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  section?: Resolver<Maybe<ResolversTypes['Section']>, ParentType, ContextType>;
  tags?: Resolver<Maybe<Array<Maybe<ResolversTypes['Tag']>>>, ParentType, ContextType>;
  versionedQuestions?: Resolver<Maybe<Array<ResolversTypes['VersionedQuestion']>>, ParentType, ContextType>;
  versionedTemplate?: Resolver<ResolversTypes['VersionedTemplate'], ParentType, ContextType>;
};

export type VersionedSectionErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedSectionErrors'] = ResolversParentTypes['VersionedSectionErrors']> = {
  displayOrder?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  guidance?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  introduction?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  requirements?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sectionId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tagIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedQuestionIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedTemplateId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type VersionedSectionSearchResultResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedSectionSearchResult'] = ResolversParentTypes['VersionedSectionSearchResult']> = {
  bestPractice?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  displayOrder?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  introduction?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  versionedQuestionCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  versionedTemplateId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  versionedTemplateName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type VersionedSectionSearchResultsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedSectionSearchResults'] = ResolversParentTypes['VersionedSectionSearchResults']> = {
  availableSortFields?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  currentOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  hasNextPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  hasPreviousPage?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  items?: Resolver<Maybe<Array<Maybe<ResolversTypes['VersionedSectionSearchResult']>>>, ParentType, ContextType>;
  limit?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  nextCursor?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type VersionedTemplateResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedTemplate'] = ResolversParentTypes['VersionedTemplate']> = {
  active?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  bestPractice?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  comment?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<ResolversTypes['VersionedTemplateErrors']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isDefault?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  links?: Resolver<Maybe<Array<ResolversTypes['VersionedTemplateLink']>>, ParentType, ContextType, Partial<VersionedTemplateLinksArgs>>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  owner?: Resolver<Maybe<ResolversTypes['Affiliation']>, ParentType, ContextType>;
  template?: Resolver<Maybe<ResolversTypes['Template']>, ParentType, ContextType>;
  version?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  versionType?: Resolver<Maybe<ResolversTypes['TemplateVersionType']>, ParentType, ContextType>;
  versionedBy?: Resolver<Maybe<ResolversTypes['UserSummary']>, ParentType, ContextType>;
  versionedSections?: Resolver<Maybe<Array<ResolversTypes['VersionedSection']>>, ParentType, ContextType>;
  visibility?: Resolver<ResolversTypes['TemplateVisibility'], ParentType, ContextType>;
};

export type VersionedTemplateErrorsResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedTemplateErrors'] = ResolversParentTypes['VersionedTemplateErrors']> = {
  comment?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  general?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  version?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedById?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedSectionIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  visibility?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type VersionedTemplateLinkResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedTemplateLink'] = ResolversParentTypes['VersionedTemplateLink']> = {
  created?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  linkType?: Resolver<ResolversTypes['TemplateLinkType'], ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  text?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  url?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  versionedTemplateId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type VersionedTemplateSearchResultResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['VersionedTemplateSearchResult'] = ResolversParentTypes['VersionedTemplateSearchResult']> = {
  bestPractice?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isDefault?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  modified?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  modifiedByName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerDisplayName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  ownerSearchName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ownerURI?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  templateId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  version?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  versionedTemplateCustomizationId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  visibility?: Resolver<Maybe<ResolversTypes['TemplateVisibility']>, ParentType, ContextType>;
};

export type WorkResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['Work'] = ResolversParentTypes['Work']> = {
  created?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  doi?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  modified?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type WorkVersionResolvers<ContextType = MyContext, ParentType extends ResolversParentTypes['WorkVersion'] = ResolversParentTypes['WorkVersion']> = {
  authors?: Resolver<Array<ResolversTypes['Author']>, ParentType, ContextType>;
  awards?: Resolver<Array<ResolversTypes['Award']>, ParentType, ContextType>;
  created?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  createdById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  funders?: Resolver<Array<ResolversTypes['Funder']>, ParentType, ContextType>;
  hash?: Resolver<ResolversTypes['MD5'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  institutions?: Resolver<Array<ResolversTypes['Institution']>, ParentType, ContextType>;
  modified?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  modifiedById?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  publicationDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  publicationVenue?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sourceName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  sourceUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  work?: Resolver<ResolversTypes['Work'], ParentType, ContextType>;
  workType?: Resolver<ResolversTypes['WorkType'], ParentType, ContextType>;
};

export type Resolvers<ContextType = MyContext> = {
  AcceptedWork?: AcceptedWorkResolvers<ContextType>;
  AdminNotificationErrors?: AdminNotificationErrorsResolvers<ContextType>;
  AdminNotificationMetadata?: AdminNotificationMetadataResolvers<ContextType>;
  AdminNotificationResults?: AdminNotificationResultsResolvers<ContextType>;
  AdminNotificationResultsPage?: AdminNotificationResultsPageResolvers<ContextType>;
  Affiliation?: AffiliationResolvers<ContextType>;
  AffiliationErrors?: AffiliationErrorsResolvers<ContextType>;
  AffiliationLink?: AffiliationLinkResolvers<ContextType>;
  AffiliationLogoUpload?: AffiliationLogoUploadResolvers<ContextType>;
  AffiliationLogoUploadErrors?: AffiliationLogoUploadErrorsResolvers<ContextType>;
  AffiliationSearch?: AffiliationSearchResolvers<ContextType>;
  AffiliationSearchResults?: AffiliationSearchResultsResolvers<ContextType>;
  AlternateIdentifier?: AlternateIdentifierResolvers<ContextType>;
  AlternateIdentifierErrors?: AlternateIdentifierErrorsResolvers<ContextType>;
  Answer?: AnswerResolvers<ContextType>;
  AnswerComment?: AnswerCommentResolvers<ContextType>;
  AnswerCommentErrors?: AnswerCommentErrorsResolvers<ContextType>;
  AnswerErrors?: AnswerErrorsResolvers<ContextType>;
  Author?: AuthorResolvers<ContextType>;
  Award?: AwardResolvers<ContextType>;
  CollaboratorSearchResult?: CollaboratorSearchResultResolvers<ContextType>;
  CollaboratorSearchResults?: CollaboratorSearchResultsResolvers<ContextType>;
  ContentMatch?: ContentMatchResolvers<ContextType>;
  CustomQuestion?: CustomQuestionResolvers<ContextType>;
  CustomQuestionErrors?: CustomQuestionErrorsResolvers<ContextType>;
  CustomRepository?: CustomRepositoryResolvers<ContextType>;
  CustomSection?: CustomSectionResolvers<ContextType>;
  CustomSectionErrors?: CustomSectionErrorsResolvers<ContextType>;
  CustomizableTemplateSearchResult?: CustomizableTemplateSearchResultResolvers<ContextType>;
  CustomizableTemplateSearchResults?: CustomizableTemplateSearchResultsResolvers<ContextType>;
  DateTimeISO?: GraphQLScalarType;
  DmspId?: GraphQLScalarType;
  DoiMatch?: DoiMatchResolvers<ContextType>;
  DoiMatchSource?: DoiMatchSourceResolvers<ContextType>;
  EmailAddress?: GraphQLScalarType;
  ExternalFunding?: ExternalFundingResolvers<ContextType>;
  ExternalMember?: ExternalMemberResolvers<ContextType>;
  ExternalProject?: ExternalProjectResolvers<ContextType>;
  Funder?: FunderResolvers<ContextType>;
  FunderPopularityResult?: FunderPopularityResultResolvers<ContextType>;
  FunderTemplateSearchResult?: FunderTemplateSearchResultResolvers<ContextType>;
  FunderTemplateSearchResults?: FunderTemplateSearchResultsResolvers<ContextType>;
  Guidance?: GuidanceResolvers<ContextType>;
  GuidanceErrors?: GuidanceErrorsResolvers<ContextType>;
  GuidanceGroup?: GuidanceGroupResolvers<ContextType>;
  GuidanceGroupErrors?: GuidanceGroupErrorsResolvers<ContextType>;
  GuidanceItem?: GuidanceItemResolvers<ContextType>;
  GuidanceSource?: GuidanceSourceResolvers<ContextType>;
  Institution?: InstitutionResolvers<ContextType>;
  ItemMatch?: ItemMatchResolvers<ContextType>;
  Language?: LanguageResolvers<ContextType>;
  License?: LicenseResolvers<ContextType>;
  LicenseErrors?: LicenseErrorsResolvers<ContextType>;
  MD5?: GraphQLScalarType;
  MemberRole?: MemberRoleResolvers<ContextType>;
  MemberRoleErrors?: MemberRoleErrorsResolvers<ContextType>;
  MetadataStandard?: MetadataStandardResolvers<ContextType>;
  MetadataStandardErrors?: MetadataStandardErrorsResolvers<ContextType>;
  MetadataStandardSearchResults?: MetadataStandardSearchResultsResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  OpenSearchWork?: OpenSearchWorkResolvers<ContextType>;
  OpenSearchWorkSource?: OpenSearchWorkSourceResolvers<ContextType>;
  Orcid?: GraphQLScalarType;
  PaginatedPlanResults?: PaginatedPlanResultsResolvers<ContextType>;
  PaginatedQueryResults?: PaginatedQueryResultsResolvers<ContextType>;
  Plan?: PlanResolvers<ContextType>;
  PlanErrors?: PlanErrorsResolvers<ContextType>;
  PlanFeedback?: PlanFeedbackResolvers<ContextType>;
  PlanFeedbackComment?: PlanFeedbackCommentResolvers<ContextType>;
  PlanFeedbackCommentErrors?: PlanFeedbackCommentErrorsResolvers<ContextType>;
  PlanFeedbackErrors?: PlanFeedbackErrorsResolvers<ContextType>;
  PlanFeedbackStatus?: PlanFeedbackStatusResolvers<ContextType>;
  PlanFunding?: PlanFundingResolvers<ContextType>;
  PlanFundingErrors?: PlanFundingErrorsResolvers<ContextType>;
  PlanGuidance?: PlanGuidanceResolvers<ContextType>;
  PlanGuidanceErrors?: PlanGuidanceErrorsResolvers<ContextType>;
  PlanIndexResult?: PlanIndexResultResolvers<ContextType>;
  PlanMember?: PlanMemberResolvers<ContextType>;
  PlanMemberErrors?: PlanMemberErrorsResolvers<ContextType>;
  PlanProgress?: PlanProgressResolvers<ContextType>;
  PlanQuestion?: PlanQuestionResolvers<ContextType>;
  PlanSearchResult?: PlanSearchResultResolvers<ContextType>;
  PlanSearchResults?: PlanSearchResultsResolvers<ContextType>;
  PlanSection?: PlanSectionResolvers<ContextType>;
  PlanSectionProgress?: PlanSectionProgressResolvers<ContextType>;
  PlanVersion?: PlanVersionResolvers<ContextType>;
  PlanVersionSnapshot?: PlanVersionSnapshotResolvers<ContextType>;
  PlanVersionSnapshotAnswer?: PlanVersionSnapshotAnswerResolvers<ContextType>;
  PlanVersionSnapshotFunding?: PlanVersionSnapshotFundingResolvers<ContextType>;
  PlanVersionSnapshotMember?: PlanVersionSnapshotMemberResolvers<ContextType>;
  PlanVersionSnapshotMemberRole?: PlanVersionSnapshotMemberRoleResolvers<ContextType>;
  PlanVersionSnapshotOwner?: PlanVersionSnapshotOwnerResolvers<ContextType>;
  PlanVersionSnapshotProject?: PlanVersionSnapshotProjectResolvers<ContextType>;
  PlanVersionSnapshotRelatedWork?: PlanVersionSnapshotRelatedWorkResolvers<ContextType>;
  PlanVersionSnapshotResearchDomain?: PlanVersionSnapshotResearchDomainResolvers<ContextType>;
  PlanVersionSnapshotTemplate?: PlanVersionSnapshotTemplateResolvers<ContextType>;
  PlanVersionSnapshotVersion?: PlanVersionSnapshotVersionResolvers<ContextType>;
  PlanVersionSnapshotWork?: PlanVersionSnapshotWorkResolvers<ContextType>;
  PlanVersionSnapshotWorkVersion?: PlanVersionSnapshotWorkVersionResolvers<ContextType>;
  Project?: ProjectResolvers<ContextType>;
  ProjectCollaborator?: ProjectCollaboratorResolvers<ContextType>;
  ProjectCollaboratorErrors?: ProjectCollaboratorErrorsResolvers<ContextType>;
  ProjectErrors?: ProjectErrorsResolvers<ContextType>;
  ProjectFunding?: ProjectFundingResolvers<ContextType>;
  ProjectFundingErrors?: ProjectFundingErrorsResolvers<ContextType>;
  ProjectMember?: ProjectMemberResolvers<ContextType>;
  ProjectMemberErrors?: ProjectMemberErrorsResolvers<ContextType>;
  ProjectSearchResult?: ProjectSearchResultResolvers<ContextType>;
  ProjectSearchResultCollaborator?: ProjectSearchResultCollaboratorResolvers<ContextType>;
  ProjectSearchResultFunding?: ProjectSearchResultFundingResolvers<ContextType>;
  ProjectSearchResultMember?: ProjectSearchResultMemberResolvers<ContextType>;
  ProjectSearchResults?: ProjectSearchResultsResolvers<ContextType>;
  PublicPlanSearchResult?: PublicPlanSearchResultResolvers<ContextType>;
  PublicPlanSearchResultFacet?: PublicPlanSearchResultFacetResolvers<ContextType>;
  PublicPlanSearchResultFacets?: PublicPlanSearchResultFacetsResolvers<ContextType>;
  PublicPlanSearchResults?: PublicPlanSearchResultsResolvers<ContextType>;
  PublishedQuestion?: PublishedQuestionResolvers<ContextType>;
  PublishedTemplateMetaDataResults?: PublishedTemplateMetaDataResultsResolvers<ContextType>;
  PublishedTemplateSearchResults?: PublishedTemplateSearchResultsResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  Question?: QuestionResolvers<ContextType>;
  QuestionCondition?: QuestionConditionResolvers<ContextType>;
  QuestionConditionErrors?: QuestionConditionErrorsResolvers<ContextType>;
  QuestionConditionGroup?: QuestionConditionGroupResolvers<ContextType>;
  QuestionConditionGroupErrors?: QuestionConditionGroupErrorsResolvers<ContextType>;
  QuestionCustomization?: QuestionCustomizationResolvers<ContextType>;
  QuestionCustomizationErrors?: QuestionCustomizationErrorsResolvers<ContextType>;
  QuestionCustomizationOverview?: QuestionCustomizationOverviewResolvers<ContextType>;
  QuestionErrors?: QuestionErrorsResolvers<ContextType>;
  Re3DataRepository?: Re3DataRepositoryResolvers<ContextType>;
  Re3RepositoryType?: Re3RepositoryTypeResolvers<ContextType>;
  Re3RepositoryTypesListResults?: Re3RepositoryTypesListResultsResolvers<ContextType>;
  Re3Subject?: Re3SubjectResolvers<ContextType>;
  Re3SubjectListResults?: Re3SubjectListResultsResolvers<ContextType>;
  RelatedWorkSearchResult?: RelatedWorkSearchResultResolvers<ContextType>;
  RelatedWorkSearchResults?: RelatedWorkSearchResultsResolvers<ContextType>;
  RelatedWorkStatsResults?: RelatedWorkStatsResultsResolvers<ContextType>;
  ReorderQuestionsResult?: ReorderQuestionsResultResolvers<ContextType>;
  ReorderSectionsResult?: ReorderSectionsResultResolvers<ContextType>;
  Repository?: RepositoryResolvers<ContextType>;
  RepositoryErrors?: RepositoryErrorsResolvers<ContextType>;
  RepositorySearchResults?: RepositorySearchResultsResolvers<ContextType>;
  RepositoryTypeValue?: GraphQLScalarType;
  ResearchDomain?: ResearchDomainResolvers<ContextType>;
  ResearchDomainErrors?: ResearchDomainErrorsResolvers<ContextType>;
  ResearchDomainSearchResults?: ResearchDomainSearchResultsResolvers<ContextType>;
  ResearchOutputType?: ResearchOutputTypeResolvers<ContextType>;
  ResearchOutputTypeErrors?: ResearchOutputTypeErrorsResolvers<ContextType>;
  Ror?: GraphQLScalarType;
  Section?: SectionResolvers<ContextType>;
  SectionCustomization?: SectionCustomizationResolvers<ContextType>;
  SectionCustomizationErrors?: SectionCustomizationErrorsResolvers<ContextType>;
  SectionCustomizationOverview?: SectionCustomizationOverviewResolvers<ContextType>;
  SectionErrors?: SectionErrorsResolvers<ContextType>;
  Tag?: TagResolvers<ContextType>;
  TagErrors?: TagErrorsResolvers<ContextType>;
  Template?: TemplateResolvers<ContextType>;
  TemplateCollaborator?: TemplateCollaboratorResolvers<ContextType>;
  TemplateCollaboratorErrors?: TemplateCollaboratorErrorsResolvers<ContextType>;
  TemplateCustomization?: TemplateCustomizationResolvers<ContextType>;
  TemplateCustomizationErrors?: TemplateCustomizationErrorsResolvers<ContextType>;
  TemplateCustomizationOverview?: TemplateCustomizationOverviewResolvers<ContextType>;
  TemplateErrors?: TemplateErrorsResolvers<ContextType>;
  TemplateLink?: TemplateLinkResolvers<ContextType>;
  TemplateLinkErrors?: TemplateLinkErrorsResolvers<ContextType>;
  TemplateSearchResult?: TemplateSearchResultResolvers<ContextType>;
  TemplateSearchResults?: TemplateSearchResultsResolvers<ContextType>;
  TypeCount?: TypeCountResolvers<ContextType>;
  URL?: GraphQLScalarType;
  User?: UserResolvers<ContextType>;
  UserEmail?: UserEmailResolvers<ContextType>;
  UserEmailErrors?: UserEmailErrorsResolvers<ContextType>;
  UserErrors?: UserErrorsResolvers<ContextType>;
  UserSearchResults?: UserSearchResultsResolvers<ContextType>;
  UserSummary?: UserSummaryResolvers<ContextType>;
  VersionedCustomQuestion?: VersionedCustomQuestionResolvers<ContextType>;
  VersionedCustomQuestionErrors?: VersionedCustomQuestionErrorsResolvers<ContextType>;
  VersionedCustomSection?: VersionedCustomSectionResolvers<ContextType>;
  VersionedCustomSectionErrors?: VersionedCustomSectionErrorsResolvers<ContextType>;
  VersionedGuidance?: VersionedGuidanceResolvers<ContextType>;
  VersionedGuidanceErrors?: VersionedGuidanceErrorsResolvers<ContextType>;
  VersionedGuidanceGroup?: VersionedGuidanceGroupResolvers<ContextType>;
  VersionedGuidanceGroupErrors?: VersionedGuidanceGroupErrorsResolvers<ContextType>;
  VersionedQuestion?: VersionedQuestionResolvers<ContextType>;
  VersionedQuestionCondition?: VersionedQuestionConditionResolvers<ContextType>;
  VersionedQuestionConditionErrors?: VersionedQuestionConditionErrorsResolvers<ContextType>;
  VersionedQuestionConditionGroup?: VersionedQuestionConditionGroupResolvers<ContextType>;
  VersionedQuestionConditionGroupErrors?: VersionedQuestionConditionGroupErrorsResolvers<ContextType>;
  VersionedQuestionErrors?: VersionedQuestionErrorsResolvers<ContextType>;
  VersionedSection?: VersionedSectionResolvers<ContextType>;
  VersionedSectionErrors?: VersionedSectionErrorsResolvers<ContextType>;
  VersionedSectionSearchResult?: VersionedSectionSearchResultResolvers<ContextType>;
  VersionedSectionSearchResults?: VersionedSectionSearchResultsResolvers<ContextType>;
  VersionedTemplate?: VersionedTemplateResolvers<ContextType>;
  VersionedTemplateErrors?: VersionedTemplateErrorsResolvers<ContextType>;
  VersionedTemplateLink?: VersionedTemplateLinkResolvers<ContextType>;
  VersionedTemplateSearchResult?: VersionedTemplateSearchResultResolvers<ContextType>;
  Work?: WorkResolvers<ContextType>;
  WorkVersion?: WorkVersionResolvers<ContextType>;
};

