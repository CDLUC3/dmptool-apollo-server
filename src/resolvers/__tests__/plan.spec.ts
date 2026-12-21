/* eslint-disable @typescript-eslint/no-explicit-any */
import { jest } from '@jest/globals';

jest.unstable_mockModule('../../services/planService.js', () => ({
  buildDataCiteXMLForPlan: jest.fn(), createDefaultAnswersForPlan: jest.fn(), ensureDefaultPlanContact: jest.fn(),
  handleAsyncDeletes: jest.fn(), handleAsyncUpdates: jest.fn(), getPlanVersions: jest.fn(), getPlanVersionSnapshot: jest.fn(),
  getPlanAndCheckAuthorization: jest.fn(), getPlanOwnerAffiliation: jest.fn(), getPlanSectionsAndQuestions: jest.fn(),
  canCurrentUserEditPlanAnswers: jest.fn(),
}));
jest.unstable_mockModule('../../services/projectService.js', () => ({ getProjectAndCheckAuthorization: jest.fn(), hasPermissionOnProject: jest.fn() }));
jest.unstable_mockModule('../../services/entirePlanService.js', () => ({ addEntirePlan: jest.fn(), removeEntirePlan: jest.fn(), replaceEntirePlan: jest.fn() }));
jest.unstable_mockModule('../../services/guidanceService.js', () => ({ getAllAvailableGuidanceForVersionedTemplate: jest.fn() }));
jest.unstable_mockModule('../../services/conditionalLogicService.js', () => ({ findHiddenVersionedQuestionIdsForPlan: jest.fn() }));
jest.unstable_mockModule('../../services/indexDMPService.js', () => ({ searchIndex: jest.fn(), updateIndexItem: jest.fn() }));

const { resolvers } = await import('../plan.js');
const { Plan, PlanSearchResult, PlanProgress, PlanSectionProgress } = await import('../../models/Plan.js');
const { User } = await import('../../models/User.js');
const { Project } = await import('../../models/Project.js');
const { PlanMember, ProjectMember } = await import('../../models/Member.js');
const { PlanFunding } = await import('../../models/Funding.js');
const { PlanFeedback } = await import('../../models/PlanFeedback.js');
const { Affiliation } = await import('../../models/Affiliation.js');
const { VersionedTemplate } = await import('../../models/VersionedTemplate.js');
const { Answer } = await import('../../models/Answer.js');
const { ProjectCollaborator } = await import('../../models/Collaborator.js');
const { AlternateIdentifier } = await import('../../models/AlternateIdentifier.js');
const { AcceptedWork } = await import('../../models/RelatedWork.js');
const { MemberRole } = await import('../../models/MemberRole.js');
const planSvc = await import('../../services/planService.js');
const projectSvc = await import('../../services/projectService.js');
const searchSvc = await import('../../services/indexDMPService.js');
const guidanceSvc = await import('../../services/guidanceService.js');
const conditionalSvc = await import('../../services/conditionalLogicService.js');
const entireSvc = await import('../../services/entirePlanService.js');
const ctx = () => ({ token: { id: 7, role: 'SUPERADMIN', affiliationId: 'a' }, logger: { error: jest.fn(), fatal: jest.fn(), warn: jest.fn(), debug: jest.fn() }, dataSources: { sqlDataSource: { withTransaction: async (_: any, fn: any) => fn() } } } as any);
const field = (g: string, f: string) => (resolvers as any)[g][f];

beforeEach(() => jest.clearAllMocks());

