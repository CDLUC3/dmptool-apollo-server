import { jest } from '@jest/globals';
import { pathToFileURL } from 'node:url';

const mockBuildContext = jest.fn<(...args: unknown[]) => { built: boolean }>(() => ({ built: true }));
const mockLogger = { info: jest.fn() };
jest.unstable_mockModule('keyv', () => ({ default: jest.fn() }));
jest.unstable_mockModule('@apollo/utils.keyvadapter', () => ({ KeyvAdapter: jest.fn() }));
jest.unstable_mockModule('../../context.js', () => ({ buildContext: mockBuildContext }));
jest.unstable_mockModule('../../logger.js', () => ({ logger: mockLogger }));

const { buildScriptContext, isMainModule } = await import('../scriptContext.js');
type MySQLConnection = import('../../datasources/mysql.js').MySQLConnection;
type OpenSearch = import('../../datasources/openSearch.js').OpenSearch;

describe('buildScriptContext', () => {
  beforeEach(() => jest.clearAllMocks());

  it('builds a context with no token and only the data sources given', () => {
    const sql = { mysql: true } as unknown as MySQLConnection;
    expect(buildScriptContext(sql)).toEqual({ built: true });
    expect(mockBuildContext).toHaveBeenCalledWith(mockLogger, expect.any(Object), null, sql, null, null, null);
  });

  it('passes an OpenSearch data source through', () => {
    const sql = {} as MySQLConnection;
    const openSearch = { os: true } as unknown as OpenSearch;
    buildScriptContext(sql, openSearch);
    expect(mockBuildContext.mock.calls[0][6]).toBe(openSearch);
  });
});

describe('isMainModule', () => {
  const argv = process.argv;
  afterEach(() => { process.argv = argv; });

  it('is true only for the script node was started with', () => {
    process.argv = ['node', '/app/dist/scripts/runDataSync.js'];
    expect(isMainModule(pathToFileURL('/app/dist/scripts/runDataSync.js').href)).toBe(true);
    expect(isMainModule(pathToFileURL('/app/dist/scripts/other.js').href)).toBe(false);
  });

  it('is false when there is no script, as in a REPL', () => {
    process.argv = ['node'];
    expect(isMainModule('file:///anything.js')).toBe(false);
  });
});
