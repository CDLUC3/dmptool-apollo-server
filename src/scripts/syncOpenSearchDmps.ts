import { awsConfig } from '../config/awsConfig.js';
import { MySQLConnection } from '../datasources/mysql.js';
import { OpenSearch } from '../datasources/openSearch.js';
import { logger } from '../logger.js';
import { OpenSearchDMPSync } from '../models/DataSyncJob.js';
import { buildScriptContext, isMainModule } from './scriptContext.js';

export async function runOpenSearchDmpSync(): Promise<void> {
  const sqlDataSource = new MySQLConnection();

  try {
    await sqlDataSource.validateConnection();

    const context = buildScriptContext(sqlDataSource, new OpenSearch(awsConfig.opensearchServerless));

    await new OpenSearchDMPSync().start('cli-open-search-dmp-sync', context);
  } finally {
    await sqlDataSource.close();
  }
}

if (isMainModule(import.meta.url)) {
  runOpenSearchDmpSync().catch((error: unknown) => {
    logger.error({ error }, 'OpenSearch DMP synchronization failed');
    process.exitCode = 1;
  });
}
