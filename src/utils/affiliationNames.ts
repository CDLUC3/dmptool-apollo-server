// The one place that builds an affiliation's domain, label and search name, used by both the
// Affiliation model and the ROR sync so they build them the same way. The sync labels with ROR's
// current first domain but doesn't update displayDomain, so the two can differ after ROR changes it.

// A canonical ROR ID: https, lower case, a leading 0 and 8 more characters
export const ROR_ID_PATTERN = /^https:\/\/ror\.org\/0[a-z0-9]{8}$/;

// The statuses that are shown in an affiliation's label
const LABELLED_STATUSES = ['inactive', 'withdrawn'];

/**
 * A domain trimmed, lower-cased and without a leading `www.`. Null when nothing is left.
 */
export function normalizeDomain(domain: string | null | undefined): string | null {
  return domain?.trim().toLowerCase().replace(/^www\./, '') || null;
}

/**
 * The host of a homepage URL, normalized like any domain. Null when the homepage is empty or not
 * a URL.
 */
export function affiliationDomain(homepage: string | null | undefined): string | null {
  const value = homepage?.trim();
  if (!value) return null;
  try {
    return normalizeDomain(new URL(value).hostname);
  } catch {
    return null;
  }
}

/**
 * The label shown for an affiliation: `Name (domain)`, `Name (domain, inactive|withdrawn)`,
 * `Name (withdrawn)` or just `Name`. The domain and status keep similar names apart, which the
 * unique `displayName` key relies on.
 */
export function affiliationLabel(name: string, domain: string | null, rorStatus: string | null): string {
  const suffix = [domain, LABELLED_STATUSES.includes(rorStatus) ? rorStatus : null].filter(Boolean).join(', ');
  return suffix ? `${name} (${suffix})` : name;
}

export interface AffiliationSearchNameParts {
  displayName?: string;
  name?: string;
  displayDomain?: string | null;
  homepage?: string | null;
  displayAbbreviation?: string | null;
  acronyms?: string[];
  aliases?: string[];
}

/**
 * The text that MySQL affiliation search matches against (`searchName LIKE ?`): the name, domain,
 * abbreviation, acronyms and aliases joined with ` | `, cut to fit the column.
 */
export function affiliationSearchName(a: AffiliationSearchNameParts): string {
  const parts = [
    a.displayName || a.name,
    a.displayDomain || affiliationDomain(a.homepage),
    a.displayAbbreviation,
    a.acronyms,
    a.aliases,
  ];
  return parts.flat().filter(Boolean).join(' | ').substring(0, 249);
}
