# Supported versions

How to change the supported versions of TypeScript, Vue, vue-router, and Nuxt.

- State the minimum TypeScript version for consumers in the install section of the user documentation, and keep it in `devDependencies` as `typescript-6`, renamed after its major version.

- Declare the supported versions of Vue, vue-router, and Nuxt in `peerDependencies` of `package.json`, with `nuxt` optional in `peerDependenciesMeta`: only the Nuxt module needs it.
  Do not declare `engines`.

- Keep the newest supported major version of vue-router in `devDependencies` as `vue-router`, and each older one as an alias renamed after its major version, such as `vue-router-4`.
  The package test runs and type-checks one consumer with the newest major and the pinned TypeScript, and another one with the oldest major and the minimum TypeScript.
