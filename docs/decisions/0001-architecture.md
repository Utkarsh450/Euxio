# 0001: Keep the product and the website apart

- `src/registry` is what people install. It never imports website code.
- `src/app`, `src/modules` and `src/shared` are our website. Imports go in that order only.
- Components are in one folder for each category. The folder is the category: no list repeats it.
- Modules are in four groups: `library` (find, try and install components), `user` (login and what people keep), `marketing` (what sells the library) and `site` (theme, sounds, cookies and problems).
- Modules are used through their `index.ts`.
- Oxlint blocks wrong imports, and `tests/architecture` checks them again.
- The website uses Zustand for shared interface state. Installable components do not.
- There is no backend, so there is no TanStack Query. Add it with the first real API.
