import { jest } from '@jest/globals';

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

// Register config + logger mocks FIRST — before anything that transitively imports them
mockAppConfigs();
mockAppLogger();

jest.unstable_mockModule('../../context.js', () => ({
  buildContext: jest.fn(),
}));
jest.unstable_mockModule('../../services/templateService.js', () => ({
  hasPermissionOnVersionedTemplate: jest.fn(async () => true),
  hasPermissionOnTemplate: jest.fn(async () => true),
}));
const actualPlanService = await import('../../services/planService.js');
jest.unstable_mockModule('../../services/planService.js', () => ({
  ...actualPlanService,
  getPlanAndCheckAuthorization: jest.fn(async () => ({ plan: { id: 1, versionedTemplateId: 10 }, project: { id: 2 } })),
}));

// Dynamic imports AFTER all mocks are registered
const { buildMockContextWithToken } = await import('../../__mocks__/context.js');
const { logger } = await import('../../logger.js');
const { resolvers } = await import('../versionedSection.js');
const { Section } = await import('../../models/Section.js');
const { Tag } = await import('../../models/Tag.js');
const { VersionedTemplate } = await import('../../models/VersionedTemplate.js');
const { Template } = await import('../../models/Template.js');

// The chained resolvers, called directly with the parent they are given
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const chained = resolvers.VersionedSection as any;

let context;

beforeEach(async () => {
  jest.restoreAllMocks();
  context = await buildMockContextWithToken(logger);
});

describe('VersionedSection chained resolvers', () => {
  // A published section whose editable section has since been deleted keeps a NULL sectionId
  it('section returns null when the published section has no editable section', async () => {
    const findById = jest.spyOn(Section, 'findById').mockResolvedValue(undefined);

    const result = await chained.section({ sectionId: null }, {}, context);

    expect(result).toBeNull();
    expect(findById).not.toHaveBeenCalled();
  });

  it('tags returns an empty list when the published section has no editable section', async () => {
    const findBySectionId = jest.spyOn(Tag, 'findBySectionId').mockResolvedValue([]);

    const result = await chained.tags({ sectionId: null }, {}, context);

    expect(result).toEqual([]);
    expect(findBySectionId).not.toHaveBeenCalled();
  });

  it('section looks up the editable section by its id', async () => {
    const section = new Section({ id: 12, name: 'Data types' });
    jest.spyOn(VersionedTemplate, 'findById').mockResolvedValue({ templateId: 4 } as never);
    jest.spyOn(Template, 'findById').mockResolvedValue({ id: 4, ownerId: context.token.affiliationId } as never);
    const findById = jest.spyOn(Section, 'findById').mockResolvedValue(section);

    const result = await chained.section({ sectionId: 12, versionedTemplateId: 7 }, {}, context);

    expect(result).toBe(section);
    expect(findById).toHaveBeenCalledWith(expect.any(String), context, 12);
  });
});
