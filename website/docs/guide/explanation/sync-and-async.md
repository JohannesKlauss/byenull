---
description: "How Promise-aware Option operations dispatch at runtime, how OptionFor types mixed unions, and why unwrap can return either a value or a Promise."
---

# Sync and async Options

`OptionAsync<T>` is an alias for `Promise<Option<T>>`. `OptionMaybeAsync<T>` covers either an Option or a Promise of an Option. Combinators such as `map` accept both forms.

## Use map for synchronous transformations

If its input is a Promise, `map` waits for the Option before calling its callback for `Some`.

Use `andThen` when the next step returns an Option or a Promise of an Option. This includes asynchronous work wrapped with `fn`:

```ts
import { Option } from "byenull";

declare function loadDisplayName(id: string): Promise<string | null>;
const displayNameFor = Option.fn(loadDisplayName);

const pending = Option.pipe(
  Option.some("u1"),
  Option.andThen(displayNameFor),
  Option.map((name) => name.trim()),
);

const displayName: Option.Option<string> = await pending;
```

`displayNameFor` returns an `OptionAsync<string>`. `andThen` uses that Option as the next pipeline value. The later `map` callback still receives a resolved `string` and runs only for `Some`.

`map` wraps the callback result in `Some` if the result is non-nullish. `andThen` uses the returned Option directly.

## unwrap distributes over a mixed union

For a numeric Option and a numeric fallback, a synchronous input returns `number`, an asynchronous input returns `Promise<number>`, and a mixed input returns `number | Promise<number>`:

```ts
import { Option } from "byenull";

declare const mixed: Option.OptionMaybeAsync<number>;

const value: number | Promise<number> = Option.unwrap(0)(mixed);
const settledValue: number = await value;
```

A plain Option produces the value or fallback immediately. A Promise input produces a Promise for the value or fallback.

## Combinator types can include a Promise

Combinators such as `andThen` use `OptionFor` to describe their return types. For a mixed input type, `OptionFor` can declare a Promise even when a particular call returns synchronously.

Changing an `andThen` callback from an `Option` to an `OptionAsync` also changes the inferred result of later combinators. Existing pipeline steps can remain unchanged, but callers must await the eventual result when they need a resolved Option.

Use `await` when you need the resolved Option. It also accepts a plain Option, so it works for either form of `OptionMaybeAsync`.
