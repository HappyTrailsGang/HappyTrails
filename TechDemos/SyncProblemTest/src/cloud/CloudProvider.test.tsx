import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { CloudProvider, useCloud } from './CloudProvider';
import { CloudError } from './errors';
import type { CloudAccount, CloudStorage } from './types';

// ---------------------------------------------------------------------------
// Fixtures & helpers
// ---------------------------------------------------------------------------

const account: CloudAccount = {
  id: 'user-123',
  email: 'test@example.com',
  displayName: 'Test User',
};

const otherAccount: CloudAccount = {
  id: 'user-456',
  email: 'other@example.com',
  displayName: 'Other User',
};

const file = { id: 'abc', name: 'photo.jpg', webUrl: 'https://example.com/abc' };

type MockStorage = jest.Mocked<CloudStorage>;

/** A fake backend. By default it restores no session. */
function makeStorage(): MockStorage {
  return {
    id: 'google-drive',
    displayName: 'Fake Cloud',
    restoreSession: jest.fn().mockResolvedValue(null),
    connect: jest.fn().mockResolvedValue(account),
    disconnect: jest.fn().mockResolvedValue(undefined),
    uploadFile: jest.fn().mockResolvedValue(file),
    listFiles: jest.fn().mockResolvedValue([file]),
  };
}

/** A promise you can settle from the test, to inspect in-between states. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/**
 * Renders `useCloud()` inside a `CloudProvider`. `setStorage` + `rerender`
 * swaps the backend, as if the root layout passed a different one.
 */
async function renderCloud(initialStorage: CloudStorage | null) {
  let storage = initialStorage;
  const wrapper = ({ children }: { children: ReactNode }) => (
    <CloudProvider storage={storage}>{children}</CloudProvider>
  );
  const hook = await renderHook(() => useCloud(), { wrapper });
  return {
    ...hook,
    setStorage: (next: CloudStorage | null) => {
      storage = next;
    },
  };
}

/** Renders with a storage whose restore has finished with the given result. */
async function renderSettled(restored: CloudAccount | null) {
  const storage = makeStorage();
  storage.restoreSession.mockResolvedValue(restored);
  const hook = await renderCloud(storage);
  await waitFor(() =>
    expect(hook.result.current.status).toBe(restored ? 'connected' : 'disconnected'),
  );
  return { ...hook, storage };
}

// ---------------------------------------------------------------------------
// useCloud
// ---------------------------------------------------------------------------

describe('useCloud', () => {
  test('throws outside a CloudProvider', async () => {
    // React logs the thrown render error; keep the test output clean.
    jest.spyOn(console, 'error').mockImplementation(() => {});

    await expect(renderHook(() => useCloud())).rejects.toThrow(
      'useCloud must be used inside <CloudProvider>',
    );

    jest.mocked(console.error).mockRestore();
  });
});

// ---------------------------------------------------------------------------
// Unsupported (storage = null)
// ---------------------------------------------------------------------------

describe('without a storage backend', () => {
  test('reports unsupported with no account or provider name', async () => {
    const { result } = await renderCloud(null);

    expect(result.current).toMatchObject({
      status: 'unsupported',
      account: null,
      providerName: null,
    });
  });

  test('connect rejects as UNAVAILABLE', async () => {
    const { result } = await renderCloud(null);

    await act(async () => {
      await expect(result.current.connect()).rejects.toMatchObject({
        code: 'UNAVAILABLE',
      });
    });
    expect(result.current.status).toBe('unsupported');
  });

  // Calling without awaiting first: a synchronous throw would escape the
  // returned promise and fail the test instead of reaching `.rejects`.
  test.each([
    {
      name: 'uploadFile',
      call: (cloud: ReturnType<typeof useCloud>) => cloud.uploadFile({ uri: 'file:///photo.jpg' }),
    },
    {
      name: 'listFiles',
      call: (cloud: ReturnType<typeof useCloud>) => cloud.listFiles(),
    },
  ])('$name rejects as UNAVAILABLE', async ({ call }) => {
    const { result } = await renderCloud(null);

    const promise = call(result.current);

    await expect(promise).rejects.toMatchObject({ code: 'UNAVAILABLE' });
  });

  test('disconnect does nothing', async () => {
    const { result } = await renderCloud(null);

    await act(() => result.current.disconnect());

    expect(result.current.status).toBe('unsupported');
  });
});

// ---------------------------------------------------------------------------
// Restoring a session on mount
// ---------------------------------------------------------------------------

