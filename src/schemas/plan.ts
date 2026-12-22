import { gql } from 'graphql-tag';

export const typeDefs = gql`
  extend type Query {
    "Search for public plans with pagination support"
    publicPlansSearch(options: PublicPlanSearchOptions!): PublicPlanSearchResults!
    "Get all plans for the research project with pagination support"
    plans(userId: Int!, term: String, paginationOptions: PaginationOptions): PaginatedPlanResults
    "Search/filter plans"
    planSearch(options: PlanSearchOptions!): PlanSearchResults!
    "Get all of the plans for a specific Project"
    plansByProjectId(projectId: Int!): [Plan]

    "Get a specific plan"
    plan(planId: Int!): Plan
    "Lookup a plan by its DMP id"
    planByDMPId(dmpId: String!): Plan
    "Get data for a specific version of a plan"
    publicPlanVersionByDMPId(dmpId: String!, version: String!): PlanVersionSnapshot
    "Lookup a plan by an alternate identifier"
    planByAlternateIdentifier(alternateIdentifier: String!): Plan
  }

  extend type Mutation {
    "Create a plan"
    addPlan(projectId: Int!, versionedTemplateId: Int!): Plan
    "Upload a plan"
    uploadPlan(projectId: Int!, fileName: String, fileContent: String): Plan
    "Publish a plan (changes status to PUBLISHED)"
    publishPlan(planId: Int!, visibility: PlanVisibility): Plan
    "Update a plan"
    updatePlan(input: UpdatePlanInput!): Plan
    "Change the plan's status"
    updatePlanStatus(planId: Int!, status: PlanStatus!): Plan
    "Change the plan's title"
    updatePlanTitle(planId: Int!, title: String!): Plan
    "Mark plan as featured/unfeatured"
    updatePlanFeatured(planId: Int!, featured: Boolean!): Plan
    "Archive a plan"
    archivePlan(planId: Int!): Plan

    "Assign an alternate identifier to the plan"
    addAlternateIdentifierToPlan(planId: Int!, alternateIdentifier: String!): AlternateIdentifier
    "Assign an alternate identifier to the plan"
    removeAlternateIdentifierFromPlan(planId: Int!, alternateIdentifier: String!): AlternateIdentifier

    "Create an entire plan (and project if applicable) in one shot"
    addEntirePlan(input: AddEntirePlanInput!): Plan
    "Replace an entire plan (and update components of the project) in one shot"
    updateEntirePlan(input: UpdateEntirePlanInput!): Plan
    "Delete/tomb-stone an entire plan (and project if applicable) in one shot"
    removeEntirePlanByDMPId(dmpId: String!): Boolean
  }

  type PlanVersionSnapshot {
    isHistoricalVersion: Boolean!
    versionTimestamp: String!
    latestVersionTimestamp: String!

    title: String
    dmpId: String
    created: String
    modified: String
    registered: String
    visibility: PlanVisibility

    owner: PlanVersionSnapshotOwner

    versionedTemplate: PlanVersionSnapshotTemplate

    project: PlanVersionSnapshotProject
    members: [PlanVersionSnapshotMember!]
    fundings: [PlanVersionSnapshotFunding!]
    answers: [PlanVersionSnapshotAnswer!]
    versions: [PlanVersionSnapshotVersion!]
    relatedWorks: [PlanVersionSnapshotRelatedWork!]

    "Bare related-work identifiers only — full citation metadata isn't preserved in archived snapshots"
    relatedWorkIdentifiers: [String!]
  }

  type PlanVersionSnapshotOwner {
    id: Int
    name: String
    displayName: String
    uri: String
    homepage: String
  }

  type PlanVersionSnapshotTemplate {
    id: Int
    title: String
    version: String
  }

  type PlanVersionSnapshotVersion {
    timestamp: String
    url: String
  }

  type PlanVersionSnapshotProject {
    title: String
    abstractText: String
    startDate: String
    endDate: String
    researchDomain: PlanVersionSnapshotResearchDomain
  }

  type PlanVersionSnapshotResearchDomain {
    name: String
  }

  type PlanVersionSnapshotFunding {
    funderName: String
    funderUri: String
    status: ProjectFundingStatus
    grantId: String
    funderOpportunityNumber: String
    funderProjectNumber: String
  }

  type PlanVersionSnapshotMemberRole {
    id: Int
    label: String
    uri: String
  }

  type PlanVersionSnapshotMember {
    name: String
    orcid: String
    affiliationName: String
    isPrimaryContact: Boolean
    memberRoles: [PlanVersionSnapshotMemberRole!]
  }

  type PlanVersionSnapshotRelatedWork {
    "The unique identifier for the Object"
    id: Int
    "The version of the work"
    workVersion: PlanVersionSnapshotWorkVersion!
  }

  """
  A lighter-weight view of a WorkVersion for use within a plan version snapshot —
   only the fields needed for citation display, since full work-version metadata
   (hash, institutions, funders, awards, timestamps) isn't preserved in archived snapshots.
  """
  type PlanVersionSnapshotWorkVersion {
    "The type of the work"
    workType: WorkType!
    "The date that the work was published YYYY-MM-DD"
    publicationDate: String
    "The title of the work"
    title: String
    "The authors of the work"
    authors: [Author!]!
    "The venue where the work was published, e.g. IEEE Transactions on Software Engineering, Zenodo etc"
    publicationVenue: String
    "The name of the source where the work was found"
    sourceName: String!
    "The URL for the source of the work"
    sourceUrl: String
    "The work"
    work: PlanVersionSnapshotWork!
  }

  "A lighter-weight view of a Work for use within a plan version snapshot."
  type PlanVersionSnapshotWork {
    "The Digital Object Identifier (DOI) of the work"
    doi: String!
  }

  type PlanVersionSnapshotAnswer {
    id: Int
    questionText: String
    json: String
  }

  type PlanSearchResult{
    "The unique identifer for the Object"
    id: Int
    "The user who created the Object"
    createdBy: String
    "The timestamp when the Object was created"
    created: String
    "The user who last modified the Object"
    modifiedBy: String
    "The timestamp when the Object was last modified"
    modified: String

    "The title of the plan"
    title: String
    "The current status of the plan"
    status: PlanStatus
    "The visibility/permission setting"
    visibility: PlanVisibility
    "The DMP ID/DOI for the plan"
    dmpId: String
    "The person who published/registered the plan"
    registeredBy: String
    "The timestamp for when the Plan was registered/published"
    registered: String
    "The funding information for the plan"
    funding: String
    "The names of the members"
    members: String
    "The name of the template the plan is based on"
    templateTitle: String
    "The section search results"
    versionedSections: [PlanSectionProgress!]
    "The versioned template id the plan is based on"
    versionedTemplateId: Int
    "The name of the affiliation that owns the template the plan is based on"
    templateOwnerAffiliationName: String
    "The user who created the plan"
    planCreator: UserSummary
  }

  type PaginatedPlanResults implements PaginatedQueryResults {
    "The plans that match the search criteria"
    items: [PlanSearchResult]
    "The total number of possible items"
    totalCount: Int
    "The number of items returned"
    limit: Int
    "The cursor to use for the next page of results (for infinite scroll/load more)"
    nextCursor: String
    "The current offset of the results (for standard offset pagination)"
    currentOffset: Int
    "Whether or not there is a next page"
    hasNextPage: Boolean
    "Whether or not there is a previous page"
    hasPreviousPage: Boolean
    "The sortFields that are available for this query (for standard offset pagination only!)"
    availableSortFields: [String]
  }


  "The progress the user has made within a section of the plan"
  type PlanSectionProgress {
    "Whether or not the section is a customization (i.e. added by the user and not part of the original template)"
    sectionType: CustomizableObjectOwnership!
    "The id of the Section"
    versionedSectionId: Int
    "The custom section id if the section is a customization, otherwise null"
    customSectionId: Int
    "The title of the section"
    title: String!
    "The display order of the section"
    displayOrder: Int!
    "The number of questions in the section"
    totalQuestions: Int!
    "The number of questions the user has answered"
    answeredQuestions: Int!
    "The number of required questions in the section"
    totalRequiredQuestions: Int!
    "The number of required questions the user has answered"
    answeredRequiredQuestions: Int!
    "Tags associated with the section"
    tags: [Tag!]
  }

  type PlanProgress {
    "The total number of questions in the plan"
    totalQuestions: Int!
    "The total number of questions the user has answered"
    answeredQuestions: Int!
    "The percentage of questions the user has answered"
    percentComplete: Float!
  }

  enum PlanDownloadFormat {
    CSV
    DOCX
    HTML
    JSON
    PDF
    TEXT
  }

  "The visibility/privacy setting for the plan"
  enum PlanVisibility {
    "Visible only to people at the user's (or editor's) affiliation"
    ORGANIZATIONAL
    "Visible only to people who have been invited to collaborate (or provide feedback)"
    PRIVATE
    "Visible to anyone"
    PUBLIC
  }

  "The status/state of the plan"
  enum PlanStatus {
    "The Plan has been archived"
    ARCHIVED
    "The Plan is still being written and reviewed"
    DRAFT
    "The Plan is ready for submission or download"
    COMPLETE
  }

  "A Data Management Plan (DMP)"
  type Plan {
    "The unique identifier for the Object"
    id: Int
    "The user who created the Object"
    createdById: Int
    "The user who created the plan"
    planCreator: UserSummary
    "The affiliation that owns the plan"
    owner: Affiliation
    "The timestamp when the Object was created"
    created: String
    "The user who last modified the Object"
    modifiedById: Int
    "The timestamp when the Object was last modified"
    modified: String
    "Errors associated with the Object"
    errors: PlanErrors

    "The project the plan is associated with"
    project: Project
    "The template the plan is based on"
    versionedTemplate: VersionedTemplate
    "The affiliation that owns the plan"
    affiliationId: String
    "The title of the plan"
    title: String
    "The DMP ID/DOI for the plan"
    dmpId: String
    "The status/state of the plan"
    status: PlanStatus
    "The visibility/privacy setting for the plan"
    visibility: PlanVisibility
    "The individual who registered the plan"
    registeredById: Int
    "The timestamp for when the Plan was registered"
    registered: String
    "The language of the plan"
    languageId: String
    "Whether or not the plan is featured on the public plans page"
    featured: Boolean
    "The section search results (high level progress information for the section)"
    versionedSections: [PlanSectionProgress!]
    "The sections of the plan (full detail for each section)"
    sections: [PlanSection!]
    "The versionedQuestionIds of the questions hidden by their display logic, based on the plan's saved answers"
    hiddenVersionedQuestionIds: [Int!]
    "The current user's access level for the plan"
    myAccessLevel: ProjectCollaboratorAccessLevel

    "The progress the user has made within the plan"
    progress: PlanProgress

    "The members for the plan"
    members: [PlanMember!]
    "The funding for the plan"
    fundings: [PlanFunding!]

    "Prior versions of the plan"
    versions: [PlanVersion!]

    "Answers associated with the plan"
    answers: [Answer!]

    "Feedback associated with the plan"
    feedback: [PlanFeedback!]

    "Feedback status"
    feedbackStatus: PlanFeedbackStatus

    "Alternate identifiers for the plan"
    alternateIdentifiers: [AlternateIdentifier!]

    "Related works that have been accepted/verified as associated with the plan"
    acceptedWorks: [AcceptedWork!]

    "The guidance sources available to the Plan"
    availableGuidanceSources: [GuidanceSource!]

    "Indicates that the plan is not editable by the user (i.e. readOnly = true means the user cannot edit the plan)"
    readOnly: Boolean

    "Other works related to this plan's project (e.g. publications, datasets)"
    relatedWorks: [RelatedWorkSearchResult!]
  }

  "The view of a versioned section required by the EntirePlan type"
  type PlanSection {
    "The type of section (customization or template section)"
    sectionType: String!
    "The unique identifier for the Template Section (if applicable)"
    versionedSectionId: Int
    "The unique identifier for the Custom Section (if applicable)"
    customSectionId: Int

    "The VersionedSection name/title"
    title: String!
    "The displayOrder of this VersionedSection"
    displayOrder: Int!
    "The VersionedSection introduction"
    introduction: String
    "Requirements that a user must consider in this VersionedSection"
    requirements: String

    "The number of questions that have been answered in this VersionedSection"
    answeredQuestions: Int!
    "The total number of questions in this VersionedSection"
    totalQuestions: Int!

    "The VersionedQuestions and CustomQuestions associated with this VersionedSection"
    questions: [PlanQuestion!]
  }

  "The versioned question view required by the EntirePlan type"
  type PlanQuestion {
    "The type of question (customization or template question)"
    questionType: String!
    "The unique identifier for the Template Question (if applicable)"
    versionedQuestionId: Int
    "The unique identifier for the Custom Question (if applicable)"
    customQuestionId: Int

    "The display order of the VersionedQuestion"
    displayOrder: Int
    "The JSON representation of the question type"
    json: String
    "This will be used as a sort of title for the Question"
    questionText: String
    "Requirements associated with the Question"
    requirementText: String
    "Whether or not the sample text should be used as the default answer for this question"
    useSampleTextAsDefault: Boolean
    "To indicate whether the question is required to be completed"
    required: Boolean
    "The type of action to take when the display logic matches (e.g. show, hide, send email, etc.)"
    displayLogicAction: QuestionConditionActionType
    "Whether ANY or ALL of the groups must match for the display logic to be applied"
    displayLogicMatchType: QuestionConditionMatchType

    "Whether or not the question has been answered"
    hasAnswer: Boolean
    "The answer to the question"
    answer: Answer

    "The guidance sources for the versioned question"
    guidanceSources: [GuidanceSource!]

    "Whether the question is hidden by its display logic, based on the plan's saved answers"
    isHidden: Boolean
  }

  "A public representation of a plan for use in the public plans search results"
  type PublicPlanSearchResult {
    "The unique identifier for the Project"
    projectId: Int
    "The unique identifier for the Object"
    planId: Int
    "The title of the plan"
    title: String
    "The name of the template the plan is based on"
    templateTitle: String
    "The name of the affiliation that owns the template the plan is based on"
    templateOwnerAffiliationName: String
    "The URI for the affiliation that owns the template the plan is based on"
    templateOwnerAffiliationURI: String
    "The DMP id/DOI for the plan (applicable if the plan has been registered/published)"
    dmpId: String
    "Whether the plan is featured on the public plans page"
    featured: Boolean
    "The name of the primary contact for the plan (the project's PRIMARY collaborator), e.g. Jane Doe"
    ownerName: String
    "The URI for the owner of the plan"
    ownerAffiliationName: String
    "The URI for the affiliation that owns the plan"
    ownerAffiliationURI: String
    "The ORCID of the owner of the plan"
    ownerORCID: String
    "The timestamp when the Object was created"
    created: String
    "The human readable language name for the plan"
    language: String
    "The language code for the plan"
    languageCode: String
  }

  "Results from the public plans search"
  type PublicPlanSearchResults {
    "The public plans that match the search criteria"
    items: [PublicPlanSearchResult!]!
    "The total number of possible items"
    totalCount: Int!
    "The current offset of the results (for standard offset pagination only!)"
    offset: Int!
    "The number of items returned"
    limit: Int!
    "The sortFields that are available for this query (for standard offset pagination only!)"
    availableSortFields: [String!]!
    "The faceting information for the public plans search results"
    facets: PublicPlanSearchResultFacets!
  }

  "Faceting information for the public plans search results"
  type PublicPlanSearchResultFacets {
    "The affiliations contained within the public plans search results"
    affiliationIds: [PublicPlanSearchResultFacet!]!
    "The funder ids contained within the public plans search results"
    funderIds: [PublicPlanSearchResultFacet!]!
    "The languages contained within the public plans search results"
    languages: [PublicPlanSearchResultFacet!]!
    "The subjects contained within the public plans search results"
    subjects: [PublicPlanSearchResultFacet!]!
  }

  "A facet for the public plans search results"
  type PublicPlanSearchResultFacet {
    "The unique identifier for the facet"
    id: String!
    "The name of the facet"
    name: String!
    "The number of plans that match the facet"
    count: Int!
  }

  "The options for searching/filtering/sorting public plans"
  input PublicPlanSearchOptions {
    "The offset to start the search from (used for standard offset pagination only!)"
    offset: Int = 0
    "The number of items to return"
    limit: Int = 20
    "The sort field and direction. Options are 'featured', 'created,desc', 'created,asc', 'title,asc'. Default is 'featured'"
    sort: String
    "The search term to use for the public plans search"
    query: String
    "The affiliation ids to filter the public plans search results by"
    affiliationIds: [String!]
    "The funder ids to filter the public plans search results by"
    funderIds: [String!]
    "The languages to filter the public plans search results by"
    languages: [String!]
    "The subjects to filter the public plans search results by"
    subjects: [String!]
  }

  input UpdatePlanInput {
    "The Plan id"
    id: Int
    "The title of the plan"
    title: String
    "The status of the plan"
    status: PlanStatus
    "The visibility of the plan"
    visibility: PlanVisibility
    "The language of the plan"
    languageId: String
    "Whether or not the plan is featured on the public plans page"
    featured: Boolean

    "Alternate identifiers for the plan"
    alternateIdentifiers: [String!]
  }

  type AlternateIdentifier {
    "The unique identifer for the Object"
    id: Int
    "The user who created the Object"
    createdById: Int
    "The user who created the plan"
    planCreator: UserSummary
    "The timestamp when the Object was created"
    created: String
    "The user who last modified the Object"
    modifiedById: Int
    "The timestamp when the Object was last modifed"
    modified: String
    "Errors associated with the Object"
    errors: AlternateIdentifierErrors

    "The alternate identifier"
    alternateIdentifier: String
    "The plan associated with the alternate identifier"
    plan: Plan
  }

  "The error messages for the plan"
  type PlanErrors {
    general: String

    versionedTemplateId: String
    projectId: String
    title: String
    dmp_id: String
    status: String
    visibility: String
    registeredById: String
    registered: String
    languageId: String
    featured: String

    members: String
    funding: String
    alternateIdentifiers: String
    acceptedWorks: String
  }

  "The options for searching/filtering/sorting plans"
  input PlanSearchOptions {
    scope: PlanSearchScope
    offset: Int = 0
    count: Int = 20
    sort: [String!]
    createdBefore: String
    createdAfter: String
    modifiedBefore: String
    modifiedAfter: String
    alternateIdentifier: [String!]
    languages: [String!]
    contactIds: [String!]
    contributorIds: [String!]
    datasetIds: [String!]
    datasetPersonalData: [String!]
    datasetSensitiveData: [String!]
    metadataStandardIds: [String!]
    distributionFormats: [String!]
    distributionDataAccess: [String!]
    hostIds: [String!]
    hostTitles: [String!]
    dmpIds: [String!]
    licenseRefs: [String!]
    affiliationIds: [String!]
    funderIds: [String!]
    grantIds: [String!]
    fundingStatus: [String!]
    ethicalIssuesExist: [String!]
    query: [String!]
  }

  enum PlanSearchScope {
    public
    private
  }

  "The results of a plan search"
  type PlanSearchResults {
    items: [PlanIndexResult!]!
    totalCount: Int!
    offset: Int!
    count: Int!
  }

  "A plan index result is a summary of a plan's data for use in search results"
  type PlanIndexResult {
    dmpId: String
    planId: Int
    projectId: Int
    affiliationId: String
    title: String
    projectTitle: String
    visibility: String
    created: String
    modified: String
    registered: String
    language: String
  }

  "A version of the plan"
  type PlanVersion {
    "The timestamp of the version, equates to the plan's modified date"
    modified: String
    "The DMP ID for the version"
    dmpId: String
  }

  "Errors associated with the AlternateIdentifier"
  type AlternateIdentifierErrors {
    general: String
    alternateIdentifier: String
    planId: String
  }

  "Input to create/replace a research Project"
  input EntirePlanProjectFragment {
    title: String!
    abstractText: String
    isTestProject: Boolean
    startDate: String
    endDate: String
    researchDomainUrl: String
  }

  "Input to create/replace a Project/Plan member"
  input EntirePlanMemberFragment {
    projectMemberId: Int
    givenName: String
    surname: String
    email: String
    orcid: String
    isPrimaryContact: Boolean
    affiliation: String
    memberRoles: [String!]
  }

  "Input to create/replace a Project/Plan funding"
  input EntirePlanFundingFragment {
    projectFundingId: Int
    funder: String!
    status: ProjectFundingStatus
    funderOpportunityNumber: String
    funderProjectNumber: String
    grantId: String
  }

  "Input to create/replace a Plan answer"
  input EntirePlanAnswerFragment {
    json: String!
    versionedSectionId: Int
    versionedCustomSectionId: Int
    versionedQuestionId: Int
    versionedCustomQuestion: Int
  }

  "Input to create/replace an Accepted Work"
  input EntirePlanAcceptedWorkFragment {
    doi: String!
    workType: WorkType!
    relationType: RelationType!
  }

  "Input to create an entire Plan (and Project if applicable)"
  input AddEntirePlanInput {
    "The title of the plan"
    title: String!
    "The status of the plan"
    status: PlanStatus!
    "The visibility of the plan"
    visibility: PlanVisibility!
    "The language of the plan"
    languageId: String!

    "The research project this plan is associated with"
    project: EntirePlanProjectFragment!

    "The id of the template being used (the default template will be used if not provided)"
    versionedTemplateId: Int

    "External identifiers for the plan (for use when integrating with external systems)"
    alternateIdentifiers: [String!]

    "The project members involved with the data described in the plan"
    members: [EntirePlanMemberFragment!]
    "The funding sources associated with the data described in the plan"
    funding: [EntirePlanFundingFragment!]
    "The answers to the questions in the plan's narrative"
    answers: [EntirePlanAnswerFragment!]

    "Related Works associated with the plan"
    acceptedWorks: [EntirePlanAcceptedWorkFragment!]
  }

  "Input to update an entire Project and Plan"
  input UpdateEntirePlanInput {
    "The title of the plan"
    title: String!
    "The id of the plan (required if no 'dmpId' is provided)"
    id: Int
    "The DMP id of the plan (required if no 'id' is provided)"
    dmpId: String
    "The status of the plan"
    status: PlanStatus
    "The visibility of the plan"
    visibility: PlanVisibility
    "The language of the plan"
    languageId: String

    "External identifiers for the plan (for use when integrating with external systems)"
    alternateIdentifiers: [String!]

    "The research project this plan is associated with"
    project: EntirePlanProjectFragment!

    "The project members involved with the data described in the plan"
    members: [EntirePlanMemberFragment!]
    "The funding sources associated with the data described in the plan"
    funding: [EntirePlanFundingFragment!]
    "The answers to the questions in the plan's narrative"
    answers: [EntirePlanAnswerFragment!]

    "Related Works associated with the plan"
    acceptedWorks: [EntirePlanAcceptedWorkFragment!]
  }
`;
