export const GoogleOneTapSignIn = {
  configure: jest.fn(),
  getCurrentUser: jest.fn(),
  checkPlayServices: jest.fn(),
  presentExplicitSignIn: jest.fn(),
  requestScopes: jest.fn(),
  getTokens: jest.fn(),
  clearCachedAccessToken: jest.fn(),
  signOut: jest.fn(),
};

export function isSuccessResponse(response: { type: string }) {
  return response.type === 'success';
}

export function isErrorWithCode(error: unknown) {
  return (
    error instanceof Error &&
    'code' in error &&
    typeof error.code === 'string'
  );
}

export const statusCodes = {
  SIGN_IN_CANCELLED: 'SIGN_IN_CANCELLED',
  SIGN_IN_REQUIRED: 'SIGN_IN_REQUIRED',
  PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE',
  DEVELOPER_ERROR: 'DEVELOPER_ERROR',
};