describe('restoring a session', () => {
  test('starts in restoring with the provider name', async () => {
    const storage = makeStorage();
    storage.restoreSession.mockReturnValue(deferred<CloudAccount | null>().promise);

    const { result } = await renderCloud(storage);

    expect(result.current).toMatchObject({
      status: 'restoring',
      account: null,
      providerName: 'Fake Cloud',
    });
    expect(storage.restoreSession).toHaveBeenCalledTimes(1);
  });

  test('becomes connected with the restored account', async () => {
    const { result } = await renderSettled(account);

    expect(result.current.account).toEqual(account);
  });

  test('becomes disconnected when there is no session', async () => {
    const { result } = await renderSettled(null);

    expect(result.current.account).toBeNull();
  });

  test('ignores a restore that finishes after the storage was replaced', async () => {
    const slow = deferred<CloudAccount | null>();
    const first = makeStorage();
    first.restoreSession.mockReturnValue(slow.promise);
    const second = makeStorage();

    const { result, rerender, setStorage } = await renderCloud(first);
    setStorage(second);
    await rerender({});
    await waitFor(() => expect(result.current.status).toBe('disconnected'));

    await act(async () => {
      slow.resolve(account);
      await slow.promise;
    });

    expect(result.current.status).toBe('disconnected');
    expect(result.current.account).toBeNull();
  });

  test('becomes disconnected when restoreSession rejects', async () => {
    const storage = makeStorage();
    storage.restoreSession.mockRejectedValue(new Error('boom'));

    const { result } = await renderCloud(storage);

    await waitFor(() => expect(result.current.status).toBe('disconnected'));
    expect(result.current.account).toBeNull();
  });

  test('ignores a failed restore that finishes after the storage was replaced', async () => {
    const slow = deferred<CloudAccount | null>();
    const first = makeStorage();
    first.restoreSession.mockReturnValue(slow.promise);
    const second = makeStorage();
    second.restoreSession.mockResolvedValue(account);

    const { result, rerender, setStorage } = await renderCloud(first);
    setStorage(second);
    await rerender({});
    await waitFor(() => expect(result.current.status).toBe('connected'));

    await act(async () => {
      slow.reject(new Error('boom'));
      await slow.promise.catch(() => {});
    });

    expect(result.current.status).toBe('connected');
    expect(result.current.account).toEqual(account);
  });
});

// ---------------------------------------------------------------------------
// connect
// ---------------------------------------------------------------------------

describe('connect', () => {
  test('shows connecting, then connected with the account', async () => {
    const { result, storage } = await renderSettled(null);
    const pending = deferred<CloudAccount>();
    storage.connect.mockReturnValue(pending.promise);

    let connecting!: Promise<void>;
    await act(async () => {
      connecting = result.current.connect();
    });
    expect(result.current.status).toBe('connecting');

    await act(async () => {
      pending.resolve(account);
      await connecting;
    });
    expect(result.current.status).toBe('connected');
    expect(result.current.account).toEqual(account);
  });

  test('returns to disconnected and rethrows when connect fails', async () => {
    const { result, storage } = await renderSettled(null);
    const error = new CloudError('CANCELLED', 'Cancelled');
    storage.connect.mockRejectedValue(error);

    await act(async () => {
      await expect(result.current.connect()).rejects.toBe(error);
    });

    expect(result.current.status).toBe('disconnected');
    expect(result.current.account).toBeNull();
  });

  test('stays connected with the previous account when reconnecting fails', async () => {
    const { result, storage } = await renderSettled(account);
    const error = new CloudError('CANCELLED', 'Cancelled');
    storage.connect.mockRejectedValue(error);

    await act(async () => {
      await expect(result.current.connect()).rejects.toBe(error);
    });

    expect(result.current.status).toBe('connected');
    expect(result.current.account).toEqual(account);
  });

  test('switches to the new account when reconnecting succeeds', async () => {
    const { result, storage } = await renderSettled(account);
    storage.connect.mockResolvedValue(otherAccount);

    await act(() => result.current.connect());

    expect(result.current.account).toEqual(otherAccount);
  });
});

// ---------------------------------------------------------------------------
// disconnect
// ---------------------------------------------------------------------------

describe('disconnect', () => {
  test('disconnects the storage and clears the account', async () => {
    const { result, storage } = await renderSettled(account);

    await act(() => result.current.disconnect());

    expect(storage.disconnect).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe('disconnected');
    expect(result.current.account).toBeNull();
  });

  test('still clears the account when the storage fails, and rethrows', async () => {
    const { result, storage } = await renderSettled(account);
    const error = new CloudError('UNKNOWN', 'Unable to sign out of Google');
    storage.disconnect.mockRejectedValue(error);

    await act(async () => {
      await expect(result.current.disconnect()).rejects.toBe(error);
    });

    expect(result.current.status).toBe('disconnected');
    expect(result.current.account).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// File operations
// ---------------------------------------------------------------------------

describe('file operations', () => {
  test('uploadFile delegates to the storage', async () => {
    const { result, storage } = await renderSettled(account);
    const input = { uri: 'file:///photo.jpg', name: 'photo.jpg' };

    expect(await result.current.uploadFile(input)).toEqual(file);
    expect(storage.uploadFile).toHaveBeenCalledWith(input);
  });

  test('listFiles delegates to the storage', async () => {
    const { result, storage } = await renderSettled(account);

    expect(await result.current.listFiles()).toEqual([file]);
    expect(storage.listFiles).toHaveBeenCalledTimes(1);
  });

  test('passes storage errors through', async () => {
    const { result, storage } = await renderSettled(account);
    const error = new CloudError('REQUEST_FAILED', 'Google Drive request failed');
    storage.listFiles.mockRejectedValue(error);

    await expect(result.current.listFiles()).rejects.toBe(error);
  });
});
