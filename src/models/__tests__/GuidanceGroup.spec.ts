import { jest } from '@jest/globals';
import casual from "casual";

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

// Register config + logger mocks FIRST — before anything that transitively imports them
mockAppConfigs();
mockAppLogger();

jest.unstable_mockModule('../../context.js', () => ({
  buildContext: jest.fn(),
}));

// Dynamic imports AFTER all mocks are registered
const { GuidanceGroup } = await import("../GuidanceGroup.js");
const { VersionedGuidanceGroup } = await import("../VersionedGuidanceGroup.js");
const { buildMockContextWithToken } = await import('../../__mocks__/context.js');
const { logger } = await import('../../logger.js');

describe('GuidanceGroup', () => {
  let guidanceGroup;
  const guidanceGroupData = {
    affiliationId: 'https://ror.org/123456',
    name: 'Test Guidance Group',
    description: 'This is a test guidance group',
    bestPractice: false,
    optionalSubset: false,
  }

  beforeEach(() => {
    guidanceGroup = new GuidanceGroup(guidanceGroupData);
  });

  it('should initialize options as expected', () => {
    expect(guidanceGroup.id).toBeFalsy();
    expect(guidanceGroup.affiliationId).toEqual(guidanceGroupData.affiliationId);
    expect(guidanceGroup.name).toEqual(guidanceGroupData.name);
    expect(guidanceGroup.description).toEqual(guidanceGroupData.description);
    expect(guidanceGroup.bestPractice).toEqual(guidanceGroupData.bestPractice);
    expect(guidanceGroup.optionalSubset).toEqual(guidanceGroupData.optionalSubset);
    expect(guidanceGroup.isDirty).toBe(false);
    expect(guidanceGroup.created).toBeTruthy();
    expect(guidanceGroup.modified).toBeTruthy();
    expect(guidanceGroup.errors).toEqual({});
  });

  it('should return true when calling isValid with required fields', async () => {
    expect(await guidanceGroup.isValid()).toBe(true);
  });

  it('should return false when calling isValid without a name field', async () => {
    guidanceGroup.name = null;
    expect(await guidanceGroup.isValid()).toBe(false);
    expect(Object.keys(guidanceGroup.errors).length).toBe(1);
    expect(guidanceGroup.errors['name']).toBeTruthy();
  });

  it('should return false when calling isValid without an affiliationId field', async () => {
    guidanceGroup.affiliationId = null;
    expect(await guidanceGroup.isValid()).toBe(false);
    expect(Object.keys(guidanceGroup.errors).length).toBe(1);
    expect(guidanceGroup.errors['affiliationId']).toBeTruthy();
  });

  it('should default optionalSubset to false when not provided', () => {
    const newGuidanceGroup = new GuidanceGroup({
      affiliationId: 'https://ror.org/123456',
      name: 'Test Group',
      bestPractice: true,
    });
    expect(newGuidanceGroup.optionalSubset).toBe(false);
  });

  it('should set optionalSubset to true when provided', () => {
    const newGuidanceGroup = new GuidanceGroup({
      affiliationId: 'https://ror.org/123456',
      name: 'Test Group',
      bestPractice: true,
      optionalSubset: true,
    });
    expect(newGuidanceGroup.optionalSubset).toBe(true);
  });
});

describe('GuidanceGroup.findByAffiliationId', () => {
  const originalQuery = GuidanceGroup.query;

  let localQuery;
  let context;
  let guidanceGroup;

  beforeEach(async () => {
    jest.resetAllMocks();

    localQuery = jest.fn();
    (GuidanceGroup.query as jest.Mock) = localQuery;

    context = await buildMockContextWithToken(logger);

    guidanceGroup = new GuidanceGroup({
      id: casual.integer(1, 9),
      createdById: casual.integer(1, 999),
      affiliationId: 'https://ror.org/123456',
      name: casual.sentence,
    })
  });

  afterEach(() => {
    jest.clearAllMocks();
    GuidanceGroup.query = originalQuery;
  });

  it('should call query with correct params and return the guidance groups', async () => {
    localQuery.mockResolvedValueOnce([guidanceGroup]);
    const result = await GuidanceGroup.findByAffiliationId('GuidanceGroup query', context, guidanceGroup.affiliationId);
    const expectedSql = 'SELECT * FROM guidanceGroups WHERE affiliationId = ? ORDER BY name ASC';
    expect(localQuery).toHaveBeenCalledTimes(1);
    expect(localQuery).toHaveBeenCalledWith(context, expectedSql, [guidanceGroup.affiliationId], 'GuidanceGroup query');
    expect(result.length).toBe(1);
    expect(result[0].id).toEqual(guidanceGroup.id);
  });

  it('should return an empty array if no records are found', async () => {
    localQuery.mockResolvedValueOnce([]);
    const result = await GuidanceGroup.findByAffiliationId('GuidanceGroup query', context, 'https://ror.org/nonexistent');
    expect(localQuery).toHaveBeenCalledTimes(1);
    expect(result.length).toBe(0);
  });
});

