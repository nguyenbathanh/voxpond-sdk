# Contributing

Issues and pull requests are welcome. For questions about your account or the API itself, contact [Voxpond support](https://voxpond.com/contact).

## Generated files

These files are generated from `openapi/openapi.json`. Do not edit them by hand:

- `packages/js/src/types.gen.ts`
- `packages/js/src/operations.gen.ts`
- `python/src/voxpond/operations.json`
- `postman/voxpond.postman_collection.json`
- `examples/quickstart/*`

`openapi/openapi.json` and `examples/quickstart/*` are copied from the Voxpond API, so changes to them belong there. After a new copy, run:

```bash
npm install
npm run generate
```

## Building

```bash
npm run build      # voxpond, then voxpond-mcp
npm run typecheck
```

The Python package builds with any PEP 517 tool, for example `python -m build python`.

## Releases

Tags publish packages through GitHub Actions:

- `js-v<version>` publishes `voxpond` to npm.
- `mcp-v<version>` publishes `voxpond-mcp` to npm.
- `python-v<version>` publishes `voxpond` to PyPI.

Bump the version in the package file, the `VERSION` constant, and for the MCP server in `server.json`, before tagging. Publish `voxpond` before `voxpond-mcp`, because the MCP server depends on the published client. After an MCP release, run `mcp-publisher publish` in `packages/mcp` to update the MCP Registry entry.
