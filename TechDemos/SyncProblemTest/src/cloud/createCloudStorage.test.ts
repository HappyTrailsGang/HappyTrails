import { Platform } from 'react-native';
import { createCloudStorage } from './createCloudStorage';
import { GoogleDriveStorage } from './google/GoogleDriveStorage';

// Keep the real sign-in and Drive code out of this test; only the choice of backend matters.
jest.mock('./google/GoogleDriveStorage', () => ({
  GoogleDriveStorage: jest.fn(),
}));

afterEach(() => {
  jest.restoreAllMocks(); // undoes jest.replaceProperty(Platform, "OS", ...)
  jest.clearAllMocks(); // resets the GoogleDriveStorage constructor's call count
});

test('returns Google Drive storage on Android', () => {
  jest.replaceProperty(Platform, 'OS', 'android');

  expect(createCloudStorage()).toBeInstanceOf(GoogleDriveStorage);
});

// Update the "ios" row when the iCloud backend exists.
test.each(['ios', 'web', 'windows', 'macos'] as const)('returns null on %s', (os) => {
  jest.replaceProperty(Platform, 'OS', os);

  expect(createCloudStorage()).toBeNull();
  expect(GoogleDriveStorage).not.toHaveBeenCalled();
});
