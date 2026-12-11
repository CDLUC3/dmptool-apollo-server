/* eslint-disable @typescript-eslint/no-explicit-any */

import { jest } from '@jest/globals';

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';
import {
  mockPlan,
  mockVersionedTemplate,
  mockUserSelections,
  mockBestPracticeGuidance,
  mockAffiliationCDL,
  mockAffiliationNSF,
  mockAffiliationNIH,
  mockTagBasedGuidanceCDL,
  mockTagBasedGuidanceNSF,
  mockTagBasedGuidanceNIH,
} from "../__mocks__/mockGuidanceData.js";

mockAppConfigs();
mockAppLogger();

// NOTE: guidanceService.js is the module UNDER TEST in this file — it must
// NOT be mocked. (An earlier draft of this conversion mistakenly copied a
// mock for it over from a different spec file that uses guidanceService as
// a dependency; that block is intentionally absent here.)

// --- authService.js ---
const mockIsSuperAdmin = jest.fn<(...args: any[]) => boolean>();

jest.unstable_mockModule('../authService.js', () => ({
  isSuperAdmin: mockIsSuperAdmin,
}));

// --- models/GuidanceGroup.js ---
const mockGuidanceGroupFindById = jest.fn<(...args: any[]) => Promise<any>>();

jest.unstable_mockModule('../../models/GuidanceGroup.js', () => ({
  GuidanceGroup: {
    findById: mockGuidanceGroupFindById,
  },
}));

// --- models/VersionedGuidanceGroup.js ---
// The constructor itself is reconfigured per-test via .mockImplementation(),
// so it's declared as a module-scope const (not built anonymously inside the
// factory) — that's what lets test bodies call
// VersionedGuidanceGroupCtor.mockImplementation(...) directly, fully typed,
// with no cast needed.
const mockVersionedGuidanceGroupFindByGuidanceGroupId = jest.fn<(...args: any[]) => Promise<any>>();
const mockVersionedGuidanceGroupFindActiveByGuidanceGroupId = jest.fn<(...args: any[]) => Promise<any>>();
const mockVersionedGuidanceGroupDeactivateAll = jest.fn<(...args: any[]) => Promise<any>>();

const VersionedGuidanceGroupCtor: any = jest.fn().mockImplementation((data: Record<string, unknown>) => ({
  create: jest.fn<(...args: any[]) => Promise<any>>(),
  update: jest.fn<(...args: any[]) => Promise<any>>(),
  hasErrors: jest.fn<() => boolean>().mockReturnValue(false),
  ...data,
}));
VersionedGuidanceGroupCtor.findByGuidanceGroupId = mockVersionedGuidanceGroupFindByGuidanceGroupId;
VersionedGuidanceGroupCtor.findActiveByGuidanceGroupId = mockVersionedGuidanceGroupFindActiveByGuidanceGroupId;
VersionedGuidanceGroupCtor.deactivateAll = mockVersionedGuidanceGroupDeactivateAll;

jest.unstable_mockModule('../../models/VersionedGuidanceGroup.js', () => ({
  VersionedGuidanceGroup: VersionedGuidanceGroupCtor,
}));

// --- models/Guidance.js (exports both Guidance and PlanGuidance) ---
// PlanGuidance's constructor is also reconfigured per-test, same reasoning.
const mockGuidanceFindByGuidanceGroupId = jest.fn<(...args: any[]) => Promise<any>>();
const mockPlanGuidanceQuery = jest.fn<(...args: any[]) => Promise<any>>();
const mockPlanGuidanceFindByPlanAndUserId = jest.fn<(...args: any[]) => Promise<any>>();

const GuidanceCtor: any = jest.fn().mockImplementation((data: Record<string, unknown>) => ({
  ...data,
}));
GuidanceCtor.findByGuidanceGroupId = mockGuidanceFindByGuidanceGroupId;

const PlanGuidanceCtor: any = jest.fn().mockImplementation((data: Record<string, unknown>) => ({
  create: jest.fn<(...args: any[]) => Promise<any>>(),
  ...data,
}));
PlanGuidanceCtor.query = mockPlanGuidanceQuery;
PlanGuidanceCtor.findByPlanAndUserId = mockPlanGuidanceFindByPlanAndUserId;

jest.unstable_mockModule('../../models/Guidance.js', () => ({
  Guidance: GuidanceCtor,
  PlanGuidance: PlanGuidanceCtor,
}));

// --- models/VersionedGuidance.js ---
const mockVersionedGuidanceFindBestPracticeByTagIds = jest.fn<(...args: any[]) => Promise<any>>();
const mockVersionedGuidanceFindByAffiliationAndTagIds = jest.fn<(...args: any[]) => Promise<any>>();

const VersionedGuidanceCtor: any = jest.fn().mockImplementation((data: Record<string, unknown>) => ({
  create: jest.fn<(...args: any[]) => Promise<any>>(),
  hasErrors: jest.fn<() => boolean>().mockReturnValue(false),
  ...data,
}));
VersionedGuidanceCtor.findBestPracticeByTagIds = mockVersionedGuidanceFindBestPracticeByTagIds;
VersionedGuidanceCtor.findByAffiliationAndTagIds = mockVersionedGuidanceFindByAffiliationAndTagIds;

jest.unstable_mockModule('../../models/VersionedGuidance.js', () => ({
  VersionedGuidance: VersionedGuidanceCtor,
}));

// --- models/Plan.js ---
const mockPlanFindById = jest.fn<(...args: any[]) => Promise<any>>();

jest.unstable_mockModule('../../models/Plan.js', () => ({
  Plan: { findById: mockPlanFindById },
}));

// --- models/VersionedTemplate.js ---
const mockVersionedTemplateFindById = jest.fn<(...args: any[]) => Promise<any>>();

jest.unstable_mockModule('../../models/VersionedTemplate.js', () => ({
  VersionedTemplate: { findById: mockVersionedTemplateFindById },
}));

// --- models/VersionedSection.js ---
const mockVersionedSectionFindById = jest.fn<(...args: any[]) => Promise<any>>();

jest.unstable_mockModule('../../models/VersionedSection.js', () => ({
  VersionedSection: { findById: mockVersionedSectionFindById },
}));

// --- models/VersionedQuestion.js ---
const mockVersionedQuestionFindById = jest.fn<(...args: any[]) => Promise<any>>();

jest.unstable_mockModule('../../models/VersionedQuestion.js', () => ({
  VersionedQuestion: { findById: mockVersionedQuestionFindById },
}));

// --- models/VersionedQuestionCustomization.js ---
const mockVersionedQuestionCustomizationFind = jest.fn<(...args: any[]) => Promise<any>>();

jest.unstable_mockModule('../../models/VersionedQuestionCustomization.js', () => ({
  VersionedQuestionCustomization: {
    findByVersionedCustomizationAndVersionedQuestion: mockVersionedQuestionCustomizationFind,
  },
}));

// --- models/VersionedSectionCustomization.js ---
const mockVersionedSectionCustomizationFind = jest.fn<(...args: any[]) => Promise<any>>();

jest.unstable_mockModule('../../models/VersionedSectionCustomization.js', () => ({
  VersionedSectionCustomization: {
    findByVersionedCustomizationAndVersionedSection: mockVersionedSectionCustomizationFind,
  },
}));

// --- models/VersionedCustomSection.js ---
const mockVersionedCustomSectionFindById = jest.fn<(...args: any[]) => Promise<any>>();

jest.unstable_mockModule('../../models/VersionedCustomSection.js', () => ({
  VersionedCustomSection: { findById: mockVersionedCustomSectionFindById },
}));

// --- models/VersionedCustomQuestion.js ---
const mockVersionedCustomQuestionFindById = jest.fn<(...args: any[]) => Promise<any>>();

jest.unstable_mockModule('../../models/VersionedCustomQuestion.js', () => ({
  VersionedCustomQuestion: { findById: mockVersionedCustomQuestionFindById },
}));

// --- models/VersionedTemplateCustomization.js ---
const mockVersionedTemplateCustomizationFindById = jest.fn<(...args: any[]) => Promise<any>>();

jest.unstable_mockModule('../../models/VersionedTemplateCustomization.js', () => ({
  VersionedTemplateCustomization: { findById: mockVersionedTemplateCustomizationFindById },
}));

// --- models/Affiliation.js ---
const mockAffiliationFindByURI = jest.fn<(...args: any[]) => Promise<any>>();
const mockAffiliationQuery = jest.fn<(...args: any[]) => Promise<any>>();

jest.unstable_mockModule('../../models/Affiliation.js', () => ({
  Affiliation: {
    findByURI: mockAffiliationFindByURI,
    query: mockAffiliationQuery,
  },
}));

import type { MyContext } from "../../context.js";
import type { Logger } from 'pino';
import type { GuidanceGroup as GuidanceGroupType } from '../../models/GuidanceGroup.js';
import { GuidanceSource } from "../../types.js";
import { Tag } from "../../models/Tag.js"
import {VersionedTemplate} from "../../models/VersionedTemplate.js";
import casual from "casual";

// ---------------------------------------------------------------------------
// Everything below is dynamic, registered after every mock above.
// guidanceService.js itself is the module under test — imported for real.
// ---------------------------------------------------------------------------
const { logger } = await import("../../logger.js");
const guidanceService = await import('../guidanceService.js');

const buildMockContextWithToken = async (
  contextLogger: Logger
): Promise<MyContext> => ({
  cache: {
    get: jest.fn<(...args: any[]) => Promise<any>>(),
    set: jest.fn<(...args: any[]) => Promise<any>>(),
    delete: jest.fn<(...args: any[]) => Promise<any>>(),
  } as unknown as MyContext['cache'],
  token: {
    id: 1,
    email: 'user@example.com',
    givenName: 'Test',
    surName: 'User',
    affiliationId: 'https://ror.org/03yrm5c26',
    role: 'RESEARCHER',
    languageId: 'en-US',
    jti: 'test-jti',
    tokenVersion: 1,
  },
  logger: contextLogger,
  requestId: 'test-request-id',
  dataSources: {} as unknown as MyContext['dataSources'],
});

