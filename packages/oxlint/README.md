# byenull-oxlint

[![npm version](https://badge.fury.io/js/byenull-oxlint.svg)](https://www.npmjs.com/package/byenull-oxlint)
[![license](https://img.shields.io/badge/License-MIT-green.svg)](https://github.com/JohannesKlauss/byenull/blob/main/LICENSE)

This Oxlint plugin checks how you import and use [byenull](https://www.npmjs.com/package/byenull). It includes a preset that enables the recommended rules.

## Installation

```bash
pnpm add -D byenull-oxlint oxlint
```

## Usage

### Using the recommended preset

```ts
import oxlintByenullPlugin from "byenull-oxlint";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [oxlintByenullPlugin.recommended],
});
```

### Configuring rules manually

```ts
import { defineConfig } from "oxlint";

export default defineConfig({
  jsPlugins: [
    {
      name: "byenull",
      specifier: "byenull-oxlint",
    },
  ],
  rules: {
    "byenull/consistent-namespace": "error", // or ["error", "O"] to prefer `O`
  },
});
```

## Rules

### `byenull/consistent-namespace`

Use this rule to require either `Option` or `O` in imports from `byenull`.

The rule defaults to `"Option"`. To require `"O"`, set it as the second array element:

```ts
rules: {
  "byenull/consistent-namespace": "error", // "Option" (default)
  "byenull/consistent-namespace": ["error", "O"], // "O"
}
```

```ts
// "Option" (default)
import { O } from "byenull"; // Reported.
import { Option } from "byenull"; // Accepted.

// "O"
import { Option } from "byenull"; // Reported.
import { O } from "byenull"; // Accepted.
```

The fix renames the import and its references.

### `byenull/no-ambiguous-some-type`

Specify a concrete value type for `Option`, `OptionAsync`, `OptionMaybeAsync`, and `Some`. The rule flags `unknown`, `any`, `object`, and `{}`.

```ts
import { Option } from "byenull";

type A = Option.Option<unknown>; // Reported.
type B = Option.Option<any>; // Reported.
type C = Option.Option<object>; // Reported.
type D = Option.Option<{}>; // Reported.
type E = Option.Option<User>; // Accepted.
```

### `byenull/no-negated-type-guards`

Disallows negating `Option.isSome()` or `Option.isNone()`. Use the opposite guard instead.

```ts
import { Option } from "byenull";

if (!Option.isSome(option)) {
} // Reported.
if (Option.isNone(option)) {
} // Accepted.
```

The fix replaces the negated guard with the opposite guard.

### `byenull/prefer-option-async`

Prefers `OptionAsync<T>` over `Promise<Option<T>>`.

```ts
import { Option } from "byenull";

type A = Promise<Option.Option<string>>; // Reported.
type B = Option.OptionAsync<string>; // Accepted.
```

The fix replaces the wrapped type with `OptionAsync<T>`.

### `byenull/prefer-option-maybe-async`

Prefers `OptionMaybeAsync<T>` over a union of `Option<T> | OptionAsync<T>`.

```ts
import { Option } from "byenull";

type A = Option.Option<string> | Option.OptionAsync<string>; // Reported.
type B = Option.OptionMaybeAsync<string>; // Accepted.
```

The fix replaces the Option types with `OptionMaybeAsync<T>` and keeps any other union members.

### `byenull/prefer-option-matchers`

Prefers the [byenull-testing](https://www.npmjs.com/package/byenull-testing) matchers over manual assertions in test files (`**/*.test.*`, `**/__tests__/**/*`):

```ts
import { Option } from "byenull";

expect(Option.isSome(option)).toBe(true); // Use `expect(option).toBeSome()`.
assert(Option.isSome(option)); // Use `expect(option).toBeSome((value) => {})`.
Option.unwrap(option); // Use `expect(option).toBeSome((value) => {})`.

expect(option).toBeSome(); // Accepted.
expect(option).toBeNone(); // Accepted.
```

The rule offers fixes for assertions that use `.not`, `toBe(true)`, `toBe(false)`, `toBeTruthy()`, or `toBeFalsy()`.

### Settings

Use the `byenull` setting to specify which module names and namespaces the rules check:

```ts
import { defineConfig } from "oxlint";

export default defineConfig({
  settings: {
    byenull: {
      module: ["byenull", "custom-byenull-alias"],
      namespace: ["Option", "O", "Opt"],
    },
  },
});
```

## License

This project is licensed under the [MIT license](https://github.com/JohannesKlauss/byenull/blob/main/LICENSE).
