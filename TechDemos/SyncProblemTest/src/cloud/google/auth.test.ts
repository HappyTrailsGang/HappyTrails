jest.mock('react-native-nitro-google-signin');

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

const DRIVE_SCOPES = ['https://www.googleapis.com/auth/drive.file'];

/**
 * Loads a fresh copy of `./auth` (and fresh mocks) for each test.
 *
 * `auth.ts` keeps an `isConfigured` flag at module level, so reusing one
 * module instance would leak configuration state between tests. `CloudError`
 * is loaded from the same fresh module registry so `instanceof` checks match.
 */
function setup(clientId = 'fake-client-id') {
  jest.resetModules();

  jest.doMock('./config', () => ({
    GOOGLE_WEB_CLIENT_ID: clientId,
    DRIVE_SCOPES,
  }));

  const sdk = jest.requireMock<typeof import('react-native-nitro-google-signin')>(
    'react-native-nitro-google-signin',
  );
  const sdk = jest.requireMock<typeof import('react-native-nitro-google-signin')>(
    'react-native-nitro-google-signin',
  );

  const auth = jest.requireActual<typeof import('./auth')>('./auth');
  const auth = jest.requireActual<typeof import('./auth')>('./auth');

  const { CloudError } = jest.requireActual<typeof import('../errors')>('../errors');
  const { CloudError } = jest.requireActual<typeof import('../errors')>('../errors');

  return {
    auth,
    google: jest.mocked(sdk.GoogleOneTapSignIn),
    statusCodes: sdk.statusCodes,
    CloudError,
  };
}

type GoogleMock = ReturnType<typeof setup>['google'];
type StatusCodeName = keyof ReturnType<typeof setup>['statusCodes'];

// ---------------------------------------------------------------------------
// Fixtures & helpers
// ---------------------------------------------------------------------------

const fakeUser = {
  id: 'user-123',
  email: 'test@example.com',
  name: 'Test User',
  givenName: 'Test',
  familyName: 'User',
  photo: null,
};

const fakeSession = {
  user: fakeUser,
  scopes: [...DRIVE_SCOPES],
  idToken: 'fake-id-token',
  serverAuthCode: null,
};

const expectedAccount = {
  id: 'user-123',
  email: 'test@example.com',
  displayName: 'Test User',
};

/** An error shaped like the ones the Google sign-in library throws. */
function googleError(code: string, message = 'Google error') {
  return Object.assign(new Error(message), { code });
}

/** Mocks every step of a successful interactive sign-in. */
function mockSuccessfulSignIn(google: GoogleMock) {
  google.checkPlayServices.mockResolvedValue(undefined);
  google.presentExplicitSignIn.mockResolvedValue({
    type: 'success',
    data: fakeSession,
  });
  google.requestScopes.mockResolvedValue({
    accessToken: 'fake-access-token',
    serverAuthCode: null,
  });
}

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