describe('plan fields', () => {
  it('resolves associated entities and fallback branches', async () => {
    const c = ctx(), p = { id: 1, projectId: 2, versionedTemplateId: 3, createdById: 4, dmpId: 'doi', registered: '2024-01-01', created: '2024-01-01', modified: '2024-01-01' };
    for (const [model, method, value] of [[User,'findById',{}],[Project,'findById',{}],[VersionedTemplate,'findById',{}],[PlanMember,'findByPlanId',[]],[PlanFunding,'findByPlanId',[]],[PlanFeedback,'findByPlanId',[]],[Answer,'findByPlanId',[]],[PlanSectionProgress,'findByPlanId',[]],[PlanProgress,'findByPlanId',{}],[AlternateIdentifier,'findByPlanId',[]],[AcceptedWork,'findByPlanId',[]],[MemberRole,'findByPlanMemberId',[]]] as any) jest.spyOn(model, method).mockResolvedValue(value);
    jest.spyOn(PlanFeedback,'statusForPlan').mockResolvedValue('NONE' as any);
    jest.spyOn(ProjectCollaborator,'findByUserIdAndProjectId').mockResolvedValue({ accessLevel:'EDIT' } as any);
    (planSvc.getPlanOwnerAffiliation as jest.Mock).mockResolvedValue({} as never);
    (planSvc.getPlanSectionsAndQuestions as jest.Mock).mockResolvedValue(null as never);
    (conditionalSvc.findHiddenVersionedQuestionIdsForPlan as jest.Mock).mockResolvedValue([8] as never);
    (planSvc.getPlanVersions as jest.Mock).mockResolvedValue([{}] as never);
    (guidanceSvc.getAllAvailableGuidanceForVersionedTemplate as jest.Mock).mockResolvedValue([{}] as never);
    for (const f of ['planCreator','owner','myAccessLevel','project','versionedTemplate','members','fundings','feedback','feedbackStatus','answers','versionedSections','sections','hiddenVersionedQuestionIds','progress','alternateIdentifiers','acceptedWorks','availableGuidanceSources','versions']) await field('Plan',f)(p,{},c);
    expect(field('Plan','registered')(p)).toBeTruthy(); expect(field('Plan','created')(p)).toBeTruthy(); expect(field('Plan','modified')(p)).toBeTruthy();
  });
  it('resolves children and empty defaults', async () => {
    const c=ctx();
    for (const f of ['planCreator','owner','myAccessLevel','project','versionedTemplate','members','fundings','feedback','feedbackStatus','answers','versionedSections','hiddenVersionedQuestionIds','progress','alternateIdentifiers','acceptedWorks','availableGuidanceSources']) await field('Plan',f)({}, {}, c);
    await field('Plan','sections')({}, {}, c);
    await field('PlanSearchResult','versionedSections')({}, {}, c); await field('PlanSearchResult','templateOwnerAffiliationName')({}, {}, c); await field('PlanSearchResult','planCreator')({}, {}, c);
    await field('PlanMember','projectMember')({}, {}, c); await field('PlanMember','memberRoles')({}, {}, c);
    await expect(field('Plan','versions')({}, {}, c)).resolves.toEqual([]);
  });
});

describe('plan query branches', () => {
  it('rejects invalid public search and handles result hydration', async () => {
    const c=ctx();
    await expect(field('Query','publicPlansSearch')({}, {options:{limit:0}}, c)).rejects.toThrow();
    await expect(field('Query','publicPlansSearch')({}, {options:{sort:'bad'}}, c)).rejects.toThrow();
    (searchSvc.searchIndex as jest.Mock).mockResolvedValue({items:[{plan_id:1,project_id:2,created:'x',language:'en-US'}],totalCount:1,facets:{}} as never);
    jest.spyOn(Plan,'query').mockResolvedValue([{templateTitle:'T'}] as any);
    await field('Query','publicPlansSearch')({}, {options:{}}, c);
    jest.spyOn(Plan,'query').mockResolvedValue([] as any);
    await field('Query','publicPlansSearch')({}, {options:{sort:'created,asc'}}, c);
  });
  it('covers non-search query success and failures', async () => {
    const c=ctx();
    (planSvc.getPlanVersionSnapshot as jest.Mock).mockResolvedValue({id:1} as never);
    await field('Query','publicPlanVersionByDMPId')({}, {dmpId:'doi',version:1}, c);
    (planSvc.getPlanVersionSnapshot as jest.Mock).mockResolvedValue(null as never);
    await expect(field('Query','publicPlanVersionByDMPId')({}, {dmpId:'doi',version:2}, c)).rejects.toThrow();
  });
});

