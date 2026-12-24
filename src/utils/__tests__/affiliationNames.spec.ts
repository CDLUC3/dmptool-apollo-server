import {
  affiliationDomain,
  affiliationLabel,
  affiliationSearchName,
  normalizeDomain,
  ROR_ID_PATTERN,
} from '../affiliationNames.js';

describe('normalizeDomain', () => {
  test.each([
    [' WWW.Uni.EDU ', 'uni.edu'],
    ['lab.example.org', 'lab.example.org'],
    ['www.', null],
    ['  ', null],
    [null, null],
    [undefined, null],
  ])('%p -> %p', (domain, expected) => {
    expect(normalizeDomain(domain)).toBe(expected);
  });
});

describe('affiliationDomain', () => {
  test.each([
    ['https://www.Uni.edu/x', 'uni.edu'],
    ['http://lab.example.org', 'lab.example.org'],
    ['  https://WWW.EXAMPLE.COM  ', 'example.com'],
    ['not a url', null],
    ['', null],
    [null, null],
    [undefined, null],
  ])('%p -> %p', (homepage, expected) => {
    expect(affiliationDomain(homepage)).toBe(expected);
  });
});

describe('affiliationLabel', () => {
  test.each([
    ['Uni', 'uni.edu', 'active', 'Uni (uni.edu)'],
    ['Uni', 'uni.edu', 'inactive', 'Uni (uni.edu, inactive)'],
    ['Uni', 'uni.edu', 'withdrawn', 'Uni (uni.edu, withdrawn)'],
    ['Uni', null, 'withdrawn', 'Uni (withdrawn)'],
    ['Uni', null, 'active', 'Uni'],
    ['Uni', null, null, 'Uni'],
    ['Uni', 'uni.edu', null, 'Uni (uni.edu)'],
  ])('(%p, %p, %p) -> %p', (name, domain, status, expected) => {
    expect(affiliationLabel(name, domain, status)).toBe(expected);
  });
});

describe('affiliationSearchName', () => {
  it('joins the display name, domain, abbreviation, acronyms and aliases with " | "', () => {
    expect(affiliationSearchName({
      displayName: 'University of Virginia',
      displayDomain: 'virginia.edu',
      displayAbbreviation: 'UVA',
      acronyms: ['UVa'],
      aliases: ['Mr Jefferson’s University'],
    })).toBe('University of Virginia | virginia.edu | UVA | UVa | Mr Jefferson’s University');
  });

  it('falls back to the name and the homepage domain, and drops empty parts', () => {
    expect(affiliationSearchName({
      name: 'Uni',
      homepage: 'https://www.uni.edu/',
      displayAbbreviation: null,
      acronyms: [null, ''],
      aliases: [undefined],
    })).toBe('Uni | uni.edu');
  });

  it('cuts the result to 249 characters', () => {
    expect(affiliationSearchName({ name: 'x'.repeat(300) })).toHaveLength(249);
  });
});

describe('ROR_ID_PATTERN', () => {
  test.each([
    ['https://ror.org/03yrm5c26', true],
    ['https://ror.org/13yrm5c26', false],
    ['http://ror.org/03yrm5c26', false],
    ['https://ror.org/03yrm5c2', false],
    ['https://ror.org/03YRM5C26', false],
  ])('%p -> %p', (id, ok) => {
    expect(ROR_ID_PATTERN.test(id)).toBe(ok);
  });
});
