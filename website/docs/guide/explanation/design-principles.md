---
description: "Why byenull uses plain objects, data-last functions, nullish-normalizing constructors, two namespace aliases, and shared sync and async combinators."
---

# Design principles

## Options are plain objects

An `Option` is either `{ type: "Some", value }` or `{ type: "None" }`. You can inspect either object in a debugger or compare it in a test. You can send it as JSON when the payload is serializable.

Options have no methods. Import operations such as `map` and apply them to the Option.

## Constructors normalize nullish values

`some(null)` and `some(undefined)` return `None`. `fn` and `maybe` apply the same rule to callback results.

You can construct a `Some<T>` object with a nullish payload by hand. `isOption` checks the tag and the presence of the `value` property for `Some`:

```ts
import { Option } from "byenull";

const handBuilt: Option.Some<null> = { type: "Some", value: null };
const recognized: boolean = Option.isOption(handBuilt);
// recognized is true, even though the value is null
```

Use `some`, `fn`, or `maybe` for a value you want to normalize. Validate `value` separately for a `Some` received from an external source.

## Functions take data last

`Option.map(fn)` returns a function that takes an Option. Call that function directly or pass it to `Option.pipe`:

```ts
import { Option } from "byenull";

const doubled = Option.map((value: number) => value * 2)(Option.some(21));

const domain = Option.pipe(
  Option.some("alice@example.com"),
  Option.map((address) => address.slice(address.indexOf("@") + 1)),
  Option.unwrap("unknown"),
);
// domain is a string
```

The first example calls the returned function directly. The second passes two such functions to `pipe`, in execution order.

## Synchronous throws and Promise rejections differ

`fn` and `maybe` turn a nullish callback result into `None`. When the callback returns a Promise, they also turn a rejection into `None`. A synchronous throw before the callback returns a Promise propagates to the caller.

JavaScript turns a throw inside an `async` function into a Promise rejection, so `fn` and `maybe` convert it to `None`.

Converting a rejection to `None` discards its reason. Use a `Result` when the caller needs the rejection value for logging, recovery, or a user-facing message.

## byenull follows byethrow where their behaviors overlap

byenull follows [`@praha/byethrow`](https://praha-inc.github.io/byethrow/) by grouping its exports in namespaces and using data-last combinators with `pipe`.

`None` has no error field. Supply an error for `None` when you call `toResult`. When you call `fromResult`, it discards the error from a `Failure`.
