# vue-router-navigation Agent Guide

## Overview

Navigation helpers for vue-router: a composable that returns the path prefix of the current route component and the nested page under it, for building navigation links in deeply nested routes.

Read [README.md](README.md) completely before changing the public API, package behavior, supported versions of Vue and vue-router, or user documentation.

Record a decision in [decisions/](decisions/README.md) when an alternative has a real advantage that the chosen design gives up, such as in DX, speed, or size, or looks better than it is, so that it would be proposed again, including a choice of implementation, such as how a function recognizes its argument.
Keep a choice without such an alternative as a comment beside its code with a reason of one clause.
Before changing a design that a decision records, read the decision, and update it with the change.
Follow the rules of its index.

Read the relevant guide in [development/](development/README.md) before starting:

- [supported-versions.md](development/supported-versions.md) before changing the supported versions of TypeScript, Vue, vue-router, or Nuxt.
- [user-documentation.md](development/user-documentation.md) before changing user documentation.

Extend this guide only with stable, non-obvious conventions, architecture, contracts, workflows, and gotchas that most changes need; put those of one topic in a guide in development/, and list the guide in its index and above with the task that needs it.
Do not catalog files or restate information evident from their names and locations.

## Scope

- Keep production code in `src/`.
- Name a directory of one concept in the singular, such as `parser/`, and a directory of like items in the plural, such as `rules/`.
- Keep focused module tests beside their source: `foo.test.ts` and `foo.type-test.ts` test `foo.ts`.
- Test each behavior at the lowest level that can check it: a helper directly, a module that combines helpers by its own unit tests.
- Keep a test of how several modules work together beside the module that combines them, or beside the modules it covers until such a module exists.
- Keep a test helper that builds or reads internals beside them in `src/<module>/testing.ts`, so that nothing outside `src/` imports from `src/`.
- Keep integration and package-boundary tests in `tests/`, importing the package by name: they see only the public API.
- Name runtime tests `*.test.ts` and compile-only type tests `*.type-test.ts`.
- Keep `src/index.ts` limited to explicit public exports.
- Export from `src/index.ts` every type that the inferred types of public values reference, so that the declarations of a consumer module can name them; the package test emits such declarations.
- Treat `package.json` exports and peer dependencies as public contracts.

## Design

- With every change, look for refactorings that reduce the complexity of the code it touches, such as duplicated logic or a concept spread over several modules.
  Make those that ease the change, and propose the others in the final report, listed apart from its fixes.
- Give a domain rule or contract a function of its own at its first use, such as how a cache key is built or which values an option accepts, so that the next use finds it; move such a function to a module of its own when several modules use it.
  Do not extract code that only looks alike.
- Split a module when it holds several distinct concepts that read better apart.
- Before adding a helper, search for an existing one that does the same.

## Refactoring

- When moving or splitting code, move its tests to follow it.

## Documentation

- Write public README and JSDoc text for package users who do not know the implementation.
- When a change makes an existing statement false, fix that statement rather than add an explanation next to it.
- Add JSDoc to every exported declaration and to internal helpers whose contract, inputs, output, or failure behavior is not obvious.
- Add inline comments beside every non-obvious invariant, algorithmic choice, safety constraint, and intentionally limited behavior.
- Update nearby JSDoc and inline comments whenever the documented code changes, and remove comments that no longer apply.
- Do not narrate self-evident syntax or restate what a name already communicates.
- Describe a default only when readers need it to make a decision or avoid surprising behavior.
- Use One Sentence Per Line for connected prose, including JSDoc and code comments: do not wrap a sentence across lines.
- Keep semantically connected explanations as prose paragraphs, and use lists for separate assertions.
- Link a file of another repository by a tag or a commit, such as of the version you checked, never by a branch such as `main`, whose file changes.

## Changesets

- Add changesets as [.changeset/README.md](.changeset/README.md) describes.
- Do not start a commit subject with `Release `: the test workflow skips such commits as release commits.

## Tests

- Add a `describe` block where the file gives a reason for it: several APIs or behaviors in one file, or a fixture that belongs to some cases but not all.
  Name such a block after what it covers and keep its fixtures inside it.
- Distinguish several same-kind values by role rather than by order.
  When values differ only by order, number them with digits instead of ordinal words.
- Keep tests deterministic so a failure repeats on every run.
  Generate random inputs from an explicit seed and print the seed in failure messages so the failing input can be replayed.

## Checks

- Run the `types` script when public types or TypeScript configuration change.
- Run the `test` script when behavior changes.
- Run the `test:package` script when package exports, declarations, the build configuration, or supported versions change; it builds the package first.
- Run the `test:nuxt` script when the composable, the Nuxt module, its runtime, or the supported versions of Nuxt change; it builds the package first and needs Chromium, which `bunx playwright-core install chromium` installs.
- Run `bun dedupe` after changing dependencies: the test workflow fails when `bun.lock` has duplicate versions.
