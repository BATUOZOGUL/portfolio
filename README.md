# Batu Ozogul, portfolio

Personal portfolio of a software developer and Data Science & AI graduate. The projects are shown as small working applications instead of screenshots: a miniature dealership ERP, a document review screen, a payment matching tool and several data science demonstrations.

Every demonstration runs in the browser with synthetic data. Nothing connects to a company system, and no AI model runs in the background.

![Home page with a traced invoice next to the introduction](docs/screenshots/home.png)

## What is inside

| Page                                  | What you can try                                                                          |
| ------------------------------------- | ----------------------------------------------------------------------------------------- |
| Home                                  | Follow one invoice through six steps, or send one with a wrong total and correct it       |
| Dealership ERP                        | Sell a motorcycle and see the invoice, the stock record and the dashboard change together |
| Document processing                   | Review six invoices with different problems, correct fields and approve or reject         |
| Payment reconciliation                | Match ten bank lines, split a payment, undo a decision and read the audit log             |
| Learning Using Privileged Information | Compare standard learning with LUPI, during training and in use                           |
| Mobility data                         | Filter synthetic trips and compare consumption                                            |
| Graph colouring                       | Build a graph and step through colouring algorithms                                       |
| Breast cancer detection               | Move a decision threshold and watch the two kinds of error trade places                   |

| ERP                                                              | Document review                                                                     |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| ![Dashboard of the miniature ERP](docs/screenshots/erp-demo.png) | ![Review of an invoice with an incorrect total](docs/screenshots/document-demo.png) |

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

The logic tests cover the ERP commands, invoice validation, payment matching, the colouring algorithms and the data generators. The component tests go through each demonstration, for example by correcting a wrong invoice total and approving it. A content test checks that every project has a page, that skills point to existing projects and that the CV is present.

Before release, all pages were also checked with axe in a real browser, on desktop and mobile, in both themes. It found no violations.

Lighthouse, measured on a local production build in December 2026. A hosted site can score differently.

| Page                   | Performance | Accessibility | Best practices | SEO |
| ---------------------- | ----------- | ------------- | -------------- | --- |
| Home, mobile           | 100         | 100           | 100            | 100 |
| Dealership ERP, mobile | 100         | 100           | 100            | 100 |
| Home, desktop          | 100         | 100           | 100            | 100 |

## Deployment

The site needs no database, no secrets and no paid service. On Vercel:

1. Import the GitHub repository. Vercel recognises Next.js, so the default settings are correct.
2. Set `NEXT_PUBLIC_SITE_URL` to the final address, for example `https://example.com`. Without it, the Vercel production address is used.
3. Deploy, then check `/sitemap.xml`, `/robots.txt` and the preview of a shared link.

Any other host that supports Next.js works with `npm run build` and `npm start`.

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
