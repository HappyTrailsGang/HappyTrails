import { File } from 'expo-file-system';
import { fetch } from 'expo/fetch';
import { DRIVE_API, DRIVE_UPLOAD_API } from './config';
import { DriveAuthError, listFiles, uploadFile } from './driveApi';

jest.mock('expo/fetch', () => ({
  fetch: jest.fn(),
}));

jest.mock('expo-file-system', () => ({
  File: jest.fn(),
}));

const mockFetch = jest.mocked(fetch);
const mockFile = jest.mocked(File);

type FetchResponse = Awaited<ReturnType<typeof fetch>>;
type FileProperties = Pick<File, 'exists' | 'size' | 'name' | 'type'>;

const TOKEN = 'fake-token';
const UPLOAD_URL = 'https://upload.example.com/session-123';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeFile(overrides: Partial<FileProperties> = {}): File {
  return {
    exists: true,
    size: 1024,
    name: 'photo.jpg',
    type: 'image/jpeg',
    ...overrides,
  } as unknown as File;
}

function makeResponse(
  status: number,
  body: unknown = {},
  headers: Record<string, string> = {},
): FetchResponse {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: async () => body,
    headers: {
      get: (name: string) => headers[name] ?? null,
    },
  } as unknown as FetchResponse;
}

/** A successful response to the POST that opens a resumable upload session. */
function sessionOk(): FetchResponse {
  return makeResponse(200, {}, { Location: UPLOAD_URL });
}

/** A successful response to the PUT that uploads the bytes. */
function uploadOk(
  body = { id: 'abc', name: 'photo.jpg', webViewLink: 'https://example.com/abc' },
): FetchResponse {
  return makeResponse(200, body);
}

/** Queues a successful POST + PUT so the full upload flow completes. */
function mockSuccessfulUpload() {
  mockFetch.mockResolvedValueOnce(sessionOk()).mockResolvedValueOnce(uploadOk());
}

/** The parsed JSON body sent with the session-start POST. */
function sessionRequestBody() {
  const init = mockFetch.mock.calls[0][1];
  return JSON.parse(init?.body as string);
}

beforeEach(() => {
  jest.resetAllMocks();
  // Baseline: a valid local file. Tests override only what they care about.
  mockFile.mockReturnValue(makeFile());
});

// ---------------------------------------------------------------------------
// listFiles
// ---------------------------------------------------------------------------

