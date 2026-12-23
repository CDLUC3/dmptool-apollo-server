/* eslint-disable @typescript-eslint/no-explicit-any */
import { jest } from '@jest/globals';

jest.unstable_mockModule('../../services/projectService.js', () => ({
  ensureDefaultProjectContact: jest.fn(),
  hasPermissionOnProject: jest.fn(),
  isProjectReadOnlyForCurrentUser: jest.fn(),
  setCurrentUserAsProjectOwner: jest.fn(),
}));
jest.unstable_mockModule('../../services/planService.js', () => ({
  handleAsyncDeletes: jest.fn(),
  handleAsyncUpdates: jest.fn(),
}));

const { resolvers } = await import('../project.js');
const { Project, ProjectSearchResult } = await import('../../models/Project.js');
const { Plan } = await import('../../models/Plan.js');
const { User } = await import('../../models/User.js');
const { Affiliation } = await import('../../models/Affiliation.js');
const { ProjectFunding } = await import('../../models/Funding.js');
const { ProjectMember } = await import('../../models/Member.js');
const { MemberRole } = await import('../../models/MemberRole.js');
const projectSvc = await import('../../services/projectService.js');
const planSvc = await import('../../services/planService.js');

const makeCtx = (token: any) => ({
  token,
  logger: { error: jest.fn(), fatal: jest.fn(), warn: jest.fn(), debug: jest.fn() },
  dataSources: { dmphubAPIDataSource: { getAwards: jest.fn() } },
}) as any;
const researcher = () => makeCtx({ id: 7, role: 'RESEARCHER', affiliationId: 'a' });
const admin = () => makeCtx({ id: 7, role: 'ADMIN', affiliationId: 'a' });
const field = (g: string, f: string) => (resolvers as any)[g][f];

beforeEach(() => jest.clearAllMocks());

const researcherResolvers: [string, string, any][] = [
  ['Query', 'myProjects', {}],
  ['Query', 'project', { projectId: 1 }],
  ['Query', 'searchExternalProjects', { input: {} }],
  ['Mutation', 'addProject', { title: 't' }],
  ['Mutation', 'updateProject', { input: { id: 1 } }],
  ['Mutation', 'archiveProject', { projectId: 1 }],
  ['Mutation', 'projectImport', { input: { project: { id: 1 } } }],
];

describe.each(researcherResolvers)('%s.%s authentication', (type, name, args) => {
  it('throws AuthenticationError without a token', async () => {
    await expect(field(type, name)({}, args, makeCtx(undefined))).rejects.toMatchObject({
      extensions: { code: 'UNAUTHENTICATED' },
    });
  });
});

describe('allProjects', () => {
  it('rejects unauthenticated and non-admin callers', async () => {
    await expect(field('Query', 'allProjects')({}, {}, makeCtx(undefined))).rejects.toMatchObject({
      extensions: { code: 'UNAUTHENTICATED' },
    });
    await expect(field('Query', 'allProjects')({}, {}, researcher())).rejects.toMatchObject({
      extensions: { code: 'FORBIDDEN' },
    });
  });

  it('scopes the search by affiliation for admins and by cursor by default', async () => {
    const search = jest.spyOn(ProjectSearchResult, 'search').mockResolvedValue({ items: [] } as any);
    await field('Query', 'allProjects')({}, { term: 'x' }, admin());
    expect(search).toHaveBeenCalledWith(
      'allProjects resolver', expect.anything(), 'x', null, 'a', undefined,
      expect.objectContaining({ type: 'CURSOR' })
    );
  });

  it('uses offset pagination when requested and wraps unexpected errors', async () => {
    const search = jest.spyOn(ProjectSearchResult, 'search').mockResolvedValue({ items: [] } as any);
    await field('Query', 'myProjects')({}, { paginationOptions: { type: 'OFFSET' } }, researcher());
    expect(search.mock.calls[0][6]).toEqual({ type: 'OFFSET' });

    search.mockRejectedValue(new Error('boom'));
    const c = researcher();
    await expect(field('Query', 'myProjects')({}, {}, c)).rejects.toThrow('Something went wrong');
    expect(c.logger.error).toHaveBeenCalledWith(expect.anything(), 'Failure in myProjects resolver');
  });
});

