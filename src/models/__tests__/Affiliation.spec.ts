import { jest } from '@jest/globals';
import casual from 'casual';

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

// Register config + logger mocks FIRST — before anything that transitively imports them
mockAppConfigs();
mockAppLogger();

jest.unstable_mockModule('../../context.js', () => ({
  buildContext: jest.fn(),
}));

// Dynamic imports AFTER all mocks are registered
const { Affiliation, AffiliationSearch, PopularFunder } = await import('../Affiliation.js');
const { buildMockContextWithToken } = await import('../../__mocks__/context.js');
const { VersionedTemplate } = await import('../VersionedTemplate.js');
const { VersionedGuidanceGroup } = await import('../VersionedGuidanceGroup.js');
const { DMPHubConfig } = await import('../../config/dmpHubConfig.js');
const { generalConfig } = await import('../../config/generalConfig.js');
const { logger } = await import('../../logger.js');
const { PaginationType } = await import('../../types/general.js');

let context;

describe('Affiliation', () => {
  let affiliation;
  const affiliationData = {
    uri: 'https://ror.org/01234',
    active: true,
    provenance: 'ROR',
    name: 'University of Virginia',
    displayName: 'University of Virginia',
    displayAbbreviation: 'UVA',
    displayDomain: 'virginia.edu',
    searchName: 'University of Virginia | virginia.edu | UVA ',
    funder: 1,
    fundrefId: 1000001234,
    homepage: 'http://www.virginia.edu/',
    acronyms: ["UVA"],
    aliases: [],
    types: ["Education"],
    contactName: 'Data Management Consulting Group',
    contactEmail: 'admin@virginia.edu',
    ssoEntityId: 'entity:virginia.edu',
    feedbackEnabled: 1,
    feedbackMessage: '<p>Will response to your request within 48 hours</p>',
    feedbackEmails: ["admin@virginia.edu"],
    managed: 1,
    apiTarget: 'api/test',
  }
  beforeEach(() => {
    affiliation = new Affiliation(affiliationData);
  });

  it('should initialize options as expected', () => {
    expect(affiliation.uri).toEqual(affiliationData.uri);
    expect(affiliation.active).toEqual(affiliationData.active);
    expect(affiliation.provenance).toEqual(affiliationData.provenance);
    expect(affiliation.name).toEqual(affiliationData.name);
    expect(affiliation.displayName).toEqual(affiliationData.displayName);
    expect(affiliation.searchName).toEqual(affiliationData.searchName);
    expect(affiliation.funder).toEqual(affiliationData.funder);
    expect(affiliation.fundrefId).toEqual(affiliationData.fundrefId);
    expect(affiliation.homepage).toEqual(affiliationData.homepage);
    expect(affiliation.acronyms).toEqual(affiliationData.acronyms);
    expect(affiliation.aliases).toEqual(affiliationData.aliases);
    expect(affiliation.types).toEqual(affiliationData.types);
    expect(affiliation.contactName).toEqual(affiliationData.contactName);
    expect(affiliation.contactEmail).toEqual(affiliationData.contactEmail);
    expect(affiliation.ssoEntityId).toEqual(affiliationData.ssoEntityId);
    expect(affiliation.feedbackEnabled).toEqual(affiliationData.feedbackEnabled);
    expect(affiliation.feedbackMessage).toEqual(affiliationData.feedbackMessage);
    expect(affiliation.feedbackEmails).toEqual(affiliationData.feedbackEmails);
    expect(affiliation.managed).toEqual(affiliationData.managed);
    expect(affiliation.apiTarget).toEqual(affiliationData.apiTarget);
  });
});

describe('displayNameIsCustom', () => {
  test.each([
    [undefined, false],
    [0, false],
    [1, true],
    [true, true],
  ])('reads %p as %p', (value, expected) => {
    expect(new Affiliation({ displayNameIsCustom: value }).displayNameIsCustom).toBe(expected);
  });
});

