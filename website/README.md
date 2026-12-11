# byenull website

[Rspress](https://rspress.rs/) builds the documentation site for [byenull](../README.md).

## Running locally

[Twoslash](https://twoslash.netlify.app/) type-checks the website's code samples against the workspace packages. The [TypeDoc](https://typedoc.org/) plugin generates the API reference from source when you run the dev server or build the site. Build the packages first, then start the dev server:

```bash
pnpm install
pnpm --filter byenull --filter byenull-testing build
pnpm --dir website dev
```

Build the production site and preview it locally:

```bash
pnpm --dir website build
pnpm --dir website preview
```

## Structure

- `docs/guide/start` contains introductory guides.
- `docs/guide/tutorial` contains tutorials on basics, transforming Option values, and resolving Option values.
- `docs/guide/how-to` contains how-to guides.
- `docs/guide/explanation` discusses the library's design.
- `docs/api` contains the generated API reference. Edit the source comments in `packages/` to update the reference.
