import { isPromise } from "../internals/is-promise";
import type { Option, OptionAsync } from "../option";
import { none } from "./none";
import { some } from "./some";

/**
 * Returns a function that takes the same arguments and wraps the result in an {@link Option} or {@link OptionAsync}.
 *
 * Nullish return values and Promise rejections produce {@link None}. Synchronous throws propagate.
 *
 * @typeParam F - The function type to wrap.
 *
 * @example Synchronous function
 * ```ts
 * import { Option } from 'byenull';
 *
 * type User = { id: string; name: string };
 *
 * const findUser = Option.fn((id: string, users: User[]) =>
 *   users.find((user) => user.id === id),
 * );
 *
 * findUser('u1', [{ id: 'u1', name: 'Alice' }]);
 * // { type: 'Some', value: { id: 'u1', name: 'Alice' } }
 * ```
 *
 * @example Asynchronous function
 * ```ts
 * import { Option } from 'byenull';
 *
 * type User = { id: string; name: string };
 *
 * const fetchUser = Option.fn(async (id: string) => {
 *   const response = await fetch(`/api/users/${id}`);
 *   return response.json() as Promise<User>;
 * });
 *
 * await fetchUser('u1');
 * // { type: 'Some', value: { id: 'u1', name: 'Alice' } }
 * ```
 *
 * @see {@link maybe} - Call a function immediately and wrap its result.
 *
 * @category Creators
 */
export function fn<F extends (...args: readonly any[]) => Promise<any>>(
  fn: F,
): (...args: Parameters<F>) => OptionAsync<NonNullable<Awaited<ReturnType<F>>>>;
export function fn<F extends (...args: readonly any[]) => any>(
  fn: F,
): (...args: Parameters<F>) => Option<NonNullable<ReturnType<F>>>;
export function fn(fn: any) {
  return (...args: any[]) => {
    const output = fn(...args);

    if (isPromise(output)) {
      const promise = output.then((value) => some(value));

      return promise.catch(() => none());
    }

    return some(output);
  };
}