describe('prepForSave', () => {
  it('derives the display domain and search name with the shared helpers', () => {
    const affiliation = new Affiliation({ displayName: 'Uni of X', homepage: 'https://www.Uni.edu/about', acronyms: ['UX'] });
    affiliation.prepForSave();

    expect(affiliation.displayDomain).toEqual('uni.edu');
    expect(affiliation.searchName).toEqual('Uni of X | uni.edu | UOX | UX');
  });

  it('sets the appropriate defaults', () => {
    const displayName = casual.company_name;
    const homepage = casual.url;
    const acronyms = [casual.letter, casual.word, undefined];
    const aliases = [casual.words(2), casual.word, null];
    const affiliation = new Affiliation({ displayName, homepage, acronyms, aliases });
    const domain = homepage.replace(/https?:\/\//, '').replace('/', '').toLowerCase().replace(/^www\./, '');
    affiliation.prepForSave();

    expect(affiliation.name).toEqual(displayName);
    expect(affiliation.homepage).toEqual(homepage);
    expect(affiliation.displayName).toEqual(displayName);
    expect(affiliation.searchName.includes(displayName)).toBe(true);
    expect(affiliation.searchName.includes(domain)).toBe(true);
    expect(affiliation.searchName.includes(aliases[0])).toBe(true);
    expect(affiliation.searchName.includes(aliases[1])).toBe(true);
    expect(affiliation.searchName.includes(acronyms[0])).toBe(true);
    expect(affiliation.searchName.includes(acronyms[1])).toBe(true);
    expect(affiliation.searchName.includes('undefined')).toBe(false);
    expect(affiliation.searchName.includes('null')).toBe(false);
    expect(affiliation.searchName.includes('||')).toBe(false);
    expect(affiliation.searchName.includes('| |')).toBe(false);
  });
});

describe('findById', () => {
  const originalQuery = Affiliation.query;

  let localQuery;
  let context;
  let affiliation;

  beforeEach(async () => {
    jest.clearAllMocks();

    context = await buildMockContextWithToken(logger);

    affiliation = new Affiliation({
      id: casual.integer(1, 9),
      createdById: casual.integer(1, 999),
      displayName: casual.sentence,
      displayAbbreviation: casual.word,
      ownerId: casual.url,
    })

    localQuery = jest.fn();
    (Affiliation.query as unknown as jest.Mock) = localQuery;
  });

  afterEach(() => {
    jest.resetAllMocks();
    Affiliation.query = originalQuery;
  });

  it('should return the Affiliation when findById gets a result', async () => {
    localQuery.mockResolvedValueOnce([affiliation]);

    const id = affiliation.id;
    const result = await Affiliation.findById('Test', context, affiliation.id);
    const expectedSql = 'SELECT * FROM affiliations WHERE id = ?';
    expect(localQuery).toHaveBeenCalledTimes(1);
    expect(localQuery).toHaveBeenLastCalledWith(context, expectedSql, [id.toString()], 'Test');
    expect(result).toEqual(affiliation);
  });

  it('should return null when findById has no results', async () => {
    localQuery.mockResolvedValueOnce([]);

    const result = await Affiliation.findById('Test', context, affiliation.id);
    expect(result).toEqual(null);
  });
});


describe('findAllParticipating', () => {
  const originalQuery = Affiliation.query;

  let localQuery;
  let context;
  let managed;

  beforeEach(async () => {
    jest.clearAllMocks();

    context = await buildMockContextWithToken(logger);

    managed = new Affiliation({
      id: casual.integer(1, 9),
      createdById: casual.integer(1, 999),
      displayName: casual.sentence,
      displayAbbreviation: casual.word,
      ownerId: casual.url,
      managed: 1
    });

    localQuery = jest.fn();
    (Affiliation.query as unknown as jest.Mock) = localQuery;
  });

  afterEach(() => {
    jest.resetAllMocks();
    Affiliation.query = originalQuery;
  });

  it('should return the Affiliation when findAllParticipating gets a result', async () => {
    localQuery.mockResolvedValueOnce([managed]);

    const result = await Affiliation.findAllParticipating('Test', context);
    const expectedSql = 'SELECT * FROM affiliations WHERE managed = 1 ORDER BY displayName ASC';
    expect(localQuery).toHaveBeenCalledTimes(1);
    expect(localQuery).toHaveBeenLastCalledWith(context, expectedSql, [], 'Test');
    expect(result).toEqual([managed]);
  });

  it('should return an empty array when findAllParticipating has no results', async () => {
    localQuery.mockResolvedValueOnce([]);

    const result = await Affiliation.findAllParticipating('Test', context);
    expect(result).toEqual([]);
  });
});

describe('create', () => {
  const originalInsert = Affiliation.insert;
  const originalFindById = Affiliation.findById;
  const originalFindByURI = Affiliation.findByURI;
  const originalFindByName = Affiliation.findByName;

  let insertQuery: jest.Mock<() => Promise<number>>;
  let affiliation;

  beforeEach(async () => {
    jest.resetAllMocks();

    context = await buildMockContextWithToken(logger);

    insertQuery = jest.fn<() => Promise<number>>();
    (Affiliation.insert as unknown as jest.Mock) = insertQuery;



    affiliation = new Affiliation({
      uri: 'https://ror.org/01234',
      active: true,
      provenance: 'ROR',
      name: 'University of Virginia',
      displayName: 'University of Virginia',
      displayAbbreviation: 'UVA',
      displayDomain: 'virginia.edu',
      searchName: 'University of Virginia | virginia.edu | UVA ',
      funder: 1,
      fundrefId: 1000001234,
      homepage: 'http://www.virginia.edu/',
      acronyms: ["UVA"],
      aliases: [],
      types: ["Education"],
      contactName: 'Data Management Consulting Group',
      contactEmail: 'admin@virginia.edu',
      ssoEntityId: 'entity:virginia.edu',
      feedbackEnabled: 1,
      feedbackMessage: '<p>Will response to your request within 48 hours</p>',
      feedbackEmails: ["admin@virginia.edu"],
      managed: 1,
    })
  });

  afterEach(() => {
    jest.clearAllMocks();
    Affiliation.insert = originalInsert;
    Affiliation.findById = originalFindById;
    Affiliation.findByURI = originalFindByURI;
    Affiliation.findByName = originalFindByName;
  });

  it('should return the newly added Affiliation', async () => {
    const mockFindByURI = jest.fn<() => Promise<InstanceType<typeof Affiliation> | null>>();
    (Affiliation.findByURI as unknown as jest.Mock) = mockFindByURI;
    mockFindByURI.mockResolvedValue(null);

    const mockFindById = jest.fn<() => Promise<InstanceType<typeof Affiliation> | null>>();
    (Affiliation.findById as unknown as jest.Mock) = mockFindById;
    mockFindById.mockResolvedValueOnce(affiliation);

    const mockFindByName = jest.fn<() => Promise<InstanceType<typeof Affiliation> | null>>();
    (Affiliation.findByName as unknown as jest.Mock) = mockFindByName;
    mockFindByName.mockResolvedValueOnce(null);

    const result = await affiliation.create(context);
    expect(mockFindByURI).toHaveBeenCalledTimes(1);
    expect(mockFindById).toHaveBeenCalledTimes(1);
    expect(insertQuery).toHaveBeenCalledTimes(1);
    expect(Object.keys(result.errors).length).toBe(0);
  });

  it('should add an error if affiliation already exists', async () => {
    const mockFindByURI = jest.fn<() => Promise<InstanceType<typeof Affiliation> | null>>();
    (Affiliation.findByURI as unknown as jest.Mock) = mockFindByURI;
    mockFindByURI.mockResolvedValue(affiliation);

    const mockFindById = jest.fn<() => Promise<InstanceType<typeof Affiliation> | null>>();
    (Affiliation.findById as unknown as jest.Mock) = mockFindById;
    mockFindById.mockResolvedValueOnce(affiliation);

    await affiliation.create(context);
    expect(affiliation.errors['general']).toBeTruthy();
  });

  test.each([
    ['the generated label', 'https://ror.org/03yrm5c26', 'University of Virginia (virginia.edu)', false],
    ['a label of its own', 'https://ror.org/03yrm5c26', '  UVA Library  ', true],
    ['just the name, while it has a domain', 'https://ror.org/03yrm5c26', 'University of Virginia', true],
  ])('a ROR affiliation created with %s saves displayNameIsCustom %#', async (_case, uri, displayName, expected) => {
    Affiliation.findByURI = jest.fn<() => Promise<null>>().mockResolvedValue(null) as unknown as typeof Affiliation.findByURI;
    Affiliation.findByName = jest.fn<() => Promise<null>>().mockResolvedValue(null) as unknown as typeof Affiliation.findByName;
    Affiliation.findById = jest.fn<() => Promise<unknown>>().mockResolvedValue(affiliation) as unknown as typeof Affiliation.findById;
    affiliation.uri = uri;
    affiliation.displayName = displayName;
    jest.spyOn(affiliation, 'isValid').mockResolvedValue(true);

    await affiliation.create(context);

    expect(insertQuery).toHaveBeenCalledWith(context, 'affiliations', expect.objectContaining({ displayNameIsCustom: expected }), 'Affiliation.create');
  });

  it('never flags a label on an affiliation that is not from ROR', async () => {
    Affiliation.findByURI = jest.fn<() => Promise<null>>().mockResolvedValue(null) as unknown as typeof Affiliation.findByURI;
    Affiliation.findByName = jest.fn<() => Promise<null>>().mockResolvedValue(null) as unknown as typeof Affiliation.findByName;
    Affiliation.findById = jest.fn<() => Promise<unknown>>().mockResolvedValue(affiliation) as unknown as typeof Affiliation.findById;
    affiliation.uri = undefined;
    affiliation.displayName = 'Our Lab';
    jest.spyOn(affiliation, 'isValid').mockResolvedValue(true);

    await affiliation.create(context);

    expect(insertQuery).toHaveBeenCalledWith(context, 'affiliations', expect.objectContaining({ displayNameIsCustom: false }), 'Affiliation.create');
  });
});

describe('update', () => {
  const originalUpdate = Affiliation.update;
  const originalFindById = Affiliation.findById;
  let updateQuery: jest.Mock<() => Promise<InstanceType<typeof Affiliation>>>;
  let affiliation;

  beforeEach(async () => {
    jest.resetAllMocks();

    context = await buildMockContextWithToken(logger);

    affiliation = new Affiliation({
      id: casual.integer(1, 999),
      uri: 'https://ror.org/01234',
      active: true,
      provenance: 'ROR',
      name: 'University of Virginia',
      displayName: 'University of Virginia',
      displayAbbreviation: 'UVA',
      displayDomain: 'virginia.edu',
      searchName: 'University of Virginia | virginia.edu | UVA ',
      funder: 1,
      fundrefId: 1000001234,
      homepage: 'http://www.virginia.edu/',
      acronyms: ["UVA"],
      aliases: [],
      types: ["Education"],
      contactName: 'Data Management Consulting Group',
      contactEmail: 'admin@virginia.edu',
      ssoEntityId: 'entity:virginia.edu',
      feedbackEnabled: 1,
      feedbackMessage: '<p>Will response to your request within 48 hours</p>',
      feedbackEmails: ["admin@virginia.edu"],
      managed: 1,
      createdById: casual.integer(1, 999),
      modifiedById: casual.integer(1, 999),
    })
    updateQuery = jest.fn<() => Promise<InstanceType<typeof Affiliation>>>().mockResolvedValue(affiliation);
    (Affiliation.update as unknown as jest.Mock) = updateQuery;
  });

  afterEach(() => {
    jest.clearAllMocks();
    Affiliation.update = originalUpdate;
    Affiliation.findById = originalFindById;
  });

  it('should return Affiliation with no errors if affiliation is valid', async () => {
    const localValidator = jest.fn<() => Promise<boolean>>();
    (affiliation.isValid as jest.Mock) = localValidator;
    localValidator.mockResolvedValueOnce(true);
    const findByQuery = jest.fn<() => Promise<InstanceType<typeof Affiliation> | null>>().mockResolvedValue(affiliation);
    (Affiliation.findById as unknown as jest.Mock) = findByQuery;
    const result = await affiliation.update(context);
    expect(localValidator).toHaveBeenCalledTimes(1);
    expect(Object.keys(result.errors).length).toBe(0);
  });

  test.each([
    ['a changed display name', 'Old Name (old.edu)', false, '  New Name  ', true],
    ['the same display name (after trimming)', 'Same Name (same.edu)', false, ' Same Name (same.edu) ', false],
    ['an already custom name', 'Custom Name', true, 'Custom Name', true],
    ['an already custom name being changed again', 'Custom Name', true, 'Other Name', true],
  ])('saves displayNameIsCustom for %s', async (_case, storedName, storedCustom, newName, expected) => {
    const stored = new Affiliation({ ...affiliation, displayName: storedName, displayNameIsCustom: storedCustom });
    Affiliation.findById = jest.fn<() => Promise<unknown>>().mockResolvedValue(stored) as unknown as typeof Affiliation.findById;
    jest.spyOn(affiliation, 'isValid').mockResolvedValue(true);
    // Built from input, which never carries the flag
    affiliation.displayNameIsCustom = false;
    affiliation.displayName = newName;

    await affiliation.update(context);

    expect(updateQuery).toHaveBeenCalledWith(context, 'affiliations', expect.objectContaining({ displayNameIsCustom: expected }),
      'Affiliation.update', ['ssoEmailDomains']);
  });
});

describe('delete', () => {
  const originalDelete = Affiliation.delete;
  let deleteQuery;
  let hasPlans;
  let deactivateTemplates;
  let deactivateGuidance;
  let affiliation;

  beforeEach(async () => {
    jest.restoreAllMocks();

    context = await buildMockContextWithToken(logger);
    // No plans on its templates, and its versions can be taken out of use, unless a test says
    // otherwise
    hasPlans = jest.spyOn(VersionedTemplate, 'hasAssociatedPlansByOwner').mockResolvedValue(false);
    deactivateTemplates = jest.spyOn(VersionedTemplate, 'deactivateByOwner').mockResolvedValue(true);
    deactivateGuidance = jest.spyOn(VersionedGuidanceGroup, 'deactivateByAffiliationId').mockResolvedValue(true);

    affiliation = new Affiliation({
      id: casual.integer(1, 99),
      uri: 'http://test.com',
      createdById: casual.integer(1, 999),
      ownerId: casual.url,
      name: casual.sentence,
    });
    deleteQuery = jest.fn<() => Promise<boolean>>().mockResolvedValue(true);
    (Affiliation.delete as unknown as jest.Mock) = deleteQuery;
  });

  afterEach(() => {
    jest.restoreAllMocks();
    Affiliation.delete = originalDelete;
  });

  it('should return Affiliation if there is uri data', async () => {
    const result = await affiliation.delete(context);
    expect(result).toBe(affiliation);
    expect(Object.keys(result.errors).length).toBe(0);
  });

  // Deleting it deletes its templates, and plans keep the published version they were written on
  it('should refuse to delete an affiliation whose templates plans are written on', async () => {
    hasPlans.mockResolvedValue(true);

    const result = await affiliation.delete(context);

    expect(hasPlans).toHaveBeenCalledWith('Affiliation.delete', context, 'http://test.com');
    // The versions those plans use stay in use
    expect(deactivateTemplates).not.toHaveBeenCalled();
    expect(deactivateGuidance).not.toHaveBeenCalled();
    expect(deleteQuery).not.toHaveBeenCalled();
    expect(result.errors.general).toBe('Affiliation has templates that plans use');
  });

  // Its templates and guidance are deleted with it, and their published versions are kept
  it('should take its published templates and guidance out of use before it is deleted', async () => {
    await affiliation.delete(context);

    expect(deactivateTemplates).toHaveBeenCalledWith('Affiliation.delete', context, 'http://test.com');
    expect(deactivateGuidance).toHaveBeenCalledWith('Affiliation.delete', context, 'http://test.com');
    expect(deactivateTemplates.mock.invocationCallOrder[0]).toBeLessThan(deleteQuery.mock.invocationCallOrder[0]);
    expect(deactivateGuidance.mock.invocationCallOrder[0]).toBeLessThan(deleteQuery.mock.invocationCallOrder[0]);
    // The caller decides whether this runs in a transaction
    expect(context.dataSources.sqlDataSource.withTransaction).not.toHaveBeenCalled();
  });

  it('should throw and not delete when its versions can\'t be taken out of use', async () => {
    deactivateGuidance.mockResolvedValue(false);

    await expect(affiliation.delete(context)).rejects.toThrow('Affiliation was not deleted');
    expect(deleteQuery).not.toHaveBeenCalled();
  });

  it('should stop at the first step that fails', async () => {
    deactivateTemplates.mockResolvedValue(false);

    await expect(affiliation.delete(context)).rejects.toThrow('Affiliation was not deleted');
    expect(deactivateGuidance).not.toHaveBeenCalled();
    expect(deleteQuery).not.toHaveBeenCalled();
  });

  it('should throw when the delete fails', async () => {
    deleteQuery.mockResolvedValue(false);

    await expect(affiliation.delete(context)).rejects.toThrow('Affiliation was not deleted');
  });

  it('should return null if there is no uri data', async () => {
    affiliation = new Affiliation({
      id: casual.integer(1, 99),
      createdById: casual.integer(1, 999),
      ownerId: casual.url,
      name: casual.sentence,
    });

    expect(await affiliation.delete(context)).toBe(null);
  })
});

describe('findByURI', () => {
  const originalQuery = Affiliation.query;

  let localQuery;
  let context;
  let affiliation;

  beforeEach(async () => {
    jest.clearAllMocks();

    context = await buildMockContextWithToken(logger);

    affiliation = new Affiliation({
      id: casual.integer(1, 9),
      uri: 'http://test.com',
      createdById: casual.integer(1, 999),
      name: casual.sentence,
      ownerId: casual.url,
    })

    localQuery = jest.fn<() => Promise<InstanceType<typeof Affiliation> | null>>();
    (Affiliation.query as unknown as jest.Mock) = localQuery;
  });

  afterEach(() => {
    jest.resetAllMocks();
    Affiliation.query = originalQuery;
  });

  it('should return the Affiliation when findByURI gets a result', async () => {
    localQuery.mockResolvedValueOnce([affiliation]);

    const id = affiliation.uri;
    const result = await Affiliation.findByURI('Test', context, affiliation.uri);
    const expectedSql = 'SELECT * FROM affiliations WHERE uri = ?';
    expect(localQuery).toHaveBeenCalledTimes(1);
    expect(localQuery).toHaveBeenLastCalledWith(context, expectedSql, [id], 'Test')
    expect(result).toEqual(affiliation);
  });

  it('should return null when findByURI has no results', async () => {
    localQuery.mockResolvedValueOnce([]);

    const result = await Affiliation.findByURI('Test', context, affiliation.id);
    expect(result).toEqual(null);
  });
});

describe('findByName', () => {
  const originalQuery = Affiliation.query;

  let localQuery;
  let context;
  let affiliation;

  beforeEach(async () => {
    jest.clearAllMocks();

    context = await buildMockContextWithToken(logger);

    affiliation = new Affiliation({
      id: casual.integer(1, 9),
      createdById: casual.integer(1, 999),
      name: casual.sentence,
      ownerId: casual.url,
      ssoEntityId: casual.url
    })

    localQuery = jest.fn<() => Promise<InstanceType<typeof Affiliation> | null>>();
    (Affiliation.query as unknown as jest.Mock) = localQuery;
  });

  afterEach(() => {
    jest.resetAllMocks();
    Affiliation.query = originalQuery;
  });

  it('should return the Affiliation when findByName gets a result', async () => {
    localQuery.mockResolvedValueOnce([affiliation]);

    const result = await Affiliation.findByName('Test', context, affiliation.name);
    const expectedSql = 'SELECT * FROM affiliations WHERE TRIM(LOWER(name)) = ? OR TRIM(LOWER(displayName)) = ?';
    expect(localQuery).toHaveBeenCalledTimes(1);
    const vals = [affiliation.name.toLowerCase(), affiliation.name.toLowerCase()]
    expect(localQuery).toHaveBeenLastCalledWith(context, expectedSql, vals, 'Test');
    expect(result).toEqual(affiliation);
  });

  it('should return null when findByName has no results', async () => {
    localQuery.mockResolvedValueOnce([]);

    const result = await Affiliation.findByName('Test', context, affiliation.name);
    expect(result).toEqual(null);
  });

  it('should return the Affiliation when findByEntityId gets a result', async () => {
    localQuery.mockResolvedValueOnce([affiliation]);

    const result = await Affiliation.findByEntityId('Test', context, affiliation.ssoEntityId);
    const expectedSql = 'SELECT * FROM affiliations WHERE TRIM(LOWER(ssoEntityId)) = ?';
    expect(localQuery).toHaveBeenCalledTimes(1);
    expect(localQuery).toHaveBeenLastCalledWith(context, expectedSql, [affiliation.ssoEntityId.toLowerCase()], 'Test');
    expect(result).toEqual(affiliation);
  });

  it('should return null when findByEntityId has no results', async () => {
    localQuery.mockResolvedValueOnce([]);

    const result = await Affiliation.findByEntityId('Test', context, affiliation.ssoEntityId);
    expect(result).toEqual(null);
  });
});

describe('AffiliationSearch', () => {
  let affiliationSearch;

  const affiliationSearchData = new AffiliationSearch({
    id: casual.integer(1, 9),
    uri: 'https://ror.org/01234',
    displayName: 'University of Virginia (virginia.edu)',
    funder: 1,
    types: ["Education"],
    apiTarget: `${DMPHubConfig.dmpHubURL}/api/test`,
  });
  beforeEach(() => {
    affiliationSearch = new AffiliationSearch(affiliationSearchData);
  });

  it('should initialize AffiliationSerach options as expected', () => {
    expect(affiliationSearch.uri).toEqual(affiliationSearchData.uri);
    expect(affiliationSearch.id).toEqual(affiliationSearchData.id);
    expect(affiliationSearch.displayName).toEqual(affiliationSearchData.displayName);
    expect(affiliationSearch.funder).toEqual(affiliationSearchData.funder);
    expect(affiliationSearch.types).toEqual(affiliationSearchData.types);
    expect(affiliationSearch.apiTarget).toEqual(affiliationSearchData.apiTarget);
  });
});

describe('search', () => {
  const originalQuery = Affiliation.query;

  let localQuery;
  let context;
  let affiliationSearch;

  beforeEach(async () => {
    jest.resetAllMocks();

    localQuery = jest.fn();
    (Affiliation.queryWithOptimizedPagination as unknown as jest.Mock) = localQuery;

    context = await buildMockContextWithToken(logger);

    affiliationSearch = new AffiliationSearch({
      id: casual.integer(1, 9),
      createdById: casual.integer(1, 999),
      name: casual.sentence,
      ownerId: casual.url,
      apiTarget: casual.url,
    })
  });

  afterEach(() => {
    jest.clearAllMocks();
    Affiliation.query = originalQuery;
  });

  it('should call query with correct params and return the affiliation', async () => {
    localQuery.mockResolvedValueOnce([affiliationSearch]);
    const term = 'Test';
    const result = await AffiliationSearch.search('Test', context, term, true);
    const sql = 'SELECT a.* FROM affiliations a';
    const whereFilters = ['a.active = 1', '(LOWER(a.searchName) LIKE ?)', 'a.funder = 1'];
    const vals = [`%${term.toLowerCase().trim()}%`];
    const sortFields = ["a.displayName", "a.created"];
    const opts = {
      cursor: null,
      limit: generalConfig.defaultSearchLimit,
      sortField: 'a.displayName',
      sortDir: 'ASC',
      countField: 'a.id',
      cursorField: 'a.id',
      availableSortFields: sortFields,
    };
    expect(localQuery).toHaveBeenCalledTimes(1);
    const [callContext, selectionSql, selectionValues, hydrationSql, actualOptions] = localQuery.mock.calls[0];
    expect(callContext).toBe(context);
    expect(sql).toContain('FROM affiliations a');
    expect(selectionSql).toContain('FROM affiliations a');
    expect(whereFilters.every((filter: string) => selectionSql.includes(filter))).toBe(true);
    expect(selectionValues).toEqual(vals);
    expect(hydrationSql).toContain('a.id IN (/* PAGE_IDS */)');
    expect(actualOptions).toMatchObject(opts);
    expect(result).toEqual([affiliationSearch]);
  });

  it('should allow funderOnly to be false', async () => {
    localQuery.mockResolvedValueOnce([affiliationSearch]);
    const term = 'Test';
    const result = await AffiliationSearch.search('Test', context, term, false);
    const sql = 'SELECT a.* FROM affiliations a';
    const whereFilters = ['a.active = 1', '(LOWER(a.searchName) LIKE ?)'];
    const vals = [`%${term.toLowerCase().trim()}%`];
    const sortFields = ["a.displayName", "a.created"];
    const opts = {
      cursor: null,
      limit: generalConfig.defaultSearchLimit,
      sortField: 'a.displayName',
      sortDir: 'ASC',
      countField: 'a.id',
      cursorField: 'a.id',
      availableSortFields: sortFields,
    };
    expect(localQuery).toHaveBeenCalledTimes(1);
    const [callContext, selectionSql, selectionValues, hydrationSql, actualOptions] = localQuery.mock.calls[0];
    expect(callContext).toBe(context);
    expect(sql).toContain('FROM affiliations a');
    expect(selectionSql).toContain('FROM affiliations a');
    expect(whereFilters.every((filter: string) => selectionSql.includes(filter))).toBe(true);
    expect(selectionValues).toEqual(vals);
    expect(hydrationSql).toContain('a.id IN (/* PAGE_IDS */)');
    expect(actualOptions).toMatchObject(opts);
    expect(result).toEqual([affiliationSearch]);
  });

  it('should return an empty array if it finds no affiliation', async () => {
    localQuery.mockResolvedValueOnce([]);
    const result = await AffiliationSearch.search('Test', context, 'test', true);
    expect(result).toEqual([]);
  });
});

describe('PopularFunder', () => {
  let popularFunder;

  const popularFunderData = {
    id: casual.integer(1, 9),
    uri: 'https://ror.org/01234',
    displayName: 'University of Virginia (virginia.edu)',
    apiTarget: casual.url,
    nbrPlans: casual.integer(1, 999),
  }
  beforeEach(() => {
    popularFunder = new PopularFunder(popularFunderData);
  });

  it('should initialize options as expected', () => {
    expect(popularFunder.id).toEqual(popularFunderData.id);
    expect(popularFunder.uri).toEqual(popularFunderData.uri);
    expect(popularFunder.displayName).toEqual(popularFunderData.displayName);
    expect(popularFunder.apiTarget).toEqual(popularFunderData.apiTarget);
    expect(popularFunder.nbrPlans).toEqual(popularFunderData.nbrPlans);
  });
});

describe('top5', () => {
  it('should call query with correct params and return the popular funders', async () => {
    const context = await buildMockContextWithToken(logger);
    const localQuery = jest.fn<() => Promise<InstanceType<typeof PopularFunder>[]>>();
    (Affiliation.query as unknown as jest.Mock) = localQuery;

    const popularFunder = new PopularFunder({
      id: casual.integer(1, 9),
      uri: 'https://ror.org/01234',
      displayName: 'University of Virginia (virginia.edu)',
      apiTarget: casual.url,
      nbrPlans: casual.integer(1, 999),
    });

    localQuery.mockResolvedValueOnce([popularFunder]);
    const result = await PopularFunder.top5(context);
    const expectedSql = 'SELECT a.id, a.uri, a.displayName, a.apiTarget, COUNT(p.id) AS nbrPlans ' +
      'FROM affiliations a LEFT JOIN projectFundings pf ON pf.affiliationId = a.uri ' +
      'LEFT JOIN projects p ON p.id = pf.projectId WHERE a.active = 1 AND a.funder = 1 ' +
      'AND p.isTestProject = 0 AND p.created BETWEEN ? AND ? GROUP BY a.id, a.uri, ' +
      'a.displayName ORDER BY nbrPlans DESC LIMIT 5';
    // Get the date range for the past year
    const today = new Date();
    const lastYear = new Date();
    lastYear.setFullYear(today.getFullYear() - 1);
    const startDate = lastYear.toISOString().split('T')[0];
    const endDate = today.toISOString().split('T')[0];

    expect(localQuery).toHaveBeenCalledTimes(1);
    expect(localQuery).toHaveBeenLastCalledWith(
      context,
      expectedSql,
      [`${startDate} 00:00:00`, `${endDate} 23:59:59`],
      'PopularFunder.top5'
    );
    expect(result).toEqual([popularFunder]);
  });

  it('should return an empty array if it finds no popular funders', async () => {
    const context = await buildMockContextWithToken(logger);
    const localQuery = jest.fn<() => Promise<InstanceType<typeof PopularFunder>[]>>();
    (Affiliation.query as jest.Mock) = localQuery;

    localQuery.mockResolvedValueOnce([]);
    const result = await PopularFunder.top5(context);
    expect(result).toEqual([]);
  });

  it('should throw an error if the query fails', async () => {
    const context = await buildMockContextWithToken(logger);
    const localQuery = jest.fn<() => Promise<InstanceType<typeof PopularFunder>[]>>();
    (Affiliation.query as jest.Mock) = localQuery;

    localQuery.mockRejectedValueOnce(new Error('Query failed'));
    await expect(PopularFunder.top5(context)).rejects.toThrow('Query failed');
  });
});

describe('searchManagedWithPublishedGuidance', () => {
  let localQueryWithPagination;
  let context;
  let affiliationSearch;

  beforeEach(async () => {
    jest.resetAllMocks();

    localQueryWithPagination = jest.fn();
    (Affiliation.queryWithOptimizedPagination as jest.Mock) = localQueryWithPagination;

    context = await buildMockContextWithToken(logger);

    affiliationSearch = new AffiliationSearch({
      id: casual.integer(1, 9),
      uri: 'https://ror.org/01234',
      displayName: 'University of Virginia (virginia.edu)',
      managed: 1,
      apiTarget: casual.url,
    });
  });

  it('should call optimized pagination with correct params and return paginated results', async () => {
    const name = 'Virginia';
    const affiliationUris = ['https://ror.org/01234', 'https://ror.org/56789'];
    const options = { sortField: undefined, sortDir: undefined, type: PaginationType.OFFSET };
    const expectedOpts = expect.objectContaining({
      type: PaginationType.OFFSET,
      sortField: 'a.displayName',
      sortDir: 'ASC',
      availableSortFields: ['a.displayName', 'a.created'],
      countField: 'a.id',
    });
    localQueryWithPagination.mockResolvedValueOnce({ results: [affiliationSearch], totalCount: 1 });

    const result = await AffiliationSearch.searchManagedWithPublishedGuidance(
      'TestRef',
      context,
      name,
      affiliationUris,
      options
    );

    const expectedSql = 'SELECT a.* FROM affiliations a';
    const expectedWhere = [
      'a.active = 1',
      'a.managed = 1',
      'a.uri IN (?,?)',
      '(LOWER(a.searchName) LIKE ?)',
    ];
    const expectedGroupBy = '';
    const expectedVals = [...affiliationUris, `%${name.toLowerCase().trim()}%`];

    expect(localQueryWithPagination).toHaveBeenCalledTimes(1);
    const [callContext, selectionSql, selectionValues, hydrationSql, actualOptions, reference] = localQueryWithPagination.mock.calls[0];
    expect(callContext).toBe(context);
    expect(expectedSql).toContain('FROM affiliations a');
    expect(selectionSql).toContain('FROM affiliations a');
    expect(expectedWhere.every((filter: string) => selectionSql.includes(filter))).toBe(true);
    expect(selectionValues).toEqual(expectedVals);
    expect(hydrationSql).toContain('a.id IN (/* PAGE_IDS */)');
    expect(actualOptions).toMatchObject(expectedOpts);
    expect(reference).toBe('TestRef');
    expect(expectedGroupBy).toBe('');
    expect(result).toEqual({ results: [affiliationSearch], totalCount: 1 });
  });

  it('should handle no search term and no URI filter', async () => {
    localQueryWithPagination.mockResolvedValueOnce({ results: [], totalCount: 0 });

    const result = await AffiliationSearch.searchManagedWithPublishedGuidance(
      'TestRef',
      context,
      undefined, // name
      undefined, // affiliationUris
      { type: PaginationType.OFFSET }
    );

    const [, selectionSql, selectionValues, hydrationSql] = localQueryWithPagination.mock.calls[0];
    expect(selectionSql).toContain('FROM affiliations a');
    expect(selectionSql).toContain('a.active = 1');
    expect(selectionSql).toContain('a.managed = 1');
    expect(selectionValues).toEqual([]);
    expect(hydrationSql).toContain('a.id IN (/* PAGE_IDS */)');
    expect(result).toEqual({ results: [], totalCount: 0 });
  });

  it('should propagate errors from optimized pagination', async () => {
    localQueryWithPagination.mockRejectedValueOnce(new Error('Query failed'));
    await expect(
      AffiliationSearch.searchManagedWithPublishedGuidance('TestRef', context, 'foo', undefined, { type: PaginationType.OFFSET })
    ).rejects.toThrow('Query failed');
  });
});
