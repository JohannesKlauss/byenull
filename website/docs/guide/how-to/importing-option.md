---
description: The two import styles of byenull, the Option namespace and the O shorthand alias, how both support tree-shaking, and how to keep a codebase on one style.
---

# How to choose an import style

Import either `Option` or `O` from `byenull`. Both namespaces expose the same functions and support tree shaking.

## Use the `Option` namespace

The other guides use `Option`:

```ts
import { Option } from "byenull";

type User = { id: string; name: string };
const users: User[] = [{ id: "u123", name: "Alice" }];

const findUser = Option.fn((id: string, users: User[]) => users.find((user) => user.id === id));

const option = Option.pipe(
  Option.some("u123"),
  Option.andThen((id) => findUser(id, users)),
  Option.map((user) => user.name),
);
```

## Use the `O` alias

Import `O` for a shorter name:

```ts
import { O } from "byenull";

type User = { id: string; name: string };
const users: User[] = [{ id: "u123", name: "Alice" }];

const findUser = O.fn((id: string, users: User[]) => users.find((user) => user.id === id));

const option = O.pipe(
  O.some("u123"),
  O.andThen((id) => findUser(id, users)),
  O.map((user) => user.name),
);
```

## Keep one style per codebase

If a file uses both names, keep one import and rename references to use it:

```ts
// @filename: mixed.ts
import { Option, O } from "byenull";

const findUser = Option.fn((id: string) => ({ id, name: "Alice" }));
const option = O.pipe(
  O.some("u123"),
  O.andThen((id) => findUser(id)),
);
// ---cut-before---
// @filename: consistent.ts
import { Option } from "byenull";

const findUser = Option.fn((id: string) => ({ id, name: "Alice" }));
const option = Option.pipe(
  Option.some("u123"),
  Option.andThen((id) => findUser(id)),
);
```

The [`byenull/consistent-namespace` rule](https://github.com/JohannesKlauss/byenull/tree/main/packages/oxlint#byenullconsistent-namespace) can enforce the chosen namespace.
