---
description: Creating Options with some and none, wrapping nullable-returning functions with fn and maybe, and normalizing nullish values into None.
---

# Creating Options

Use `some` and `none` to create Options. Use `fn` and `maybe` to wrap the results of existing lookups.

## Creating a Some with `some`

`some` creates a `Some` that holds the given value:

```ts
import { Option } from "byenull";

const option = Option.some(42);
// { type: 'Some', value: 42 }
```

`some` returns `None` for `null` or `undefined`:

```ts
import { Option } from "byenull";

Option.some(null);
// { type: 'None' }

Option.some(undefined);
// { type: 'None' }
```

Use `some` to wrap a nullable value before passing it to an Option pipeline:

```ts
import { Option } from "byenull";

const settings = new Map<string, string>([["theme", "dark"]]);

Option.some(settings.get("theme"));
// { type: 'Some', value: 'dark' }

Option.some(settings.get("language"));
// { type: 'None' }
```

## Creating a None with `none`

`none` creates the Option that holds nothing:

```ts
import { Option } from "byenull";

const option = Option.none();
// { type: 'None' }
```

## Returning Options from functions

Here the lookup returns `Some` for a matching user and `None` for a miss:

```ts
import { Option } from "byenull";

type User = { id: string; name: string };

const findUser = (id: string, users: User[]): Option.Option<User> => {
  const user = users.find((user) => user.id === id);
  if (user === undefined) {
    return Option.none();
  }
  return Option.some(user);
};

findUser("u1", [{ id: "u1", name: "Alice" }]);
// { type: 'Some', value: { id: 'u1', name: 'Alice' } }

findUser("u404", [{ id: "u1", name: "Alice" }]);
// { type: 'None' }
```

## Wrapping lookups with `fn`

Wrap the same lookup with `fn` to convert the `undefined` from `find` to `None`:

```ts
import { Option } from "byenull";

type User = { id: string; name: string };
type Profile = { userId: string; displayName?: string };

const users: User[] = [
  { id: "u1", name: "Alice" },
  { id: "u2", name: "Bob" },
];
const profiles: Profile[] = [{ userId: "u1", displayName: "Alice A." }];
// ---cut-before---
const findUser = Option.fn((id: string, users: User[]) => users.find((user) => user.id === id));

const findProfile = Option.fn((userId: string, profiles: Profile[]) =>
  profiles.find((profile) => profile.userId === userId),
);

findUser("u1", users);
// { type: 'Some', value: { id: 'u1', name: 'Alice' } }

findProfile("u2", profiles);
// Bob has no profile: { type: 'None' }
```

The wrapped function keeps its parameters, and its nullish results become `None`.

:::info
`fn` converts nullish _return values_. If the wrapped function throws synchronously, the throw still propagates. See [Design principles](../../explanation/design-principles) for why.
:::

## Running a lookup immediately with `maybe`

`maybe` calls a function with no arguments and wraps its result:

```ts
import { Option } from "byenull";

const theme = Option.maybe(() => document.querySelector('meta[name="theme-color"]'));
// Some<HTMLMetaElement> or None
```

Use `fn` to create a reusable function. Use `maybe` to run the lookup now.

## Async wrappers

When the function returns a Promise, `fn` and `maybe` produce an `OptionAsync`. A rejection resolves to `None`:

```ts
import { Option } from "byenull";

type Avatar = { url: string };

const fetchAvatar = Option.fn(async (userId: string) => {
  const response = await fetch(`/api/avatars/${userId}`);
  return response.json() as Promise<Avatar | null>;
});

const avatar = await fetchAvatar("u1");
// Some<Avatar>, or None when the request failed or returned null
```

We will use this fetch in the [chaining chapter](../transforming/chaining-options).
