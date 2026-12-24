import * as dotenv from 'dotenv';
import { DynamoConnectionParams } from "@dmptool/utils";
import { Logger } from "pino";

dotenv.config();

export const awsConfig = {
  // Basic AWS config
  region: process.env.AWS_REGION || 'us-west-2',

  // Simple Email Service (SES) configuration
  ses: {
    endpoint: process.env.SES_ENDPOINT,
    port: process.env.SES_PORT ?? 465,
    accessKey: process.env.SES_ACCESS_ID,
    accessSecret: process.env.SES_ACCESS_SECRET,
    bounceAddress: process.env.SES_BOUNCE_EMAIL_ADDRESS,
    bouncedEmailBucket: process.env.SES_BOUNCED_EMAIL_BUCKET,
  },

  // S3 cloudfront/CDN bucket configuration
  s3: {
    bucket: process.env.S3_BUCKET || 'maDMPs',
    localstackPort: process.env.LOCALSTACK_PORT,
  },

  // SQS configuration
  dynamo: {
    region: process.env.AWS_REGION || 'us-west-2',
    tableName: process.env.DYNAMO_TABLE_NAME || 'maDMPs',
    endpoint: process.env.DYNAMO_ENDPOINT,
    maxAttempts: Number(process.env.DYNAMO_MAX_ATTEMPTS) || 3,
  },

  // OpenSearch config
  opensearch: {
    host: process.env.OPENSEARCH_HOST || 'host.docker.internal',
    port: Number.parseInt(process.env.OPENSEARCH_PORT || '9200', 10),
    useSSL: process.env.OPENSEARCH_USE_SSL === 'true', // true or false
    verifyCerts: process.env.OPENSEARCH_VERIFY_CERTS === 'true', // true or false
    authType: process.env.OPENSEARCH_AUTH_TYPE || null, // aws or basic
    username: process.env.OPENSEARCH_USERNAME || null,
    password: process.env.OPENSEARCH_PASSWORD || null,
    awsRegion: process.env.OPENSEARCH_REGION || null,
    awsService: process.env.OPENSEARCH_SERVICE || null,
  },

  // OpenSearch Serverless collection for this environment (index names are constants, see searchIndexes.ts)
  opensearchServerless: {
    node: process.env.OPENSEARCH_SERVERLESS_NODE || 'https://host.docker.internal:9200',
    region: process.env.AWS_REGION || 'us-west-2',
    sign: !['development', 'test'].includes(process.env.NODE_ENV),
  }
}

/**
 * Get the connection parameters for the MySQL database. (needed by @dmptool/utils)
 *
 * @param logger The Pino logger
 * @returns The connection parameters
 */
export const getDynamoConnectionParams = (logger: Logger): DynamoConnectionParams => {
  return {
    logger,
    ...awsConfig.dynamo
  };
};
