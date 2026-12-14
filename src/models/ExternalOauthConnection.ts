import { MySqlModel } from "./MySqlModel.js";
import {MyContext} from "../context.js";

export enum ExternalOauthConnectionServiceEnum {
  ORCID = 'ORCID',
}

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

  private decryptToken = (secret: string, payload: string): string => {
    const [ivB64, tagB64, dataB64] = payload.split(':');
    if (!ivB64 || !tagB64 || !dataB64) {
      throw new Error('Invalid encrypted token format');
    }

    const key = deriveKey(secret);
    const iv = Buffer.from(ivB64, 'base64');
    const authTag = Buffer.from(tagB64, 'base64');
    const encrypted = Buffer.from(dataB64, 'base64');

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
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
    return Array.isArray(results) && results.length > 0 ? new ExternalOauthConnection(results[0]) : null;
  }

}
