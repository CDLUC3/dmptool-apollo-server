import type { MyContext } from '../../context.js';
import {
  maskEmail,
  resolveEmail,
  resolveEmails,
} from '../emailMasking.js';

const authed = { token: { id: 1 } } as unknown as MyContext;
const anonymous = { token: null } as unknown as MyContext;

describe('maskEmail', () => {
  it('keeps the first and last character of the name and the domain', () => {
    expect(maskEmail('robin@example.com')).toEqual('r*****n@example.com');
  });

  it('does not reveal short names', () => {
    expect(maskEmail('ab@example.com')).toEqual('a*****@example.com');
    expect(maskEmail('a@example.com')).toEqual('a*****@example.com');
  });

  it('masks values that are not valid emails and ignores empty values', () => {
    expect(maskEmail('not-an-email')).toEqual('*****');
    expect(maskEmail(null)).toBeNull();
    expect(maskEmail(undefined)).toBeNull();
    expect(maskEmail('')).toEqual('');
  });
});

describe('resolveEmail', () => {
  it('returns the full email for authenticated users', () => {
    expect(resolveEmail('robin@example.com', authed)).toEqual('robin@example.com');
  });

  it('masks the email for unauthenticated users', () => {
    expect(resolveEmail('robin@example.com', anonymous)).toEqual('r*****n@example.com');
    expect(resolveEmail('robin@example.com', { token: {} } as unknown as MyContext)).toEqual('r*****n@example.com');
  });
});

describe('resolveEmails', () => {
  it('masks every email in the list for unauthenticated users', () => {
    expect(resolveEmails(['robin@example.com', 'sam@example.org'], anonymous))
      .toEqual(['r*****n@example.com', 's*****m@example.org']);
  });

  it('returns null when there is no list', () => {
    expect(resolveEmails(null, anonymous)).toBeNull();
  });
});
