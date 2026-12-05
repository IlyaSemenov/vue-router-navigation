# Supported versions

How to change the supported versions of TypeScript, Vue, vue-router, and Nuxt.

- State the minimum TypeScript version for consumers in the install section of the user documentation, and keep it in `devDependencies` as `typescript-6`, renamed after its major version: the package test type-checks its consumer with it and with the pinned `typescript`.

- Declare the supported versions of Vue, vue-router, and Nuxt in `peerDependencies` of `package.json`, with `nuxt` optional in `peerDependenciesMeta`: only the Nuxt module needs it.
  Do not declare `engines`.

- Keep the newest supported major version of vue-router in `devDependencies` as `vue-router`, and each older one as an alias renamed after its major version, such as `vue-router-4`.
  List every one of them in the package test, which runs and type-checks its consumer with each.
