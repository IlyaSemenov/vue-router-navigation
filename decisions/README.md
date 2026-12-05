# Decisions

Trade-offs between designs of vue-router-navigation: what each decision chose, the alternatives it weighed, their costs, and the other projects that chose an alternative.

## API

- [Navigation refs](api/navigation-refs.md): `useRouteNavigation` returns an object of readonly refs, which users can destructure, rather than a reactive object.

## Nuxt

- [Nuxt module](nuxt/module.md): the Nuxt entry is a module that auto-imports the composable reading the route of the Nuxt page, rather than an entry that users import or a wrapper in each app.

## Testing

- [Package tests on the sources](testing/package-tests-on-sources.md): the tests resolve the package name to `src/`, and a package test of its own checks the packed package as a consumer installs it, rather than every test on the built package.

## Writing a decision

- Write each decision in a file of its own under its topic directory, such as `decisions/api/`, and list it in that topic's section of this index, above this one; add a topic only when none fits.
- Write in it the chosen design, the alternatives it weighs, and their costs.
- Mention another project only when its design is an alternative that the decision weighs.
- Add readable code examples where they make the designs easier to compare, such as the calls that users write.
- In a comment beside the code of a decision, state its reason in one clause; do not link the decision from the code.
