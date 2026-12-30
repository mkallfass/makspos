![GitHub License](https://img.shields.io/github/license/mkallfass/makspos)
![GitHub Actions Workflow Status](https://img.shields.io/github/actions/workflow/status/mkallfass/makspos/.github%2Fworkflows%2Fmaven-build.yml)
![GitHub commit activity](https://img.shields.io/github/commit-activity/m/mkallfass/makspos)

# MaKs POS

Simple Point of Sales system for clubs, street festivals and events that do not require a professional POS system.
Inventory management, electronic payment or tax functions are currently not implemented.

<figure style="text-align: center">
  <img src="docs/assets/makspos-order_entry.png" title="MaKs POS - Order Entry" width="75%" />
  <figcaption>Order Entry</figcaption>
</figure>

<figure style="text-align: center">
  <img src="docs/assets/makspos-order_statistics.png" title="MaKs POS - Order Statistic" width="75%" />
  <figcaption>Order Statistics</figcaption>
</figure>

## Technology stack
- Backend
  - [Kotlin](https://kotlinlang.org/)
  - [Quarkus](https://quarkus.io/)
- Frontend
  - [TypeScript](https://www.typescriptlang.org/)
  - [Vue](https://vuejs.org/)
  - [TailwindCSS](https://tailwindcss.com/)
  - [Reka UI](https://reka-ui.com/)

# Setup from source

## Prerequisites

- [Java 21](https://openjdk.org/)

## Build
```shell script
./mvnw package
```
## Run application

```shell script
java -jar target/quarkus-app/quarkus-run.jar
```
Open [MaKs POS UI](http://localhost:8080) ([http://localhost:8080](http://localhost:8080))

## Configuration

### Products (`<data>/products.json`)

JSON configurationfile with all products.

File format:
```json
[
  {
    "id": "1001",
    "name": "Coke", 
    "description": "0.33l, Bottle", 
    "price": 3.00 
  },
... 
]
```

### UI configuration (`<data>/config.properties`)

Localizable configuration of the Webapp include all labels/texts displayed in the UI.

Besides the labels the file carries the currency, the payment presets and the layout of the
product catalogue on the order form:

```properties
productLayout=grid
```

| Value | Catalogue |
|---|---|
| `grid` (default) | One tile per product; a tap anywhere on the tile adds one, press and hold corrects the quantity. The layout for a till operated by touch. |
| `list` | A table with one row and one quantity spinner per product, for a till driven with a mouse and a keyboard. |

A missing key or an unknown value falls back to `grid`.

### Quarkus application properties (`src/main/resources/application.properties`)
The Quarkus [application.properties](./src/main/resources/application.properties) contains the configuration of the Quarkus backend.

See: [Quarkus configuration guide](https://quarkus.io/guides/config)

## Order data

The orders are stored in the [JSON Lines](https://jsonlines.org) file `<data>/orders.jsonl`.

# Development

## Working on develop

`develop` is the working branch and is protected by the repository ruleset
*develop: test the merge result*: it cannot be pushed to directly, force-pushed or deleted.
Every change arrives through a pull request that needs three green checks — `webui-tests`,
`webui-e2e` and `build` — **and** a branch that is up to date with `develop`.

The second requirement is the one that matters. Two pull requests that were green on their own
can still break `develop`, because the checks ran on each branch, never on the merge of the
two. Requiring the branch to be up to date makes GitHub withhold the merge button until the
branch has pulled `develop` in, and that push runs the three checks against the result that
will actually land.

So: branch off `develop`, open a pull request, and if `develop` moved meanwhile, update the
branch and let the checks run again — a red run after someone else merged is a real conflict,
not a flake. A release is no exception: its back-merge arrives the same way, see
[Build release](#build-release).

## Running the application in dev mode for live coding

```shell script
./mvnw compile quarkus:dev
```

Open on localhost
- [MaKs POS UI](http://localhost:8080)
- [Quarkus Dev UI](http://localhost:8080/q/dev/)
- [REST API (SwaggerUI)](http://localhost:8080/q/swagger-ui/)


## Build release

This code lives in two repositories: the public one on GitHub, and an internal mirror that
builds on Jenkins. A release is the same version number in both, and in both of them **the tag
is the release** — the tag build publishes it, nothing is published from a workstation.

`main` is the pointer to the last release. The release version is set there and nowhere else;
`develop` only ever carries a `-SNAPSHOT`. The release has two halves and both belong to it:
whoever stops after the first leaves `develop` on a version that already exists as a release,
and the next merge into `main` is no longer a fast-forward.

### 1. Release on `main`

```shell script
git checkout main
git pull
git merge develop
./mvnw -B versions:set -DnewVersion=1.1.0 -DgenerateBackupPoms=false
./mvnw -B -DskipITs=false clean verify
./mvnw -B enforcer:enforce -Denforcer.rules=requireReleaseVersion,requireReleaseDeps
git commit -am "chore: release 1.1.0"
git tag 1.1.0
git push origin main 1.1.0
```

`git merge develop` is a fast-forward — the second half of the previous release is what makes
it one. The first release after the switch away from jgitflow is the exception on both sides:
on GitHub `main` still points at the initial commit, so the merge pulls the whole history in at
once; in the mirror `main` carries the 1.0.0 release of 2024 plus a build fix, so there the
merge conflicts in the `kotlin.version` block of `pom.xml` — resolve it with the state of
`develop` (`git checkout --theirs pom.xml`).

`clean verify` is the local proof that the version about to be tagged builds; CI runs the same
lifecycle, but only once the tag exists. The enforcer run is the guard against a tag on a
`-SNAPSHOT`: on `develop` it stops with
`This project cannot be a snapshot:de.mkallfass:makspos:quarkus:1.2.0-SNAPSHOT`. Neither plugin
carries a version in those commands — the GitHub repository has no parent POM, so Maven
resolves the newest release of each, while the mirror inherits both versions from its parent.

### 2. Back-merge and the next development version

The release commit has to reach `develop`, or `main` stops being an ancestor of it and the next
release is no fast-forward. On GitHub the ruleset refuses a direct push, so the two commits
travel as a pull request:

```shell script
git checkout -b chore/start-1.2.0-SNAPSHOT develop
git merge main
./mvnw -B versions:set -DnewVersion=1.2.0-SNAPSHOT -DgenerateBackupPoms=false
git commit -am "chore: start 1.2.0-SNAPSHOT"
git push origin chore/start-1.2.0-SNAPSHOT
```

**Merge that pull request, do not squash it.** A squash drops the merge of `main`, and with it
the ancestry the next release's fast-forward rests on. In the mirror, where nothing protects
`develop`, the same two commits are made on `develop` itself and pushed in one go — one push,
because the build of its primary branch publishes, and a release version arriving there would
be published ahead of the tag build.

### What the tag publishes

On GitHub the tag build pushes `ghcr.io/mkallfass/makspos:1.1.0`: the image tag is the project
version, so it carries the release number without any further configuration. The Jenkins job of
the mirror does the same into the internal registry, where the image tag is the git tag. Neither
side publishes from a push to `main` — that would only repeat what the tag on the same commit
has published.

## Creating a native executable

You can create a native executable using:

```shell script
./mvnw package -Dnative
```

Or, if you don't have GraalVM installed, you can run the native executable build in a container using:

```shell script
./mvnw package -Dnative -Dquarkus.native.container-build=true
```

You can then execute your native executable with: `./target/makspos-*-runner`

## Quarkus guides

- [Kotlin](https://quarkus.io/guides/kotlin)
- [REST](https://quarkus.io/guides/rest)
- [OpenAPI/SwaggerUI](https://quarkus.io/guides/openapi-swaggerui)
- [Quinoa/Frontend](https://docs.quarkiverse.io/quarkus-quinoa/dev/index.html)

## Frontend development

The sources of the frontend are located in `src/main/webui`. The fronted is automatically build with [Quinoa](https://docs.quarkiverse.io/quarkus-quinoa/dev/index.html)

### Customize configuration

See [Vite Configuration Reference](https://vitejs.dev/config/).

### Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
npm run test:unit
```

### Run End-to-End Tests with [Playwright](https://playwright.dev/)

The suite builds the frontend, serves it and drives it in a headless Chromium, which has to be
installed once:

```sh
npx playwright install chromium
npm run test:e2e
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```

### Format sources with [prettier](https://prettier.io/)

```sh
npm run format
```