---
description: Use toResult to supply an error for None and fromResult to discard a Failure error.
---

# How to convert between Option and Result

Use these conversions when code returning a byenull Option calls code that expects a [byethrow Result](https://praha-inc.github.io/byethrow/), or the other way around.

## Convert an Option into a Result

To hand an `Option` to Result-based code, convert it with `toResult` and provide the error for the `None` case:

```ts
import { Option } from "byenull";
import { Result } from "@praha/byethrow";

type User = { id: string; name: string };
const users: User[] = [{ id: "u1", name: "Alice" }];

const findUser = Option.fn((id: string, users: User[]) => users.find((user) => user.id === id));

const result = Option.pipe(findUser("u404", users), Option.toResult(new Error("User not found")));
// { type: 'Failure', error: Error('User not found') }
```

If the error needs context from the call site, build it before converting:

```ts
import { Option } from "byenull";

type User = { id: string; name: string };
declare const option: Option.Option<User>;

const result = Option.pipe(option, Option.toResult(new Error("User not found for id u404")));
```

## Convert a Result into an Option

`fromResult` wraps a `Success` value with `some`. It returns `None` for a nullish value or a `Failure` and discards any error:

```ts
import { Option } from "byenull";
import { Result } from "@praha/byethrow";

type User = { id: string; name: string };
declare const result: Result.Result<User, Error>;

const option = Option.fromResult(result);
// Some<User> or None
```

If you need the error to decide how to recover, handle it with byethrow before converting:

```ts
import { Option } from "byenull";
import { Result } from "@praha/byethrow";

type User = { id: string; name: string };
declare const result: Result.Result<User, Error>;
declare const fallbackUser: User;

const option = Option.fromResult(
  Result.pipe(
    result,
    Result.orElse(() => Result.succeed(fallbackUser)),
  ),
);
// Some<User>, the fallback when the original Result failed
```

## Convert asynchronous values

`toResult` returns a `ResultAsync` for an `OptionAsync`. `fromResult` returns an `OptionAsync` for a `ResultAsync`:

```ts
import { Option } from "byenull";
import { Result } from "@praha/byethrow";

const result = await Option.toResult("No value")(Promise.resolve(Option.some(2)));
// { type: 'Success', value: 2 }, a ResultAsync resolved to a Result

const option = await Option.fromResult(Promise.resolve(Result.succeed(2)));
// { type: 'Some', value: 2 }
```

## Choose where to convert

A user lookup can return an Option when a miss is an ordinary outcome. If authentication requires the user to exist, convert the miss to a Result with an authentication error. See [Option vs Result](../explanation/option-vs-result).
