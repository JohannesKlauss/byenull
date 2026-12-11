---
description: Learn the shape of Some and None and how to represent an asynchronous lookup with OptionAsync.
---

# Option type

In this tutorial, you will use an `Option` to look up a user by ID and read the display name from their profile. The user, profile, or display name may be missing.

## What is an Option?

An `Option` represents a value that may be missing. It has two variants:

- `Some` means the lookup produced a value.
- `None` means it produced nothing.

In some languages and libraries this is also called a `Maybe` type.

## The structure

An `Option` is a plain object with a `type` property that tells the two variants apart:

```ts
import { Option } from "byenull";

// A Some holds a value
const some: Option.Some<number> = {
  type: "Some",
  value: 42,
};

// A None holds nothing
const none: Option.None = {
  type: "None",
};
```

You can log either object or compare it in a test. You can also serialize it to JSON if its value is serializable.

## The union type

`Option.Option<T>` is the union of `Some<T>` and `None`.
`T` is the type of the value:

```ts
import { Option } from "byenull";

// Returns either a Some<number> or a None
const divide = (a: number, b: number): Option.Option<number> => {
  if (b === 0) {
    return Option.none();
  }
  return Option.some(a / b);
};
```

`None` has no value or type parameter.

## Why use an Option instead of nullish checks?

### Required properties can hold missing values

This user type mixes optional properties with `null` and `undefined`:

```ts
type User = { name: string | null; avatar?: string | null; age: number | undefined };
```

Make all three properties required and use an Option for each value:

```ts
import { Option } from "byenull";
// ---cut-before---
type User = {
  name: Option.Option<string>;
  avatar: Option.Option<string>;
  age: Option.Option<number>;
};
```

### Later steps can depend on earlier values

In this pipeline, `andThen` and `map` call their callbacks only when the previous step returns `Some`. `unwrap` supplies the default if the result is `None`.

```ts
import { Option } from "byenull";

const divide = (a: number, b: number): Option.Option<number> => {
  if (b === 0) {
    return Option.none();
  }
  return Option.some(a / b);
};

const square = (a: number): number => {
  return a * a;
};

const squareRoot = (a: number): Option.Option<number> => {
  const res = Math.sqrt(a);

  return Number.isNaN(res) ? Option.none() : Option.some(res);
};

const divisor = Math.random();
// ---cut-before---
const result = Option.pipe(
  Option.some(2),
  Option.andThen((val) => divide(val, divisor)),
  Option.map(square),
  Option.andThen(squareRoot),
  Option.unwrap(0),
);
```

## Async Options

`OptionAsync<T>` is an alias for `Promise<Option<T>>`:

```ts
import { Option } from "byenull";

type User = { id: string; name: string };

const fetchUser = async (id: string): Promise<Option.Option<User>> => {
  const response = await fetch(`/api/users/${id}`);
  const user = (await response.json()) as User | null;
  return Option.some(user);
};

// fetchUser('u123') is an OptionAsync<User>
```

Combinators such as `map` and `andThen` accept both `Option` and `OptionAsync`.
