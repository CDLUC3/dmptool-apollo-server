import { MyContext } from "../context.js";
import { GraphQLResolveInfo } from "graphql/index.js";
import { JwtPayload } from "jsonwebtoken";

export interface JWTAccessToken extends JwtPayload {
  jti: string,
  id?: number,
  email?: string,
  givenName?: string,
  surName?: string,
  role?: string,
  affiliationId?: string,
  languageId?: string,
  tokenVersion?: number,
  client_id?: string // service client id when token was generated for REST API
}

export type AuthenticatedResolverType<TResult, TArgs = Record<string, unknown>, TParent = Record<string, unknown>> = (
  parent: TParent,
  args: TArgs,
  context: MyContext,
  info: GraphQLResolveInfo
) => Promise<TResult>;

export interface SectionFilterOptions {
  bestPractice?: boolean;        // Only return records where bestPractice = 1 if present
}
export interface TemplateFilterOptions {
  bestPractice?: boolean;        // Only return records where bestPractice = 1 if present
  selectOwnerURIs?: string[];    // Only return records with the specified ownerURIs
}

export enum PaginationType {
  OFFSET = 'OFFSET', // Standard pagination using offsets (first, next, previous, last)
  CURSOR = 'CURSOR', // Cursor-based pagination (infinite scroll/load more)
}

export enum SortDirection {
  ASC = 'ASC',   // Ascending sort order
  DESC = 'DESC', // Descending sort order
}

// The options for a paginated query using offsets (useful when using: pages, next/previous buttons).
export interface PaginationOptionsForOffsets {
  type: PaginationType;           // Discriminator for offset-based pagination
  limit?: number;                 // The number of items to return (integer)
  offset?: number;                // Used for offset pagination for standard pagination (integer)
  countField?: string;            // The field to count for totalCount (string)
  sortField?: string;             // The field to sort by (string)
  sortDir?: string;               // The order to sort by (must be 'ASC' or 'DESC')
  availableSortFields?: string[]; // The available sort fields (string array)
}

// The options for a paginatated query using cursors (useful when using: infinite scroll / load more).
// Note that cursor-base pagination cannot support sort options!
export interface PaginationOptionsForCursors {
  type: PaginationType;           // Discriminator for cursor-based pagination
  limit?: number;                 // The number of items to return (integer)
  cursor?: string;                // Used for cursor-based pagination for endless scroll functionality (ISO string)
  cursorField?: string;           // The field to use for cursor-based pagination (string)
  countField?: string;            // The field to count for totalCount (string)
  sortField?: string;             // The field to sort by (string)
  sortDir?: string;               // The order to sort by (must be 'ASC' or 'DESC')
  availableSortFields?: string[]; // The available sort fields (string array)
}

export type PaginationOptions = PaginationOptionsForOffsets | PaginationOptionsForCursors;

// The results of a query that supports pagination.
export interface PaginatedQueryResults<T> {
  items: T[],
  limit: number,                  // The number of items returned
  nextCursor?: string,            // The cursor to use to retrieve the next page when using cursor based pagination
  currentOffset?: number,         // The current offset of the results when using offset based pagination
  totalCount: number | null,      // The total number of items in the result set (returned if requested)
  hasNextPage: boolean,           // Whether or not there is a next page
  hasPreviousPage?: boolean,      // Whether or not there is a previous page (offset based pagination only)
  availableSortFields?: string[], // The available sort fields (offset based pagination only)
}

export type TemplateQueryOptions = TemplateFilterOptions & PaginationOptions;

export type SectionQueryOptions = SectionFilterOptions & PaginationOptions;

// ORCID token information returned from the ORCID API.
export interface OrcidTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
  orcid: string;
}

export interface OrcidPerson {
  orcid: string,
  givenName?: string,
  surName?: string,
  email?: string,
  employment?: OrcidEmployment | null
}

export interface OrcidEmployment {
  name: string,
  url?: string,
  rorId?: string
}

// An ORCID work object used to attach DMPs to a user's ORCID record.
export interface OrcidSchemaWork {
  title: {
    title: { value: string };
    [key: string]: unknown
  };
  "short-description"?: string;
  url: { value: string };
  type: string;
  contributors: OrcidSchemaContributor[];
  "language-code": string;
  "country"?: { value: string };
  "publication-date": {
    "year": string;
    "month": string;
    "day": string;
  };
  "external-ids": {
    "external-id": {
      "external-id-type": string;
      "external-id-value": string;
      "external-id-relationship": string;
      [key: string]: unknown;
    }[];
  };
  [key: string]: unknown;
}

export interface OrcidSchemaContributor {
  contributor: {
    "contributor-orcid": {
      uri: string;
    }
    "credit-name": { value: string };
    "contributor-email": { value: string } | null;
    "contributor-attributes": {
      "contributor-sequence": string;
      "contributor-role": string;
    };
  }
}

export interface OrcidSchemaPerson {
  'created-date': { value: number },
  'last-modified-date': { value: number },
  'given-names'?: { value?: string },
  'family-name'?: { value?: string },
  'credit-name'?: { value?: string },
  source?: { value?: string },
  visibility: string,
  path: string
}

export interface OrcidSchemaEmail {
  email: string,
  verified: boolean,
  primary: boolean
}

export interface OrcidSchemaEmployment {
  'created-date': { value: number },
  'last-modified-date': { value: number },
  'department-name'?: string,
  'role-title'?: string,
  'start-date'?: { value: number },
  'end-date'?: { value: number },
  organization?: { name: string },
  url?: { value: string },
  'external-ids'?: { value: number }[],
  'display-index': string,
  visibility: string,
  path: string
}
