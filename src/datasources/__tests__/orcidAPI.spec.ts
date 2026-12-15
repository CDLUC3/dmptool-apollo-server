import { jest } from '@jest/globals';
import nock from "nock";
import { KeyvAdapter } from "@apollo/utils.keyvadapter";
import { RESTDataSource } from "@apollo/datasource-rest";

import { mockAppConfigs, mockAppLogger } from '../../__tests__/mockConfigs.js';

mockAppConfigs();
mockAppLogger();


const { logger } = await import('../../logger.js');
const { buildContext, buildMockContextWithToken } = await import('../../__mocks__/context.js');
const { Authorizer, OrcidAPI } = await import("../OrcidAPI.js");
const { OrcidConfig } = await import("../../config/orcidConfig.js");

// Mock RESTDataSource methods
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mockGet = jest.spyOn(RESTDataSource.prototype as any, 'get');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mockPost = jest.spyOn(RESTDataSource.prototype as any, 'post');

nock.disableNetConnect();

afterEach(() => {
  // Clean up all mocks after each test
  nock.cleanAll();
});

describe('Authorizer', () => {
  let authorizer: InstanceType<typeof Authorizer>;
  const context = buildContext(logger);

  beforeEach(() => {
    mockPost.mockClear();

    authorizer = new Authorizer(context);
  });

  it('uses client credentials for public lookups and tracks the returned expiry', async () => {
    const mockResponse = { access_token: 'test_token', expires_in: 3600 };
    mockPost.mockResolvedValue(mockResponse);
    await authorizer.authenticate();

    expect(mockPost).toHaveBeenCalledWith(OrcidConfig.tokenPath, expect.objectContaining({
      body: expect.stringContaining('grant_type=client_credentials')
    }));
    expect(authorizer.accessToken).toBe('test_token');
    expect(authorizer.hasExpired()).toBe(false);
  });

  it('should check token expiration', () => {
    const expiredDate = new Date(Date.now() - 600 * 1000); // Set expired date
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (authorizer as any).expiry = expiredDate;
    expect(authorizer.hasExpired()).toBe(true);
  });

  it('should correctly set request headers in willSendRequest', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const request: any = { headers: {} };

    authorizer.willSendRequest('/oauth2/token', request);

    expect(request.headers['content-type']).toBe('application/x-www-form-urlencoded');
    expect(request.body).toBeUndefined();
  });
});

describe('OrcidAPI', () => {
  let orcidAPI: InstanceType<typeof OrcidAPI>;
  let mockAuthorizer: InstanceType<typeof Authorizer>;
  const context = buildContext(logger);

  beforeEach(() => {
    mockGet.mockClear();

    mockAuthorizer = new Authorizer(context);

    orcidAPI = new OrcidAPI({ cache: {} as KeyvAdapter, context });
    // The authorizer is private, so install our mock instance for header tests.
    Object.assign(orcidAPI, { authorizer: mockAuthorizer });
  });

  describe('willSendRequest', () => {
    it('should re-authenticate if token has expired and set headers', async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const request: any = { headers: {} };

      // Mock token expiration and authentication
      jest.spyOn(mockAuthorizer, 'hasExpired').mockReturnValue(true);
      jest.spyOn(mockAuthorizer, 'authenticate').mockResolvedValue(undefined);
      mockAuthorizer.accessToken = 'new_test_token';

      await orcidAPI.willSendRequest('/affiliations', request);

      expect(mockAuthorizer.authenticate).toHaveBeenCalled();
      expect(request.headers['authorization']).toBe('Bearer new_test_token');
      expect(request.headers['content-type']).toBe('application/vnd.orcid+json');
      expect(request.headers['accept']).toBe('application/vnd.orcid+json');
    });
  });

  describe('getPerson', () => {
    it('should call get with the correct orcid', async () => {
      const context = await buildMockContextWithToken(logger);
      const orcid = "0000-0000-0000-0000";
      const mockPersonResponse = JSON.stringify({
        "orcid-identifier": { path: `${OrcidConfig.baseApiUrl}/${orcid}` },
        person: {
          name: {
            "given-names": { value: "Joe" },
            "family-name": { value: "Tester" },
            visibility: "public",
          },
          emails: {
            email: [
              { email: "tester@example.com", verified: true, primary: true },
              { email: "other@example.com", verified: true, primary: false }
            ]
          }
        }
      });
      const mockEmploymentResponse = JSON.stringify({
        "affiliation-group": [{
          "summaries": [{
            "employment-summary": {
              "display-index": "1",
              organization: {
                name: "Old University",
                "disambiguated-organization": "https://ror.org/98765"
              },
              url: { value: "https://old.example.com" },
            }
          }, {
            "employment-summary": {
              "display-index": "0",
              organization: {
                name: "Test University",
                "disambiguated-organization": {
                  "disambiguated-organization-identifier": "https://ror.org/12345"
                }
              },
              url: { value: "https://test.example.com" },
            }
          }]
        }]
      });
      mockGet.mockResolvedValueOnce(mockPersonResponse);
      mockGet.mockResolvedValueOnce(mockEmploymentResponse);
      jest.spyOn(mockAuthorizer, 'hasExpired').mockReturnValue(false);

      const result = await orcidAPI.getPerson(context, orcid, 'Testing');

      expect(mockGet).toHaveBeenCalledTimes(2);
      expect(mockGet).toHaveBeenNthCalledWith(1, orcid);
      expect(mockGet).toHaveBeenNthCalledWith(2, `${orcid}/employments`);
      expect(result).toEqual({
        givenName: "Joe",
        surName: "Tester",
        email: "tester@example.com",
        orcid: orcid,
        employment: {
          name: "Test University",
          rorId: "https://ror.org/12345",
          url: "https://test.example.com"
        }
      })
    });

    it('should throw and error when get fails', async () => {
      const context = buildContext(logger);
      const orcid = "0000-0000-0000-0000";
      const mockError = new Error('API error');
      //mockGet.mockRejectedValue(mockError);
      mockGet.mockImplementation(() => {
        throw mockError
      });
      jest.spyOn(mockAuthorizer, 'hasExpired').mockReturnValue(false);

      await expect(orcidAPI.getPerson(context, orcid)).rejects.toThrow('API error');
    });
  });
});
