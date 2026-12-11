---
description: "When an Option helps compose dependent operations, when nullish values are clearer, and what information both representations leave out."
---

# Option vs null and undefined

With `strictNullChecks`, TypeScript requires you to account for nullish values before accessing their properties. Optional chaining handles a local lookup. Option combinators handle several lookups where each step depends on the previous value.

## Use nullish values for local decisions

Optional chaining handles a short lookup without extra imports or wrappers:

```ts
type User = { profile?: { displayName?: string } };
declare const user: User | null;

const displayName = user?.profile?.displayName ?? "Anonymous";
// displayName is a string
```

`??` chooses "Anonymous" if any part of the lookup is nullish.

Keep `null` and `undefined` distinct when the caller uses them differently. For example, a patch can use `undefined` to leave a field unchanged and `null` to clear it. `some`, `fn`, and `maybe` turn both into `None`.

## Use Options for dependent operations

The profile lookup needs a user, and the avatar lookup needs a profile:

```ts
import { Option } from "byenull";

type User = { id: string };
type Profile = { userId: string };

declare function findUser(id: string): User | null;
declare function findProfile(user: User): Profile | null;
declare function findAvatar(profile: Profile): string | null;

const user = findUser("u1");
const profile = user === null ? null : findProfile(user);
const nullableAvatar = profile === null ? null : findAvatar(profile);
// nullableAvatar is a string or null

const findUserOption = Option.fn(findUser);
const findProfileOption = Option.fn(findProfile);
const findAvatarOption = Option.fn(findAvatar);

const avatar: string = Option.pipe(
  findUserOption("u1"),
  Option.andThen(findProfileOption),
  Option.andThen(findAvatarOption),
  Option.unwrap("/default-avatar.png"),
);
// A missing value at any step selects the default avatar
```

The nullable version states each check next to the call it guards. The Option version runs `andThen` callbacks only for `Some` and handles every `None` at `unwrap`. Add another `andThen` for a fourth lookup. The Option version needs wrappers for the nullable functions, which multiple pipelines can reuse.

## Narrowing works with both representations

With `strictNullChecks`, TypeScript narrows `T | null` after a null check. With an `Option<T>`, `isSome` narrows `Some<T> | None` and exposes `value`:

```ts
import { Option } from "byenull";

declare const option: Option.Option<string>;

if (Option.isSome(option)) {
  const uppercased: string = option.value.toUpperCase();
  console.log(uppercased);
}
```

For a `Some` object received from an external source, use `isOption` to check the shape and validate the payload separately. See [Design principles](./design-principles#constructors-normalize-nullish-values).

## Keep the failure reason when callers need it

A nullish result and `None` can both represent "not loaded", "not found", or "not applicable". Neither records which outcome occurred. If those outcomes need different handling, use a richer return type or a `Result` with a typed error.

`fn` and `maybe` turn Promise rejections into `None`. Use these wrappers when the caller can handle a rejection the same way it handles a missing value.