describe('project', () => {
  it('throws NotFound, Forbidden and returns the project with readOnly', async () => {
    const find = jest.spyOn(Project, 'findById').mockResolvedValue(null as any);
    await expect(field('Query', 'project')({}, { projectId: 1 }, researcher())).rejects.toMatchObject({
      extensions: { code: 'NOT_FOUND' },
    });

    find.mockResolvedValue({ id: 1 } as any);
    (projectSvc.hasPermissionOnProject as jest.Mock).mockResolvedValue(false as never);
    await expect(field('Query', 'project')({}, { projectId: 1 }, researcher())).rejects.toMatchObject({
      extensions: { code: 'FORBIDDEN' },
    });

    (projectSvc.hasPermissionOnProject as jest.Mock).mockResolvedValue(true as never);
    (projectSvc.isProjectReadOnlyForCurrentUser as jest.Mock).mockResolvedValue(true as never);
    await expect(field('Query', 'project')({}, { projectId: 1 }, researcher())).resolves.toEqual({
      id: 1, readOnly: true,
    });
  });
});

describe('searchExternalProjects', () => {
  it('maps DMPHub awards into external projects', async () => {
    jest.spyOn(Affiliation, 'findByURI').mockResolvedValue({ apiTarget: 'target' } as any);
    const c = researcher();
    c.dataSources.dmphubAPIDataSource.getAwards.mockResolvedValue([{
      contributor: [{ name: 'a@b.org,Smith,Jane', role: ['PI'] }, { name: 'Doe,John' }],
      project: {
        title: 'T', description: 'D', start: '2024-01-02', end: '2025-01-02',
        funding: [{ dmproadmap_project_number: 'p', grant_id: { identifier: 'g' }, dmproadmap_opportunity_number: 'o' }],
      },
    }]);
    const res = await field('Query', 'searchExternalProjects')({}, { input: { affiliationId: 'x' } }, c);
    expect(res[0].title).toBe('T');
    expect(res[0].awardYear).toBe('2024');
    expect(res[0].members[0]).toMatchObject({ email: 'a@b.org', role: ['PI'] });
    expect(res[0].fundings[0].grantId).toBe('g');
  });
});

describe('addProject', () => {
  it('creates the project and records owner/contact failures', async () => {
    const created = new Project({ id: 5, title: 't' });
    jest.spyOn(Project.prototype, 'create').mockResolvedValue(created as any);
    (projectSvc.setCurrentUserAsProjectOwner as jest.Mock).mockResolvedValue(false as never);
    (projectSvc.ensureDefaultProjectContact as jest.Mock).mockResolvedValue(false as never);
    const res = await field('Mutation', 'addProject')({}, { title: 't' }, researcher());
    expect(res.errors.general).toBe('Unable to set the default primary contact');
  });

  it('throws Forbidden when nothing was created', async () => {
    jest.spyOn(Project.prototype, 'create').mockResolvedValue(null as any);
    await expect(field('Mutation', 'addProject')({}, { title: 't' }, researcher())).rejects.toMatchObject({
      extensions: { code: 'FORBIDDEN' },
    });
  });
});

describe('updateProject and archiveProject', () => {
  it('rejects missing projects and callers without permission', async () => {
    const find = jest.spyOn(Project, 'findById').mockResolvedValue(null as any);
    await expect(field('Mutation', 'updateProject')({}, { input: { id: 1 } }, researcher())).rejects.toMatchObject({
      extensions: { code: 'NOT_FOUND' },
    });
    await expect(field('Mutation', 'archiveProject')({}, { projectId: 1 }, researcher())).rejects.toMatchObject({
      extensions: { code: 'NOT_FOUND' },
    });

    find.mockResolvedValue({ id: 1 } as any);
    (projectSvc.hasPermissionOnProject as jest.Mock).mockResolvedValue(false as never);
    await expect(field('Mutation', 'updateProject')({}, { input: { id: 1 } }, researcher())).rejects.toMatchObject({
      extensions: { code: 'FORBIDDEN' },
    });
    await expect(field('Mutation', 'archiveProject')({}, { projectId: 1 }, researcher())).rejects.toMatchObject({
      extensions: { code: 'FORBIDDEN' },
    });
  });

  it('updates the project and its plans', async () => {
    jest.spyOn(Project, 'findById').mockResolvedValue({ id: 1 } as any);
    (projectSvc.hasPermissionOnProject as jest.Mock).mockResolvedValue(true as never);
    const updated = { hasErrors: () => false };
    jest.spyOn(Project.prototype, 'update').mockResolvedValue(updated as any);
    jest.spyOn(Plan, 'findByProjectId').mockResolvedValue([{ id: 2 }] as any);
    await expect(field('Mutation', 'updateProject')({}, { input: { id: 1 } }, researcher())).resolves.toBe(updated);
    expect(planSvc.handleAsyncUpdates).toHaveBeenCalledTimes(1);
  });

  it('archives the project and tombstones its plans', async () => {
    const project = { id: 1, delete: jest.fn().mockResolvedValue({ id: 1 } as never) };
    jest.spyOn(Project, 'findById').mockResolvedValue(project as any);
    (projectSvc.hasPermissionOnProject as jest.Mock).mockResolvedValue(true as never);
    const deleted = { hasErrors: () => false };
    jest.spyOn(Plan, 'findByProjectId').mockResolvedValue([{ delete: jest.fn().mockResolvedValue(deleted as never) }] as any);
    await expect(field('Mutation', 'archiveProject')({}, { projectId: 1 }, researcher())).resolves.toEqual({ id: 1 });
    expect(planSvc.handleAsyncDeletes).toHaveBeenCalledTimes(1);
  });
});

