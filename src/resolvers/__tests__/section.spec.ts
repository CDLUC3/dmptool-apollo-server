/* eslint-disable @typescript-eslint/no-explicit-any */
import { jest } from '@jest/globals';

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();

const mockHasPermissionOnSection = jest.fn<(...args: any[]) => Promise<boolean>>();
const mockFindSectionRemoveConflicts = jest.fn<(...args: any[]) => Promise<any[]>>();
const actualSectionService = await import('../../services/sectionService.js');
jest.unstable_mockModule('../../services/sectionService.js', () => ({
  ...actualSectionService,
  hasPermissionOnSection: mockHasPermissionOnSection,
  findSectionRemoveConflicts: mockFindSectionRemoveConflicts,
}));

const { buildMockContextWithToken } = await import('../../__mocks__/context.js');
const { logger } = await import('../../logger.js');
const { resolvers } = await import('../section.js');
const { Section } = await import('../../models/Section.js');
const { Template } = await import('../../models/Template.js');

const query = resolvers.Query as any;
const mutation = resolvers.Mutation as any;

let context: any;
let anonContext: any;

const asRole = (role: string) => {
  context.token = { ...context.token, role, affiliationId: 'https://ror.org/abc' };
};

beforeEach(async () => {
  jest.restoreAllMocks();
  mockHasPermissionOnSection.mockReset();
  context = await buildMockContextWithToken(logger);
  anonContext = { ...context, token: null };
  asRole('ADMIN');
});

describe('Query.sections and Query.section', () => {
  it('sections throws an AuthenticationError without a token', async () => {
    await expect(query.sections({}, { templateId: 1 }, anonContext, {})).rejects.toThrow('Unauthorized');
  });

  it('sections returns the sections of the template', async () => {
    const sections = [new Section({ id: 1, name: 'one' })];
    const find = jest.spyOn(Section, 'findByTemplateId').mockResolvedValue(sections);

    const result = await query.sections({}, { templateId: 4 }, context, {});

    expect(result).toBe(sections);
    expect(find).toHaveBeenCalledWith('sections resolver', context, 4);
  });

  it('section throws an AuthenticationError without a token', async () => {
    await expect(query.section({}, { sectionId: 1 }, anonContext, {})).rejects.toThrow('Unauthorized');
  });

  it('section returns the section', async () => {
    const section = new Section({ id: 3, name: 'three' });
    jest.spyOn(Section, 'findById').mockResolvedValue(section);

    expect(await query.section({}, { sectionId: 3 }, context, {})).toBe(section);
  });

  it('section surfaces unexpected errors as an InternalServerError', async () => {
    jest.spyOn(Section, 'findById').mockRejectedValue(new Error('boom'));

    await expect(query.section({}, { sectionId: 3 }, context, {})).rejects.toThrow('Something went wrong');
  });
});

describe('section mutations authorization', () => {
  const calls: [string, any][] = [
    ['addSection', { input: { templateId: 1, name: 'x' } }],
    ['updateSection', { input: { sectionId: 1, name: 'x' } }],
    ['updateSectionDisplayOrder', { sectionId: 1, newDisplayOrder: 2 }],
    ['removeSection', { sectionId: 1 }],
  ];

  it.each(calls)('%s throws an AuthenticationError without a token', async (name, args) => {
    await expect(mutation[name]({}, args, anonContext, {})).rejects.toThrow('Unauthorized');
  });

  it.each(calls)('%s throws a ForbiddenError for a non-admin', async (name, args) => {
    asRole('RESEARCHER');
    await expect(mutation[name]({}, args, context, {})).rejects.toThrow('Forbidden');
  });

  it.each(calls)('%s throws a ForbiddenError for an admin without permission on the template', async (name, args) => {
    jest.spyOn(Section, 'findById').mockResolvedValue(new Section({ id: 1, templateId: 1, displayOrder: 1 }));
    mockHasPermissionOnSection.mockResolvedValue(false);

    await expect(mutation[name]({}, args, context, {})).rejects.toThrow('Forbidden');
  });
});

describe('Mutation.removeSection', () => {
  it('deletes the section and marks the template as dirty', async () => {
    const sectionData = new Section({ id: 8, templateId: 2, name: 'gone' });
    jest.spyOn(Section, 'findById').mockResolvedValue(sectionData);
    mockHasPermissionOnSection.mockResolvedValue(true);
    jest.spyOn(Section.prototype, 'delete').mockResolvedValue(sectionData);
    const markDirty = jest.spyOn(Template, 'markTemplateAsDirty').mockResolvedValue(undefined);
    mockFindSectionRemoveConflicts.mockResolvedValue([]);

    const result = await mutation.removeSection({}, { sectionId: 8 }, context, {});

    expect(result.hasErrors()).toBe(false);
    expect(markDirty).toHaveBeenCalledWith('Section resolver - removeSection', context, 2);
  });

  it('throws a NotFoundError when the section does not exist', async () => {
    jest.spyOn(Section, 'findById').mockResolvedValue(null);

    await expect(mutation.removeSection({}, { sectionId: 8 }, context, {})).rejects.toThrow('Section not found');
  });
});