// Type for mock GuidanceGroup used in tests
type MockGuidanceGroup = Partial<GuidanceGroupType> & {
  update?: jest.Mock;
};

let context: MyContext;
let group: MockGuidanceGroup;

describe("addPlanGuidance", () => {
  beforeEach(async () => {
    context = await buildMockContextWithToken(logger);
    jest.clearAllMocks();
  });

  it("should create a PlanGuidance and return true if successful", async () => {
    PlanGuidanceCtor.mockImplementation(function () {
      return {
        create: jest.fn<(...args: any[]) => Promise<any>>().mockResolvedValue({ hasErrors: () => false })
      };
    });

    const result = await guidanceService.addPlanGuidance(context, 1, "affil-1", 2);
    expect(result).toBe(true);
  });

  it("should return false if PlanGuidance.create returns an error", async () => {
    PlanGuidanceCtor.mockImplementation(function () {
      return {
        create: jest.fn<(...args: any[]) => Promise<any>>().mockResolvedValue({ hasErrors: () => true })
      };
    });

    const result = await guidanceService.addPlanGuidance(context, 1, "affil-1", 2);
    expect(result).toBe(false);
  });

  it("should return false and log if PlanGuidance.create throws", async () => {
    PlanGuidanceCtor.mockImplementation(function () {
      return {
        create: jest.fn<(...args: any[]) => Promise<any>>().mockRejectedValue(new Error("fail"))
      };
    });

    const result = await guidanceService.addPlanGuidance(context, 1, "affil-1", 2);
    expect(result).toBe(false);
    expect(context.logger.error).toHaveBeenCalled();
  });
});

describe("hasPermissionOnGuidanceGroup", () => {
  beforeEach(async () => {
    context = await buildMockContextWithToken(logger);
    jest.clearAllMocks();
  });

  it("returns true if user is from the same org", async () => {
    mockGuidanceGroupFindById.mockResolvedValue({ affiliationId: "abc" });
    const localContext = { token: { affiliationId: "abc" } };
    const result = await guidanceService.hasPermissionOnGuidanceGroup(localContext as MyContext, 1);
    expect(result).toBe(true);
  });

  it("returns true if user is super admin", async () => {
    mockGuidanceGroupFindById.mockResolvedValue({ affiliationId: "abc" });
    mockIsSuperAdmin.mockReturnValue(true);
    const localContext = { token: { affiliationId: "def", role: "SUPER_ADMIN" } };
    const result = await guidanceService.hasPermissionOnGuidanceGroup(localContext as MyContext, 1);
    expect(result).toBe(true);
  });

  it("returns false if no group", async () => {
    mockGuidanceGroupFindById.mockResolvedValue(null);
    const localContext = { token: { affiliationId: "abc" } };
    const result = await guidanceService.hasPermissionOnGuidanceGroup(localContext as MyContext, 1);
    expect(result).toBe(false);
  });

  it("returns false if not same org and not super admin", async () => {
    mockGuidanceGroupFindById.mockResolvedValue({ affiliationId: "abc" });
    mockIsSuperAdmin.mockReturnValue(false);
    const localContext = { token: { affiliationId: "def" } };
    const result = await guidanceService.hasPermissionOnGuidanceGroup(localContext as MyContext, 1);
    expect(result).toBe(false);
  });
});

describe("publishGuidanceGroup", () => {
  beforeEach(async () => {
    context = await buildMockContextWithToken(logger);
    jest.clearAllMocks();

    group = {
      id: 1,
      bestPractice: true,
      optionalSubset: false,
      name: "g",
      description: "desc",
      update: jest.fn<(...args: any[]) => Promise<any>>().mockResolvedValue({ hasErrors: () => false })
    };

    VersionedGuidanceGroupCtor.mockImplementation((data: Record<string, unknown>) => ({
      ...data,
      create: jest.fn<(...args: any[]) => Promise<any>>().mockResolvedValue({
        id: 2,
        active: true,
        hasErrors: () => false,
        update: jest.fn<(...args: any[]) => Promise<any>>().mockResolvedValue({ hasErrors: () => false }),
      }),
      hasErrors: () => false,
      update: jest.fn<(...args: any[]) => Promise<any>>().mockResolvedValue({ hasErrors: () => false }),
    }));

    mockVersionedGuidanceGroupFindByGuidanceGroupId.mockResolvedValue([{ version: 1 }]);
    mockVersionedGuidanceGroupDeactivateAll.mockResolvedValue(true);
    mockGuidanceFindByGuidanceGroupId.mockResolvedValue([{ id: 1, tagId: 2, guidanceText: "txt" }]);

    VersionedGuidanceCtor.mockImplementation((data: Record<string, unknown>) => ({
      ...data,
      create: jest.fn<(...args: any[]) => Promise<any>>().mockResolvedValue({ hasErrors: () => false }),
      hasErrors: () => false,
    }));
  });

  it("publishes a group and returns true", async () => {
    const result = await guidanceService.publishGuidanceGroup(context, group as GuidanceGroupType);
    expect(result).toBe(true);
  });

  it("throws if group has no id", async () => {
    const invalidGroup: MockGuidanceGroup = {
      affiliationId: "",
      name: "",
      isDirty: false,
      bestPractice: false,
      optionalSubset: false,
      description: "",
      createdById: 0,
      modifiedById: 0,
      update: jest.fn<(...args: any[]) => Promise<any>>(),
    };

    await expect(
      guidanceService.publishGuidanceGroup(context, invalidGroup as GuidanceGroupType)
    ).rejects.toThrow();
  });

  it("throws if versioned group creation fails", async () => {
    VersionedGuidanceGroupCtor.mockImplementation((data: Record<string, unknown>) => ({
      ...data,
      create: jest.fn<(...args: any[]) => Promise<any>>().mockResolvedValue({ hasErrors: () => true }),
      hasErrors: () => true,
    }));

    await expect(
      guidanceService.publishGuidanceGroup(context, group as GuidanceGroupType)
    ).rejects.toThrow();
  });

  it("throws if not all guidance versioned", async () => {
    VersionedGuidanceGroupCtor.mockImplementation((data: Record<string, unknown>) => ({
      ...data,
      create: jest.fn<(...args: any[]) => Promise<any>>().mockResolvedValue({ hasErrors: () => true }),
      hasErrors: () => true,
    }));

    await expect(
      guidanceService.publishGuidanceGroup(context, group as GuidanceGroupType)
    ).rejects.toThrow();
  });
});

describe("unpublishGuidanceGroup", () => {
  beforeEach(async () => {
    context = await buildMockContextWithToken(logger);
    jest.clearAllMocks();
    group = { id: 1 };
  });

  it("unpublishes a group and returns true", async () => {
    mockVersionedGuidanceGroupDeactivateAll.mockResolvedValue(true);
    const result = await guidanceService.unpublishGuidanceGroup(context, group as GuidanceGroupType);
    expect(result).toBe(true);
  });

  it("throws if group has no id", async () => {
    const invalidGroup: MockGuidanceGroup = {
      affiliationId: "",
      name: "",
      isDirty: false,
      bestPractice: false,
      optionalSubset: false,
      description: "",
      createdById: 0,
      modifiedById: 0,
      update: jest.fn<(...args: any[]) => Promise<any>>(),
    };

    await expect(
      guidanceService.unpublishGuidanceGroup(context, invalidGroup as GuidanceGroupType)
    ).rejects.toThrow();
  });

  it("throws if deactivateAll fails", async () => {
    mockVersionedGuidanceGroupDeactivateAll.mockResolvedValue(false);
    await expect(
      guidanceService.unpublishGuidanceGroup(context, group as GuidanceGroupType)
    ).rejects.toThrow();
  });
});

describe("markGuidanceGroupAsDirty", () => {
  beforeEach(async () => {
    context = await buildMockContextWithToken(logger);
    jest.clearAllMocks();
  });

  it("marks group as dirty if active version exists", async () => {
    const localGroup = { isDirty: false, update: jest.fn<(...args: any[]) => Promise<any>>().mockResolvedValue({}) };
    mockGuidanceGroupFindById.mockResolvedValue(localGroup);
    mockVersionedGuidanceGroupFindActiveByGuidanceGroupId.mockResolvedValue(true);

    await guidanceService.markGuidanceGroupAsDirty(context, 1);

    expect(localGroup.isDirty).toBe(true);
    expect(localGroup.update).toHaveBeenCalled();
  });

  it("does nothing if no group", async () => {
    mockGuidanceGroupFindById.mockResolvedValue(null);
    await expect(guidanceService.markGuidanceGroupAsDirty(context, 1)).resolves.toBeUndefined();
  });

  it("does nothing if no active version", async () => {
    const localGroup = { isDirty: false, update: jest.fn<(...args: any[]) => Promise<any>>().mockResolvedValue({}) };
    mockGuidanceGroupFindById.mockResolvedValue(localGroup);
    mockVersionedGuidanceGroupFindActiveByGuidanceGroupId.mockResolvedValue(null);

    await expect(guidanceService.markGuidanceGroupAsDirty(context, 1)).resolves.toBeUndefined();
  });

  it("logs and throws on error", async () => {
    mockGuidanceGroupFindById.mockRejectedValue(new Error("fail"));

    await expect(guidanceService.markGuidanceGroupAsDirty(context, 1)).rejects.toThrow();
    expect(context.logger.error).toHaveBeenCalled();
  });
});

describe("getSectionTags", () => {
  beforeEach(async () => {
    context = await buildMockContextWithToken(logger);
  });
  it("returns tags map", async () => {
    mockPlanGuidanceQuery.mockResolvedValue([{ id: 1, name: "tag1" }]);
    const result = await guidanceService.getSectionTags(context, 123);
    expect(result).toEqual({ 1: "tag1" });
  });

  it("returns empty object on error", async () => {
    mockPlanGuidanceQuery.mockRejectedValue(new Error("fail"));
    const result = await guidanceService.getSectionTags(context, 123);
    expect(result).toEqual({});
    expect(context.logger.error).toHaveBeenCalled();
  });
});