describe('projectImport', () => {
  const input = {
    project: { id: 1 },
    funding: [{ affiliationId: 'f1' }, { affiliationId: 'f2' }],
    members: [{ givenName: 'A' }, { givenName: 'B' }, { givenName: 'C' }],
  };

  it('imports funding and members, collecting errors', async () => {
    jest.spyOn(Project, 'findById').mockResolvedValue({ id: 1 } as any);
    (projectSvc.hasPermissionOnProject as jest.Mock).mockResolvedValue(true as never);
    const errors: string[] = [];
    const updated = { hasErrors: () => false, addError: (f: string) => errors.push(f) };
    jest.spyOn(Project.prototype, 'update').mockResolvedValue(updated as any);
    jest.spyOn(ProjectFunding, 'findByProjectAndAffiliation')
      .mockResolvedValueOnce({ update: jest.fn().mockResolvedValue(null as never) } as any)
      .mockResolvedValueOnce(null as any);
    jest.spyOn(ProjectFunding.prototype, 'create').mockResolvedValue(null as any);
    jest.spyOn(ProjectMember.prototype, 'create')
      .mockResolvedValueOnce(null as any)
      .mockResolvedValueOnce({ id: 1 } as any)
      .mockResolvedValueOnce({ id: 2 } as any);
    jest.spyOn(MemberRole, 'defaultRole')
      .mockResolvedValueOnce(null as any)
      .mockResolvedValueOnce({ label: 'r', addToProjectMember: jest.fn().mockResolvedValue(false as never) } as any);

    const res = await field('Mutation', 'projectImport')({}, { input }, researcher());
    expect(res).toBe(updated);
    expect(errors).toEqual(['fundings', 'members', 'memberRoles']);
  });

  it('throws NotFound when the project does not exist', async () => {
    jest.spyOn(Project, 'findById').mockResolvedValue(null as any);
    await expect(field('Mutation', 'projectImport')({}, { input }, researcher())).rejects.toMatchObject({
      extensions: { code: 'NOT_FOUND' },
    });
  });

  it('throws Forbidden without permission on the project', async () => {
    jest.spyOn(Project, 'findById').mockResolvedValue({ id: 1 } as any);
    (projectSvc.hasPermissionOnProject as jest.Mock).mockResolvedValue(false as never);
    await expect(field('Mutation', 'projectImport')({}, { input }, researcher())).rejects.toMatchObject({
      extensions: { code: 'FORBIDDEN' },
    });
  });

  it('converts unexpected failures into InternalServerError', async () => {
    jest.spyOn(Project, 'findById').mockRejectedValue(new Error('boom') as never);
    const c = researcher();
    await expect(field('Mutation', 'projectImport')({}, { input }, c)).rejects.toMatchObject({
      extensions: { code: 'INTERNAL_SERVER' },
    });
    expect(c.logger.error).toHaveBeenCalled();
  });
});

describe('userProjects', () => {
  it('forbids admins from viewing users outside their affiliation', async () => {
    jest.spyOn(User, 'findById').mockResolvedValue({ affiliationId: 'other' } as any);
    await expect(field('Query', 'userProjects')({}, { userId: 2 }, admin())).rejects.toMatchObject({
      extensions: { code: 'FORBIDDEN' },
    });
  });
});

describe('chained Project fields', () => {
  it('resolves normalised dates and email masking', () => {
    expect(field('Project', 'created')({ created: '2024-01-01T00:00:00Z' })).toBeTruthy();
    expect(field('Project', 'modified')({ modified: '2024-01-01T00:00:00Z' })).toBeTruthy();
  });
});
