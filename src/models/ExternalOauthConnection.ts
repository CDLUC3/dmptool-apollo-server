import crypto, { type DecipherGCM } from "node:crypto";
import { MySqlModel } from "./MySqlModel.js";
import { MyContext } from "../context.js";
import { OrcidConfig } from "../config/orcidConfig.js";
import { generalConfig } from "../config/generalConfig.js";

export enum ExternalOauthConnectionServiceEnum {
  ORCID = 'ORCID',
}

type KeyVersion = 'v1'; // Add additional versions by appending them like: `| 'v2'`;

/**
 * Represents an external OAuth connection for a user, such as ORCID or other
 * third-party services.
 *
 * Records are created via the Auth service but can be updated and revoked here.
 */
export class ExternalOauthConnection extends MySqlModel {
  public externalServiceName: ExternalOauthConnectionServiceEnum;
  public accessToken: string;
  public refreshToken?: string;
  public expiresAt: Date;
  public revokedAt?: Date;

  public static tableName = 'externalOauthConnections';

  /**
   * A mapping of key versions to their corresponding secrets used for encrypting and decrypting tokens.
   * This allows for key rotation and backward compatibility with previously encrypted tokens.
   * @private
   */
  private static secretsByVersion: Record<KeyVersion, string> = {
    v1: generalConfig.externalOauthSecret,
  }

  /**
   * The current key version used for encrypting and decrypting tokens. This is used to determine which
   * secret to use from the SECRETS_BY_VERSION mapping.
   * @private
   */
  private static CURRENT_KEY_VERSION: KeyVersion = 'v1';

  /**
   * Derives a 32-byte encryption key from the provided secret using the scrypt key derivation function.
   *
   * @returns A Buffer containing the derived encryption key.
   */
  private static deriveKey = (): Buffer => {
    const secret: string = this.secretsByVersion[this.CURRENT_KEY_VERSION];
    return crypto.scryptSync(secret, OrcidConfig.salt, 32);
  };

  /**
   * Decrypts an encrypted token using the provided secret and payload.
   *
   * @param payload The encrypted token payload in the format "iv:authTag:data".
   * @returns The decrypted token as a string.
   * @throws Error if the payload format is invalid or decryption fails.
   */
  private static decryptToken = (payload: string): string => {
    const [version, ivB64, tagB64, dataB64] = payload.split(':');
    if (!version || !ivB64 || !tagB64 || !dataB64) {
      throw new Error('Invalid encrypted token format');
    }

    const key: Buffer<ArrayBufferLike> = this.deriveKey();
    const iv: Buffer<ArrayBuffer> = Buffer.from(ivB64, 'base64');
    const authTag: Buffer<ArrayBuffer> = Buffer.from(tagB64, 'base64');
    const encrypted: Buffer<ArrayBuffer> = Buffer.from(dataB64, 'base64');

    const decipher: DecipherGCM = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);

    return decrypted.toString('utf8');
  }

  /**
   * Creates a new instance of the ExternalOauthConnection class.
   *
   * @param options - An object containing the properties of the external OAuth connection.
   */
  constructor(options) {
    super(options.id, options.created, options.createdById, options.modified, options.modifiedById, options.errors);

    this.externalServiceName = options.externalServiceName;
    this.accessToken = options.accessToken;
    this.refreshToken = options.refreshToken;
    this.expiresAt = options.expiresAt;
    this.revokedAt = options.revokedAt;
  }

  /**
   * Processes a record retrieved from the database by decrypting the access and refresh tokens.
   * This converts the encrypted tokens into a usable format for the application.
   *
   * @param record - The database record containing the encrypted tokens.
   * @returns An instance of ExternalOauthConnection with decrypted tokens.
   * @private
   */
  private static processRecord(record): ExternalOauthConnection {
    const accessToken: string = record?.accessToken ? this.decryptToken(record.accessToken) : undefined;
    const refreshToken: string = record?.refreshToken ? this.decryptToken(record.refreshToken) : undefined;

    return new ExternalOauthConnection({
      ...record,
      accessToken,
      refreshToken,
    });
  }

  /**
   * Checks if the access token has expired.
   *
   * @returns True if the access token has expired, false otherwise.
   */
  public hasExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  /**
   * Updates the access token, refresh token and its expiration date.
   *
   * @param context - The Apollo context object
   * @param reference - a string reference for logging purposes
   * @returns A promise that resolves to true if the update was successful, false otherwise.
   */
  public async updateTokens(
    context: MyContext,
    reference = 'ExternalOauthConnection.updateTokens',
  ): Promise<boolean> {
    const updated: MySqlModel | null = await ExternalOauthConnection.update(
      context,
      ExternalOauthConnection.tableName,
      this,
      reference,
    );

    if (!updated) {
      this.addError('general', `Failed to refresh access token for ${this.externalServiceName}`);
      return false;
    }

    return true;
  }

  /**
   * Deletes the external OAuth connection record from the database.
   *
   * @param context - The Apollo context object
   * @param reference - a string reference for logging purposes
   * @returns A promise that resolves to true if the deletion was successful, false otherwise.
   */
  public async delete(
    context: MyContext,
    reference = 'ExternalOauthConnection.delete',
  ): Promise<boolean> {
    const deleted: boolean = await ExternalOauthConnection.delete(
      context,
      ExternalOauthConnection.tableName,
      this.id,
      reference,
    );

    if (!deleted) {
      this.addError('general', `Failed to delete connection to ${this.externalServiceName}`);
      return false;
    }

    return true;
  }

  /**
   * Finds an external OAuth connection by user ID and service name.
   *
   * @param context - The context object containing the request and response.
   * @param userId - The ID of the user.
   * @param serviceName - The name of the external service (e.g., 'ORCID').
   * @returns A promise that resolves to an ExternalOauthConnection instance or null if not found.
   */
  static async findByUserIdAndServiceName(
    context: MyContext,
    userId: number,
    serviceName: ExternalOauthConnectionServiceEnum
  ): Promise<ExternalOauthConnection | null> {
    const sql = `SELECT * FROM ${ExternalOauthConnection.tableName} WHERE userId = ? AND externalServiceName = ?`;
    const results = await ExternalOauthConnection.query(
      context,
      sql,
      [userId.toString(), serviceName],
      'ExternalOauthConnection.findByUserIdAndServiceName'
    );
    return Array.isArray(results) && results.length > 0 ? this.processRecord(results[0]) : null;
  }

}