describe("getSectionTagsMap", () => {
  beforeEach(async () => {
    context = await buildMockContextWithToken(logger);
  });
  it("returns tags map", async () => {
    mockPlanGuidanceQuery.mockResolvedValue([{ id: 2, name: "tag2" }]);
    const result = await guidanceService.getSectionTagsMap(context, 456);
    expect(result).toEqual({ 2: "tag2" });
  });

  it("returns empty object on error", async () => {
    mockPlanGuidanceQuery.mockRejectedValue(new Error("fail"));
    const result = await guidanceService.getSectionTagsMap(context, 456);
    expect(result).toEqual({});
    expect(context.logger.error).toHaveBeenCalled();
  });
});

describe("getAffiliationsWithGuidanceForTemplate", () => {
  beforeEach(async () => {
    context = await buildMockContextWithToken(logger);
    jest.clearAllMocks();
  });

  it("returns [] if template not found", async () => {
    mockVersionedTemplateFindById.mockResolvedValue(null);
    const result = await guidanceService.getAffiliationsWithGuidanceForTemplate(context, 1);
    expect(result).toEqual([]);
  });

  it("returns all affiliations with associated section tag guidance", async () => {
    const mockTemplate = { id: 1, ownerId: "https://ror.org/021nxhr62" };
    mockVersionedTemplateFindById.mockResolvedValue(mockTemplate);

    mockAffiliationQuery.mockResolvedValueOnce([{ count: 1 }]); // sections with guidance
    mockAffiliationQuery.mockResolvedValueOnce([{ count: 0 }]); // questions without guidance

    mockPlanGuidanceQuery.mockResolvedValue([]);

    const result = await guidanceService.getAffiliationsWithGuidanceForTemplate(context, 1);

    expect(result).toEqual(["https://ror.org/021nxhr62"]);
  });

  it("returns template owner URI if template has question guidance", async () => {
    const mockTemplate = { id: 1, ownerId: "https://ror.org/021nxhr62" };
    mockVersionedTemplateFindById.mockResolvedValue(mockTemplate);

    mockAffiliationQuery.mockResolvedValueOnce([{ count: 0 }]); // sections without guidance
    mockAffiliationQuery.mockResolvedValueOnce([{ count: 1 }]); // questions with guidance

    mockPlanGuidanceQuery.mockResolvedValue([]);

    const result = await guidanceService.getAffiliationsWithGuidanceForTemplate(context, 1);

    expect(result).toEqual(["https://ror.org/021nxhr62"]);
  });

  it("returns ALL affiliations that have the correct tag-based guidance", async () => {
    const mockTemplate = { id: 1, ownerId: "https://ror.org/021nxhr62" };
    mockVersionedTemplateFindById.mockResolvedValue(mockTemplate);

    mockAffiliationQuery
      .mockResolvedValueOnce([{ count: 0 }])
      .mockResolvedValueOnce([{ count: 0 }])
      .mockResolvedValueOnce([
        { affiliationId: "https://ror.org/021nxhr62" },
        { affiliationId: "https://ror.org/01cwqze88" },
        { affiliationId: "https://ror.org/03yrm5c26" }
      ]);

    mockPlanGuidanceQuery.mockResolvedValue([
      { tagId: 1 },
      { tagId: 2 }
    ]);

    const result = await guidanceService.getAffiliationsWithGuidanceForTemplate(context, 1);

    expect(result).toEqual([
      "https://ror.org/021nxhr62",
      "https://ror.org/01cwqze88",
      "https://ror.org/03yrm5c26"
    ]);
  });

  it("uses the template's question tags, so orgs with guidance for them can be found", async () => {
    mockVersionedTemplateFindById.mockResolvedValue({ id: 1, ownerId: "https://ror.org/021nxhr62" });
    mockAffiliationQuery
      .mockResolvedValueOnce([{ count: 0 }])
      .mockResolvedValueOnce([{ count: 0 }])
      .mockResolvedValueOnce([{ affiliationId: "https://ror.org/yale" }]);
    // Question tags first; the section tags aren't needed
    mockPlanGuidanceQuery.mockResolvedValueOnce([{ tagId: 3 }, { tagId: 4 }]);

    const result = await guidanceService.getAffiliationsWithGuidanceForTemplate(context, 1);

    expect(mockPlanGuidanceQuery).toHaveBeenCalledTimes(1);
    expect(mockPlanGuidanceQuery.mock.calls[0][1]).toContain("versionedQuestionTags");
    expect(mockAffiliationQuery.mock.calls[2][2]).toEqual(["3", "4"]);
    expect(result).toEqual(["https://ror.org/yale"]);
  });

  it("falls back to the template's section tags when its questions have none", async () => {
    mockVersionedTemplateFindById.mockResolvedValue({ id: 1, ownerId: "https://ror.org/021nxhr62" });
    mockAffiliationQuery
      .mockResolvedValueOnce([{ count: 0 }])
      .mockResolvedValueOnce([{ count: 0 }])
      .mockResolvedValueOnce([{ affiliationId: "https://ror.org/yale" }]);
    mockPlanGuidanceQuery
      .mockResolvedValueOnce([]) // no question tags
      .mockResolvedValueOnce([{ tagId: 7 }]); // section tags

    const result = await guidanceService.getAffiliationsWithGuidanceForTemplate(context, 1);

    expect(mockPlanGuidanceQuery.mock.calls[1][1]).toContain("versionedSectionTags");
    expect(mockAffiliationQuery.mock.calls[2][2]).toEqual(["7"]);
    expect(result).toEqual(["https://ror.org/yale"]);
  });

  // A published guidance text outlives its editable one, and plans show the published text
  it("finds affiliations by their published guidance, not the editable text", async () => {
    mockVersionedTemplateFindById.mockResolvedValue({ id: 1, ownerId: "https://example.org/affiliations/1" });

    mockAffiliationQuery
      .mockResolvedValueOnce([{ count: 0 }])
      .mockResolvedValueOnce([{ count: 0 }])
      .mockResolvedValueOnce([{ affiliationId: "https://example.org/affiliations/2" }]);

    mockPlanGuidanceQuery.mockResolvedValue([{ tagId: 1 }]);

    const result = await guidanceService.getAffiliationsWithGuidanceForTemplate(context, 1);

    expect(result).toEqual(["https://example.org/affiliations/2"]);
    const tagQuery = mockAffiliationQuery.mock.calls[2][1] as string;
    expect(tagQuery).toContain("vg.guidanceText");
    expect(tagQuery).not.toContain("JOIN guidance g");
  });

  it("does not duplicate template owner URI if they match user affiliation", async () => {
    const mockTemplate = { id: 1, ownerId: "https://ror.org/021nxhr62" };
    const userContext = {
      ...context,
      token: { ...context.token, affiliationId: "https://ror.org/021nxhr62" }
    };

    mockVersionedTemplateFindById.mockResolvedValue(mockTemplate);

    mockAffiliationQuery
      .mockResolvedValueOnce([{ count: 1 }])
      .mockResolvedValueOnce([{ count: 0 }])
      .mockResolvedValueOnce([{ count: 1 }]);

    mockPlanGuidanceQuery.mockResolvedValue([
      { tagId: 1 }
    ]);

    const result = await guidanceService.getAffiliationsWithGuidanceForTemplate(userContext, 1);

    expect(result).toEqual(["https://ror.org/021nxhr62"]);
  });

  it("returns [] if no section/question guidance and no tag-based guidance", async () => {
    const mockTemplate = { id: 1, ownerId: "https://ror.org/021nxhr62" };
    mockVersionedTemplateFindById.mockResolvedValue(mockTemplate);

    mockAffiliationQuery
      .mockResolvedValueOnce([{ count: 0 }])
      .mockResolvedValueOnce([{ count: 0 }])
      .mockResolvedValueOnce([{ count: 0 }]);

    mockPlanGuidanceQuery.mockResolvedValue([
      { tagId: 1 }
    ]);

    const result = await guidanceService.getAffiliationsWithGuidanceForTemplate(context, 1);

    expect(result).toEqual([]);
  });

  it("returns [] if template has no tags and no section/question guidance", async () => {
    const mockTemplate = { id: 1, ownerId: "https://ror.org/021nxhr62" };
    mockVersionedTemplateFindById.mockResolvedValue(mockTemplate);

    mockAffiliationQuery
      .mockResolvedValueOnce([{ count: 0 }])
      .mockResolvedValueOnce([{ count: 0 }]);

    mockPlanGuidanceQuery.mockResolvedValue([]);

    const result = await guidanceService.getAffiliationsWithGuidanceForTemplate(context, 1);

    expect(result).toEqual([]);
  });

  it("logs error and returns [] on exception", async () => {
    mockVersionedTemplateFindById.mockRejectedValue(new Error("Database error"));

    const result = await guidanceService.getAffiliationsWithGuidanceForTemplate(context, 1);

    expect(result).toEqual([]);
    expect(context.logger.error).toHaveBeenCalled();
  });
});

