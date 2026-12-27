# Batu Ozogul, portfolio

Personal portfolio of a software developer and Data Science & AI graduate. The projects are shown as small working applications instead of screenshots: a miniature dealership ERP, a document review screen, a payment matching tool, a parts planner and several data science demonstrations.

Every demonstration runs in the browser with synthetic data. Nothing connects to a company system, and no AI model runs in the background.

![Home page with a traced invoice next to the introduction](docs/screenshots/home.png)

## What is inside

| Page                                  | What you can try                                                                            |
| ------------------------------------- | ------------------------------------------------------------------------------------------- |
| Home                                  | Correct an invoice with a wrong total and follow it through six steps                       |
| Dealership ERP                        | Follow a guided sale or parts shortage and see what one action changes in every module      |
| Document processing                   | Review six invoices with different problems, correct fields and approve or reject           |
| Payment reconciliation                | Match ten bank lines, split a payment, undo a decision and read the audit log               |
| Payout ledger                         | Let two people use one payment at the same time, step by step, and stop the program halfway |
| Parts demand planner                  | Forecast the use of spare parts and see in which week the shelf may be empty                |
| Learning Using Privileged Information | Compare standard learning with LUPI, during training and in use                             |
| Mobility data                         | Filter synthetic trips and compare consumption                                              |
| Graph colouring                       | Colour a graph by hand and compare a simple algorithm with DSATUR                           |
| Breast cancer detection               | Move a decision threshold and watch the two kinds of error trade places                     |

| ERP                                                              | Document review                                                                     |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| ![Dashboard of the miniature ERP](docs/screenshots/erp-demo.png) | ![Review of an invoice with an incorrect total](docs/screenshots/document-demo.png) |

Every project page starts with four short answers: the problem, the key decision, the result and the limit. Every demonstration also opens full screen under `/demo/<project>`.

![Parts planner with the chance of a shortage per week, forecast methods and an order proposal](docs/screenshots/parts-planner.png)

### The parts planner

Made for this portfolio, to join business software with data science. All calculations run in the browser.

- **Forecast:** a moving average, exponential smoothing, a seasonal model and Croston's method for rarely used parts. A test over the past year selects one, and each test forecast only sees earlier data.
- **Order:** 2,000 simulated futures follow the shelf week by week. The suggestion is the smallest number of packs that reaches the wanted certainty from its arrival until the next delivery.
- **Too late:** when a part may run out before an order can arrive, the planner says so and names the week. A larger order would not help.
- **Replay:** the past year is repeated with the planner and with a fixed stock level. The demand is generated, so the result shows how the rules behave and proves no saving.

## Technology choices

| Choice                          | Reason                                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------------------ |
| Next.js App Router              | Every page is generated at build time, so the content loads without waiting for JavaScript |
| TypeScript in strict mode       | Business rules such as invoice states are checked by the compiler                          |
| Tailwind CSS with CSS variables | One set of design tokens drives the dark and the light theme                               |
| Motion                          | Small transitions that show what changed; reduced motion is respected                      |
| Recharts                        | Charts in the ERP and mobility demos, each with a table view                               |
| Vitest and Testing Library      | Fast tests for the logic, and tests that use the demos as a visitor would                  |

## Architecture

```text
src/
  app/          Pages, metadata, sitemap, robots and the social image
  content/      Text and facts: profile, experience, skills, projects
  lib/          Pure logic without React: ERP rules, matching, validation, algorithms
  features/     One folder per demonstration, connecting the logic to an interface
  components/   Shared interface parts, charts, diagrams and layout
```

The logic in `src/lib` knows nothing about React.

- **ERP:** every change goes through one command function. It checks the business rules and returns either a new state or a reason why the change was refused.
- **Money** is stored as whole cents, never as a decimal number.
- **Derived values** such as stock levels and invoice status are calculated from movements and payments, so they cannot contradict each other.
- **Synthetic data** comes from a seeded random generator and a fixed demo date. Every visitor sees the same data, and the tests are repeatable.

State lives in the browser tab. A reload or the reset button restores the start.

## Getting started

Node.js 22 or newer is required.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

| Command                         | Purpose                                     |
| ------------------------------- | ------------------------------------------- |
| `npm run dev`                   | Development server                          |
| `npm run build` and `npm start` | Production build, served locally            |
| `npm run check`                 | Formatting, linting, types, tests and build |
| `npm run format`                | Format all files                            |

### Changing content

- Text, dates and links are in `src/content`. A link set to `null` in `profile.ts` is hidden everywhere.
- The CV is `public/cv/batu-ozogul-cv.pdf`. Replace the file and keep the name.

### Development workflow

Work on a branch and open a pull request. GitHub Actions runs `npm run check` for each pull request and each push to `main`.

## Testing

```bash
npm test
```

The logic tests cover the ERP commands, invoice validation, payment matching, the colouring algorithms, the forecasts, the order planning and the data generators. The component tests go through each demonstration, for example by correcting a wrong invoice total and approving it. A content test checks that every project has a page, that the CV is present and that the summary of the payout ledger repeats the measured numbers.

Before release, all pages were also checked with axe in a real browser, on desktop and mobile, in both themes. It found no violations.

Lighthouse, measured three times per page with mobile settings on a local production build in December 2026. The performance score moves with the load of the computer, so the table shows the range. A hosted site can score differently.

| Page                        | Performance, mobile |
| --------------------------- | ------------------- |
| Home                        | 99 to 100           |
| Dealership ERP              | 98 to 100           |
| Dealership ERP, full screen | 90 to 92            |
| Parts planner, full screen  | 92 to 94            |

Accessibility, best practices and SEO scored 100 on these pages. On desktop settings the home page also reached 100 for performance. The full-screen demonstrations are applications rather than documents: they appear after their code has loaded.

## Deployment

The site needs no database and no secrets. It is prepared for two kinds of hosting:

| Host                                       | How it works                                                                |
| ------------------------------------------ | --------------------------------------------------------------------------- |
| [Cloudflare](docs/cloudflare.md)           | `npm run build:static` turns every page into a file; no server is needed    |
| [A server of your own](docs/deployment.md) | `compose.yaml` starts the site in Docker behind Caddy, which arranges HTTPS |

GitHub Actions tries both for each pull request. It compares every file with what Cloudflare's local server returns, and checks the containers through HTTPS.

Any other host that supports Next.js works with `npm run build` and `npm start`. Set `NEXT_PUBLIC_SITE_URL` to the final address before the build, because it becomes part of the pages.

## Design decisions

- **Demonstrations over descriptions.** A visitor can test how a rule behaves instead of reading that it exists.
- **Errors are part of the demos.** Wrong totals, duplicate payments and a lost connection show how the software behaves when something goes wrong.
- **No skill percentages.** Each skill says where it was used.
- **No invented results.** Project pages contain no performance figures that could not be verified.
- **Load only what is used.** Demonstrations are separate bundles that load when they are needed.
- **Accessible by default.** Keyboard control, visible focus, table views for charts and never colour as the only signal.

## Privacy and confidentiality

- All motorcycles, companies, invoices, payments and trips are fictional and generated in this repository.
- The professional projects are described in general terms. The repository contains no code, data, addresses or credentials of an employer, and the diagrams are conceptual.
- Document extraction is simulated with preset values, and the page says so.
- The site sets no cookies and has no analytics or contact form. The chosen theme is stored in the browser.
- The CV is public once the site is online. Check the personal details in it before publishing.
