import { jest } from '@jest/globals';

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

// Register config + logger mocks FIRST — before anything that transitively imports them
mockAppConfigs();
mockAppLogger();

jest.unstable_mockModule('../../context.js', () => ({
  buildContext: jest.fn(),
}));

// Dynamic imports AFTER all mocks are registered
const { buildMockContextWithToken } = await import('../../__mocks__/context.js');
const { logger } = await import('../../logger.js');
const { resolvers } = await import('../versionedSection.js');
const { Section } = await import('../../models/Section.js');
const { Tag } = await import('../../models/Tag.js');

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
    const findById = jest.spyOn(Section, 'findById').mockResolvedValue(section);

    const result = await chained.section({ sectionId: 12 }, {}, context);

    expect(result).toBe(section);
    expect(findById).toHaveBeenCalledWith(expect.any(String), context, 12);
  });
});
