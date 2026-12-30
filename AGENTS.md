# AGENTS.md

This file provides guidance to coding agents (Claude Code and other AGENTS.md-aware tools) working with code in this repository.

## Project Overview

MaKs Point of Sale (MaKsPOS) is a lightweight, file-based POS system built with Quarkus and Kotlin. It provides a REST API for product management, order processing, and sales statistics, combined with a Vue.js frontend served via Quarkus Quinoa.

**Key design choice**: All data (products, orders, config) is persisted in JSON files on disk — no database required.

## Technology Stack

| Layer | Technology |
|---|---|
| Language | Kotlin 2.5.0 |
| Framework | Quarkus 4.0.1 |
| Java target | Java 25 |
| Frontend | Vue.js (via Quarkus Quinoa 4.0.0) + Tailwind CSS 4, Reka UI for the number inputs |
| REST | Quarkus REST (RESTEasy Reactive) + Jackson 3 (`tools.jackson`) |
| Validation | Hibernate Validator (Jakarta Validation) |
| OpenAPI | SmallRye OpenAPI |
| Health | SmallRye Health |
| Metrics | Micrometer + Prometheus registry |
| Container | Jib (quarkus-container-image-jib) |
| Testing | JUnit 5 + REST Assured (Kotlin extensions) + Vitest + Playwright |
| Distribution | Container image on ghcr.io (no Maven artefact is published) |

## Repository Structure

```
.
├── pom.xml                          # Maven project (standalone, no parent POM)
├── data/
│   └── products.json                # Sample product data
├── src/
│   ├── main/
│   │   ├── kotlin/de/mkallfass/makspos/
│   │   │   ├── domain/              # Data classes (Product, Order, LineItem, Config, ...)
│   │   │   ├── rest/
│   │   │   │   ├── endpoint/        # JAX-RS resources (Products, Orders, Config)
│   │   │   │   └── model/           # Error response model
│   │   │   └── service/             # Services + JSON file repositories
│   │   └── webui/                   # Vue.js frontend (served via Quinoa)
│   └── test/
│       ├── kotlin/                  # Unit and integration tests
│       └── requests/                # HTTP client test files (.http)
```

## Development Commands

```bash
# Start dev mode with live reload (backend + frontend)
./mvnw quarkus:dev

# Run unit tests
./mvnw test

# Run integration tests (packages the app and launches it)
./mvnw verify -DskipITs=false

# Run frontend unit tests (from src/main/webui)
npm run test:unit          # single run, as used in CI
npm run test:unit:watch    # interactive watch mode

# Run frontend end-to-end tests (from src/main/webui)
npm run test:e2e           # builds the frontend, serves it and drives it in Chromium
npm run test:e2e:ui        # the same suite in Playwright's interactive runner

# Build
./mvnw clean package

# Native build
./mvnw package -Pnative

# Build container image via Jib
./mvnw package -Dquarkus.container-image.build=true
```

## Architecture

### Data Layer (File-based)

There is **no database**. All persistence is done through JSON files on disk:

- `ProductRepository` reads products from a JSON file configured via `data.directory` + `product.repository` properties.
- `OrderRepository` and `ConfigRepository` follow the same pattern.
- The data directory is created automatically if it does not exist.
- The repositories use their own Jackson mapper (`jacksonObjectMapper()`, Jackson 3). Since the
  Jackson 3 upgrade the order `date` is written as an ISO-8601 string; lines written before that
  carry a numeric epoch value. `orders.jsonl` is append-only, so both forms occur in one file and
  both stay readable — `OrderRepositoryMapperTest` pins that.

### REST API

