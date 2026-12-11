import * as v from "valibot";
import { some } from "./functions/some";
import type { Option } from "./option";

/**
 * Wraps a Valibot field so its output is a required Option.
 * The nullish wrapper produces None for omitted fields, undefined, and null.
 * For those inputs, Valibot skips the inner defaults, checks, and transforms.
 * For present values, Valibot validates first and then passes the parsed value
 * to `some`. Nullish outputs produce None and existing Options stay nested.
 *
 * For async fields, use an async parent and parser such as `objectAsync` and
 * `parseAsync`. Valibot handles validation issues, throws, and rejections.
 * An outer optional wrapper can omit the field. Promise payloads are untested.
 *
 * @param inner - The schema for a present value.
 * @returns A Valibot schema that returns an Option and preserves the inner schema's synchronous or asynchronous mode.
 * @example
 * ```ts
 * import * as v from "valibot";
 * import { option } from "byenull/valibot";
 *
 * const User = v.object({ nickname: option(v.string()) });
 * const missing = v.parse(User, {});
 * // { nickname: { type: "None" } }
 * const present = v.parse(User, { nickname: "Ada" });
 * // { nickname: { type: "Some", value: "Ada" } }
 * ```
 * @category Interop
 */
export function option<S extends v.BaseSchema<unknown, unknown, v.BaseIssue<unknown>>>(
  inner: S,
): v.SchemaWithPipe<
  readonly [
    v.NullishSchema<S, () => undefined>,
    v.TransformAction<v.InferOutput<S> | null | undefined, Option<NonNullable<v.InferOutput<S>>>>,
  ]
>;
export function option<S extends v.BaseSchemaAsync<unknown, unknown, v.BaseIssue<unknown>>>(
  inner: S,
): v.SchemaWithPipeAsync<
  readonly [
    v.NullishSchemaAsync<S, () => undefined>,
    v.TransformAction<v.InferOutput<S> | null | undefined, Option<NonNullable<v.InferOutput<S>>>>,
  ]
>;
export function option<
  S extends
    | v.BaseSchema<unknown, unknown, v.BaseIssue<unknown>>
    | v.BaseSchemaAsync<unknown, unknown, v.BaseIssue<unknown>>,
>(
  inner: S,
): S extends { readonly async: true }
  ? v.SchemaWithPipeAsync<
      readonly [
        v.NullishSchemaAsync<S, () => undefined>,
        v.TransformAction<
          v.InferOutput<S> | null | undefined,
          Option<NonNullable<v.InferOutput<S>>>
        >,
      ]
    >
  : v.SchemaWithPipe<
      readonly [
        v.NullishSchema<
          Extract<S, v.BaseSchema<unknown, unknown, v.BaseIssue<unknown>>>,
          () => undefined
        >,
        v.TransformAction<
          v.InferOutput<S> | null | undefined,
          Option<NonNullable<v.InferOutput<S>>>
        >,
      ]
    >;
export function option(
  inner:
    | v.BaseSchema<unknown, unknown, v.BaseIssue<unknown>>
    | v.BaseSchemaAsync<unknown, unknown, v.BaseIssue<unknown>>,
) {
  return inner.async
    ? v.pipeAsync(
        v.nullishAsync(inner, () => undefined),
        v.transform(some),
      )
    : v.pipe(
        v.nullish(inner, () => undefined),
        v.transform(some),
      );
}
