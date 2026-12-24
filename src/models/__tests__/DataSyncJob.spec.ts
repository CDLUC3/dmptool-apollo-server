import { jest } from '@jest/globals';

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();

jest.unstable_mockModule('../../context.js', () => ({
  buildContext: jest.fn(),
}));

import type { MyContext } from '../../context.js';

const { MySqlModel } = await import('../MySqlModel.js');
const { AlternateIdentifier } = await import('../AlternateIdentifier.js');
const { Affiliation } = await import('../Affiliation.js');
const { Answer } = await import('../Answer.js');
const { PlanFunding, ProjectFunding } = await import('../Funding.js');
const { PlanMember, ProjectMember } = await import('../Member.js');
const { AcceptedWork } = await import('../RelatedWork.js');
const {
  DataSyncJob,
  DataSyncJobStatus,
  OpenSearchDMPSync,
} = await import('../DataSyncJob.js');

const item = {
  dmp_id: '10.1234/example',
  project_id: 1,
  plan_id: 42,
  affiliation_id: 'https://ror.org/example',
  visibility: 'PUBLIC',
  output_formats: [],
  is_test: false,
  featured: false,
  created: '2026-01-01T00:00:00.000Z',
  modified: '2026-01-02T00:00:00.000Z',
  contributor_ids: [],
  institution_ids: [],
  funder_ids: [],
  grant_ids: [],
  opportunity_ids: [],
  funder_project_ids: [],
  alternate_identifier_ids: [],
  repository_ids: [],
  related_identifier_ids: [],
  contact_ids: [],
  dataset_ids: [],
  metadata_standard_ids: [],
  license_refs: [],
  host_ids: [],
  host_names: [],
  personal_data: [],
  sensitive_data: [],
  ethical_issues_exist: 'unknown',
  funding_facets: [],
  institutions_facets: [],
  funding_search: [],
  contributors_search: [],
  institutions_search: [],
};

class TestSyncJob extends DataSyncJob {
  public batches: typeof item[][] = [];
  public syncResult = true;
  public syncError?: Error;
  public syncedItems: typeof item[][] = [];

  constructor() {
    super({ jobName: 'TestSyncJob' });
  }

  async fetchDataToSync(): Promise<typeof item[]> {
    return this.batches.shift() ?? [];
  }

  async performSync(
    _reference: string,
    _context: MyContext,
    data: typeof item[],
  ): Promise<boolean> {
    this.syncedItems.push(data);
    if (this.syncError) throw this.syncError;
    return this.syncResult;
  }
}

