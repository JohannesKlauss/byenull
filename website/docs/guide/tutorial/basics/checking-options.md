---
description: Use isSome and isNone to narrow an Option and isOption to check the shape of an unknown value.
---

# Checking Options

TypeScript uses the `type` property to distinguish `Some` from `None`. Call `isSome` or `isNone` to narrow an Option before reading `value`.

## Checking for a Some with `isSome`

`isSome` returns `true` when the Option holds a value, and narrows the type in the branch:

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

const user = findUser("u1", users);

if (Option.isSome(user)) {
  console.log(user.value); // { id: 'u1', name: 'Alice' }
} else {
  console.log("No such user");
}
```

Inside the `if` branch, TypeScript knows the Option is a `Some`, so `user.value` is the `User`.

## Checking for a None with `isNone`

`isNone` returns `true` for `None` and narrows the type in that branch:

```ts
import { Option } from "byenull";

type User = { id: string; name: string };

const findUser = Option.fn((id: string, users: User[]) => users.find((user) => user.id === id));
// ---cut-before---
const user = findUser("u404", [{ id: "u1", name: "Alice" }]);

if (Option.isNone(user)) {
  console.log("User not found"); // this branch runs
}
```

## Check a user and profile lookup

Use both guards to choose a display name. Return "Guest" if the user is missing. If the user exists, use the profile display name when available and the user name otherwise:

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

const displayName = (id: string): string => {
  const user = findUser(id, users);
  if (Option.isNone(user)) {
    return "Guest";
  }
  const profile = findProfile(user.value.id, profiles);
  if (Option.isSome(profile) && profile.value.displayName !== undefined) {
    return profile.value.displayName;
  }
  return user.value.name;
};

displayName("u1"); // 'Alice A.'
displayName("u2"); // 'Bob', no profile, falls back to the name
displayName("u404"); // 'Guest', no user at all
```

The [next chapter](../transforming/pipe-basics) shows how to compose these lookups in a pipeline.

## Check an unknown value with `isOption`

`isOption` checks whether a value has the shape of `Some` or `None`. If a `Some` came from an external source, validate its payload before using it as a specific type. See [Design principles](../../explanation/design-principles#constructors-normalize-nullish-values).