describe("getGuidanceSourcesForPlan", () => {
  beforeEach(async () => {
    context = await buildMockContextWithToken(logger);
    jest.clearAllMocks();
  });

  it("should return [] if plan not found", async () => {
    mockPlanFindById.mockResolvedValue(null);
    const result = await guidanceService.getGuidanceSourcesForPlan(context, 1);
    expect(result).toEqual([]);
  });

  it("should return [] if versionedTemplateId is missing from plan", async () => {
    mockPlanFindById.mockResolvedValue({ id: 1 });
    const result = await guidanceService.getGuidanceSourcesForPlan(context, 1);
    expect(result).toEqual([]);
  });

  it("should return [] when section has no tags and no guidanceText", async () => {
    mockPlanFindById.mockResolvedValue({ id: 1, versionedTemplateId: 1 });
    mockPlanGuidanceQuery.mockResolvedValue([]);
    mockVersionedSectionFindById.mockResolvedValue({ guidance: null });
    mockVersionedSectionCustomizationFind.mockResolvedValue(null);
    mockVersionedTemplateFindById.mockResolvedValue({ ownerId: null });
    mockPlanGuidanceFindByPlanAndUserId.mockResolvedValue([]);

    const result = await guidanceService.getGuidanceSourcesForPlan(context, 1, 1);
    expect(result).toEqual([]);
  });

  it("should return [] if versionedQuestionId is provided but question not found", async () => {
    mockPlanFindById.mockResolvedValue(mockPlan);
    mockVersionedQuestionFindById.mockResolvedValue(null);

    const result = await guidanceService.getGuidanceSourcesForPlan(
      context, mockPlan.id, undefined, 10
    );
    expect(result).toEqual([]);
  });

  it("should return [] if customSectionId is provided but custom section not found", async () => {
    mockPlanFindById.mockResolvedValue(mockPlan);
    mockVersionedCustomSectionFindById.mockResolvedValue(null);

    const result = await guidanceService.getGuidanceSourcesForPlan(
      context, mockPlan.id, undefined, undefined, 5
    );
    expect(result).toEqual([]);
  });

  it("should return expected guidance sources for a populated plan with versionedSectionId", async () => {
    mockPlanFindById.mockResolvedValue(mockPlan);
    mockVersionedTemplateFindById.mockResolvedValue(mockVersionedTemplate);
    mockVersionedSectionFindById.mockResolvedValue({ guidance: null });
    mockVersionedSectionCustomizationFind.mockResolvedValue(null);
    mockPlanGuidanceFindByPlanAndUserId.mockResolvedValue(mockUserSelections);
    mockPlanGuidanceQuery.mockResolvedValue([
      { id: 1, name: "Data Sharing" },
      { id: 2, name: "Preservation" }
    ]);
    mockVersionedGuidanceFindBestPracticeByTagIds.mockResolvedValue(mockBestPracticeGuidance);
    mockVersionedGuidanceFindByAffiliationAndTagIds.mockImplementation((_: any, __: any, uri: any) => {
      if (uri === "https://ror.org/03yrm5c26") return Promise.resolve(mockTagBasedGuidanceCDL);
      if (uri === "https://ror.org/021nxhr62") return Promise.resolve(mockTagBasedGuidanceNSF);
      if (uri === "https://ror.org/01cwqze88") return Promise.resolve(mockTagBasedGuidanceNIH);
      return Promise.resolve([]);
    });
    mockAffiliationFindByURI.mockImplementation((_: any, __: any, uri: any) => {
      if (uri === "https://ror.org/03yrm5c26") return Promise.resolve(mockAffiliationCDL);
      if (uri === "https://ror.org/021nxhr62") return Promise.resolve(mockAffiliationNSF);
      if (uri === "https://ror.org/01cwqze88") return Promise.resolve(mockAffiliationNIH);
      return Promise.resolve(null);
    });

    const result = await guidanceService.getGuidanceSourcesForPlan(context, mockPlan.id, 1);

    expect(result).toHaveLength(4);
    expect(result).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: "bestPractice", type: "BEST_PRACTICE" }),
      expect.objectContaining({ id: "affiliation-https://ror.org/03yrm5c26" }),
      expect.objectContaining({ id: "affiliation-https://ror.org/021nxhr62", type: "TEMPLATE_OWNER" }),
      expect.objectContaining({ id: "affiliation-https://ror.org/01cwqze88", type: "USER_SELECTED" }),
    ]));
  });

  it("should return guidance sources for the versionedQuestionId path", async () => {
    mockPlanFindById.mockResolvedValue(mockPlan);
    mockVersionedQuestionFindById.mockResolvedValue({
      id: 10, versionedSectionId: 5, guidanceText: null,
    });
    mockPlanGuidanceQuery.mockResolvedValue([{ id: 1, name: "Data Sharing" }]);
    mockVersionedQuestionCustomizationFind.mockResolvedValue(null);
    mockVersionedTemplateFindById.mockResolvedValue(mockVersionedTemplate);
    mockPlanGuidanceFindByPlanAndUserId.mockResolvedValue([]);
    mockVersionedGuidanceFindBestPracticeByTagIds.mockResolvedValue(mockBestPracticeGuidance);
    mockVersionedGuidanceFindByAffiliationAndTagIds.mockResolvedValue([]);

    const result = await guidanceService.getGuidanceSourcesForPlan(
      context, mockPlan.id, undefined, 10
    );

    expect(mockVersionedQuestionFindById).toHaveBeenCalled();
    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({ id: "bestPractice", type: "BEST_PRACTICE" });
  });

  it("should return template owner source when section has guidanceText and no tags", async () => {
    mockPlanFindById.mockResolvedValue(mockPlan);
    mockPlanGuidanceQuery.mockResolvedValue([]);
    mockVersionedSectionFindById.mockResolvedValue({ guidance: "Template-level guidance" });
    mockVersionedSectionCustomizationFind.mockResolvedValue(null);
    mockVersionedTemplateFindById.mockResolvedValue(mockVersionedTemplate);
    mockPlanGuidanceFindByPlanAndUserId.mockResolvedValue([
      { affiliationId: mockVersionedTemplate.ownerId },
    ]);
    mockAffiliationFindByURI.mockResolvedValue(mockAffiliationNSF);

    const result = await guidanceService.getGuidanceSourcesForPlan(context, mockPlan.id, 1);

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      type: "TEMPLATE_OWNER",
      orgURI: mockVersionedTemplate.ownerId,
      hasGuidance: true,
    });
    expect(result[0].items[0].guidanceText).toEqual("Template-level guidance");
  });

  it("should include USER_SELECTED empty pill sources for user selections with no guidance when no tags", async () => {
    mockPlanFindById.mockResolvedValue(mockPlan);
    mockPlanGuidanceQuery.mockResolvedValue([]);
    mockVersionedSectionFindById.mockResolvedValue({ guidance: null });
    mockVersionedSectionCustomizationFind.mockResolvedValue(null);
    mockVersionedTemplateFindById.mockResolvedValue({ ownerId: null });
    mockPlanGuidanceFindByPlanAndUserId.mockResolvedValue([
      { affiliationId: "https://ror.org/01cwqze88" },
    ]);
    mockAffiliationFindByURI.mockResolvedValue(mockAffiliationNIH);

    const result = await guidanceService.getGuidanceSourcesForPlan(context, mockPlan.id, 1);

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      type: "USER_SELECTED",
      orgURI: "https://ror.org/01cwqze88",
      items: [],
      hasGuidance: false,
    });
  });

  it("should prepend section customization guidanceText to the customizing org's items, typed by its role", async () => {
    const userAffiliationUri = "https://ror.org/03yrm5c26";
    const localContext = { ...context, token: { ...context.token, affiliationId: userAffiliationUri } };
    const customizedPlan = { ...mockPlan, versionedTemplateCustomizationId: 12 };

    mockPlanFindById.mockResolvedValue(customizedPlan);
    mockVersionedTemplateCustomizationFindById.mockResolvedValueOnce({ id: 12, affiliationId: userAffiliationUri });
    mockPlanGuidanceQuery.mockResolvedValue([{ id: 1, name: "Data Sharing" }]);
    mockVersionedSectionFindById.mockResolvedValue({ guidance: null });
    mockVersionedSectionCustomizationFind.mockResolvedValue({
      guidance: "Customized section guidance",
    });
    mockVersionedTemplateFindById.mockResolvedValue(mockVersionedTemplate);
    mockPlanGuidanceFindByPlanAndUserId.mockResolvedValue([
      { affiliationId: userAffiliationUri },
    ]);
    mockVersionedGuidanceFindBestPracticeByTagIds.mockResolvedValue([]);
    mockVersionedGuidanceFindByAffiliationAndTagIds.mockResolvedValue([
      { tagId: 1, guidanceText: "CDL tag guidance" },
    ]);
    mockAffiliationFindByURI.mockResolvedValue(mockAffiliationCDL);

    const result = await guidanceService.getGuidanceSourcesForPlan(
      localContext as MyContext, customizedPlan.id, 1
    );

    // Customization is looked up by the plan's pinned versionedTemplateCustomizationId, not the user's affiliation
    expect(mockVersionedSectionCustomizationFind).toHaveBeenCalledWith(
      expect.any(String), localContext, 12, 1
    );
    const userSource = result.find((s: any) => s.id === `affiliation-${userAffiliationUri}`);
    expect(userSource).toBeDefined();
    expect(userSource.type).toEqual("TEMPLATE_CUSTOMIZER");
    expect(userSource.items[0].guidanceText).toEqual("Customized section guidance");
  });

  it("should prepend question customization guidanceText to user affiliation items", async () => {
    const userAffiliationUri = "https://ror.org/03yrm5c26";
    const localContext = { ...context, token: { ...context.token, affiliationId: userAffiliationUri } };
    const customizedPlan = { ...mockPlan, versionedTemplateCustomizationId: 12 };

    mockPlanFindById.mockResolvedValue(customizedPlan);
    mockVersionedTemplateCustomizationFindById.mockResolvedValueOnce({ id: 12, affiliationId: userAffiliationUri });
    mockVersionedQuestionFindById.mockResolvedValue({
      id: 10, versionedSectionId: 5, guidanceText: null,
    });
    mockPlanGuidanceQuery.mockResolvedValue([{ id: 1, name: "Data Sharing" }]);
    mockVersionedQuestionCustomizationFind.mockResolvedValue({
      guidanceText: "Customized question guidance",
    });
    mockVersionedTemplateFindById.mockResolvedValue(mockVersionedTemplate);
    mockPlanGuidanceFindByPlanAndUserId.mockResolvedValue([
      { affiliationId: userAffiliationUri },
    ]);
    mockVersionedGuidanceFindBestPracticeByTagIds.mockResolvedValue([]);
    mockVersionedGuidanceFindByAffiliationAndTagIds.mockResolvedValue([
      { tagId: 1, guidanceText: "CDL tag guidance" },
    ]);
    mockAffiliationFindByURI.mockResolvedValue(mockAffiliationCDL);

    const result = await guidanceService.getGuidanceSourcesForPlan(
      localContext as MyContext, customizedPlan.id, undefined, 10
    );

    expect(mockVersionedQuestionCustomizationFind).toHaveBeenCalledWith(
      expect.any(String), localContext, 12, 10
    );
    const userSource = result.find((s: any) => s.id === `affiliation-${userAffiliationUri}`);
    expect(userSource).toBeDefined();
    expect(userSource.items[0].guidanceText).toEqual("Customized question guidance");
  });

  it("should not look up customization guidance when the plan has no versionedTemplateCustomizationId", async () => {
    mockPlanFindById.mockResolvedValue(mockPlan);
    mockPlanGuidanceQuery.mockResolvedValue([]);
    mockVersionedSectionFindById.mockResolvedValue({ guidance: null });
    mockVersionedTemplateFindById.mockResolvedValue(mockVersionedTemplate);
    mockPlanGuidanceFindByPlanAndUserId.mockResolvedValue([]);

    await guidanceService.getGuidanceSourcesForPlan(context, mockPlan.id, 1);

    expect(mockVersionedSectionCustomizationFind).not.toHaveBeenCalled();
    expect(mockVersionedQuestionCustomizationFind).not.toHaveBeenCalled();
  });

  it("should not prepend guidanceText to template owner items when customSectionId is used", async () => {
    const localContext = { ...context, token: { ...context.token, affiliationId: "https://unrelated.org" } };

    mockPlanFindById.mockResolvedValue(mockPlan);
    mockVersionedCustomSectionFindById.mockResolvedValue({
      id: 5, guidance: "Custom section guidance",
    });
    mockPlanGuidanceQuery.mockResolvedValue([{ id: 1, name: "Data Sharing" }]);
    mockVersionedTemplateFindById.mockResolvedValue(mockVersionedTemplate);
    mockPlanGuidanceFindByPlanAndUserId.mockResolvedValue([
      { affiliationId: mockVersionedTemplate.ownerId },
    ]);
    mockVersionedGuidanceFindBestPracticeByTagIds.mockResolvedValue([]);
    mockVersionedGuidanceFindByAffiliationAndTagIds.mockResolvedValue([
      { tagId: 1, guidanceText: "NSF tag guidance" },
    ]);
    mockAffiliationFindByURI.mockResolvedValue(mockAffiliationNSF);

    const result = await guidanceService.getGuidanceSourcesForPlan(
      localContext as MyContext, mockPlan.id, undefined, undefined, 5
    );

    const templateOwnerSource = result.find((s: any) => s.type === "TEMPLATE_OWNER");
    expect(templateOwnerSource).toBeDefined();
    expect(templateOwnerSource.items).toHaveLength(1);
    expect(templateOwnerSource.items[0].guidanceText).toEqual("NSF tag guidance");
  });

  it("should return [] if customQuestionId is provided but custom question not found", async () => {
    mockPlanFindById.mockResolvedValue(mockPlan);
    mockVersionedCustomQuestionFindById.mockResolvedValue(null);

    const result = await guidanceService.getGuidanceSourcesForPlan(
      context, mockPlan.id, undefined, undefined, undefined, 99
    );
    expect(result).toEqual([]);
  });

  it("should use section tags when customQuestionId refers to a BASE-section question", async () => {
    mockPlanFindById.mockResolvedValue(mockPlan);
    mockVersionedCustomQuestionFindById.mockResolvedValue({
      id: 42,
      versionedSectionType: 'BASE',
      versionedSectionId: 7,
      guidanceText: null,
    });
    mockPlanGuidanceQuery.mockResolvedValue([{ id: 1, name: "Data Sharing" }]);
    mockVersionedTemplateFindById.mockResolvedValue(mockVersionedTemplate);
    mockPlanGuidanceFindByPlanAndUserId.mockResolvedValue([]);
    mockVersionedGuidanceFindBestPracticeByTagIds.mockResolvedValue(
      mockBestPracticeGuidance
    );
    mockVersionedGuidanceFindByAffiliationAndTagIds.mockResolvedValue([]);

    const result = await guidanceService.getGuidanceSourcesForPlan(
      context, mockPlan.id, undefined, undefined, undefined, 42
    );

    expect(mockVersionedCustomQuestionFindById).toHaveBeenCalled();
    expect(mockPlanGuidanceQuery.mock.calls[0][2]).toEqual(["7"]);
    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({ id: "bestPractice", type: "BEST_PRACTICE" });
  });

  it("should use template-wide tags when customQuestionId refers to a CUSTOM-section question", async () => {
    mockPlanFindById.mockResolvedValue(mockPlan);
    mockVersionedCustomQuestionFindById.mockResolvedValue({
      id: 42,
      versionedSectionType: 'CUSTOM',
      versionedSectionId: 7,
      guidanceText: null,
    });
    mockPlanGuidanceQuery.mockResolvedValue([{ id: 2, name: "Preservation" }]);
    mockVersionedTemplateFindById.mockResolvedValue(mockVersionedTemplate);
    mockPlanGuidanceFindByPlanAndUserId.mockResolvedValue([]);
    mockVersionedGuidanceFindBestPracticeByTagIds.mockResolvedValue(
      mockBestPracticeGuidance
    );
    mockVersionedGuidanceFindByAffiliationAndTagIds.mockResolvedValue([]);

    const result = await guidanceService.getGuidanceSourcesForPlan(
      context, mockPlan.id, undefined, undefined, undefined, 42
    );

    expect(mockVersionedCustomQuestionFindById).toHaveBeenCalled();
    expect(mockPlanGuidanceQuery.mock.calls[0][2]).toEqual(["973"]);
    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({ id: "bestPractice", type: "BEST_PRACTICE" });
  });

  it("should attribute guidanceText to user affiliation when the user's org added the custom question and there are no tags", async () => {
    const userAffiliationUri = "https://ror.org/03yrm5c26";
    const localContext = {
      ...context,
      token: { ...context.token, affiliationId: userAffiliationUri },
    };

    mockPlanFindById.mockResolvedValue({ ...mockPlan, versionedTemplateCustomizationId: 12 });
    mockVersionedTemplateCustomizationFindById.mockResolvedValueOnce({ id: 12, affiliationId: userAffiliationUri });
    mockVersionedCustomQuestionFindById.mockResolvedValue({
      id: 42,
      versionedSectionType: 'BASE',
      versionedSectionId: 7,
      guidanceText: "Custom question guidance text",
    });
    mockPlanGuidanceQuery.mockResolvedValue([]);
    mockVersionedTemplateFindById.mockResolvedValue(mockVersionedTemplate);
    mockPlanGuidanceFindByPlanAndUserId.mockResolvedValue([
      { affiliationId: userAffiliationUri },
    ]);
    mockAffiliationFindByURI.mockResolvedValue(mockAffiliationCDL);

    const result = await guidanceService.getGuidanceSourcesForPlan(
      localContext as MyContext, mockPlan.id, undefined, undefined, undefined, 42
    );

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      type: "TEMPLATE_CUSTOMIZER",
      orgURI: userAffiliationUri,
      hasGuidance: true,
    });
    expect(result[0].items[0].guidanceText).toEqual("Custom question guidance text");
  });

  it("should not prepend guidanceText to template owner items when customQuestionId is used", async () => {
    const localContext = {
      ...context,
      token: { ...context.token, affiliationId: "https://unrelated.org" },
    };

    mockPlanFindById.mockResolvedValue(mockPlan);
    mockVersionedCustomQuestionFindById.mockResolvedValue({
      id: 42,
      versionedSectionType: 'BASE',
      versionedSectionId: 7,
      guidanceText: "Custom question guidance",
    });
    mockPlanGuidanceQuery.mockResolvedValue([{ id: 1, name: "Data Sharing" }]);
    mockVersionedTemplateFindById.mockResolvedValue(mockVersionedTemplate);
    mockPlanGuidanceFindByPlanAndUserId.mockResolvedValue([
      { affiliationId: mockVersionedTemplate.ownerId },
    ]);
    mockVersionedGuidanceFindBestPracticeByTagIds.mockResolvedValue([]);
    mockVersionedGuidanceFindByAffiliationAndTagIds.mockResolvedValue([
      { tagId: 1, guidanceText: "NSF tag guidance" },
    ]);
    mockAffiliationFindByURI.mockResolvedValue(mockAffiliationNSF);

    const result = await guidanceService.getGuidanceSourcesForPlan(
      localContext as MyContext, mockPlan.id, undefined, undefined, undefined, 42
    );

    const templateOwnerSource = result.find((s: any) => s.type === "TEMPLATE_OWNER");
    expect(templateOwnerSource).toBeDefined();
    expect(templateOwnerSource.items).toHaveLength(1);
    expect(templateOwnerSource.items[0].guidanceText).toEqual("NSF tag guidance");
  });

  describe("when a collaborator from another org views a plan made from a customized template", () => {
    const viewerUri = "https://ror.org/collaborator-org";
    const customizerUri = "https://ror.org/03yrm5c26"; // CDL customized the template
    const ownerUri = mockVersionedTemplate.ownerId; // NSF owns the template
    const customizedPlan = { ...mockPlan, versionedTemplateCustomizationId: 12 };
    let viewerContext: MyContext;

    beforeEach(() => {
      viewerContext = { ...context, token: { ...context.token, affiliationId: viewerUri } } as MyContext;
      mockPlanFindById.mockResolvedValue(customizedPlan);
      mockVersionedTemplateFindById.mockResolvedValue(mockVersionedTemplate);
      mockPlanGuidanceFindByPlanAndUserId.mockResolvedValue([]);
      mockVersionedGuidanceFindBestPracticeByTagIds.mockResolvedValue([]);
      mockVersionedGuidanceFindByAffiliationAndTagIds.mockImplementation((_: any, __: any, uri: any) => {
        if (uri === customizerUri) return Promise.resolve([{ tagId: 1, guidanceText: "CDL tag guidance" }]);
        if (uri === ownerUri) return Promise.resolve([{ tagId: 1, guidanceText: "NSF tag guidance" }]);
        return Promise.resolve([]);
      });
      mockAffiliationFindByURI.mockImplementation((_: any, __: any, uri: any) => {
        if (uri === customizerUri) return Promise.resolve(mockAffiliationCDL);
        if (uri === ownerUri) return Promise.resolve(mockAffiliationNSF);
        return Promise.resolve(null);
      });
    });

    it("shows the customizing org's tag and customization guidance under the customizing org", async () => {
      mockVersionedTemplateCustomizationFindById.mockResolvedValueOnce({ id: 12, affiliationId: customizerUri });
      mockVersionedQuestionFindById.mockResolvedValue({ id: 10, versionedSectionId: 5, guidanceText: null });
      mockPlanGuidanceQuery.mockResolvedValue([{ id: 1, name: "Data Sharing" }]);
      mockVersionedQuestionCustomizationFind.mockResolvedValue({ guidanceText: "Customized question guidance" });

      const result = await guidanceService.getGuidanceSourcesForPlan(viewerContext, customizedPlan.id, undefined, 10);

      expect(mockVersionedTemplateCustomizationFindById).toHaveBeenCalledWith(expect.any(String), viewerContext, 12);
      expect(result.map((s: any) => [s.id, s.type])).toEqual([
        [`affiliation-${customizerUri}`, "TEMPLATE_CUSTOMIZER"],
        [`affiliation-${ownerUri}`, "TEMPLATE_OWNER"],
      ]);
      expect(result[0].items.map((i: any) => i.guidanceText)).toEqual([
        "Customized question guidance",
        "CDL tag guidance",
      ]);
      expect(result[1].items.map((i: any) => i.guidanceText)).toEqual(["NSF tag guidance"]);
    });

    it("shows a custom question's guidance under the customizing org when there are no tags", async () => {
      mockVersionedTemplateCustomizationFindById.mockResolvedValueOnce({ id: 12, affiliationId: customizerUri });
      mockVersionedCustomQuestionFindById.mockResolvedValue({
        id: 42, versionedSectionType: 'BASE', versionedSectionId: 7, guidanceText: "Custom question guidance",
      });
      mockPlanGuidanceQuery.mockResolvedValue([]);

      const result = await guidanceService.getGuidanceSourcesForPlan(
        viewerContext, customizedPlan.id, undefined, undefined, undefined, 42
      );

      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        id: `customization-${customizerUri}`,
        type: "TEMPLATE_CUSTOMIZER",
        orgURI: customizerUri,
        items: [{ guidanceText: "Custom question guidance" }],
      });
    });

    it("shows a base section's customization alongside the template owner's guidance when there are no tags", async () => {
      mockVersionedTemplateCustomizationFindById.mockResolvedValueOnce({ id: 12, affiliationId: customizerUri });
      mockVersionedSectionFindById.mockResolvedValue({ guidance: "Template-level guidance" });
      mockVersionedSectionCustomizationFind.mockResolvedValue({ guidance: "Customized section guidance" });
      mockPlanGuidanceQuery.mockResolvedValue([]);

      const result = await guidanceService.getGuidanceSourcesForPlan(viewerContext, customizedPlan.id, 1);

      expect(result).toEqual([
        expect.objectContaining({
          id: `customization-${customizerUri}`,
          type: "TEMPLATE_CUSTOMIZER",
          items: [{ guidanceText: "Customized section guidance" }],
        }),
        expect.objectContaining({
          id: `affiliation-${ownerUri}`,
          type: "TEMPLATE_OWNER",
          items: [expect.objectContaining({ guidanceText: "Template-level guidance" })],
        }),
      ]);
    });

    it("adds the customization to the template owner's tab when the template owner customized its own template", async () => {
      mockVersionedTemplateCustomizationFindById.mockResolvedValueOnce({ id: 12, affiliationId: ownerUri });
      mockVersionedSectionFindById.mockResolvedValue({ guidance: "Template-level guidance" });
      mockVersionedSectionCustomizationFind.mockResolvedValue({ guidance: "Customized section guidance" });
      mockPlanGuidanceQuery.mockResolvedValue([{ id: 1, name: "Data Sharing" }]);

      const result = await guidanceService.getGuidanceSourcesForPlan(viewerContext, customizedPlan.id, 1);

      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({ id: `affiliation-${ownerUri}`, type: "TEMPLATE_OWNER" });
      expect(result[0].items.map((i: any) => i.guidanceText)).toEqual([
        "Template-level guidance",
        "Customized section guidance",
        "NSF tag guidance",
      ]);
    });

    it("types the customizing org by its role even when it's the user's own org", async () => {
      const customizerContext = { ...context, token: { ...context.token, affiliationId: customizerUri } } as MyContext;
      mockVersionedTemplateCustomizationFindById.mockResolvedValueOnce({ id: 12, affiliationId: customizerUri });
      mockVersionedSectionFindById.mockResolvedValue({ guidance: null });
      mockVersionedSectionCustomizationFind.mockResolvedValue({ guidance: "Customized section guidance" });
      mockPlanGuidanceQuery.mockResolvedValue([{ id: 1, name: "Data Sharing" }]);

      // No planGuidance row for the user's own org, but the customization is still shown
      const result = await guidanceService.getGuidanceSourcesForPlan(customizerContext, customizedPlan.id, 1);

      const customizerSource = result.find((s: any) => s.orgURI === customizerUri);
      expect(customizerSource).toMatchObject({ id: `affiliation-${customizerUri}`, type: "TEMPLATE_CUSTOMIZER" });
      expect(customizerSource.items.map((i: any) => i.guidanceText)).toEqual([
        "Customized section guidance",
        "CDL tag guidance",
      ]);
    });

    it("doesn't show the collaborator's own org's guidance unless they selected it", async () => {
      mockVersionedTemplateCustomizationFindById.mockResolvedValueOnce({ id: 12, affiliationId: customizerUri });
      mockVersionedQuestionFindById.mockResolvedValue({ id: 10, versionedSectionId: 5, guidanceText: null });
      mockPlanGuidanceQuery.mockResolvedValue([{ id: 1, name: "Data Sharing" }]);
      mockVersionedQuestionCustomizationFind.mockResolvedValue(null);
      mockVersionedGuidanceFindByAffiliationAndTagIds.mockImplementation((_: any, __: any, uri: any) => {
        if (uri === viewerUri) return Promise.resolve([{ tagId: 1, guidanceText: "Collaborator org tag guidance" }]);
        if (uri === customizerUri) return Promise.resolve([{ tagId: 1, guidanceText: "CDL tag guidance" }]);
        return Promise.resolve([]);
      });
      mockAffiliationFindByURI.mockImplementation((_: any, __: any, uri: any) => {
        if (uri === viewerUri) return Promise.resolve(mockAffiliationNIH);
        if (uri === customizerUri) return Promise.resolve(mockAffiliationCDL);
        if (uri === ownerUri) return Promise.resolve(mockAffiliationNSF);
        return Promise.resolve(null);
      });

      const notSelected = await guidanceService.getGuidanceSourcesForPlan(viewerContext, customizedPlan.id, undefined, 10);
      expect(notSelected.some((s: any) => s.orgURI === viewerUri)).toBe(false);

      // Once they select their own org, it shows as a selection they can remove
      mockVersionedTemplateCustomizationFindById.mockResolvedValueOnce({ id: 12, affiliationId: customizerUri });
      mockPlanGuidanceFindByPlanAndUserId.mockResolvedValue([{ affiliationId: viewerUri, userId: 1 }]);
      const selected = await guidanceService.getGuidanceSourcesForPlan(viewerContext, customizedPlan.id, undefined, 10);
      expect(selected.find((s: any) => s.orgURI === viewerUri)).toMatchObject({
        id: `affiliation-${viewerUri}`,
        type: "USER_SELECTED",
        items: [expect.objectContaining({ guidanceText: "Collaborator org tag guidance" })],
      });
    });

    describe("the plan's own org (plans.affiliationId)", () => {
      const planOrgUri = "https://ror.org/01cwqze88"; // NIH stands in for the org the plan was created for

      beforeEach(() => {
        mockVersionedQuestionFindById.mockResolvedValue({ id: 10, versionedSectionId: 5, guidanceText: null });
        mockPlanGuidanceQuery.mockResolvedValue([{ id: 1, name: "Data Sharing" }]);
        mockVersionedQuestionCustomizationFind.mockResolvedValue(null);
        mockVersionedGuidanceFindByAffiliationAndTagIds.mockImplementation((_: any, __: any, uri: any) => {
          if (uri === customizerUri) return Promise.resolve([{ tagId: 1, guidanceText: "CDL tag guidance" }]);
          if (uri === ownerUri) return Promise.resolve([{ tagId: 1, guidanceText: "NSF tag guidance" }]);
          if (uri === planOrgUri) return Promise.resolve([{ tagId: 1, guidanceText: "NIH tag guidance" }]);
          return Promise.resolve([]);
        });
        mockAffiliationFindByURI.mockImplementation((_: any, __: any, uri: any) => {
          if (uri === customizerUri) return Promise.resolve(mockAffiliationCDL);
          if (uri === ownerUri) return Promise.resolve(mockAffiliationNSF);
          if (uri === planOrgUri) return Promise.resolve(mockAffiliationNIH);
          return Promise.resolve(null);
        });
      });

      it("shows the plan's org's tag guidance to a collaborator when the template isn't customized", async () => {
        const plan = { ...mockPlan, affiliationId: planOrgUri };
        mockPlanFindById.mockResolvedValue(plan);

        const result = await guidanceService.getGuidanceSourcesForPlan(viewerContext, plan.id, undefined, 10);

        expect(mockVersionedTemplateCustomizationFindById).not.toHaveBeenCalled();
        expect(result.map((s: any) => [s.id, s.type])).toEqual([
          [`affiliation-${planOrgUri}`, "PLAN_AFFILIATION"],
          [`affiliation-${ownerUri}`, "TEMPLATE_OWNER"],
        ]);
        expect(result[0].items.map((i: any) => i.guidanceText)).toEqual(["NIH tag guidance"]);
      });

      it("shows both the customizer's and the plan's org's tabs when they differ", async () => {
        const plan = { ...customizedPlan, affiliationId: planOrgUri };
        mockPlanFindById.mockResolvedValue(plan);
        mockVersionedTemplateCustomizationFindById.mockResolvedValueOnce({ id: 12, affiliationId: customizerUri });

        const result = await guidanceService.getGuidanceSourcesForPlan(viewerContext, plan.id, undefined, 10);

        expect(result.map((s: any) => [s.id, s.type])).toEqual([
          [`affiliation-${customizerUri}`, "TEMPLATE_CUSTOMIZER"],
          [`affiliation-${planOrgUri}`, "PLAN_AFFILIATION"],
          [`affiliation-${ownerUri}`, "TEMPLATE_OWNER"],
        ]);
      });

      it("shows one tab when the plan's org also customized the template", async () => {
        const plan = { ...customizedPlan, affiliationId: customizerUri };
        mockPlanFindById.mockResolvedValue(plan);
        mockVersionedTemplateCustomizationFindById.mockResolvedValueOnce({ id: 12, affiliationId: customizerUri });

        const result = await guidanceService.getGuidanceSourcesForPlan(viewerContext, plan.id, undefined, 10);

        expect(result.map((s: any) => [s.id, s.type])).toEqual([
          [`affiliation-${customizerUri}`, "TEMPLATE_CUSTOMIZER"],
          [`affiliation-${ownerUri}`, "TEMPLATE_OWNER"],
        ]);
      });

      it("shows the plan's org, typed by its role, to a user from it without a planGuidance row", async () => {
        const plan = { ...mockPlan, affiliationId: planOrgUri };
        mockPlanFindById.mockResolvedValue(plan);
        const planOrgContext = { ...context, token: { ...context.token, affiliationId: planOrgUri } } as MyContext;

        const result = await guidanceService.getGuidanceSourcesForPlan(planOrgContext, plan.id, undefined, 10);

        expect(result.map((s: any) => [s.id, s.type])).toEqual([
          [`affiliation-${planOrgUri}`, "PLAN_AFFILIATION"],
          [`affiliation-${ownerUri}`, "TEMPLATE_OWNER"],
        ]);
      });
    });
  });
});

