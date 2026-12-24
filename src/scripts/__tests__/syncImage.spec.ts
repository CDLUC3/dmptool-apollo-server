import { readFileSync } from 'node:fs';

// The sync stage of Dockerfile.aws, which runs runDataSync on Fargate
const dockerfile = readFileSync('Dockerfile.aws', 'utf8');
const stage = dockerfile.slice(dockerfile.indexOf(' AS sync'), dockerfile.indexOf(' AS runner'));

describe('the sync image', () => {
  it('declares /tmp a volume, so Fargate copies its world-writable permissions to the scratch mount', () => {
    // Without VOLUME, Fargate mounts an empty root-owned 0755 directory at /tmp and the non-root
    // user cannot unpack the ROR release there
    expect(stage).toMatch(/chmod 1777 \/tmp/);
    expect(stage).toContain('VOLUME ["/tmp"]');
    expect(stage.indexOf('VOLUME ["/tmp"]')).toBeLessThan(stage.indexOf('USER 10001'));
  });

  it('runs as a non-root user with the data sync entry point', () => {
    expect(stage).toContain('USER 10001');
    expect(stage).toContain('ENTRYPOINT ["node", "dist/scripts/runDataSync.js"]');
  });
});
