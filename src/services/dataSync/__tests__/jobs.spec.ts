import { mockAppConfigs, mockAppLogger } from "../../../__tests__/mockConfigs.js";

mockAppConfigs();
mockAppLogger();

const { SYNC_JOBS } = await import("../jobs.js");
const { prepareRe3data } = await import("../../re3dataSyncService.js");
const { prepareAffiliations } = await import("../../affiliationSyncService.js");

test("each job publishes to its own alias", () => {
  expect(SYNC_JOBS.re3data).toEqual({ alias: "re3data", prepare: prepareRe3data });
  expect(SYNC_JOBS.ror).toEqual({ alias: "affiliations", prepare: prepareAffiliations });
  expect(Object.keys(SYNC_JOBS).sort()).toEqual(["re3data", "ror"]);
});