describe("getRelevantGuidanceForPlan", () => {
  beforeEach(async () => {
    context = await buildMockContextWithToken(logger);
    jest.clearAllMocks();
  });

  it("leaves the template owner out of the selected guidance, so its guidance isn't added twice", async () => {
    const mockTemplate = { ownerId: "https://ror.org/template-owner" } as any;
    mockPlanGuidanceQuery.mockResolvedValue([]);

    await guidanceService.getRelevantGuidanceForPlan("testing", context, 42, mockTemplate, new Set([{ tagId: 7 }]));

    const [, sql, vals] = mockPlanGuidanceQuery.mock.calls[0];
    // MySqlModel.query runs the statement as one line, so check it that way
    const oneLine = sql.split(/\s+/).join(" ");
    expect(oneLine).not.toContain("--");
    expect(oneLine).toContain("AND pg.affiliationId NOT IN (?, ?, ?) AND vg.tagId IN (?);");
    expect(vals).toEqual([
      mockTemplate.ownerId,
      "",
      mockTemplate.ownerId,
      "",
      "",
      "7",
      "42",
      context.token.id.toString(),
      mockTemplate.ownerId,
      "",
      "",
      "7",
    ]);
  });

  it("includes the org that customized the template and the plan's org, and leaves them out of the selected guidance", async () => {
    const mockTemplate = { ownerId: "https://ror.org/template-owner" } as any;
    const customizerUri = "https://ror.org/customizer";
    const planAffiliationUri = "https://ror.org/plan-org";
    mockPlanGuidanceQuery.mockResolvedValue([]);

    await guidanceService.getRelevantGuidanceForPlan(
      "testing", context, 42, mockTemplate, new Set([{ tagId: 7 }]), { customizerUri, planAffiliationUri }
    );

    const [, sql, vals] = mockPlanGuidanceQuery.mock.calls[0];
    const oneLine = sql.split(/\s+/).join(" ");
    expect(oneLine).toContain("IF(a.uri = ?, 'TEMPLATE_OWNER', IF(a.uri = ?, 'TEMPLATE_CUSTOMIZER', 'PLAN_AFFILIATION'))");
    expect(oneLine).toContain("gg.affiliationId IN (?, ?, ?)");
    // The type IF
    expect(vals.slice(0, 2)).toEqual([mockTemplate.ownerId, customizerUri]);
    // The first query's IN
    expect(vals.slice(2, 5)).toEqual([mockTemplate.ownerId, customizerUri, planAffiliationUri]);
    // The second query's NOT IN
    expect(vals.slice(8, 11)).toEqual([mockTemplate.ownerId, customizerUri, planAffiliationUri]);
  });

  it("doesn't depend on who's viewing: the user's own org is neither added automatically nor typed differently", async () => {
    const mockTemplate = { ownerId: "https://ror.org/template-owner" } as any;
    mockPlanGuidanceQuery.mockResolvedValue([]);

    await guidanceService.getRelevantGuidanceForPlan(
      "testing", context, 42, mockTemplate, new Set([{ tagId: 7 }]),
      { customizerUri: "https://ror.org/customizer", planAffiliationUri: "https://ror.org/plan-org" }
    );

    const [, sql, vals] = mockPlanGuidanceQuery.mock.calls[0];
    expect(vals).not.toContain(context.token.affiliationId);
    expect(sql).not.toContain("USER_AFFILIATION");
  });

  it("passes '' rather than NULL for a missing owner, customizer or plan org, so selected guidance still loads", async () => {
    context.token.affiliationId = undefined;
    mockPlanGuidanceQuery.mockResolvedValue([]);

    await guidanceService.getRelevantGuidanceForPlan("testing", context, 42, {} as any, new Set([{ tagId: 7 }]));

    const [, , vals] = mockPlanGuidanceQuery.mock.calls[0];
    expect(vals.slice(8, 11)).toEqual(["", "", ""]);
  });

  // A published group keeps its older versions, so every branch reads only the one in use
  it("reads only the active version of a group the user selected", async () => {
    const mockTemplate = { ownerId: "https://ror.org/template-owner" } as any;
    mockPlanGuidanceQuery.mockResolvedValue([]);

    await guidanceService.getRelevantGuidanceForPlan("testing", context, 42, mockTemplate, new Set([{ tagId: 7 }]));

    const sql = mockPlanGuidanceQuery.mock.calls[0][1] as string;
    const [automatic, userSelected] = sql.split("UNION");
    expect(automatic).toMatch(/vgg\.active = 1/);
    expect(userSelected).toContain("'USER_SELECTED' AS type");
    expect(userSelected).toMatch(/vgg\.active = 1/);
  });

  it("groups guidance rows by source and merges same-tag entries", async () => {
    const mockTemplate = { ownerId: "https://ror.org/template-owner" } as any;
    const tags = new Set([
      { tagId: 7 },
      { tagId: 9 },
    ]);

    mockPlanGuidanceQuery.mockResolvedValue([
      {
        id: "bestPractice",
        label: "Best Practice",
        shortName: "BP",
        uri: "https://ror.org/best-practice",
        type: "BEST_PRACTICE",
        tagId: 7,
        tagName: "Data Sharing",
        guidanceText: "Best practice 1",
      },
      {
        id: "bestPractice",
        label: "Best Practice",
        shortName: "BP",
        uri: "https://ror.org/best-practice",
        type: "BEST_PRACTICE",
        tagId: 7,
        tagName: "Data Sharing",
        guidanceText: "Best practice 2",
      },
      {
        id: `affiliation-${mockTemplate.ownerId}`,
        label: "Owner Org",
        shortName: "OWNER",
        uri: mockTemplate.ownerId,
        type: "TEMPLATE_OWNER",
        tagId: 9,
        tagName: "Preservation",
        guidanceText: "Template owner guidance",
      },
    ]);

    const result = await guidanceService.getRelevantGuidanceForPlan(
      "testing",
      context,
      42,
      mockTemplate,
      tags
    );

    expect(mockPlanGuidanceQuery).toHaveBeenCalledTimes(1);
    expect(result).toHaveLength(2);

    const bestPractice = result.find((source: any) => source.id === "bestPractice");
    expect(bestPractice).toMatchObject({
      id: "bestPractice",
      type: "BEST_PRACTICE",
      orgURI: "https://ror.org/best-practice",
    });
    expect(bestPractice.items).toEqual([
      {
        id: 7,
        title: "Data Sharing",
        guidanceText: "Best practice 1\n\nBest practice 2",
      },
    ]);

    const ownerSource = result.find((source: any) => source.id === `affiliation-${mockTemplate.ownerId}`);
    expect(ownerSource).toMatchObject({
      id: `affiliation-${mockTemplate.ownerId}`,
      type: "TEMPLATE_OWNER",
      orgURI: mockTemplate.ownerId,
    });
    expect(ownerSource.items).toEqual([
      {
        id: 9,
        title: "Preservation",
        guidanceText: "Template owner guidance",
      },
    ]);
  });

  it("returns an empty array if no matching guidance rows are returned", async () => {
    const mockTemplate = { ownerId: "https://ror.org/template-owner" } as any;

    mockPlanGuidanceQuery.mockResolvedValue([]);

    const result = await guidanceService.getRelevantGuidanceForPlan(
      "testing",
      context,
      42,
      mockTemplate,
      new Set([{ tagId: 7 }])
    );

    expect(result).toEqual([]);
  });
});

