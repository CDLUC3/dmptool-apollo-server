import { formatISO9075 } from "date-fns";
import { generalConfig } from "../config/generalConfig.js";

export const ORCID_REGEX = /^(https?:\/\/)?(www\.|pub\.|api\.)?(sandbox\.)?(orcid\.org\/)?([0-9]{4}-[0-9]{4}-[0-9]{4}-[0-9]{3}[0-9X])$/;

// Ensure that the ORCID is in the correct format (https://orcid.org/0000-0000-0000-0000)
export function formatORCID(orcidIn: string): string {
  // If it is blank or already in the correct format, return it
  if (!valueIsEmpty(orcidIn) && (orcidIn.match(ORCID_REGEX) && orcidIn.startsWith('http'))) return normaliseHttpProtocol(orcidIn);

  // If it matches the ORCID format but didn't start with http then its just the id
  if (!valueIsEmpty(orcidIn) && orcidIn.match(ORCID_REGEX)) {
    return normaliseHttpProtocol(`${generalConfig.orcidBaseURL}${orcidIn.split('/').pop()}`);
  }

  // Otherwise it's not an ORCID
  return null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function stringToArray(array: any, delimiter = ' ', defaultResponse: string[] = []): string[] {
  if (typeof array === 'string') {
    return array.split(delimiter).map((item) => item.trim());
  }
  return array || defaultResponse;
}

// Convert a string to a value within an enum
// eslint-disable-next-line @typescript-eslint/consistent-indexed-object-style
export function stringToEnumValue<T extends { [key: string]: string }>(
  enumType: T,
  str: string
): T[keyof T] | null {
  return Object.values(enumType).includes(str as T[keyof T]) ? (str as T[keyof T]) : null;
}

// Capitalize the first letter of the string.
export function capitalizeFirstLetter(str: string): string {
  if (str) {
    const val = str.trim();

    if (val.length > 0) {
      return val.charAt(0).toUpperCase() + val.slice(1);
    }
    return val;
  }
  return '';
}


// Remove know Protocol and Domain portions of identifiers from the string
// Handles removal of http:// and https:// protocols by removing them from string and base URLs
export function stripIdentifierBaseURL(str: string): string {
  if (!str) return '';

  const normalisedStr = normaliseHttpProtocol(str);
  for (const baseUrl of [
    generalConfig.dmpIdBaseURL,
    generalConfig.orcidBaseURL,
    generalConfig.rorBaseURL,
  ]) {
    const normalisedBase = normaliseHttpProtocol(baseUrl);
    if (normalisedStr.startsWith(normalisedBase)) {
      return normalisedStr
        .slice(normalisedBase.length)
        .trim();
    }
  }

  return str
    .replace(/^\//, '') // Strip leading /
    .trim();
}

// Remove know Protocol and Domain portions of identifiers from the ORCID string
// Handles removal of http:// and https:// protocols by removing them from string and base URLs
export function stripORCIDIdentifierBaseURL(str: string): string {
  if (!str) return '';

  const ORCID_ID_REGEX = /\b\d{4}-\d{4}-\d{4}-\d{4}\b/;
  //Strip out just the ORCID ID if a full URL was provided
  const match = str.match(ORCID_ID_REGEX);
  return match ? match[0] : str;
}

// Verify that a string is a valid identifier
export function isNullOrUndefined(value: unknown): boolean {
  return value === null || value === undefined;
}

// Verify that a string is a valid identifier
export function valueIsEmpty(value: string | number | boolean): boolean {
  // Check if the value is null or undefined
  if (isNullOrUndefined(value)) {
    return true;
  }
  // Check if the value is a string
  if (typeof value === 'string') {
    return value.trim() === '';
  }

  return false;
}

// Parse the JSON string and handle null values
export function removeNullAndUndefinedFromJSON(json: string): string {
  try {
    const jsonString = typeof json === 'string' ? json : JSON.stringify(json);
    const parsedJSON = JSON.parse(jsonString, (_key, value) => {
      if (Array.isArray(value)) {
        // Filter out null values from arrays
        return value.filter(item => !isNullOrUndefined(item));
      } else {
        // Keep the value if it's not null or undefined{
        return isNullOrUndefined(value) ? undefined : value;
      }
    });
    return JSON.stringify(parsedJSON);
  } catch (e) {
    // eslint-disable-next-line preserve-caught-error
    throw new Error(`Invalid JSON format: ${e.message}`);
  }
}

// Date validation
export function validateDate(date: string): boolean {
  return date !== null && !isNaN(new Date(date).getTime());
}

// Email address validation
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// URL validation
export function validateURL(url: string): boolean {
  try {
    new URL(url);
  } catch {
    return false;
  }
  return true;
}

// Helper that will log and error and terminate the Node process if a critical env variable is missing.
export function verifyCriticalEnvVariable(variable: string): void {
  if (process.env[variable] === undefined) {
    console.log(Error(`FATAL ERROR: No ${variable} defined in the environment!`));
  }
}

// Increment a version number that is a string with a `v` prefix (e.g. v1)
export function incrementVersionNumber(version: string): string {
  // Extract the numeric part using a regular expression
  const match = version.match(/(\d+)$/);
  if (match) {
    // Extract the numeric part
    let numericPart = parseInt(match[0], 10);

    // Increment the numeric part
    numericPart += 1;

    // Replace the old numeric part with the new one
    return version.replace(/(\d+)$/, numericPart.toString());
  }
  // If no numeric part is found, return the original version string
  return version;
}

// Get current date and put it into format that is acceptable to mariaDB
export function getCurrentDate(): string {
  return formatISO9075(new Date());
}

// Generate a random floating point number within the specified range
export function randomFloatInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

// Generate a random hex code
export function randomHex(size: number): string {
  return [...Array(size)].map(() => Math.floor(Math.random() * 16).toString(16)).join('');
}

// Generate a random number within the specified range
export function randomIntInRange(min: number, max: number): number {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min)) + min;
}

