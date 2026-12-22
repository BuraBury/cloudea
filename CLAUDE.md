# Cloudea

The [README](README.md) has the setup, the scripts, the project layout and the release steps. Read it before you look for where something lives.

## Before every commit

Run `npm run check` and fix what fails until it passes. The pre-commit hook is only the backstop: it skips the tests and the build.

- Fix formatting with `npm run format`, not by hand.
- When the hook stops a commit, fix the cause and commit again. Never use `git commit --no-verify`.

## Branches and commits

- Work on a branch from `dev`. `main` only changes with a release.
- Write commit messages as Conventional Commits, with a scope when the change has one: `feat(gallery): …`, `fix(header): …`.

## Dependencies

Add them with plain `npm install <package>`, which saves the exact version.

Renovate updates them weekly and merges into `dev` by itself when the check passes, so don't update them as part of other work. Its Dependency Dashboard issue on GitHub lists what is waiting. A Renovate pull request with a failing check needs a person.
