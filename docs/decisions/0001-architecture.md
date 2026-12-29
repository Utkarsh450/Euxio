# 0001: Keep the product and the website apart

- `src/registry` is what people install. It never imports website code.
- `src/app`, `src/modules` and `src/shared` are our website. Imports go in that order only.
- Modules are used through their `index.ts`.
- Oxlint blocks wrong imports, and `tests/architecture` checks them again.
- The website uses Zustand for shared interface state. Installable components do not.
- There is no backend, so there is no TanStack Query. Add it with the first real API.
