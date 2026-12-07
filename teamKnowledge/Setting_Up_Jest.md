# Setting Up Tests

## 1. Install Dependencies

From your project root, install Jest, the Expo Jest preset, and Jest's TypeScript definitions:

```bash
npx expo install jest-expo jest @types/jest --dev
```

Also install React Native Testing Library:

```bash
npx expo install @testing-library/react-native --dev
```

## 2. Configure Jest

Add the following to your existing `package.json`, preserving any existing scripts:

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watchAll",
    "test:coverage": "jest --coverage"
  },
  "jest": {
    "preset": "jest-expo"
  }
}
```

## 3. Configure TypeScript

In the `compilerOptions` section of your `tsconfig.json`, add `jest` to the `types` array:

```json
"types": ["jest"]
```

This allows TypeScript to recognize Jest's global functions, such as `describe`, `test`, and `expect`.

## 4. Create an Example Test

To verify that everything is configured correctly, create a basic test file called `example.test.ts` in your `components` folder:

```typescript
describe('Arithmetic', () => {
  test('adds two numbers', () => {
    expect(2 + 3).toBe(5);
  });

  test('subtracts two numbers', () => {
    expect(5 - 3).toBe(2);
  });
});
```

## 5. Run the Tests

From your project root, run:

```bash
npm test
```

Both arithmetic tests should pass.

### Available Test Commands

| Command                 | Description                                    |
| ----------------------- | ---------------------------------------------- |
| `npm test`              | Run all tests once.                            |
| `npm run test:watch`    | Automatically rerun tests when files change.   |
| `npm run test:coverage` | Run tests and generate a code coverage report. |
