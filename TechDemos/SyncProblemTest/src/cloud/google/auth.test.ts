jest.mock('react-native-nitro-google-signin');

const DRIVE_SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
];

function setup(clientId = 'fake-client-id') {
  jest.resetModules();

  jest.doMock('./config', () => ({
    GOOGLE_WEB_CLIENT_ID: clientId,
    DRIVE_SCOPES,
  }));

  const sdk = jest.requireMock<
    typeof import('react-native-nitro-google-signin')
  >('react-native-nitro-google-signin');

  const auth = jest.requireActual<
    typeof import('./auth')
  >('./auth');

  const { CloudError } = jest.requireActual<
    typeof import('../errors')
  >('../errors');

  return {
    auth,
    google: jest.mocked(sdk.GoogleOneTapSignIn),
    statusCodes: sdk.statusCodes,
    CloudError,
  };
}

describe('fetchAccessToken', () => {
  test('returns the access token from Google', async () => {
    const { auth, google } = setup();

    google.getTokens.mockResolvedValue({
      accessToken: 'fake-access-token',
      idToken: 'fake-id-token',
    });

    const result = await auth.fetchAccessToken();

    expect(result).toBe('fake-access-token');
    expect(google.getTokens).toHaveBeenCalledTimes(1);
  });

  test('reports a disconnected account when the session expires', async () => {
  const { auth, google, statusCodes } = setup();

  const error = Object.assign(new Error('Session expired'), {
    code: statusCodes.SIGN_IN_REQUIRED,
  });

  google.getTokens.mockRejectedValue(error);

  await expect(auth.fetchAccessToken()).rejects.toMatchObject({
    code: 'NOT_CONNECTED',
  });
});
});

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
      session: {
        ...fakeSession,
        scopes: [...DRIVE_SCOPES, 'email'],
      },
      expected: expectedAccount,
    },
    {
      name: 'session without email or name',
      session: {
        ...fakeSession,
        user: { ...fakeUser, email: null, name: null },
      },
      expected: {
        id: 'user-123',
        email: null,
        displayName: null,
      },
    },
  ])('$name', ({ session, expected }) => {
    const { auth, google } = setup();

    google.getCurrentUser.mockReturnValue(session);

    expect(auth.getSignedInAccount()).toEqual(expected);
  });
});

describe('signIn', () => {
  test('returns an account and authorized access token', async () => {
    const { auth, google } = setup();

    google.checkPlayServices.mockResolvedValue(undefined);

    google.presentExplicitSignIn.mockResolvedValue({
      type: 'success',
      data: fakeSession,
    });

    google.requestScopes.mockResolvedValue({
      accessToken: 'fake-access-token',
      serverAuthCode: null,
    });

    const result = await auth.signIn();

    expect(result).toEqual({
      account: expectedAccount,
      accessToken: 'fake-access-token',
    });

    expect(google.requestScopes).toHaveBeenCalledWith(
      DRIVE_SCOPES
    );
  });
});

test('rejects sign-in when no access token is granted', async () => {
  const { auth, google } = setup();

  google.checkPlayServices.mockResolvedValue(undefined);

  google.presentExplicitSignIn.mockResolvedValue({
    type: 'success',
    data: fakeSession,
  });

  google.requestScopes.mockResolvedValue({
    accessToken: null,
    serverAuthCode: null,
  });

  await expect(auth.signIn()).rejects.toMatchObject({
    code: 'PERMISSION_DENIED',
  });
});

describe('toCloudError', () => {
  test.each([
    ['SIGN_IN_CANCELLED', 'CANCELLED'],
    ['SIGN_IN_REQUIRED', 'NOT_CONNECTED'],
    ['PLAY_SERVICES_NOT_AVAILABLE', 'UNAVAILABLE'],
    ['DEVELOPER_ERROR', 'MISCONFIGURED'],
    ['UNRECOGNIZED_ERROR', 'UNKNOWN'],
  ])('maps %s to %s', (googleCode, expectedCode) => {
    const { auth } = setup();

    const error = Object.assign(new Error('Google error'), {
      code: googleCode,
    });

    const result = auth.toCloudError(error, 'Fallback');

    expect(result.code).toBe(expectedCode);
  });

  test('preserves existing CloudErrors', () => {
    const { auth, CloudError } = setup();

    const original = new CloudError('CANCELLED', 'Cancelled');

    expect(auth.toCloudError(original, 'Fallback')).toBe(original);
  });

  test('uses the fallback message for unexpected errors', () => {
    const { auth } = setup();

    const result = auth.toCloudError(
      new Error('Unexpected error'),
      'Fallback message'
    );

    expect(result.code).toBe('UNKNOWN');
    expect(result.message).toBe('Fallback message');
  });
});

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
      'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is not set'
    );

    expect(google.configure).not.toHaveBeenCalled();
  });
});