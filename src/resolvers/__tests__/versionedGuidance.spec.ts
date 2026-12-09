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
const { resolvers } = await import('../versionedGuidance.js');
const { GuidanceGroup } = await import('../../models/GuidanceGroup.js');

// The chained resolvers, called directly with the parent they are given
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const chained = resolvers.VersionedGuidanceGroup as any;

let context;

beforeEach(async () => {
  jest.restoreAllMocks();
  context = await buildMockContextWithToken(logger);
});

describe('VersionedGuidanceGroup chained resolvers', () => {
  // A published group whose editable group has since been deleted keeps a NULL guidanceGroupId
  it('guidanceGroup returns null when the published group has no editable group', async () => {
    const findById = jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(undefined);

    const result = await chained.guidanceGroup({ guidanceGroupId: null }, {}, context);

    expect(result).toBeNull();
    expect(findById).not.toHaveBeenCalled();
  });

  it('guidanceGroup looks up the editable group by its id', async () => {
    const group = new GuidanceGroup({ id: 12, name: 'Example guidance' });
    const findById = jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(group);

    const result = await chained.guidanceGroup({ guidanceGroupId: 12 }, {}, context);

    expect(result).toBe(group);
    expect(findById).toHaveBeenCalledWith(expect.any(String), context, 12);
  });
});
