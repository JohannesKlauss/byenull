---
description: Wrap asynchronous lookups with fn, run them with andThen, and await the pipeline result.
---

# How to mix sync and async Options

Combinators such as `map`, `andThen`, and `orElse` accept Options and Promises of Options. If a step returns a Promise, the next combinator waits for it. Await the pipeline to read the final value.

## Call an async API inside a pipeline

Wrap the asynchronous lookup with `fn` and pass it to `andThen`. The next `map` waits for the lookup and calls its callback if it receives `Some`:

```ts
import { Option } from "byenull";

type User = { id: string; name: string };
const users: User[] = [{ id: "u123", name: "Alice" }];

const findUser = Option.fn((id: string, users: User[]) => users.find((user) => user.id === id));

const fetchAvatar = Option.fn(async (user: User) => {
  const response = await fetch(`/api/avatars/${user.id}`);
  return response.json() as Promise<{ url: string } | null>;
});

const avatarUrl = await Option.pipe(
  Option.some("u123"),
  Option.andThen((id) => findUser(id, users)), // sync
  Option.andThen(fetchAvatar), // async
  Option.map((avatar) => avatar.url),
);
// Option<string>
```

## Start a pipeline from a Promise

Pass an `OptionAsync<T>` as the first argument to `pipe` and await the result:

```ts
import { Option } from "byenull";

type Config = { host: string };

const loadConfig = async (): Promise<Option.Option<Config>> => {
  const response = await fetch("/api/config");
  return Option.some((await response.json()) as Config | null);
};

const config = await Option.pipe(
  loadConfig(), // OptionAsync<Config>
  Option.map((config) => config.host),
);
// Option<string>
```

## Recover asynchronously

Pass `orElse` a fallback function that returns an `OptionAsync`:

```ts
import { Option } from "byenull";

declare function readThrough(key: string): Promise<string | null>;
declare function warmUp(): Promise<string | null>;

const value = await Option.pipe(
  Option.some("session-key"),
  Option.andThen((key) => Option.maybe(() => readThrough(key))), // async lookup
  Option.orElse(() => Option.maybe(() => warmUp())), // async fallback
  Option.unwrap("anonymous"),
);
// string
```

## Unwrap an asynchronous Option

With an `OptionAsync` input, `unwrap` returns a Promise for the value or default:

```ts
import { Option } from "byenull";

const value = await Option.unwrap(0)(Promise.resolve(Option.some(42)));
// 42
```

## Handle a mixed input type

`OptionMaybeAsync<T>` can be an Option or a Promise of an Option. Combinators accept either form:

```ts
import { Option } from "byenull";

declare const option: Option.OptionMaybeAsync<number>;

const value = Option.unwrap(0)(option);
// number | Promise<number>
```

Await `option` to get an `Option<number>` in either case. Await `value` to get the unwrapped `number`.
