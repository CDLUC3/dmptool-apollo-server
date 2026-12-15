-- Table to store external OAuth connections for users. This table is used to store
-- the access tokens and refresh tokens for external services that users have
-- connected to their account (e.g., ORCID, RSpace, etc.).
CREATE TABLE externalOauthConnections (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  userId INT UNSIGNED NOT NULL,
  externalServiceName VARCHAR(255) NOT NULL,
  accessToken VARCHAR(255) NOT NULL,
  refreshToken VARCHAR(255),
  expiresAt DATETIME NULL,
  revokedAt DATETIME NULL,
  created TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  modified TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_userId (userId),
  INDEX idx_externalServiceName (externalServiceName),
  INDEX idx_expiresAt (expiresAt),
  INDEX index_external_tokens_on_user_and_service (userId, externalServiceName),
  UNIQUE INDEX unique_user_service (userId, externalServiceName),
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);
