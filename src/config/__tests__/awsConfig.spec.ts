import { jest } from "@jest/globals";

async function serverlessConfig(env: Record<string, string | undefined>) {
  const replaced = jest.replaceProperty(process, "env", { ...env });
  try {
    let config: unknown;
    await jest.isolateModulesAsync(async () => {
      config = (await import("../awsConfig.js")).awsConfig.opensearchServerless;
    });
    return config as { node: string; region: string; sign: boolean };
  } finally {
    replaced.restore();
  }
}

test.each([
  [{}, "us-west-2"],
  [{ AWS_REGION: "eu-west-1" }, "eu-west-1"],
])("reads the serverless region from AWS_REGION (%o)", async (env, region) => {
  expect((await serverlessConfig(env)).region).toBe(region);
});

test.each([
  ["development", false],
  ["test", false],
  ["production", true],
])("signs serverless requests when NODE_ENV is %s: %s", async (nodeEnv, sign) => {
  expect((await serverlessConfig({ NODE_ENV: nodeEnv })).sign).toBe(sign);
});
