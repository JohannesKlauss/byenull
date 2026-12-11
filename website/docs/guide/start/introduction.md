---
description: Represent missing values with Option and use them in synchronous or asynchronous pipelines.
---

# Introduction

`byenull` provides an `Option<T>` type for JavaScript and TypeScript. An Option is either `Some`, which holds a value, or `None`, which represents a missing value.

## Look up a value

JavaScript lookup APIs often return `undefined`. Optional chaining and a fallback handle a single lookup directly:

```ts
type User = { id: string; name: string };
const users: User[] = [{ id: "u123", name: "Alice" }];
// ---cut-before---
const findUser = (id: string) => users.find((user) => user.id === id);

const user = findUser("u123");
const name = user?.name ?? "Unknown";
```

`Option.fn` wraps the lookup so it returns an Option. Pass that Option to `pipe` to read the name and supply a default:

```ts
type User = { id: string; name: string };
const users: User[] = [{ id: "u123", name: "Alice" }];
// ---cut-before---
import { Option } from "byenull";

const findUser = Option.fn((id: string) => users.find((user) => user.id === id));

const name = Option.pipe(
  findUser("u123"),
  Option.map((user) => user.name),
  Option.unwrap("Unknown"),
);
// "Alice"
```

`map` calls its callback only for `Some`. `unwrap` returns the value in `Some` or the default for `None`.

## How the API works

- Options are plain objects. You can serialize them to JSON if their values are serializable.
- The package exports each operation separately so bundlers can remove unused functions.
- Combinators such as `map`, `andThen`, and `orElse` accept an Option or a Promise of an Option.

## Option or Result

Use an Option when a missing value needs no explanation, such as a collection miss or an unset preference. Use a `Result<T, E>` from [`@praha/byethrow`](https://praha-inc.github.io/byethrow/) when the caller needs to act on an error. The libraries work independently. Use [`toResult` and `fromResult`](../how-to/converting-between-option-and-result) when code using one type calls code using the other.

Use `?.` or `??` for a local check or default. See [Option vs null and undefined](../explanation/option-vs-nullish) for examples of lookups that benefit from an Option pipeline.