describe("getRelevantGuidanceForVersionedQuestion", () => {
  it("filters to matching tags and adds user customization guidance, leaving the question's own guidance to getPlanSectionsAndQuestions", () => {
    const affiliation = {
      uri: "https://ror.org/user-org",
      displayName: "User Org",
      name: "User Org",
      acronyms: ["UO"],
    } as any;

    const template = { ownerId: "https://ror.org/template-owner" } as any;
    const question = {
      id: 55,
      versionedSectionId: 3,
      guidanceText: "Question guidance",
    } as any;

    const relevantTags = new Set([
      { tagId: 10, versionedQuestionId: 55 },
      { tagId: 12, versionedSectionId: 3 },
    ]);

    const availableGuidance: GuidanceSource[] = [
      {
        id: "bestPractice",
        type: "BEST_PRACTICE",
        label: "Best Practice",
        shortName: "BP",
        orgURI: "https://ror.org/best-practice",
        items: [
          { id: 10, guidanceText: "Best practice guidance" },
          { id: 99, guidanceText: "Ignore me" },
        ],
        hasGuidance: true,
      },
      {
        id: `affiliation-${template.ownerId}`,
        type: "TEMPLATE_OWNER",
        label: "Owner Org",
        shortName: "OO",
        orgURI: template.ownerId,
        items: [{ id: 10, guidanceText: "Owner tag guidance", sampleText: "Sample text" }],
        hasGuidance: true,
      },
    ];

    const sectionCustomization = {
      id: 5,
      sectionId: 3,
      guidance: "Custom section guidance",
    } as any;

    const customizations = [
      { versionedQuestionId: 55, guidanceText: "Custom guidance" },
    ] as any;

    const result = guidanceService.getRelevantGuidanceForVersionedQuestion(
      affiliation,
      sectionCustomization,
      customizations,
      relevantTags,
      availableGuidance,
      question
    );

    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "bestPractice",
          items: [{ id: 10, title: undefined, guidanceText: "Best practice guidance" }],
        }),
        expect.objectContaining({
          id: `affiliation-${template.ownerId}`,
          items: [{ id: 10, title: undefined, guidanceText: "Owner tag guidance", sampleText: "Sample text" }],
        }),
        expect.objectContaining({
          id: `customization-${affiliation.uri}`,
          items: [{ id: null, title: null, guidanceText: "Custom section guidance\n\nCustom guidance" }],
        }),
      ])
    );
  });
});

