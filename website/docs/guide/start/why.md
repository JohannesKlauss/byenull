---
description: Decide when Option pipelines are useful, what byenull leaves explicit, and when a @praha/byethrow Result is the better return type.
---

# Why byenull?

Use `?.` and `??` for a single nullable property or default. Use an Option when several steps depend on a value that may be missing. Each `map` or `andThen` callback runs only when the previous step returns `Some`.

## Represent missing fields with Option

JavaScript distinguishes `null` and `undefined`. An optional property in TypeScript can also be omitted:

```ts
null == undefined; // true
null === undefined; // false
typeof null; // 'object'
typeof undefined; // 'undefined'
```

In this type, `avatar` can be omitted, while `age` must be present even when its value is `undefined`:

```ts
// @errors: 2741
type User = { name: string | null; avatar?: string | null; age: number | undefined };

// These are all valid shapes of a User
const u1: User = { name: "John Doe", age: undefined };
const u2: User = { name: "Jane Doe", avatar: null, age: undefined };
const u3: User = { name: null, avatar: undefined, age: undefined };
const u4: User = { name: null, age: undefined };

// This shape is rejected: 'age' is required
const u5: User = { name: "John Doe" };
```

If those fields only need to distinguish a value from its absence, declare them as required Option fields:

```ts
import { O } from "byenull";

type User = { name: O.Option<string>; avatar: O.Option<string>; age: O.Option<number> };

const u1: User = { name: O.some("John Doe"), avatar: O.none(), age: O.none() };
const u2: User = { name: O.none(), avatar: O.none(), age: O.none() };
```

Each field must be present. Its value is either `Some` or `None`. Use a nullable type when your data format distinguishes `null` from `undefined`, such as a patch where `null` clears a field and `undefined` leaves it alone.

## Preserve errors with Result

A `None` records absence. Use `Result<T, E>` from [`@praha/byethrow`](https://praha-inc.github.io/byethrow/) when a caller needs the reason a request or parse failed. Both libraries use the same pipeline conventions and share operations such as `map`, `andThen`, and `orElse`.

## Adopt byenull in an existing project

Start with one lookup and wrap it with `Option.fn`. Options are plain objects, and bundlers can remove unused functions. TypeScript infers the type of the value across pipeline steps. The same combinators handle Options and Promises of Options.

Use [`byenull-testing`](../how-to/testing-options) to check Options in Vitest and Jest. The [`byenull-oxlint` plugin](https://github.com/JohannesKlauss/byenull/tree/main/packages/oxlint) checks import style and common Option patterns.