describe('remaining plan queries', () => {
  it('covers admin list authorization and pagination modes', async () => {
    const c = ctx();
    jest.spyOn(PlanSearchResult, 'findByUserIdWithPagination').mockResolvedValue({ items: [], totalCount: 0 } as any);
    await field('Query','plans')({}, { userId: 2, term: '', paginationOptions: { type: 'OFFSET', limit: 5, offset: 0 } }, c);
    await field('Query','plans')({}, { userId: 2, paginationOptions: { type: 'CURSOR' } }, c);
    await field('Query','plans')({}, { userId: 2 }, c);
    (projectSvc.getProjectAndCheckAuthorization as jest.Mock).mockResolvedValue({} as never);
    jest.spyOn(Plan,'findByProjectId').mockResolvedValue([] as any);
    await field('Query','plansByProjectId')({}, { projectId: 3 }, c);
    const p = { id: 1 };
    (planSvc.getPlanAndCheckAuthorization as jest.Mock).mockResolvedValue({ plan: p } as never);
    (planSvc.canCurrentUserEditPlanAnswers as jest.Mock).mockResolvedValue(false as never);
    await expect(field('Query','plan')({}, { planId: 1 }, c)).resolves.toMatchObject({ readOnly: true });
    jest.spyOn(Plan,'findByDMPId').mockResolvedValue(p as any);
    await field('Query','planByDMPId')({}, { dmpId:'doi' }, c);
    jest.spyOn(AlternateIdentifier,'findByAlternateIdentifier').mockResolvedValue({ planId:1 } as any);
    jest.spyOn(Plan,'findById').mockResolvedValue(p as any);
    await field('Query','planByAlternateIdentifier')({}, { alternateIdentifier:'ext' }, c);
  });
});

describe('plan mutations', () => {
  const p:any = { id: 1, projectId: 2, title:'old', status:'DRAFT', visibility:'PRIVATE', featured:false, hasErrors:()=>false, isPublished:()=>false, update:async()=>p, delete:async()=>p, publish:async()=>p, addError:jest.fn() };
  beforeEach(() => (planSvc.getPlanAndCheckAuthorization as jest.Mock).mockResolvedValue({plan:p, project:{isTestProject:false}} as never));
  it('updates editable fields and featured state', async () => {
    (planSvc.handleAsyncUpdates as jest.Mock).mockResolvedValue(undefined as never);
    (searchSvc.updateIndexItem as jest.Mock).mockResolvedValue(undefined as never);
    for (const [name,args] of [['updatePlan',{input:{id:1,title:'new',status:'COMPLETE',visibility:'PUBLIC',featured:true,languageId:2}}],['updatePlanStatus',{planId:1,status:'COMPLETE'}],['updatePlanTitle',{planId:1,title:'new'}],['updatePlanFeatured',{planId:1,featured:true}]] as any) await field('Mutation',name)({},args,ctx());
    expect(p.title).toBe('new');
  });
  it('covers alternate identifier operations and entire-plan transaction', async () => {
    jest.spyOn(AlternateIdentifier.prototype,'create').mockResolvedValue({hasErrors:()=>false} as any);
    (planSvc.handleAsyncUpdates as jest.Mock).mockResolvedValue(undefined as never);
    await field('Mutation','addAlternateIdentifierToPlan')({}, {planId:1,alternateIdentifier:'x'},ctx());
    jest.spyOn(AlternateIdentifier,'findByAlternateIdentifier').mockResolvedValue({planId:1,delete:async()=>({hasErrors:()=>false})} as any);
    await field('Mutation','removeAlternateIdentifierFromPlan')({}, {planId:1,alternateIdentifier:'x'},ctx());
    (entireSvc.addEntirePlan as jest.Mock).mockResolvedValue(p as never);
    await field('Mutation','addEntirePlan')({}, {input:{}},ctx());
    jest.spyOn(Plan,'findById').mockResolvedValue(p);
    jest.spyOn(Project,'findById').mockResolvedValue({} as any);
    (projectSvc.hasPermissionOnProject as jest.Mock).mockResolvedValue(true as never);
    (entireSvc.replaceEntirePlan as jest.Mock).mockResolvedValue(p as never);
    await field('Mutation','updateEntirePlan')({}, {input:{id:1}},ctx());
    jest.spyOn(Plan,'findByDMPId').mockResolvedValue(p);
    (entireSvc.removeEntirePlan as jest.Mock).mockResolvedValue(p as never);
    await field('Mutation','removeEntirePlanByDMPId')({}, {dmpId:'doi'},ctx());
  });
});