describe('listFiles', () => {
  test('requests files with an auth header and maps them to CloudFiles', async () => {
    mockFetch.mockResolvedValue(
      makeResponse(200, {
        files: [
          { id: '123', name: 'photo.jpg', webViewLink: 'https://example.com/123' },
          { id: '456', name: 'notes.txt', webViewLink: 'https://example.com/456' },
        ],
      }),
    );

    const result = await listFiles(TOKEN);

    expect(result).toEqual([
      { id: '123', name: 'photo.jpg', webUrl: 'https://example.com/123' },
      { id: '456', name: 'notes.txt', webUrl: 'https://example.com/456' },
    ]);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(`${DRIVE_API}/files?fields=files(id,name,webViewLink)`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${TOKEN}` },
    });
  });

  test('leaves webUrl undefined when Drive omits webViewLink', async () => {
    mockFetch.mockResolvedValue(makeResponse(200, { files: [{ id: '123', name: 'photo.jpg' }] }));

    expect(await listFiles(TOKEN)).toEqual([{ id: '123', name: 'photo.jpg', webUrl: undefined }]);
  });

  test.each([
    { description: 'files is empty', body: { files: [] } },
    { description: 'files is omitted', body: {} },
  ])('returns an empty array when $description', async ({ body }) => {
    mockFetch.mockResolvedValue(makeResponse(200, body));

    expect(await listFiles(TOKEN)).toEqual([]);
  });

  test('throws DriveAuthError on HTTP 401', async () => {
    mockFetch.mockResolvedValue(makeResponse(401));

    await expect(listFiles(TOKEN)).rejects.toBeInstanceOf(DriveAuthError);
  });

  test.each([400, 403, 404, 429, 500, 503])('throws REQUEST_FAILED on HTTP %i', async (status) => {
    mockFetch.mockResolvedValue(makeResponse(status));

    await expect(listFiles(TOKEN)).rejects.toMatchObject({
      code: 'REQUEST_FAILED',
    });
  });
});

// ---------------------------------------------------------------------------
// uploadFile
// ---------------------------------------------------------------------------

describe('uploadFile', () => {
  test('opens a session, uploads the bytes, and returns the CloudFile', async () => {
    mockSuccessfulUpload();

    const result = await uploadFile(TOKEN, { uri: 'file:///photo.jpg' });

    expect(result).toEqual({
      id: 'abc',
      name: 'photo.jpg',
      webUrl: 'https://example.com/abc',
    });
    expect(mockFile).toHaveBeenCalledWith('file:///photo.jpg');
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  describe('local file validation', () => {
    test.each([
      { description: 'missing file', file: { exists: false } },
      { description: 'empty file', file: { size: 0 } },
    ])('rejects a $description without calling Drive', async ({ file }) => {
      mockFile.mockReturnValue(makeFile(file));

      await expect(uploadFile(TOKEN, { uri: 'file:///photo.jpg' })).rejects.toMatchObject({
        code: 'INVALID_FILE',
      });

      expect(mockFetch).not.toHaveBeenCalled();
    });
  });

  describe('starting the session (POST)', () => {
    test('sends the auth, upload, and content headers', async () => {
      mockSuccessfulUpload();

      await uploadFile(TOKEN, { uri: 'file:///photo.jpg' });

      expect(mockFetch).toHaveBeenNthCalledWith(
        1,
        `${DRIVE_UPLOAD_API}/files?uploadType=resumable&fields=id,name,webViewLink`,
        expect.objectContaining({
          method: 'POST',
          headers: {
            Authorization: `Bearer ${TOKEN}`,
            'Content-Type': 'application/json; charset=UTF-8',
            'X-Upload-Content-Type': 'image/jpeg',
            'X-Upload-Content-Length': '1024',
          },
        }),
      );
    });

    test('throws DriveAuthError on HTTP 401 and skips the upload', async () => {
      mockFetch.mockResolvedValueOnce(makeResponse(401));

      await expect(uploadFile(TOKEN, { uri: 'file:///photo.jpg' })).rejects.toBeInstanceOf(
        DriveAuthError,
      );

      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    test.each([400, 403, 500])(
      'throws REQUEST_FAILED on HTTP %i and skips the upload',
      async (status) => {
        mockFetch.mockResolvedValueOnce(makeResponse(status));

        await expect(uploadFile(TOKEN, { uri: 'file:///photo.jpg' })).rejects.toMatchObject({
          code: 'REQUEST_FAILED',
        });

        expect(mockFetch).toHaveBeenCalledTimes(1);
      },
    );

    test('throws REQUEST_FAILED when Drive returns no Location header', async () => {
      mockFetch.mockResolvedValueOnce(makeResponse(200));

      await expect(uploadFile(TOKEN, { uri: 'file:///photo.jpg' })).rejects.toMatchObject({
        code: 'REQUEST_FAILED',
      });

      expect(mockFetch).toHaveBeenCalledTimes(1);
    });
  });

  describe('uploading the bytes (PUT)', () => {
    test('PUTs the file to the session URL', async () => {
      mockSuccessfulUpload();
      const file = makeFile();
      mockFile.mockReturnValue(file);

      await uploadFile(TOKEN, { uri: 'file:///photo.jpg' });

      expect(mockFetch).toHaveBeenNthCalledWith(2, UPLOAD_URL, {
        method: 'PUT',
        headers: {
          'Content-Type': 'image/jpeg',
          'Content-Length': '1024',
        },
        body: file,
      });
    });

    test('throws DriveAuthError on HTTP 401', async () => {
      mockFetch.mockResolvedValueOnce(sessionOk()).mockResolvedValueOnce(makeResponse(401));

      await expect(uploadFile(TOKEN, { uri: 'file:///photo.jpg' })).rejects.toBeInstanceOf(
        DriveAuthError,
      );
    });

    test.each([400, 403, 500])('throws REQUEST_FAILED on HTTP %i', async (status) => {
      mockFetch.mockResolvedValueOnce(sessionOk()).mockResolvedValueOnce(makeResponse(status));

      await expect(uploadFile(TOKEN, { uri: 'file:///photo.jpg' })).rejects.toMatchObject({
        code: 'REQUEST_FAILED',
      });
    });
  });

  describe('metadata', () => {
    test.each([
      {
        description: 'input.mimeType over the file type',
        input: { mimeType: 'image/png' },
        file: {},
        expected: 'image/png',
      },
      {
        description: 'the file type when input.mimeType is absent',
        input: {},
        file: {},
        expected: 'image/jpeg',
      },
      {
        description: 'application/octet-stream when neither is set',
        input: {},
        file: { type: '' },
        expected: 'application/octet-stream',
      },
    ])('uses $description', async ({ input, file, expected }) => {
      mockFile.mockReturnValue(makeFile(file));
      mockSuccessfulUpload();

      await uploadFile(TOKEN, { uri: 'file:///photo.jpg', ...input });

      expect(sessionRequestBody().mimeType).toBe(expected);
      expect(mockFetch.mock.calls[1][1]?.headers).toMatchObject({
        'Content-Type': expected,
      });
    });

    test('uses input.name over the file name', async () => {
      mockSuccessfulUpload();

      await uploadFile(TOKEN, { uri: 'file:///photo.jpg', name: 'renamed.jpg' });

      expect(sessionRequestBody().name).toBe('renamed.jpg');
    });

    test('falls back to the file name when input.name is absent', async () => {
      mockSuccessfulUpload();

      await uploadFile(TOKEN, { uri: 'file:///photo.jpg' });

      expect(sessionRequestBody().name).toBe('photo.jpg');
    });
  });
});
