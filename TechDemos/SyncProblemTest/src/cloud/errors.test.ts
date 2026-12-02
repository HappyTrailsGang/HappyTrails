import { CloudError, isCloudError } from './errors';

describe('CloudError', () => {
    test('extends the standard Error class', () => {
        const error = new CloudError('UNKNOWN', 'Test message');

        expect(error).toBeInstanceOf(Error);
        expect(error).toBeInstanceOf(CloudError);
    });

    test('can be thrown', () => {
        expect(() => {
            throw new CloudError('UNKNOWN', 'Test message');
        }).toThrow(CloudError);
    });

    test.each([
        new Error('Underlying error'),
        'Something went wrong',
        { status: 403 },
        null,
        undefined,
    ])('preserves cause %p', (cause) => {
        const error = new CloudError('UNKNOWN', 'Test message', cause);

        expect(error.cause).toBe(cause);
    });
});

describe('isCloudError', () => {
    test.each([
        { input: new CloudError('UNKNOWN', 'Test'), expected: true },
        { input: new Error('Test'), expected: false },
        { input: new TypeError('Test'), expected: false },
        { input: null, expected: false },
        { input: undefined, expected: false },
        { input: 'CloudError', expected: false },
        { input: 42, expected: false },
        { input: {}, expected: false },
        {
            input: {
                name: 'CloudError',
                code: 'UNKNOWN',
                message: 'Test',
            },
            expected: false,
        },
    ])('returns $expected for $input', ({ input, expected }) => {
        expect(isCloudError(input)).toBe(expected);
    });
});