describe('publish and archive mutations', () => {
  it('archives plans and handles unpublished and published states', async () => {
    const p:any = { id:1, projectId:2, isPublished:()=>false, hasErrors:()=>false, addError:jest.fn(), delete:async()=>p };
    (planSvc.getPlanAndCheckAuthorization as jest.Mock).mockResolvedValue({plan:p} as never);
    (planSvc.handleAsyncDeletes as jest.Mock).mockResolvedValue(undefined as never);
    await field('Mutation','archivePlan')({}, {planId:1},ctx());
    p.isPublished=()=>true;
    await field('Mutation','archivePlan')({}, {planId:1},ctx());
    expect(p.addError).toHaveBeenCalled();
  });
  it('covers upload validation and publishing preconditions and success', async () => {
    const c=ctx();
    (projectSvc.getProjectAndCheckAuthorization as jest.Mock).mockResolvedValue({isTestProject:false} as never);
    const uploaded=await field('Mutation','uploadPlan')({}, {projectId:2,fileName:'x',fileContent:'x'},c);
    expect(uploaded.hasErrors()).toBe(true);
    const p:any={id:1,projectId:2,isPublished:()=>false,hasErrors:()=>false,addError:jest.fn(),publish:async()=>p};
    (planSvc.getPlanAndCheckAuthorization as jest.Mock).mockResolvedValue({plan:p,project:{isTestProject:false}} as never);
    (planSvc.ensureDefaultPlanContact as jest.Mock).mockResolvedValue(false as never);
    await field('Mutation','publishPlan')({}, {planId:1},c);
    (planSvc.ensureDefaultPlanContact as jest.Mock).mockResolvedValue(true as never);
    (planSvc.buildDataCiteXMLForPlan as jest.Mock).mockResolvedValue('<xml/>' as never);
    jest.spyOn(ProjectCollaborator,'findOwnerByProjectId').mockResolvedValue(null);
    (planSvc.handleAsyncUpdates as jest.Mock).mockResolvedValue(undefined as never);
    await field('Mutation','publishPlan')({}, {planId:1,visibility:'PUBLIC'},c);
  });
});

describe('remaining chained field branches', () => {
  it('resolves populated search result and member relationships', async () => {
    const c=ctx();
    jest.spyOn(PlanSectionProgress,'findByPlanId').mockResolvedValue([] as any);
    jest.spyOn(VersionedTemplate,'findById').mockResolvedValue({ownerId:'uri'} as any);
    jest.spyOn(Affiliation,'findByURI').mockResolvedValue({displayName:'Owner'} as any);
    jest.spyOn(User,'findById').mockResolvedValue({} as any);
    jest.spyOn(ProjectMember,'findById').mockResolvedValue({} as any);
    jest.spyOn(MemberRole,'findByPlanMemberId').mockResolvedValue([] as any);
    await field('PlanSearchResult','versionedSections')({id:1},{},c);
    await field('PlanSearchResult','templateOwnerAffiliationName')({versionedTemplateId:2},{},c);
    await field('PlanSearchResult','templateOwnerAffiliationName')({versionedTemplateId:2},{},c);
    await field('PlanSearchResult','planCreator')({createdById:3},{},c);
    await field('PlanMember','projectMember')({projectMemberId:4},{},c);
    await field('PlanMember','memberRoles')({id:5},{},c);
  });
});

describe('remaining plan search filters', () => {
  it('covers public and researcher scopes, filters, ranges and invalid input', async () => {
    (searchSvc.searchIndex as jest.Mock).mockResolvedValue({items:[],totalCount:0} as never);
    await field('Query','planSearch')({}, {options:{scope:'public',createdAfter:'2024-01-01',createdBefore:'2024-02-01',modifiedAfter:'2024-01-01',modifiedBefore:'2024-02-01',alternateIdentifier:['a'],contactIds:['c'],languages:['en'],contributorIds:['u'],datasetIds:['d'],datasetPersonalData:['Y'],datasetSensitiveData:['N'],metadataStandardIds:['m'],distributionFormats:['csv'],distributionDataAccess:['open'],hostIds:['h'],hostTitles:['host'],dmpIds:['https://doi.org/x'],licenseRefs:['l'],affiliationIds:['a'],funderIds:['f'],grantIds:['g'],fundingStatus:['funded'],ethicalIssuesExist:['N'],query:[' abc '],sort:[],count:10}},ctx());
    jest.spyOn(ProjectCollaborator,'query').mockResolvedValue([{dmpId:'https://doi.org/x'}] as any);
    await field('Query','planSearch')({}, {options:{scope:'private',sort:['title,asc']}},ctx());
    await field('Query','planSearch')({}, {options:{scope:'private',sort:['created,desc']}},{...ctx(),token:{id:2,role:'RESEARCHER'}} as any);
    await expect(field('Query','planSearch')({}, {options:{query:['x'.repeat(501)]}},ctx())).rejects.toThrow();
    await expect(field('Query','planSearch')({}, {options:{createdAfter:'bad'}},ctx())).rejects.toThrow();
    await expect(field('Query','planSearch')({}, {options:{sort:['bad']}},ctx())).rejects.toThrow();
  });
});
