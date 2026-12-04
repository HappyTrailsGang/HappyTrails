import { CloudError } from '../errors';
import * as auth from './auth';
import * as drive from './driveApi';
import { GoogleDriveStorage } from './GoogleDriveStorage';

jest.mock('./auth', () => ({
  getSignedInAccount: jest.fn(),
  signIn: jest.fn(),
  signOut: jest.fn(),
  fetchAccessToken: jest.fn(),
  invalidateAccessToken: jest.fn(),
}));

// Keep the real DriveAuthError so the `instanceof` check in GoogleDriveStorage works.
jest.mock('./driveApi', () => ({
  DriveAuthError: jest.requireActual('./driveApi').DriveAuthError,
  uploadFile: jest.fn(),
  listFiles: jest.fn(),
}));

jest.mock('expo/fetch', () => ({ fetch: jest.fn() }));
jest.mock('expo-file-system', () => ({ File: jest.fn() }));

const mockAuth = jest.mocked(auth);
const mockDrive = jest.mocked(drive);

// ---------------------------------------------------------------------------
// Fixtures & helpers
// ---------------------------------------------------------------------------

const account = {
  id: 'user-123',
  email: 'test@example.com',
  displayName: 'Test User',
};

const files = [{ id: 'abc', name: 'photo.jpg', webUrl: 'https://example.com/abc' }];

/** A storage that went through interactive sign-in, so it already holds a token. */
async function connectedStorage(token = 'token-1') {
  mockAuth.signIn.mockResolvedValue({ account, accessToken: token });
  const storage = new GoogleDriveStorage();
  await storage.connect();
  return storage;
}

/** A storage restored from a previous session: it has an account but no token yet. */
async function restoredStorage() {
  mockAuth.getSignedInAccount.mockReturnValue(account);
  const storage = new GoogleDriveStorage();
  await storage.restoreSession();
  return storage;
}

beforeEach(() => {
  jest.resetAllMocks();
});

// ---------------------------------------------------------------------------
// Identity
// ---------------------------------------------------------------------------

test('identifies itself as Google Drive', () => {
  const storage = new GoogleDriveStorage();

  expect(storage.id).toBe('google-drive');
  expect(storage.displayName).toBe('Google Drive');
});

// ---------------------------------------------------------------------------
// Session
// ---------------------------------------------------------------------------

describe('restoreSession', () => {
  test('returns the signed-in account', async () => {
    mockAuth.getSignedInAccount.mockReturnValue(account);

    expect(await new GoogleDriveStorage().restoreSession()).toEqual(account);
  });

  test('returns null when there is no session', async () => {
    mockAuth.getSignedInAccount.mockReturnValue(null);

    expect(await new GoogleDriveStorage().restoreSession()).toBeNull();
  });

  test('returns null instead of throwing when auth fails', async () => {
    mockAuth.getSignedInAccount.mockImplementation(() => {
      throw new CloudError('MISCONFIGURED', 'No client ID');
    });

    expect(await new GoogleDriveStorage().restoreSession()).toBeNull();
  });

  test('leaves the storage disconnected when restore fails', async () => {
    mockAuth.getSignedInAccount.mockImplementation(() => {
      throw new Error('boom');
    });
    const storage = new GoogleDriveStorage();
    await storage.restoreSession();

    await expect(storage.listFiles()).rejects.toMatchObject({
      code: 'NOT_CONNECTED',
    });
  });
});

describe('connect', () => {
  test('returns the account from sign-in', async () => {
    mockAuth.signIn.mockResolvedValue({ account, accessToken: 'token-1' });

    expect(await new GoogleDriveStorage().connect()).toEqual(account);
  });

  test('passes sign-in errors through', async () => {
    const error = new CloudError('CANCELLED', 'Cancelled');
    mockAuth.signIn.mockRejectedValue(error);

    await expect(new GoogleDriveStorage().connect()).rejects.toBe(error);
  });
});