describe("getRelevantGuidanceForVersionedQuestion source type", () => {
  const customizer = { uri: "https://ror.org/customizer", displayName: "Customizer", name: "Customizer", acronyms: ["CU"] } as any;
  const question = { id: 55, versionedSectionId: 3 } as any;
  const customizations = [{ versionedQuestionId: 55, guidanceText: "Custom guidance" }] as any;

  it("defaults the customization source to TEMPLATE_CUSTOMIZER", () => {
    const result = guidanceService.getRelevantGuidanceForVersionedQuestion(
      customizer, undefined, customizations, new Set(), [], question
    );
    expect(result).toEqual([expect.objectContaining({ id: `customization-${customizer.uri}`, type: "TEMPLATE_CUSTOMIZER" })]);
  });

  it("uses TEMPLATE_CUSTOMIZER when another org customized the template", () => {
    const result = guidanceService.getRelevantGuidanceForVersionedQuestion(
      customizer, undefined, customizations, new Set(), [], question, "TEMPLATE_CUSTOMIZER"
    );
    expect(result).toEqual([expect.objectContaining({
      id: `customization-${customizer.uri}`,
      type: "TEMPLATE_CUSTOMIZER",
      orgURI: customizer.uri,
      label: "Customizer",
    })]);
  });
});

