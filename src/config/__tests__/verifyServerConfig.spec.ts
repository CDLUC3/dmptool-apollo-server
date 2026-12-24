import { jest } from '@jest/globals';

const CONFIG_MODULES = [
  '../generalConfig.js', '../awsConfig.js', '../mysqlConfig.js', '../orcidConfig.js',
  '../cacheConfig.js', '../emailConfig.js', '../dmpHubConfig.js', '../ezidConfig.js',
];

function fatalVariables(log: jest.SpiedFunction<typeof console.log>): string[] {
  return log.mock.calls
    .map(([arg]) => String(arg))
    .filter((msg) => msg.includes('FATAL ERROR'))
    .map((msg) => /No (\w+) defined/.exec(msg)?.[1] ?? msg);
}

describe('server config checks', () => {
  let log: jest.SpiedFunction<typeof console.log>;
  beforeEach(() => { log = jest.spyOn(console, 'log').mockImplementation(() => undefined); });
  afterEach(() => jest.restoreAllMocks());

  it('importing the config modules checks nothing', async () => {
    const env = jest.replaceProperty(process, 'env', { NODE_ENV: 'production' });
    try {
      await jest.isolateModulesAsync(async () => {
        for (const path of CONFIG_MODULES) await import(path);
      });
    } finally {
      env.restore();
    }
    expect(fatalVariables(log)).toEqual([]);
  });

  it('verifyServerConfig reports every missing production variable once', async () => {
    const { verifyServerConfig } = await import('../verifyServerConfig.js');
    verifyServerConfig({ NODE_ENV: 'production' });
    const missing = fatalVariables(log);

    expect(new Set(missing).size).toBe(missing.length);
    expect(missing).toEqual(expect.arrayContaining([
      'DOMAIN', 'ACCESS_TOKEN_NAME', 'SES_ENDPOINT', 'OPENSEARCH_SERVICE', 'MYSQL_HOST',
      'ORCID_SALT', 'CACHE_HOST', 'HELPDESK_EMAIL_ADDRESS', 'DMPHUB_AUTH_URL', 'EZID_PASSWORD',
    ]));
    expect(missing).not.toContain('NODE_ENV');
  });

  it('verifyServerConfig skips the AWS and MySQL checks outside production', async () => {
    const { verifyServerConfig } = await import('../verifyServerConfig.js');
    verifyServerConfig({ NODE_ENV: 'development' });
    const missing = fatalVariables(log);

    expect(missing).toContain('DOMAIN');
    expect(missing).not.toContain('SES_ENDPOINT');
    expect(missing).not.toContain('MYSQL_HOST');
  });
});