// Normalises a date and time value
export function normaliseDateTime(date: string | null): string {
  try {
    return isNullOrUndefined(date) ? null : formatISO9075(new Date(date));
  } catch {
    // value wasn't a date so return null
    return null;
  }
}

// Normalises dates
export function normaliseDate(date: string | null): string {
  // If its null or undefined return null
  if (date === null || date === undefined) {
    return null;
  }

  // Otherwise its a string
  // Split into parts, convert to integers and only continue if 3 integer parts
  const parts = date
    .split("-")
    .map((p) => parseInt(p.trim(), 10))
    .filter((p) => Number.isInteger(p));
  if (parts.length !== 3) {
    return null;
  }

  // Convert to numbers
  return `${parts[0]}-${String(parts[1]).padStart(2, "0")}-${String(parts[2]).padStart(2, "0")}`;
}

export function stripHttpProtocol(input: string | null) {
  if (isNullOrUndefined(input)) {
    return null;
  }
  return input.trim().replace(/^https?:\/\//, '');
}

export function normaliseHttpProtocol(input: string | null) {
  if (isNullOrUndefined(input)) {
    return null;
  }
  return input.trim().replace(/^http:\/\//, 'https://');
}

// Reorder a list of objects that have a displayOrder property and an id property
export function reorderDisplayOrder<T extends { id?: number, displayOrder?: number }>(
  objectBeingMovedId: number,
  newDisplayOrder: number,
  list: T[],
): T[] {
  if (list.length === 0 || isNullOrUndefined(objectBeingMovedId) || isNullOrUndefined(newDisplayOrder)
    || isNullOrUndefined(list.find((o) => o.id === objectBeingMovedId))) {
    return list;
  }

  // Deep copy the list to avoid mutating the original
  const clonedList = list.map(obj => ({ ...obj }));

  const objectBeingMoved = clonedList.find((o) => o.id === objectBeingMovedId);
  if (!objectBeingMoved) return clonedList;

  // First remove the item we are moving and then sort the remaining sections by display order
  const ordered = clonedList.filter((obj) => obj.id !== objectBeingMovedId)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  // Splice the object being moved into the correct position
  const index = Math.max(0, Math.min(newDisplayOrder - 1, ordered.length));
  ordered.splice(index, 0, objectBeingMoved);

  // Update displayOrder values
  let displayOrder = 1;
  for (const obj of ordered) {
    obj.displayOrder = displayOrder++;
  }
  return ordered;
}

/**
 * Generates a unique string by appending an incremental suffix if the string
 * exists in the array. (e.g. "Test", "Test 1", "Test 2", etc.)
 *
 * @param newValue - The desired val (e.g., "Test")
 * @param existingValues - Array of current vals
 * @returns A unique val
 */
export const resolveNamingCollision = (
  newValue: string,
  existingValues: string[]
): string => {
  // If the title is already free, just return it
  if (!existingValues.includes(newValue)) return newValue;

  // Identify all values that match the pattern "Test" or "Test N"
  // This regex looks for the base value followed by an optional space and digits
  const escapedBase = newValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const valRegex = new RegExp(`^${escapedBase}(?: (\\d+))?$`);

  const existingNumbers: number[] = existingValues
    .map((value: string): number | null => {
      const match: RegExpMatchArray | null = value.match(valRegex);
      if (!match) return null;
      // match[1] is the number (e.g., "1" from "Test 1")
      // If it's just "Test", we treat it as 0
      return match[1] ? parseInt(match[1], 10) : 0;
    })
    .filter((n): n is number => n !== null);

  // Find the maximum existing number and add 1
  const maxNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) : 0;
  const nextNumber = maxNumber + 1;

  return `${newValue} ${nextNumber}`;
}

export const getFutureDate = (millisecondsInFuture: number): string => {
  const futureDate = new Date(Date.now() + millisecondsInFuture);
  return formatISO9075(futureDate);
};

/**
 * Build a SQL WHERE clause for a free-text search term. The term is split into words (on whitespace
 * and commas) and every word must match at least one of the fields. This lets "Jane Smith",
 * "Smith Jane" and "Smith, Jane" find a user whose givenName and surName are stored separately.
 *
 * @param term The search term entered by the user.
 * @param fields The SQL columns to match against (e.g. 'u.givenName'). These are inserted into the SQL
 * as is, so they must come from code and never from user input. The words are bound as parameters.
 * @param maxWords The maximum number of words to use, to keep the size of the query bounded.
 * @returns The clause and its values, or undefined if the term has no words, so that no filter is
 * applied and all records are returned.
 */
export function buildSearchTermFilter(
  term: string | null | undefined,
  fields: string[],
  maxWords = 5,
): { clause: string; values: string[] } | undefined {
  if (!Array.isArray(fields) || fields.length === 0) return undefined;

  const words: string[] = (term ?? '')
    .toLowerCase()
    .split(/[\s,]+/)
    .filter((word: string): boolean => word.length > 0)
    .slice(0, maxWords);
  if (words.length === 0) return undefined;

  const perWord = `(${fields.map((field: string): string => `LOWER(${field}) LIKE ?`).join(' OR ')})`;
  return {
    clause: `(${words.map((): string => perWord).join(' AND ')})`,
    values: words.flatMap((word: string): string[] => fields.map((): string => `%${word}%`)),
  };
}
