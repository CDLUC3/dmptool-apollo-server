import { formatISO9075 } from "date-fns";
import { generalConfig } from "../config/generalConfig.js";

export const ORCID_REGEX = /^(https?:\/\/)?(www\.|pub\.|api\.)?(sandbox\.)?(orcid\.org\/)?([0-9]{4}-[0-9]{4}-[0-9]{4}-[0-9]{3}[0-9X])$/;

/**
 * Formats an ORCID identifier to ensure it is in the correct format (https://orcid.org/0000-0000-0000-0000).
 *
 * @param orcidIn The ORCID identifier to format.
 * @return The formatted ORCID identifier, or null if the input is not a valid ORCID.
 */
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

/**
 * Convert a string to an integer, returning a fallback value if the string is
 * not a valid positive integer.
 *
 * @param value The string to convert to an integer.
 * @param fallback The fallback value to return if the string is not a valid positive integer.
 * @returns The integer value of the string, or the fallback value if the string is not valid.
 */
export const stringToInt = (value: string | undefined, fallback: number): number => {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isNaN(parsed) || parsed <= 0 ? fallback : parsed;
}

/**
 * Converts a string to an array using the specified delimiter. If the input is
 * not a string, returns the provided default response.
 *
 * @param array The input value to convert to an array.
 * @param delimiter The delimiter to use for splitting the string (default is a space).
 * @param defaultResponse The default response to return if the input is not a string (default is an empty array).
 * @returns An array of strings if the input is a string, or the default response if not.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function stringToArray(array: any, delimiter = ' ', defaultResponse: string[] = []): string[] {
  if (typeof array === 'string') {
    return array.split(delimiter).map((item) => item.trim());
  }
  return array || defaultResponse;
}

/**
 * Converts a string to an enum value, returning null if the string does not match
 * any value in the enum.
 *
 * @param enumType The enum type to convert the string to.
 * @param str The string to convert to an enum value.
 * @returns The corresponding enum value if the string matches, or null if not.
 */
// eslint-disable-next-line @typescript-eslint/consistent-indexed-object-style
export function stringToEnumValue<T extends { [key: string]: string }>(
  enumType: T,
  str: string
): T[keyof T] | null {
  return Object.values(enumType).includes(str as T[keyof T]) ? (str as T[keyof T]) : null;
}

/**
 * Capitalizes the first letter of the given string.
 *
 * @param str The string to capitalize.
 * @returns The string with the first letter capitalized, or an empty string if the input is empty.
 */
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


/**
 * Strips known identifier base URLs from the given string, returning only the identifier portion.
 * This function normalizes the input string and compares it against known base URLs for DMP, ORCID, and ROR.
 * If a match is found, the base URL is removed and the remaining identifier is returned.
 * If no match is found, the original string is returned with leading slashes removed and whitespace trimmed.
 *
 * @param str The input string containing the identifier.
 * @returns The identifier portion of the string with known base URLs removed, or
 * the original string if no match is found.
 */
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

/**
 * Strips known Protocol and Domain portions of identifiers from the ORCID string.
 * Handles removal of http:// and https:// protocols by removing them from string and base URLs.
 *
 * @param str The input string containing the ORCID identifier.
 * @returns The ORCID identifier portion of the string with known base URLs removed, or
 * the original string if no match is found.
 */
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

/**
 * Checks if a given value is empty. A value is considered empty if it is null,
 * undefined, or an empty string (after trimming whitespace).
 *
 * @param value The value to check if it is empty.
 * @returns True if the value is empty, false otherwise.
 */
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
/**
 * Removes null and undefined values from a JSON string. This function parses the
 * input JSON string, filters out any null or undefined values, and returns a new
 * JSON string without those values. If the input is not a valid JSON string, an error is thrown.
 *
 * @param json The JSON string to process.
 * @returns A new JSON string with null and undefined values removed.
 * @throws An error if the input is not a valid JSON string.
 */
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

/**
 * Validates whether the given string is a date
 *
 * @param date The date string to validate.
 * @returns True if the date string is valid, false otherwise.
 */
export function validateDate(date: string): boolean {
  return date !== null && !isNaN(new Date(date).getTime());
}