describe("findCustomQuestionTagIds", () => {
  const relevantTags = new Set([
    { versionedQuestionId: 1, tagId: 5 },
    { versionedQuestionId: 1, tagId: 6 },
    { versionedQuestionId: 2, tagId: 6 },
    { versionedQuestionId: 3, tagId: 9 },
    { versionedSectionId: 10, tagId: 7 },
  ]);

  it("uses the distinct tags of the section's template questions", () => {
    const result = guidanceService.findCustomQuestionTagIds(relevantTags, 10, [{ id: 1 }, { id: 2 }] as any);
    expect(result).toEqual([5, 6]);
  });

  it("falls back to the section's own tags when its questions have none", () => {
    const result = guidanceService.findCustomQuestionTagIds(relevantTags, 10, [{ id: 4 }] as any);
    expect(result).toEqual([7]);
  });

  it("gives a custom section's questions no tags, since their tags can't be set yet", () => {
    expect(guidanceService.findCustomQuestionTagIds(relevantTags, undefined, [])).toEqual([]);
  });
});

describe("filterGuidanceByTags", () => {
  it("copies each source with only the matching items, leaving the original unchanged", () => {
    const source = {
      id: "affiliation-x", type: "USER_SELECTED", label: "X", shortName: "X", orgURI: "x", hasGuidance: true,
      items: [{ id: 5, guidanceText: "five" }, { id: 6, guidanceText: "six" }],
    } as any;

    const [copy] = guidanceService.filterGuidanceByTags([source], [6]);
    copy.items.push({ id: null, guidanceText: "added" });

    expect(copy.items.map((i: any) => i.guidanceText)).toEqual(["six", "added"]);
    expect(source.items).toHaveLength(2);
  });
});

describe("getAllAvailableGuidanceForVersionedTemplate", () => {
  let versionedTemplate: VersionedTemplate;

  beforeEach(async () => {
    context = await buildMockContextWithToken(logger);

    versionedTemplate = new VersionedTemplate({
      id: casual.integer(1, 9999),
      templateId: casual.integer(1, 9999),
      title: casual.sentences(1),
      ownerId: casual.url,
      created: casual.date(),
      createdById: casual.integer(1, 999),
      modified: casual.date(),
      modifiedById: casual.integer(1, 999)
    })
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("returns an empty array and skips the guidance query when the template has no tags", async () => {
    jest
      .spyOn(Tag, "findTagIdsForVersionedTemplateId")
      .mockResolvedValue(new Set());

    const result = await guidanceService.getAllAvailableGuidanceForVersionedTemplate(
      "testing",
      context,
      versionedTemplate
    );

    expect(result).toEqual([]);
    expect(mockPlanGuidanceQuery).not.toHaveBeenCalled();
  });

  it("groups guidance by source and combines entries for the same tag", async () => {
    jest
      .spyOn(Tag, "findTagIdsForVersionedTemplateId")
      .mockResolvedValue(
        new Set([
          { tagId: 7, versionedSectionId: 1 },
          { tagId: 9, versionedQuestionId: 2 },
        ])
      );

    mockPlanGuidanceQuery.mockResolvedValue([
      {
        id: "bestPractice",
        type: "BEST_PRACTICE",
        label: "Best Practice",
        shortName: "BP",
        uri: "https://ror.org/best-practice",
        tagId: 7,
        tagName: "Data Sharing",
        guidanceText: "First best-practice entry",
      },
      {
        id: "bestPractice",
        type: "BEST_PRACTICE",
        label: "Best Practice",
        shortName: "BP",
        uri: "https://ror.org/best-practice",
        tagId: 7,
        tagName: "Data Sharing",
        guidanceText: "Second best-practice entry",
      },
      {
        id: "bestPractice",
        type: "BEST_PRACTICE",
        label: "Best Practice",
        shortName: "BP",
        uri: "https://ror.org/best-practice",
        tagId: 9,
        tagName: "Preservation",
        guidanceText: "Preservation guidance",
      },
      {
        id: "affiliation-https://ror.org/template-owner",
        type: "TEMPLATE_OWNER",
        label: "Template Owner",
        shortName: "TO",
        uri: "https://ror.org/template-owner",
        tagId: 7,
        tagName: "Data Sharing",
        guidanceText: "Owner guidance",
      },
    ]);

    const result = await guidanceService.getAllAvailableGuidanceForVersionedTemplate(
      "testing",
      context,
      versionedTemplate
    );

    expect(mockPlanGuidanceQuery).toHaveBeenCalledWith(
      context,
      expect.stringContaining("vg.tagId IN (?,?)"),
      // The user's own org isn't treated differently from any other org
      [versionedTemplate.ownerId, "7", "9"],
      "testing"
    );
    expect(result).toHaveLength(2);

    const bestPractice = result.find((source) => source.id === "bestPractice");
    expect(bestPractice).toMatchObject({
      type: "BEST_PRACTICE",
      label: "Best Practice",
      shortName: "BP",
      orgURI: "https://ror.org/best-practice",
      hasGuidance: true,
    });
    expect(Array.from(bestPractice?.tagIds ?? [])).toEqual([7, 9]);
    expect(bestPractice?.items).toEqual([
      {
        id: 7,
        title: "Data Sharing",
        guidanceText: "First best-practice entry\n\nSecond best-practice entry",
      },
      {
        id: 9,
        title: "Preservation",
        guidanceText: "Preservation guidance",
      },
    ]);

    const owner = result.find(
      (source) => source.id === "affiliation-https://ror.org/template-owner"
    );
    expect(owner).toMatchObject({
      type: "TEMPLATE_OWNER",
      label: "Template Owner",
      orgURI: "https://ror.org/template-owner",
      items: [
        {
          id: 7,
          title: "Data Sharing",
          guidanceText: "Owner guidance",
        },
      ],
    });
  });

  it("returns an empty array when the guidance query has no rows", async () => {
    jest
      .spyOn(Tag, "findTagIdsForVersionedTemplateId")
      .mockResolvedValue(new Set([{ tagId: 7 }]));
    mockPlanGuidanceQuery.mockResolvedValue([]);

    const result = await guidanceService.getAllAvailableGuidanceForVersionedTemplate(
      "testing",
      context,
      versionedTemplate
    );

    expect(result).toEqual([]);
  });
});