describe('DataSyncJob', () => {
  const context = {
    logger: {
      debug: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    },
  } as unknown as MyContext;

  beforeEach(() => {
    jest.restoreAllMocks();
  });

  // The lock and the final status go through SyncJobLock (queryOrThrow); the cursor saves use query.
  // Each UPDATE result is { affectedRows } for one row.
  const mockLockAndFinish = (...finish: unknown[][]) => {
    const spy = jest.spyOn(MySqlModel, 'queryOrThrow')
      .mockResolvedValueOnce([{ affectedRows: 0 }])
      .mockResolvedValueOnce([{ affectedRows: 1 }]);
    for (const result of finish) spy.mockResolvedValueOnce(result);
    return spy.mockResolvedValue([{ affectedRows: 1 }]);
  };

  it('uses supplied persisted values and assigns the OpenSearch job name', () => {
    const job = new OpenSearchDMPSync({
      jobName: 'Ignored',
      status: DataSyncJobStatus.FAILED,
      cursorTimestamp: '2026-03-01 10:00:00.000',
      cursorId: 99,
      failureCount: 2,
      errorMessage: 'Previous error',
    });

    expect(job.jobName).toBe('OpenSearchDMPSync');
    expect(job.status).toBe(DataSyncJobStatus.FAILED);
    expect(job.cursorTimestamp).toBe('2026-03-01 10:00:00.000');
    expect(job.cursorId).toBe(99);
    expect(job.failureCount).toBe(2);
    expect(job.errorMessage).toBe('Previous error');
  });

  it('initializes fields required by the sync-job table', () => {
    const job = new OpenSearchDMPSync();

    expect(job.status).toBe(DataSyncJobStatus.IDLE);
    expect(job.cursorTimestamp).toBe('1900-01-01 00:00:00.000');
  });

  it('rejects a blank job name after trimming it', async () => {
    const job = new TestSyncJob();
    job.jobName = '  ';
    const insert = jest.spyOn(MySqlModel, 'insert');

    await expect(job.create('test', context)).resolves.toBe(false);

    expect(job.errors.jobName).toBe("Job name can't be blank");
    expect(insert).not.toHaveBeenCalled();
  });

  it('creates valid jobs and delegates deletion to MySqlModel', async () => {
    const job = new TestSyncJob();
    job.id = 7;
    jest.spyOn(MySqlModel, 'insert').mockResolvedValue(7);
    jest.spyOn(MySqlModel, 'delete').mockResolvedValue(true);

    await expect(job.create('create', context)).resolves.toBe(true);
    await expect(job.delete(context)).resolves.toBe(true);

    expect(MySqlModel.insert).toHaveBeenCalledWith(
      context,
      'syncJobStatus',
      job,
      'create',
    );
    expect(MySqlModel.delete).toHaveBeenCalledWith(context, 'syncJobStatus', 7);
  });

  it('persists the plan ID cursor after a successful batch', async () => {
    const job = new TestSyncJob();
    job.batches = [[item], []];
    const lock = mockLockAndFinish();
    jest.spyOn(MySqlModel, 'query').mockResolvedValue([{ affectedRows: 1 }]);

    await job.start('test', context);

    expect(job.cursorId).toBe(item.plan_id);
    expect(job.cursorTimestamp).toBe(item.modified);
    expect(job.status).toBe(DataSyncJobStatus.COMPLETED);
    expect(MySqlModel.query).toHaveBeenCalledWith(
      context, expect.stringContaining('SET cursorId = ?, cursorTimestamp = ?'),
      [String(item.plan_id), expect.any(String), 'TestSyncJob'], 'test');
    expect(lock).toHaveBeenLastCalledWith(context, expect.stringContaining("status='COMPLETED'"), ['TestSyncJob'], 'test');
  });

  it('processes every item across multiple batches before completing', async () => {
    const job = new TestSyncJob();
    const secondItem = { ...item, plan_id: 43, modified: '2026-01-03T00:00:00.000Z' };
    job.batches = [[item], [secondItem], []];
    mockLockAndFinish();
    jest.spyOn(MySqlModel, 'query').mockResolvedValue([{ affectedRows: 1 }]);

    await job.start('test', context, 1);

    expect(job.syncedItems).toEqual([[item], [secondItem]]);
    expect(job.cursorId).toBe(secondItem.plan_id);
    // One cursor save per batch
    expect(MySqlModel.query).toHaveBeenCalledTimes(2);
  });

  it('marks a job failed when progress cannot be persisted', async () => {
    const job = new TestSyncJob();
    job.batches = [[item]];
    // The failure can't be recorded either
    mockLockAndFinish([{ affectedRows: 0 }]);
    jest.spyOn(MySqlModel, 'query').mockResolvedValueOnce([]);

    await expect(job.start('test', context)).rejects.toThrow(
      'Unable to save progress for data sync job "TestSyncJob".',
    );

    expect(job.status).toBe(DataSyncJobStatus.FAILED);
    expect(job.errorMessage).toContain('Unable to save progress');
    expect(context.logger.error).toHaveBeenLastCalledWith(
      expect.any(Object),
      'Unable to save error message for synchronization',
    );
  });

  it('marks a job failed when completion cannot be persisted', async () => {
    const job = new TestSyncJob();
    job.batches = [[]];
    // COMPLETED updates no row, then FAILED is recorded
    const lock = mockLockAndFinish([{ affectedRows: 0 }]);

    await expect(job.start('test', context)).rejects.toThrow(
      'Unable to complete data sync job "TestSyncJob".',
    );

    expect(job.status).toBe(DataSyncJobStatus.FAILED);
    expect(lock).toHaveBeenLastCalledWith(context, expect.stringContaining("status='FAILED'"),
      ['Unable to complete data sync job "TestSyncJob".', 'TestSyncJob'], 'test');
    expect(context.logger.error).toHaveBeenLastCalledWith(expect.any(Object), 'Data synchronization job failed with error');
  });

  it('marks a job failed when synchronization throws', async () => {
    const job = new TestSyncJob();
    job.batches = [[item]];
    job.syncError = new Error('OpenSearch unavailable');
    mockLockAndFinish();
    jest.spyOn(MySqlModel, 'query');

    await expect(job.start('test', context)).rejects.toThrow('OpenSearch unavailable');

    expect(job.status).toBe(DataSyncJobStatus.FAILED);
    expect(job.errorMessage).toBe('OpenSearch unavailable');
  });

  it('uses the database plan ID as the batch cursor and preserves its title', async () => {
    const job = new OpenSearchDMPSync();
    jest.spyOn(MySqlModel, 'query').mockResolvedValue([{
      ...item,
      title: 'Example plan',
      project_title: 'Example project',
      abstract_text: null,
      project_start: null,
      project_end: null,
      language_id: 'en',
      registered: null,
      is_test_project: false,
    }]);
    jest.spyOn(AlternateIdentifier, 'findByPlanIds').mockResolvedValue([]);
    jest.spyOn(AcceptedWork, 'findByPlanIds').mockResolvedValue([]);
    jest.spyOn(Answer, 'findByPlanIds').mockResolvedValue([]);
    jest.spyOn(ProjectMember, 'findByProjectIds').mockResolvedValue([]);
    jest.spyOn(ProjectFunding, 'findByProjectIds').mockResolvedValue([]);
    jest.spyOn(PlanMember, 'findByPlanIds').mockResolvedValue([]);
    jest.spyOn(PlanFunding, 'findByPlanIds').mockResolvedValue([]);
    jest.spyOn(Affiliation, 'findByURIs').mockResolvedValue([]);

    const [result] = await job.fetchDataToSync('test', context, 1);

    expect(result.cursorId).toBe(item.plan_id);
    expect(result.title).toBe('Example plan');
  });

  it('keeps indexed plan associations scoped to each plan in the batch', async () => {
    const job = new OpenSearchDMPSync();
    jest.spyOn(MySqlModel, 'query').mockResolvedValue([
      {
        ...item,
        plan_id: 11,
        project_id: 1,
        dmp_id: 'https://doi.org/10.1234/first',
        affiliation_id: 'http://ror.example.com/owner-first',
        title: 'First plan',
        language_id: 'en',
        visibility: 'PUBLIC',
        project_title: 'First project',
        is_test_project: false,
      },
      {
        ...item,
        plan_id: 22,
        project_id: 2,
        dmp_id: 'https://doi.org/10.1234/second',
        affiliation_id: 'http://ror.example.com/owner-second',
        title: 'Second plan',
        language_id: 'en',
        visibility: 'PUBLIC',
        project_title: 'Second project',
        is_test_project: false,
      },
    ]);
    jest.spyOn(AlternateIdentifier, 'findByPlanIds').mockResolvedValue([
      new AlternateIdentifier({ planId: 11, alternateIdentifier: 'alternate-first' }),
      new AlternateIdentifier({ planId: 22, alternateIdentifier: 'alternate-second' }),
    ]);
    jest.spyOn(AcceptedWork, 'findByPlanIds').mockResolvedValue([
      new AcceptedWork({ planId: 11, doi: '10.1234/first' }),
      new AcceptedWork({ planId: 22, doi: '10.1234/second' }),
    ]);
    const outputAnswer = (planId: number, suffix: string) => new Answer({
      planId,
      json: JSON.stringify({
        commonStandardId: 'researchOutputTable',
        answer: [{
          commonStandardId: 'researchOutputTableRow',
          columns: [
            { commonStandardId: 'title', answer: `Dataset ${suffix}` },
            { commonStandardId: 'type', answer: 'dataset' },
            { commonStandardId: 'host', answer: [{ repositoryId: `repo-${suffix}`, repositoryName: `Repository ${suffix}` }] },
            { commonStandardId: 'license_ref', answer: [{ licenseId: `license-${suffix}` }] },
            { commonStandardId: 'metadata', answer: [{ metadataStandardId: `standard-${suffix}` }] },
          ],
        }],
      }),
    });
    jest.spyOn(Answer, 'findByPlanIds').mockResolvedValue([outputAnswer(11, 'first'), outputAnswer(22, 'second')]);

    const firstMember = new ProjectMember({ id: 101, projectId: 1, affiliationId: 'http://ror.example.com/first', orcid: 'orcid-first', givenName: 'First', surName: 'Member' });
    const secondMember = new ProjectMember({ id: 202, projectId: 2, affiliationId: 'http://ror.example.com/second', orcid: 'orcid-second', givenName: 'Second', surName: 'Member' });
    jest.spyOn(ProjectMember, 'findByProjectIds').mockResolvedValue([firstMember, secondMember]);
    const firstFunding = new ProjectFunding({ id: 301, projectId: 1, affiliationId: 'http://ror.example.com/funder-first', grantId: 'grant-first', funderOpportunityNumber: 'opportunity-first', funderProjectNumber: 'project-first' });
    const secondFunding = new ProjectFunding({ id: 302, projectId: 2, affiliationId: 'http://ror.example.com/funder-second', grantId: 'grant-second', funderOpportunityNumber: 'opportunity-second', funderProjectNumber: 'project-second' });
    jest.spyOn(ProjectFunding, 'findByProjectIds').mockResolvedValue([firstFunding, secondFunding]);
    jest.spyOn(PlanMember, 'findByPlanIds').mockResolvedValue([
      new PlanMember({ id: 1, planId: 11, projectMemberId: 101, isPrimaryContact: true }),
      new PlanMember({ id: 2, planId: 22, projectMemberId: 202, isPrimaryContact: true }),
    ]);
    jest.spyOn(PlanFunding, 'findByPlanIds').mockResolvedValue([
      new PlanFunding({ id: 1, planId: 11, projectFundingId: 301 }),
      new PlanFunding({ id: 2, planId: 22, projectFundingId: 302 }),
    ]);
    jest.spyOn(Affiliation, 'findByURIs').mockImplementation(async (_reference, _context, uris) =>
      uris.map((uri, index) => new Affiliation({
        id: index + 1,
        uri,
        name: uri,
        displayName: uri,
        acronyms: [],
        aliases: [],
      })),
    );

    const results = await job.fetchDataToSync('test', context, 2);

    expect(results).toHaveLength(2);
    expect(results[0].institution_ids).toEqual(['first', 'owner-first']);
    expect(results[1].institution_ids).toEqual(['second', 'owner-second']);
    expect(results[0].alternate_identifier_ids).toEqual(['alternate-first']);
    expect(results[1].alternate_identifier_ids).toEqual(['alternate-second']);
    expect(results[0].related_identifier_ids).toEqual(['10.1234/first']);
    expect(results[1].related_identifier_ids).toEqual(['10.1234/second']);
    expect(results[0].contributor_ids).toEqual(['orcid-first']);
    expect(results[1].contributor_ids).toEqual(['orcid-second']);
    expect(results[0].contact_ids).toEqual(['orcid-first']);
    expect(results[1].contact_ids).toEqual(['orcid-second']);
    expect(results[0].funder_ids).toEqual(['funder-first']);
    expect(results[1].funder_ids).toEqual(['funder-second']);
    expect(results[0].grant_ids).toEqual(['grant-first']);
    expect(results[1].grant_ids).toEqual(['grant-second']);
    expect(results[0].opportunity_ids).toEqual(['opportunity-first']);
    expect(results[1].opportunity_ids).toEqual(['opportunity-second']);
    expect(results[0].dataset_ids).toEqual([]);
    expect(results[1].dataset_ids).toEqual([]);
    expect(results[0].host_ids).toEqual(['repo-first']);
    expect(results[1].host_ids).toEqual(['repo-second']);
    expect(results[0].host_names).toEqual(['Repository first']);
    expect(results[1].host_names).toEqual(['Repository second']);
    expect(results[0].repository_ids).toEqual(['repo-first']);
    expect(results[1].repository_ids).toEqual(['repo-second']);
    expect(results[0].metadata_standard_ids).toEqual(['standard-first']);
    expect(results[1].metadata_standard_ids).toEqual(['standard-second']);
    expect(results[0].license_refs).toEqual(['license-first']);
    expect(results[1].license_refs).toEqual(['license-second']);
    expect(results[0].contributors_display.map((contributor) => contributor.full_name)).toEqual(['First Member']);
    expect(results[1].contributors_display.map((contributor) => contributor.full_name)).toEqual(['Second Member']);
    expect(results[0].funding_display.map((funder) => funder.grant_id)).toEqual(['grant-first']);
    expect(results[1].funding_display.map((funder) => funder.grant_id)).toEqual(['grant-second']);
    expect(results[0].institutions_display.map((institution) => institution.name)).toEqual([firstMember.affiliationId, 'http://ror.example.com/owner-first']);
    expect(results[1].institutions_display.map((institution) => institution.name)).toEqual([secondMember.affiliationId, 'http://ror.example.com/owner-second']);
    expect(results[0].datasets_display.map((dataset) => dataset.title)).toEqual(['Dataset first']);
    expect(results[1].datasets_display.map((dataset) => dataset.title)).toEqual(['Dataset second']);
  });

  it('uses the persisted timestamp and ID cursor in the batch query', async () => {
    const job = new OpenSearchDMPSync({
      cursorTimestamp: '2026-04-01 12:00:00.000',
      cursorId: 15,
    });
    jest.spyOn(MySqlModel, 'query').mockResolvedValue([]);
    jest.spyOn(AlternateIdentifier, 'findByPlanIds').mockResolvedValue([]);
    jest.spyOn(AcceptedWork, 'findByPlanIds').mockResolvedValue([]);
    jest.spyOn(Answer, 'findByPlanIds').mockResolvedValue([]);
    jest.spyOn(ProjectMember, 'findByProjectIds').mockResolvedValue([]);
    jest.spyOn(ProjectFunding, 'findByProjectIds').mockResolvedValue([]);
    jest.spyOn(PlanMember, 'findByPlanIds').mockResolvedValue([]);
    jest.spyOn(PlanFunding, 'findByPlanIds').mockResolvedValue([]);

    await expect(job.fetchDataToSync('fetch', context, 25)).resolves.toEqual([]);

    expect(MySqlModel.query).toHaveBeenCalledWith(
      context,
      expect.stringContaining('p.modified = ? AND p.id > ?'),
      ['2026-04-01 12:00:00', '2026-04-01 12:00:00',
        '2026-04-01 12:00:00', '15', '25'],
      'fetch',
    );
  });

  it('marks the job as failed and stops when an item cannot be synchronized', async () => {
    const job = new TestSyncJob();
    job.batches = [[item]];
    job.syncResult = false;
    mockLockAndFinish();
    jest.spyOn(MySqlModel, 'query');

    await expect(job.start('test', context)).rejects.toThrow(
      `Failed to synchronize plans: ${item.plan_id}`,
    );

    expect(job.status).toBe(DataSyncJobStatus.FAILED);
    expect(job.failureCount).toBe(1);
  });

  it('does not execute when another worker holds the lock', async () => {
    const job = new TestSyncJob();
    jest.spyOn(MySqlModel, 'queryOrThrow').mockResolvedValue([{ affectedRows: 0 }]);

    await expect(job.start('test', context)).rejects.toThrow(
      'Data sync job "TestSyncJob" is already locked for execution.',
    );
    // INSERT IGNORE for the row, then the conditional UPDATE that found it RUNNING
    expect(MySqlModel.queryOrThrow).toHaveBeenCalledTimes(2);
    expect(MySqlModel.queryOrThrow).toHaveBeenLastCalledWith(
      context, expect.stringContaining("status <> 'RUNNING' OR lockedAt <"), ['TestSyncJob', '24'], 'test');
  });

  it('updates OpenSearch with the stripped DMP IDs', async () => {
    const openSearch = {
      bulkUpdateIndexItems: jest.fn<() => Promise<void>>().mockResolvedValue(undefined),
    };
    const openSearchContext = {
      ...context,
      dataSources: {
        openSearchServerlessDataSource: openSearch,
      },
    } as unknown as MyContext;
    const job = new OpenSearchDMPSync();

    await expect(job.performSync('test', openSearchContext, [item])).resolves.toBe(true);

    expect(openSearch.bulkUpdateIndexItems).toHaveBeenCalledWith(
      'dmp',
      expect.any(Object),
      [{ id: '10.1234/example', item }],
    );
  });

  it('returns false when OpenSearch rejects a batch', async () => {
    const openSearch = {
      bulkUpdateIndexItems: jest.fn<() => Promise<void>>()
        .mockRejectedValue(new Error('OpenSearch unavailable')),
    };
    const openSearchContext = {
      ...context,
      dataSources: {
        openSearchServerlessDataSource: openSearch,
      },
    } as unknown as MyContext;
    const job = new OpenSearchDMPSync();

    await expect(job.performSync('test', openSearchContext, [item])).resolves.toBe(false);
  });
});