// These tests call getSignedInAccount() only because it is the simplest
// public function that triggers ensureConfigured().
describe('configuration', () => {
  test('configures Google with the appropriate settings', () => {
    const { auth, google } = setup();
    google.getCurrentUser.mockReturnValue(null);

    auth.getSignedInAccount();

    expect(google.configure).toHaveBeenCalledWith({
      webClientId: 'fake-client-id',
      scopes: DRIVE_SCOPES,
      offlineAccess: false,
    });
  });

  test('only configures Google once', () => {
    const { auth, google } = setup();
    google.getCurrentUser.mockReturnValue(null);

    auth.getSignedInAccount();
    auth.getSignedInAccount();
    auth.getSignedInAccount();

    expect(google.configure).toHaveBeenCalledTimes(1);
  });

  test('rejects a missing client ID', () => {
    const { auth, google } = setup('');

    expect(() => auth.getSignedInAccount()).toThrow(
      expect.objectContaining({
        code: 'MISCONFIGURED',
        message: expect.stringContaining('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is not set'),
      }),
    );
    expect(google.configure).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// getSignedInAccount
// ---------------------------------------------------------------------------

describe('getSignedInAccount', () => {
  test.each([
    {
      name: 'no existing session',
      session: null,
      expected: null,
    },
    {
      name: 'session without Drive permissions',
      session: { ...fakeSession, scopes: [] },
      expected: null,
    },
    {
      name: 'session with Drive permissions',
      session: fakeSession,
      expected: expectedAccount,
    },
    {
      name: 'session with additional permissions',
      session: { ...fakeSession, scopes: [...DRIVE_SCOPES, 'email'] },
      expected: expectedAccount,
    },
    {
      name: 'session without email or name',
      session: {
        ...fakeSession,
        user: { ...fakeUser, email: null, name: null },
      },
      expected: { id: 'user-123', email: null, displayName: null },
    },
  ])('$name', ({ session, expected }) => {
    const { auth, google } = setup();
    google.getCurrentUser.mockReturnValue(session);

    expect(auth.getSignedInAccount()).toEqual(expected);
  });
});

// ---------------------------------------------------------------------------
// signIn
// ---------------------------------------------------------------------------

describe('signIn', () => {
  test('returns an account and authorized access token', async () => {
    const { auth, google } = setup();
    mockSuccessfulSignIn(google);

    const result = await auth.signIn();

    expect(result).toEqual({
      account: expectedAccount,
      accessToken: 'fake-access-token',
    });
    expect(google.requestScopes).toHaveBeenCalledWith(DRIVE_SCOPES);
  });

  test('rejects as MISCONFIGURED when the client ID is missing', async () => {
    const { auth, google } = setup('');

    await expect(auth.signIn()).rejects.toMatchObject({
      code: 'MISCONFIGURED',
    });
    expect(google.presentExplicitSignIn).not.toHaveBeenCalled();
  });

  test('rejects as UNAVAILABLE when Play Services is missing', async () => {
    const { auth, google, statusCodes } = setup();
    mockSuccessfulSignIn(google);
    google.checkPlayServices.mockRejectedValue(
      googleError(statusCodes.PLAY_SERVICES_NOT_AVAILABLE),
    );

    await expect(auth.signIn()).rejects.toMatchObject({
      code: 'UNAVAILABLE',
    });
    expect(google.presentExplicitSignIn).not.toHaveBeenCalled();
  });

  test('rejects as CANCELLED when the user dismisses the account picker', async () => {
    const { auth, google } = setup();
    mockSuccessfulSignIn(google);
    google.presentExplicitSignIn.mockResolvedValue({
      type: 'cancelled',
      data: null,
    });

    await expect(auth.signIn()).rejects.toMatchObject({ code: 'CANCELLED' });
    expect(google.requestScopes).not.toHaveBeenCalled();
  });

  test('rejects as PERMISSION_DENIED when no access token is granted', async () => {
    const { auth, google } = setup();
    mockSuccessfulSignIn(google);
    google.requestScopes.mockResolvedValue({
      accessToken: null,
      serverAuthCode: null,
    });

    await expect(auth.signIn()).rejects.toMatchObject({
      code: 'PERMISSION_DENIED',
    });
  });

  test('maps errors thrown while requesting scopes', async () => {
    const { auth, google, statusCodes } = setup();
    mockSuccessfulSignIn(google);
    google.requestScopes.mockRejectedValue(googleError(statusCodes.SIGN_IN_CANCELLED));

    await expect(auth.signIn()).rejects.toMatchObject({ code: 'CANCELLED' });
  });

  test('uses the sign-in fallback message for unexpected errors', async () => {
    const { auth, google } = setup();
    mockSuccessfulSignIn(google);
    google.presentExplicitSignIn.mockRejectedValue(new Error('boom'));

    await expect(auth.signIn()).rejects.toMatchObject({
      code: 'UNKNOWN',
      message: 'Unable to sign in to Google',
    });
  });
});

// ---------------------------------------------------------------------------
// fetchAccessToken
// ---------------------------------------------------------------------------

describe('fetchAccessToken', () => {
  test('returns the access token from Google', async () => {
    const { auth, google } = setup();
    google.getTokens.mockResolvedValue({
      accessToken: 'fake-access-token',
      idToken: 'fake-id-token',
    });

    expect(await auth.fetchAccessToken()).toBe('fake-access-token');
    expect(google.getTokens).toHaveBeenCalledTimes(1);
  });

  test('reports a disconnected account when the session expires', async () => {
    const { auth, google, statusCodes } = setup();
    google.getTokens.mockRejectedValue(
      googleError(statusCodes.SIGN_IN_REQUIRED, 'Session expired'),
    );

    await expect(auth.fetchAccessToken()).rejects.toMatchObject({
      code: 'NOT_CONNECTED',
    });
  });

  test('uses the token fallback message for unexpected errors', async () => {
    const { auth, google } = setup();
    google.getTokens.mockRejectedValue(new Error('boom'));

    await expect(auth.fetchAccessToken()).rejects.toMatchObject({
      code: 'UNKNOWN',
      message: 'Unable to get a Google access token',
    });
  });
});

// ---------------------------------------------------------------------------
// invalidateAccessToken
// ---------------------------------------------------------------------------

describe('invalidateAccessToken', () => {
  test('clears the cached token', async () => {
    const { auth, google } = setup();
    google.clearCachedAccessToken.mockResolvedValue(undefined);

    await auth.invalidateAccessToken('stale-token');

    expect(google.clearCachedAccessToken).toHaveBeenCalledWith('stale-token');
  });

  test('swallows failures (best effort)', async () => {
    const { auth, google } = setup();
    google.clearCachedAccessToken.mockRejectedValue(new Error('boom'));

    await expect(auth.invalidateAccessToken('stale-token')).resolves.toBeUndefined();
  });

  test('does not require configuration', async () => {
    const { auth, google } = setup('');
    google.clearCachedAccessToken.mockResolvedValue(undefined);

    await auth.invalidateAccessToken('stale-token');

    expect(google.configure).not.toHaveBeenCalled();
    expect(google.clearCachedAccessToken).toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// signOut
// ---------------------------------------------------------------------------

describe('signOut', () => {
  test('signs out of Google', async () => {
    const { auth, google } = setup();
    google.signOut.mockResolvedValue(undefined);

    await auth.signOut();

    expect(google.signOut).toHaveBeenCalledTimes(1);
  });

  test('uses the sign-out fallback message for unexpected errors', async () => {
    const { auth, google } = setup();
    google.signOut.mockRejectedValue(new Error('boom'));

    await expect(auth.signOut()).rejects.toMatchObject({
      code: 'UNKNOWN',
      message: 'Unable to sign out of Google',
    });
  });
});

// ---------------------------------------------------------------------------
// toCloudError
// ---------------------------------------------------------------------------

describe('toCloudError', () => {
  test.each<[StatusCodeName, string]>([
    ['SIGN_IN_CANCELLED', 'CANCELLED'],
    ['SIGN_IN_REQUIRED', 'NOT_CONNECTED'],
    ['PLAY_SERVICES_NOT_AVAILABLE', 'UNAVAILABLE'],
    ['DEVELOPER_ERROR', 'MISCONFIGURED'],
  ])('maps %s to %s', (codeName, expectedCode) => {
    const { auth, statusCodes } = setup();
    const error = googleError(statusCodes[codeName]);

    const result = auth.toCloudError(error, 'Fallback');

    expect(result.code).toBe(expectedCode);
    expect(result.cause).toBe(error);
  });

  test('preserves existing CloudErrors', () => {
    const { auth, CloudError } = setup();
    const original = new CloudError('CANCELLED', 'Cancelled');

    expect(auth.toCloudError(original, 'Fallback')).toBe(original);
  });

  test.each([
    { description: 'an unrecognized Google code', error: googleError('SOMETHING_NEW') },
    { description: 'a plain Error', error: new Error('Unexpected error') },
    { description: 'a non-Error value', error: 'just a string' },
  ])('falls back to UNKNOWN for $description', ({ error }) => {
    const { auth } = setup();

    const result = auth.toCloudError(error, 'Fallback message');

    expect(result.code).toBe('UNKNOWN');
    expect(result.message).toBe('Fallback message');
    expect(result.cause).toBe(error);
  });
});