describe('GuidanceGroup.findById', () => {
  const originalQuery = GuidanceGroup.query;

  let localQuery;
  let context;
  let guidanceGroup;

  beforeEach(async () => {
    jest.resetAllMocks();

    localQuery = jest.fn();
    (GuidanceGroup.query as jest.Mock) = localQuery;

    context = await buildMockContextWithToken(logger);

    guidanceGroup = new GuidanceGroup({
      id: casual.integer(1, 9),
      createdById: casual.integer(1, 999),
      affiliationId: 'https://ror.org/123456',
      name: casual.sentence,
    })
  });

  afterEach(() => {
    jest.clearAllMocks();
    GuidanceGroup.query = originalQuery;
  });

  it('should call query with correct params and return the guidance group', async () => {
    localQuery.mockResolvedValueOnce([guidanceGroup]);
    const result = await GuidanceGroup.findById('GuidanceGroup query', context, guidanceGroup.id);
    const expectedSql = 'SELECT * FROM guidanceGroups WHERE id = ?';
    expect(localQuery).toHaveBeenCalledTimes(1);
    expect(localQuery).toHaveBeenCalledWith(context, expectedSql, [guidanceGroup.id.toString()], 'GuidanceGroup query');
    expect(result.id).toEqual(guidanceGroup.id);
  });

  it('should return null if no record is found', async () => {
    localQuery.mockResolvedValueOnce([]);
    const result = await GuidanceGroup.findById('GuidanceGroup query', context, 999);
    expect(localQuery).toHaveBeenCalledTimes(1);
    expect(result).toBeNull();
  });
});

describe('GuidanceGroup.delete', () => {
  let context;
  let guidanceGroup;

  beforeEach(async () => {
    jest.restoreAllMocks();
    context = await buildMockContextWithToken(logger);
    guidanceGroup = new GuidanceGroup({ id: 7, affiliationId: 'https://ror.org/123456', name: 'Example guidance' });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // The published copies are kept when the group is deleted, so they are taken out of use first
  it('makes the published copies inactive, then deletes the group', async () => {
    jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(guidanceGroup);
    const deactivate = jest.spyOn(VersionedGuidanceGroup, 'deactivateAll').mockResolvedValue(true);
    const deleteQuery = jest.spyOn(GuidanceGroup, 'delete').mockResolvedValue(true);

    const result = await guidanceGroup.delete(context);

    expect(result).toBe(guidanceGroup);
    expect(deactivate).toHaveBeenCalledWith('GuidanceGroup.delete', context, 7);
    expect(deactivate.mock.invocationCallOrder[0]).toBeLessThan(deleteQuery.mock.invocationCallOrder[0]);
  });

  it('returns null when the delete fails', async () => {
    jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(guidanceGroup);
    jest.spyOn(VersionedGuidanceGroup, 'deactivateAll').mockResolvedValue(true);
    jest.spyOn(GuidanceGroup, 'delete').mockResolvedValue(false);

    expect(await guidanceGroup.delete(context)).toBeNull();
  });

  it('does not delete when the published copies can\'t be taken out of use', async () => {
    jest.spyOn(GuidanceGroup, 'findById').mockResolvedValue(guidanceGroup);
    jest.spyOn(VersionedGuidanceGroup, 'deactivateAll').mockResolvedValue(false);
    const deleteQuery = jest.spyOn(GuidanceGroup, 'delete').mockResolvedValue(true);

    expect(await guidanceGroup.delete(context)).toBeNull();
    expect(deleteQuery).not.toHaveBeenCalled();
  });

  it('does nothing for a group that was never saved', async () => {
    const deactivate = jest.spyOn(VersionedGuidanceGroup, 'deactivateAll').mockResolvedValue(true);
    const deleteQuery = jest.spyOn(GuidanceGroup, 'delete').mockResolvedValue(true);

    expect(await new GuidanceGroup({ name: 'Example guidance' }).delete(context)).toBeNull();
    expect(deactivate).not.toHaveBeenCalled();
    expect(deleteQuery).not.toHaveBeenCalled();
  });
});
