# Vite DevTools under Bun reproduction

This fixture isolates `@vitejs/devtools` failing during startup when Vite runs
under Bun while the same install works when Vite runs under Node.

## Versions

- Bun 1.3.14
- Vite 8.2.1
- `@vitejs/devtools` 0.4.12
- Devframe 0.8.2
- CrossWS 0.4.10

The direct Devframe and CrossWS dependencies plus package overrides keep the
transitive versions stable. `bun.lock` records the complete install.

## Automated reproduction

```sh
bun install --frozen-lockfile
bun run repro
```

The probe launches the same Vite config twice. `bunx vite` follows Vite's Node
shebang and starts successfully. `bunx --bun vite` runs Vite under Bun and
fails before listening:

```text
Error: [crossws] Using Node.js adapter in an incompatible environment.
    at nodeAdapter (.../crossws/dist/_chunks/node.mjs:16:61)
    at attachWsRpcTransport (.../devframe/dist/rpc/transports/ws-server.mjs:143:13)
    at createWsServer (.../@vitejs/devtools/...)
```

`vite.config.ts` prints the actual runtime from inside Vite, so the comparison
does not rely on the launcher command alone.
