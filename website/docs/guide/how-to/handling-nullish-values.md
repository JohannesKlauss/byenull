---
description: Wrap nullable lookups and API responses with some, fn, or maybe.
---

# How to handle nullish values

Convert `null` and `undefined` into `None` before passing a lookup result to a pipeline. Use `some` for an existing value, `fn` for a reusable function, or `maybe` to run a lookup once.

## Turn `Array.find` into an Option

`find` returns `undefined` when nothing matches. Wrap the lookup with `fn` so a miss returns `None`:

```ts
import { Option } from "byenull";

type User = { id: string; name: string };
const users: User[] = [
  { id: "u1", name: "Alice" },
  { id: "u2", name: "Bob" },
];

const findUser = Option.fn((id: string, users: User[]) => users.find((user) => user.id === id));

const alice = findUser("u1", users);
// { type: 'Some', value: { id: 'u1', name: 'Alice' } }

const nobody = findUser("u404", users);
// { type: 'None' }
```

To use the wrapped lookup in a pipeline, see [Pipe basics](../tutorial/transforming/pipe-basics).

## Read from a `Map` with `some`

`Map.get` returns `V | undefined`. Pass the result to `some` to turn `undefined` into `None`:

```ts
import { Option } from "byenull";

const settings = new Map<string, string>([["theme", "dark"]]);

const theme = Option.pipe(Option.some(settings.get("theme")), Option.unwrap("light"));
// 'dark', or 'light' when the key is missing
```

## Query the DOM with `maybe`

DOM lookups return `null` when nothing matches. To evaluate a lookup immediately, use `maybe`:

```ts
import { Option } from "byenull";

const main = Option.maybe(() => document.querySelector("main"));
// Some<HTMLElement> or None
```

## Read an environment variable

`process.env` values are `string | undefined`. Wrap the read in `some` to get `None` if the variable is missing:

```ts
// @types: node
import { Option } from "byenull";

const apiUrl = Option.pipe(
  Option.some(process.env.API_URL),
  Option.unwrap("http://localhost:3000"),
);
```

## Wrap a third-party lookup

Wrap a library function with `fn` when it returns `null` for "not found":

```ts
declare function getFeatureFlag(key: string): boolean | null;

import { Option } from "byenull";

const isEnabled = Option.fn(getFeatureFlag)("beta-ui");
// Some<boolean> or None
```

## Fetch data that may be missing

To handle an API that resolves with `null` or rejects, wrap the request with `fn`. The asynchronous path converts both a nullish resolution and a rejection into a `None`:

```ts
import { Option } from "byenull";

type User = { id: string; name: string };

const fetchUser = Option.fn(async (id: string) => {
  const response = await fetch(`/api/users/${id}`);
  return response.json() as Promise<User | null>;
});

const user = await fetchUser("u1");
// Some<User>, or None when the request fails or the API returns null
```

## Handle a synchronous exception

`fn` and `maybe` convert nullish return values and rejected promises. A synchronous throw propagates to the caller. To treat an exception from `JSON.parse` as absence, catch it and return a nullish value:

```ts
import { Option } from "byenull";

const parseJson = Option.fn((text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
});

const json = parseJson('{"name": "Alice"}');
// { type: 'Some', value: { name: 'Alice' } }

const broken = parseJson("not json");
// { type: 'None' }
```

If the caller needs the error, return a `Result` from [`@praha/byethrow`](https://praha-inc.github.io/byethrow/). See [Converting between Option and Result](./converting-between-option-and-result).
