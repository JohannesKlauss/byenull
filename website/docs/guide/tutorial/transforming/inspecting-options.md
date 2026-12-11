---
description: Run side effects such as logging at any step of a pipeline with inspect and inspectNone, without changing the Option that flows through it.
---

# Inspecting options

Use `inspect` to log a `Some` value and `inspectNone` to log that a value is missing. Both return the original Option after the callback runs.

## Observing values with `inspect`

`inspect` calls its function with the value in `Some` and skips it for `None`:

```ts
import { Option } from "byenull";

const found = Option.pipe(
  Option.some(42),
  Option.inspect((value) => console.log("Value:", value)),
  Option.map((value) => value * 2),
);
// Console: "Value: 42"
// { type: 'Some', value: 84 }

const missing = Option.pipe(
  Option.none(),
  Option.inspect((value: number) => console.log("Value:", value)), // Not called
);
// { type: 'None' }
```

The callback can return `void` or `Promise<void>`.

## Observing `None` with `inspectNone`

`inspectNone` calls its function for `None` and skips it for `Some`. The callback takes no arguments:

```ts
import { Option } from "byenull";

const missing = Option.pipe(
  Option.none(),
  Option.inspectNone(() => console.warn("No value present")),
);
// Console: "No value present"
// { type: 'None' }

const found = Option.pipe(
  Option.some(42),
  Option.inspectNone(() => console.warn("No value present")), // Not called
);
// { type: 'Some', value: 42 }
```

## Tracing a pipeline

Put `inspect` after the user lookup and `inspectNone` after the avatar lookup:

```ts
import { Option } from "byenull";

type User = { id: string; name: string; avatarId: string };
type Avatar = { id: string; url: string };

const users = new Map<string, User>([
  ["u1", { id: "u1", name: "Alice", avatarId: "a1" }],
  ["u2", { id: "u2", name: "Bob", avatarId: "a2" }],
]);
const avatars = new Map<string, Avatar>([
  ["a1", { id: "a1", url: "https://cdn.example.com/a1.png" }],
]);

const findUser = Option.fn((id: string) => users.get(id));
const findAvatar = Option.fn((avatarId: string) => avatars.get(avatarId));

const avatarUrl = Option.pipe(
  findUser("u1"),
  Option.inspect((user) => console.log("Found user:", user.name)),
  Option.andThen((user) => findAvatar(user.avatarId)),
  Option.map((avatar) => avatar.url),
  Option.inspectNone(() => console.warn("No user or avatar found")),
);
// Console: "Found user: Alice"
// { type: 'Some', value: 'https://cdn.example.com/a1.png' }

const missing = Option.pipe(
  findUser("u2"),
  Option.inspect((user) => console.log("Found user:", user.name)),
  Option.andThen((user) => findAvatar(user.avatarId)),
  Option.map((avatar) => avatar.url),
  Option.inspectNone(() => console.warn("No user or avatar found")),
);
// Console: "Found user: Bob"
// Console: "No user or avatar found"
// { type: 'None' }
```

In the second pipeline, `inspect` logs the user name. The avatar lookup returns `None`, so `inspectNone` logs the miss.

## Wait for an asynchronous callback

If the callback returns a Promise, the inspection step returns a Promise that resolves to the original Option after the callback completes. See [Mixing sync and async](../../how-to/writing-async-pipelines).

## References

| API                                                  | Purpose                               |
| ---------------------------------------------------- | ------------------------------------- |
| [inspect(fn)](/api/functions/Option.inspect)         | Run a side effect on the `Some` value |
| [inspectNone(fn)](/api/functions/Option.inspectNone) | Run a side effect on a `None`         |
