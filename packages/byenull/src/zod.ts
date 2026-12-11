import type { z } from "zod";
import { some } from "./functions/some";

/**
 * Wraps a Zod field so its output is a required Option.
 * Missing, undefined, and null inputs normally produce None. An inner Zod
 * default can run for a missing or undefined field. The wrapper passes the
 * parsed value to `some`, so nullish outputs produce None and existing Options
 * stay nested.
 *
 * Zod handles validation issues and callback exceptions. Use `parseAsync` or
 * `safeParseAsync` for async refinements and transforms. An outer optional
 * wrapper can omit the field. The helper does not support Promise payloads.
 *
 * @param inner - The schema for a present value.
 * @returns A Zod schema that returns an Option.
 * @example
 * ```ts
 * import { z } from "zod";
 * import { option } from "byenull/zod";
 *
 * const User = z.object({ nickname: option(z.string()) });
 * const missing = User.parse({});
 * // { nickname: { type: "None" } }
 * const present = User.parse({ nickname: "Ada" });
 * // { nickname: { type: "Some", value: "Ada" } }
 * ```
 * @category Interop
 */
export function option<S extends z.ZodType>(inner: S) {
  return inner.nullish().transform((value) => some(value));
}