All endpoints are under `/api/`:

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/products` | List all products |
| `POST` | `/api/orders` | Create an order |
| `GET` | `/api/orders/statistics` | Get order statistics |
| `GET` | `/api/config` | Get POS configuration |

OpenAPI UI is available at `/q/swagger-ui` in dev mode.

### Domain Model

- **`Product`** — id, name, description, price (extends `BaseProduct`)
- **`Order`** — id, date, lineitems, total; requires non-empty `lineitems`
- **`LineItem`** — references a product with quantity
- **`Config`** — currency, paymentPresets, labels (UI strings)
- **`OrderStatistics`** / **`ProductStatistics`** — aggregated reporting data

### Configuration Properties

Key `application.properties` entries:
```properties
data.directory=<path to data directory>
product.repository=products.json
```

### Frontend

Located in `src/main/webui/`. When running `./mvnw quarkus:dev`, the frontend is built and served automatically by Quinoa. The frontend can also be developed standalone using npm in that directory.

There is **no component library**. `src/components/ui/` holds the handful of Tailwind SFCs the
app needs — `AppButton`, `AppCard`, `AppToolbar`, `AppTable` — and `src/components/icons/` the
inline SVGs. Each of those files opens with a comment stating which subset it covers and what
was deliberately left out; extend them there rather than reaching for a library. The one
exception is Reka UI, which backs `QuantityInput` and `CurrencyInput`: its headless
`NumberField` provides keyboard stepping, press-and-hold, clamping and the ARIA wiring, and it
ships no styles of its own. PrimeVue was dropped in PRIVAT-884 — it cost 781 kB of JS plus
633 kB of icon fonts for the eight components this app used, and PrimeTek moved the packages
off MIT with their next majors.

`package.json` carries one `overrides` entry, pinning `glob` and `editorconfig` inside
`js-beautify` to their current majors. `@vue/test-utils` pulls `js-beautify` in to format HTML
in failure messages, and `js-beautify` still asks for `glob@^13`, which drags along a
`minimatch` below 11.0.8 — four moderate advisories that upstream cannot resolve, since 2.0.3
is already its latest release. The bumped packages are reachable only from `js-beautify`'s
`cli.js`: `@vue/test-utils` inlines the beautifier sources into its own bundle and never loads
the package, so nothing this app builds or tests touches that code. Drop the entry once
`js-beautify` moves to `glob@^15` on its own.

Interactive elements are at least 44 px high (`min-h-11`, `size-11`): the app is operated by
touch on a tablet. The product catalogue follows from that: `ProductGrid` shows a tile per
product where a tap anywhere adds one and the quantity rides along as a badge, while
`ProductList` keeps the table with one spinner per row for a till driven with a mouse and a
keyboard. Which one `OrderFormView` renders is the `productLayout` key in
`<data>/config.properties` — `grid` (the default) or `list`. A missing or unknown value falls
back to the grid on both sides: `ConfigService.readProductLayout` never lets one line break the
whole config request, and `getProductLayout` in `src/utils.ts` covers a config that never
arrived.

On the order screen the catalogue is taller than a tablet screen, so from `lg` upwards the
right column — cart, payment, order actions — is pinned to the top of the viewport and
capped at its height while the catalogue scrolls past (`OrderFormView`). What gives way
inside that column is the cart: `AppCard` lets a capped card scroll its content region, and
`AppTable` scrolls its rows there with the column headers and the footer row standing, so
the cart total stays readable however long the cart gets. That is why `AppTable` uses
`border-separate`: a collapsed border belongs to the table and scrolls out from under a
stuck row. Below `lg` the blocks stack and the page scrolls as a whole.
The cart is not a read-out: every line in `CartDisplay` carries the `QuantityInput` spinner and
a remove button, so a mistap is corrected where it shows up. Both go through the store actions
`setQuantity` / `removeFromCart`, which clamp to `maxQuantity`; the cart spinner stops at 1,
because a line reaching 0 leaves the cart immediately and dropping one is the remove button's
deliberate tap.

There is one list of lines behind both panels: the catalogue in `ProductList` and the cart are
the same `lineitems` of `pos.store.ts`, a product with a quantity above 0 being a cart line. Every
quantity is written by `setQuantity` and by nothing else — the two spinners and the grid tile only
report a tap, because a write past that action skips the clamping and leaves the line total behind
(PRIVAT-938). `GET /api/products` answers products, without a quantity, so `fetchProducts` starts
every line at 0 when it loads them. That load is also how the till is cleared — `$reset()` calls
it, and both order buttons end there — so a line left without a quantity swallowed the first tap
of the next order (PRIVAT-937).

`cartLineItems` and `total` are plain reads of that list: the cart is the lines with a quantity,
and `total` sums quantity by price over them. `total` used to be a field that only `cartLineItems`
updated, as a side effect of being read, which left the amount stale for anything showing it
without rendering the cart, and let a line that never went through `setQuantity` put its own
figure into what the customer pays (PRIVAT-938).

## Testing

- **Unit tests** (`*Test.kt`): Use `@QuarkusTest`, test individual endpoints in isolation.
- **Integration tests** (`*IT.kt`): Use `@QuarkusIntegrationTest`, run against the packaged application.
  They inherit their assertions from the matching `@QuarkusTest` class, so they need the same
  fixtures. The packaged artifact runs in the `prod` profile, where `%test.data.directory` does not
  apply — `ItDataDirectory` (a `QuarkusTestResourceLifecycleManager`) therefore copies
  `src/test/resources/data` into a temp directory and hands its path to the launched process as
  `-Ddata.directory=…`. Every `*IT.kt` needs `@WithTestResource(ItDataDirectory::class, scope =
  MATCHING_RESOURCES)`; without it the tests run against the demo catalog in `data/` and fail.
  That temp directory lives on the machine running the build, so the application has to be launched
  there too. `quarkus.test.integration-test-artifact-type` (a failsafe system property in `pom.xml`,
  `jar` by default and `native` in the `native` profile) pins that. Without it, a build that also
  creates the container image — `-Dquarkus.container-image.build=true`, which is how CI builds —
  produces the artifact type `jar-container`, Quarkus starts the application in a container, and the
  host path arrives there as an environment variable pointing at nothing: every endpoint that reads
  a file answers 500.
- **HTTP test files**: `src/test/requests/` contains `.http` files for manual API testing.
- Integration tests are skipped by default (`skipITs=true`); enable with `-DskipITs=false`.
  CI passes that flag, so the ITs do run on every push.
- **Container image**: because the ITs run against the jar, the image gets its own CI step after the
  push — it starts the image, waits for `/q/health/ready` and checks that `/` serves the frontend.
  It runs without a data directory, so it is a start-up check, not an API test.
- **Frontend unit tests** (Vitest + jsdom): specs live in `src/main/webui/src/**/__tests__/*.spec.ts`,
  shared fixtures in `src/__tests__/fixtures.ts`. They run in their own `webui-tests` CI job —
  Quinoa builds the frontend during the Maven build but does not run its tests.
- **Frontend end-to-end tests** (Playwright): specs in `src/main/webui/e2e/`, run with
  `npm run test:e2e` in their own `webui-e2e` CI job. `playwright.config.ts` builds the frontend
  and serves it with `vite preview`; the first run needs the browser once
  (`npx playwright install chromium`). Playwright rather than Cypress because Cypress needs an X
  server even for a headless run (PRIVAT-935).
  The backend is faked per test in `e2e/support/pos-api.ts` — an in-memory stand-in for the four
  JSON endpoints that keeps the orders it is sent, so a whole shift can be walked through without
  a JVM, a packaged jar or a data directory. It mirrors `OrderService` where the UI would notice:
  line totals, order total and statistics are recalculated from the catalogue. The REST contract
  and the files behind it stay the business of the Kotlin tests.
  Where a value has no accessible name — the cart total, the change, the statistics tiles — it is
  picked up as the sibling of its label; that structural knowledge lives in `e2e/support/pages.ts`
  and nowhere else.
  The fake config carries `productLayout` like the real one, so the suite drives the layout the
  app ships with: the tile grid. A change to the catalogue markup therefore shows up here, and
  `ProductList` stays the business of its unit spec.
  A test marked `test.fail()` pins a known defect: it has to fail, and reports as a failure once
  it passes — so fixing the defect means removing the marker. There is none at the moment.

## Code Conventions

- **English only, everywhere** — this is a public MIT repository. Code, comments, KDoc/JSDoc,
  commit messages, branch names, pull request titles and descriptions, Markdown files and log
  messages are written in English, no matter which language the issue, the ticket or the
  conversation that triggered the change was held in. The only German text in the repository is
  user-facing data: the label values in `data/config_de.properties` and the fixtures in
  `src/main/webui/src/**/__tests__/` that stand in for a German configuration.
- **Kotlin only** — no Java source files
- Follow Kotlin idioms (data classes, extension functions, `lateinit` for injected fields)
- JAX-RS endpoints use `@Path`, `@ApplicationScoped` for services (all-open plugin configured)
- All REST resources include MicroProfile OpenAPI annotations (`@Operation`, `@APIResponse`, `@Schema`)
- Validation via Jakarta Bean Validation annotations on domain classes

## CI/CD

- **GitHub Actions**: `.github/workflows/maven-build.yml` — three jobs, `webui-tests`,
  `webui-e2e` and `build`. They run on a pull request against `main`/`develop`, on a push to
  those two branches and on a tag, and nowhere else: a feature branch gets its checks from its
  pull request, so nothing runs twice. Every run builds with the standard `verify` goal. What
  may publish is `PUBLISH` in the `build` job: true for a tag build and for `develop`, false
  everywhere else. The ghcr.io login and `quarkus.container-image.push` hang on it, while every
  other run builds the image and does not push it. That is what lets `build` be a required
  check on a fork pull request, where the token is read-only and no secret is handed out. A
  push to `main` deliberately does not publish: the release tag points at the same commit and
  is what publishes it, see [Build release](README.md#build-release).
- **Distribution**: the deliverable is the container image on `ghcr.io/mkallfass/makspos`. No
  Maven artefact is published: `deploy` would be a no-op anyway, because
  `<packaging>quarkus</packaging>` binds nothing to `install` or `deploy` (PRIVAT-1100/1106),
  and the jar it promised was never consumed by anything.

## Merging into develop

`develop` is protected by the repository ruleset *develop: test the merge result*: no direct
push, no force-push, no deletion. A change lands through a pull request that needs the three
checks green **and** a branch that is up to date with `develop`.

The up-to-date requirement is the reason the ruleset exists. Two pull requests, each green on
its own branch, broke `develop` twice within a day (PRIVAT-940): the grid became the default
layout while an end-to-end suite for the table layout was in flight, and `fetchProducts` moved
to `quantity: 0` while a spec still expected `undefined`. Neither merge result was ever tested.
Requiring the branch to be up to date makes GitHub withhold the merge button until the branch
has pulled `develop` in, and that push re-runs the three checks against what will land.

For work in this repository that means: commit on a branch, open a pull request, and expect
`git push origin develop` to be rejected. If `develop` moved while the pull request was open,
update the branch rather than merging past the red check. A release is no exception: its
back-merge into `develop` is a pull request like any other change, and the single rule it adds
is that it must be merged and not squashed, so that `main` stays an ancestor of `develop` — see
[Build release](README.md#build-release).