/**
 * Validates whether the given string is an email
 *
 * @param email The email string to validate.
 * @returns True if the email string is valid, false otherwise.
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates whether the given string is a URL
 *
 * @param url The URL string to validate.
 * @returns True if the URL string is valid, false otherwise.
 */
export function validateURL(url: string): boolean {
  try {
    new URL(url);
  } catch {
    return false;
  }
  return true;
}

/**
 * Verifies that the given environment variable is defined.
 *
 * @param variable The name of the environment variable to check.
 * prints an error to the console if the variable is not defined.
 */
export function verifyCriticalEnvVariable(variable: string): void {
  if (process.env[variable] === undefined) {
    console.log(Error(`FATAL ERROR: No ${variable} defined in the environment!`));
  }
}

/**
 * Increments the numeric portion of a version string by 1. If the version string
 * does not contain a numeric portion, it is returned unchanged.
 *
 * @param version The version string to increment (e.g., "v1.2.3").
 * @return The incremented version string (e.g., "v1.2.4"), or the original string
 * if no numeric portion is found.
 */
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

/**
 * Returns the current date and time in ISO 9075 format (YYYY-MM-DD HH:MM:SS).
 *
 * @returns The current date and time as a string in ISO 9075 format.
 */
export function getCurrentDate(): string {
  return formatISO9075(new Date());
}

/**
 * Generates a random floating-point number within the specified range [min, max).
 *
 * @param min The minimum value (inclusive) of the range.
 * @param max The maximum value (exclusive) of the range.
 * @returns A random floating-point number within the specified range.
 */
export function randomFloatInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

/**
 * Generates a random hex code of the specified size.
 *
 * @param size The number of characters in the hex code.
 * @returns A random hex code of the specified size.
 */
export function randomHex(size: number): string {
  return [...Array(size)].map(() => Math.floor(Math.random() * 16).toString(16)).join('');
}

/**
 * Generates a random integer within the specified range [min, max).
 *
 * @param min The minimum value (inclusive) of the range.
 * @param max The maximum value (exclusive) of the range.
 * @returns A random integer within the specified range.
 */
export function randomIntInRange(min: number, max: number): number {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min)) + min;
}

/**
 * Normalizes a date and time value.
 *
 * @param date The date and time value to normalize.
 * @returns The normalized date and time value, or null if the input is null or undefined.
 */
export function normaliseDateTime(date: string | null): string {
  try {
    return isNullOrUndefined(date) ? null : formatISO9075(new Date(date));
  } catch {
    // value wasn't a date so return null
    return null;
  }
}

/**
 * Normalizes a date value to the format YYYY-MM-DD. If the input is null or
 * undefined, returns null.
 *
 * @param date The date value to normalize.
 * @returns The normalized date value in YYYY-MM-DD format, or null if the
 * input is null or undefined.
 */
export function normaliseDate(date: string | null): string {
  // If its null or undefined return null
  if (date === null || date === undefined) {
    return null;
  }

  // Otherwise it's a string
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

/**
 * Strips the HTTP or HTTPS protocol from the beginning of a string. If the input
 * is null or undefined, returns null.
 *
 * @param input The string from which to strip the protocol.
 * @returns The string without the HTTP or HTTPS protocol, or null if the input is null or undefined.
 */
export function stripHttpProtocol(input: string | null) {
  if (isNullOrUndefined(input)) {
    return null;
  }
  return input.trim().replace(/^https?:\/\//, '');
}

/**
 * Normalizes the HTTP protocol of a string by ensuring it starts with "https://".
 *
 * @param input The string to normalize.
 * @returns The string with "https://" protocol, or null if the input is null or undefined.
 */
export function normaliseHttpProtocol(input: string | null) {
  if (isNullOrUndefined(input)) {
    return null;
  }
  return input.trim().replace(/^http:\/\//, 'https://');
}

/**
 * Reorders the display order of objects in a list based on the specified new
 * display order for a given object.
 *
 * @param objectBeingMovedId The ID of the object being moved to a new display order.
 * @param newDisplayOrder The new display order for the object being moved.
 * @param list The list of objects to reorder, each object must have an 'id' and
 * 'displayOrder' property.
 * @returns A new list of objects with updated display orders.
 */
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