describe('disconnect', () => {
  test('signs out and forgets the session', async () => {
    const storage = await connectedStorage();

    await storage.disconnect();

    expect(mockAuth.signOut).toHaveBeenCalledTimes(1);
    await expect(storage.listFiles()).rejects.toMatchObject({
      code: 'NOT_CONNECTED',
    });
    expect(mockDrive.listFiles).not.toHaveBeenCalled();
  });

  test('forgets the session even when sign-out fails, and passes the error on', async () => {
    const storage = await connectedStorage();
    const error = new CloudError('UNKNOWN', 'Unable to sign out of Google');
    mockAuth.signOut.mockRejectedValue(error);

    await expect(storage.disconnect()).rejects.toBe(error);
    await expect(storage.listFiles()).rejects.toMatchObject({
      code: 'NOT_CONNECTED',
    });
  });
});

// ---------------------------------------------------------------------------
// Drive requests (listFiles / uploadFile)
// ---------------------------------------------------------------------------

describe('Drive requests', () => {
  test('listFiles passes the token to Drive and returns the files', async () => {
    const storage = await connectedStorage('token-1');
    mockDrive.listFiles.mockResolvedValue(files);

    expect(await storage.listFiles()).toEqual(files);
    expect(mockDrive.listFiles).toHaveBeenCalledWith('token-1');
  });

  test('uploadFile passes the token and input to Drive and returns the file', async () => {
    const storage = await connectedStorage('token-1');
    const input = { uri: 'file:///photo.jpg', name: 'photo.jpg' };
    mockDrive.uploadFile.mockResolvedValue(files[0]);

    expect(await storage.uploadFile(input)).toEqual(files[0]);
    expect(mockDrive.uploadFile).toHaveBeenCalledWith('token-1', input);
  });

  test('rejects as NOT_CONNECTED without touching auth or Drive when never connected', async () => {
    const storage = new GoogleDriveStorage();

    await expect(storage.listFiles()).rejects.toMatchObject({
      code: 'NOT_CONNECTED',
    });
    expect(mockAuth.fetchAccessToken).not.toHaveBeenCalled();
    expect(mockDrive.listFiles).not.toHaveBeenCalled();
  });

  describe('token caching', () => {
    test('uses the token from connect without fetching a new one', async () => {
      const storage = await connectedStorage('token-1');
      mockDrive.listFiles.mockResolvedValue(files);

      await storage.listFiles();
      await storage.listFiles();

      expect(mockAuth.fetchAccessToken).not.toHaveBeenCalled();
      expect(mockDrive.listFiles).toHaveBeenNthCalledWith(2, 'token-1');
    });

    test('fetches a token after restoreSession and caches it', async () => {
      const storage = await restoredStorage();
      mockAuth.fetchAccessToken.mockResolvedValue('fetched-token');
      mockDrive.listFiles.mockResolvedValue(files);

      await storage.listFiles();
      await storage.listFiles();

      expect(mockAuth.fetchAccessToken).toHaveBeenCalledTimes(1);
      expect(mockDrive.listFiles).toHaveBeenNthCalledWith(1, 'fetched-token');
      expect(mockDrive.listFiles).toHaveBeenNthCalledWith(2, 'fetched-token');
    });

    test('passes token fetch errors through', async () => {
      const storage = await restoredStorage();
      const error = new CloudError('NOT_CONNECTED', 'Not signed in to Google');
      mockAuth.fetchAccessToken.mockRejectedValue(error);

      await expect(storage.listFiles()).rejects.toBe(error);
      expect(mockDrive.listFiles).not.toHaveBeenCalled();
    });
  });

  describe('refresh and retry on 401', () => {
    test('invalidates the token, fetches a new one, and retries once', async () => {
      const storage = await connectedStorage('stale-token');
      mockAuth.fetchAccessToken.mockResolvedValue('fresh-token');
      mockDrive.listFiles
        .mockRejectedValueOnce(new drive.DriveAuthError(401))
        .mockResolvedValueOnce(files);

      expect(await storage.listFiles()).toEqual(files);

      expect(mockAuth.invalidateAccessToken).toHaveBeenCalledWith('stale-token');
      expect(mockDrive.listFiles).toHaveBeenCalledTimes(2);
      expect(mockDrive.listFiles).toHaveBeenNthCalledWith(1, 'stale-token');
      expect(mockDrive.listFiles).toHaveBeenNthCalledWith(2, 'fresh-token');
    });

    test('caches the refreshed token for later requests', async () => {
      const storage = await connectedStorage('stale-token');
      mockAuth.fetchAccessToken.mockResolvedValue('fresh-token');
      mockDrive.listFiles
        .mockRejectedValueOnce(new drive.DriveAuthError(401))
        .mockResolvedValue(files);

      await storage.listFiles();
      await storage.listFiles();

      expect(mockAuth.fetchAccessToken).toHaveBeenCalledTimes(1);
      expect(mockDrive.listFiles).toHaveBeenNthCalledWith(3, 'fresh-token');
    });

    test('does not retry a second time when the refreshed token is also rejected', async () => {
      const storage = await connectedStorage('stale-token');
      mockAuth.fetchAccessToken.mockResolvedValue('fresh-token');
      mockDrive.listFiles.mockRejectedValue(new drive.DriveAuthError(401));

      await expect(storage.listFiles()).rejects.toBeInstanceOf(drive.DriveAuthError);
      expect(mockDrive.listFiles).toHaveBeenCalledTimes(2);
      expect(mockAuth.fetchAccessToken).toHaveBeenCalledTimes(1);
    });

    test("passes the refresh error through when a new token can't be fetched", async () => {
      const storage = await connectedStorage('stale-token');
      const error = new CloudError('NOT_CONNECTED', 'Not signed in to Google');
      mockAuth.fetchAccessToken.mockRejectedValue(error);
      mockDrive.listFiles.mockRejectedValue(new drive.DriveAuthError(401));

      await expect(storage.listFiles()).rejects.toBe(error);
      expect(mockDrive.listFiles).toHaveBeenCalledTimes(1);
    });

    test('also retries uploads', async () => {
      const storage = await connectedStorage('stale-token');
      const input = { uri: 'file:///photo.jpg' };
      mockAuth.fetchAccessToken.mockResolvedValue('fresh-token');
      mockDrive.uploadFile
        .mockRejectedValueOnce(new drive.DriveAuthError(401))
        .mockResolvedValueOnce(files[0]);

      expect(await storage.uploadFile(input)).toEqual(files[0]);
      expect(mockDrive.uploadFile).toHaveBeenNthCalledWith(2, 'fresh-token', input);
    });
  });

  describe('error handling', () => {
    test.each([
      new CloudError('REQUEST_FAILED', 'Listing Drive files failed (HTTP 500)'),
      new CloudError('INVALID_FILE', 'Local file is missing or empty'),
    ])('passes $code through without retrying', async (error) => {
      const storage = await connectedStorage();
      mockDrive.listFiles.mockRejectedValue(error);

      await expect(storage.listFiles()).rejects.toBe(error);
      expect(mockDrive.listFiles).toHaveBeenCalledTimes(1);
      expect(mockAuth.invalidateAccessToken).not.toHaveBeenCalled();
    });

    test('wraps non-CloudErrors as REQUEST_FAILED and keeps the cause', async () => {
      const storage = await connectedStorage();
      const networkError = new TypeError('Network request failed');
      mockDrive.listFiles.mockRejectedValue(networkError);

      await expect(storage.listFiles()).rejects.toMatchObject({
        code: 'REQUEST_FAILED',
        message: 'Google Drive request failed',
        cause: networkError,
      });
      expect(mockDrive.listFiles).toHaveBeenCalledTimes(1);
    });
  });
});
