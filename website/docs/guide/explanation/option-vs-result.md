---
description: "How to choose between absence without a reason, anticipated failures with typed errors, and unexpected exceptions, plus where to convert between Option and Result."
---

# Option vs Result

Use an `Option` when a caller needs to know whether a value exists. Use a `Result` from [`@praha/byethrow`](https://praha-inc.github.io/byethrow/) when a caller needs a reason for failure.

## Use Option when absence needs no explanation

This lookup returns `None` if the user ID has no match:

```ts
import { Option } from "byenull";

type User = { id: string; name: string };
declare const users: readonly User[];

const findUser = (id: string): Option.Option<User> =>
  Option.some(users.find((user) => user.id === id));
```

A search screen can show its empty state for `None`. Authentication may need a typed error for the same missing user.

## Use Result for anticipated failures with useful errors

A `Failure` carries an error. Its type can tell the caller which anticipated failures need handling:

```ts
import { Result } from "@praha/byethrow";

class InvalidUserIdError extends Error {}

const parseUserId = (input: string): Result.Result<string, InvalidUserIdError> => {
  if (!input.startsWith("u_")) {
    return Result.fail(new InvalidUserIdError("A user ID must start with u_"));
  }

  return Result.succeed(input);
};
```

The caller can use `InvalidUserIdError` to show a validation message. Use the same approach for expected file, network, or parsing failures when the caller can act on the error.

## Let unexpected failures throw or reject

Let a failure throw or reject when the caller has no specific response to it, such as a property access on an uninitialized object. Report the exception where the application handles unexpected errors.

See [byethrow's error-handling guidance](https://praha-inc.github.io/byethrow/guide/best-practices/result-vs-throw).

`Option.fn` and `Option.maybe` turn Promise rejections into `None` and discard their reasons.

## Convert where the caller's needs change

`toResult(error)` turns `Some` into `Success` and `None` into `Failure` with the supplied error. Since `None` contains no information, the call site must provide an error that fits its context.

`fromResult` wraps a `Success` value with `some`. It returns `None` for a nullish value or a `Failure` and discards any error:

```ts
import { Option } from "byenull";
import { Result } from "@praha/byethrow";

type Config = { host: string };

declare const optionalConfig: Option.Option<Config>;
declare const loadedConfig: Result.Result<Config, Error>;

const requiredConfig = Option.pipe(
  optionalConfig,
  Option.toResult(new Error("The application requires a config")),
);

const cachedConfig: Option.Option<Config> = Option.fromResult(loadedConfig);
// A Failure's Error is no longer available in cachedConfig
```

Handle or log a `Failure` before `fromResult` if its error still matters. Both converters handle asynchronous inputs. Await their results when the input is asynchronous.

Keep an optional configuration lookup as an Option. If startup requires the configuration, convert it when you check that requirement.
