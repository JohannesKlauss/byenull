import { isPromise } from "../internals/is-promise";
import type { InferSome, Option, OptionFor, OptionMaybeAsync } from "../option";
import { isNone } from "./is-none";

/**
 * Calls the callback with the {@link Some} value. It skips the callback for {@link None}.
 * Returns the original Option after the callback completes.
 *
 * @typeParam O - The input {@link Option} or {@link OptionAsync}.
 * @typeParam R - The return type of the inspection function.
 *
 * @example Some input
 * ```ts
 * import { Option } from 'byenull';
 *
 * const option = Option.pipe(
 *   Option.some(42),
 *   Option.inspect((value) => console.log('Debug:', value)),
 * );
 * // Console output: "Debug: 42"
 * // Option: { type: 'Some', value: 42 }
 * ```
 *
 * @example None input skips the callback
 * ```ts
 * import { Option } from 'byenull';
 *
 * const option = Option.pipe(
 *   Option.none(),
 *   Option.inspect((value: number) => console.log('Debug:', value)),
 * );
 * // No console output
 * // Option: { type: 'None' }
 * ```
 *
 * @example Asynchronous side effect
 * ```ts
 * import { Option } from 'byenull';
 *
 * const option = await Option.pipe(
 *   Option.some(42),
 *   Option.inspect(async (value) => {
 *     await fetch(`/api/logs?value=${value}`);
 *   }),
 * );
 * // { type: 'Some', value: 42 }
 * ```
 *
 * @see {@link inspectNone} - For inspecting a {@link None} instead.
 * @see {@link pipe}
 *
 * @category Combinators
 */
export function inspect<O extends OptionMaybeAsync<any>, R extends void | Promise<void>>(
  fn: (a: InferSome<O>) => R,
): (option: O) => OptionFor<O | R, InferSome<O>>;
export function inspect<F extends (a: any) => void | Promise<void>>(
  fn: F,
): <O extends OptionMaybeAsync<Parameters<F>[0]>>(
  option: O,
) => OptionFor<O | ReturnType<F>, InferSome<O>>;
export function inspect<O extends OptionMaybeAsync<any>, R extends void | Promise<void>>(
  fn: (a: InferSome<O>) => R,
) {
  return (option: O): OptionFor<O | R, InferSome<O>> => {
    const apply = (
      o: Option<InferSome<O>>,
    ): Option<InferSome<O>> | Promise<Option<InferSome<O>>> => {
      if (isNone(o)) {
        return o;
      }

      const next = fn(o.value);
      if (isPromise(next)) {
        return next.then(() => o);
      }

      return o;
    };

    if (isPromise(option)) {
      return option.then<unknown>(apply) as OptionFor<O | R, InferSome<O>>;
    }

    return apply(option) as OptionFor<O | R, InferSome<O>>;
  };
}
