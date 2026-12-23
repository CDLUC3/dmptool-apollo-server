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
const { VersionedSection } = await import('../../models/VersionedSection.js');
const { VersionedCustomSection } = await import('../../models/VersionedCustomSection.js');

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const query = resolvers.Query as any;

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

describe('Query.publishedSection', () => {
  it('throws an AuthenticationError without a token', async () => {
    await expect(
      query.publishedSection({}, { versionedSectionId: 1 }, { ...context, token: null }, {})
    ).rejects.toThrow('Unauthorized');
  });

  it('returns the versioned section', async () => {
    const versioned = new VersionedSection({ id: 1 });
    jest.spyOn(VersionedSection, 'findById').mockResolvedValue(versioned);

    expect(await query.publishedSection({}, { versionedSectionId: 1 }, context, {})).toBe(versioned);
  });
});

describe('Query.publishedCustomSection', () => {
  it('throws an AuthenticationError without a token', async () => {
    await expect(
      query.publishedCustomSection({}, { customSectionId: 1, planId: 2 }, { ...context, token: null }, {})
    ).rejects.toThrow('Unauthorized');
  });

  it('throws a ForbiddenError when the user has no affiliation', async () => {
    context.token = { ...context.token, affiliationId: null };

    await expect(
      query.publishedCustomSection({}, { customSectionId: 1, planId: 2 }, context, {})
    ).rejects.toThrow('Forbidden');
  });

  it('throws a NotFoundError when no custom section matches', async () => {
    context.token = { ...context.token, affiliationId: 'https://ror.org/abc' };
    jest.spyOn(VersionedCustomSection, 'findByPlanAndSectionId').mockResolvedValue(null);

    await expect(
      query.publishedCustomSection({}, { customSectionId: 1, planId: 2 }, context, {})
    ).rejects.toThrow('Custom section with ID 1 not found');
  });

  it('returns the custom section', async () => {
    context.token = { ...context.token, affiliationId: 'https://ror.org/abc' };
    const custom = { id: 4 } as InstanceType<typeof VersionedCustomSection>;
    jest.spyOn(VersionedCustomSection, 'findByPlanAndSectionId').mockResolvedValue(custom);

    expect(await query.publishedCustomSection({}, { customSectionId: 1, planId: 2 }, context, {})).toBe(custom);
  });
});
