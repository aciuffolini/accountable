# Spec: Accountable

This file describes Accountable as it is today: the problem it solves, what it does (Part 1) and how it's built (Part 2). It's the authority on the product. A change that alters what Accountable does or how it's built updates this file on its own branch, so that once the change merges, this file still describes the whole product. Each change's own intent and plan are in `docs/changes/<branch name>/`.

The stack is in `docs/TECH_STACK.md`. The look is set by [Visual design](#visual-design) and the chosen design, `docs/mockups/4-chosen-design.html` for light mode and `docs/mockups/5-dark-mode.html` for dark mode, described under [Chosen design](#chosen-design).

## Problem

A small business keeps track of its customers and sales in spreadsheets, inboxes and people's heads. Nobody can see at a glance which companies we deal with, who our contacts are, what's in the sales pipeline, what happened last with a customer or what needs doing next.

## What Accountable is

Accountable is a business management system: a sales CRM that will grow into a full Business OS, including ERP. Today it's a complete sales CRM for one person, running on their own computer. Think of it as a private Salesforce that does the everyday CRM essentials really well. It feels sharp, modern and professional, and is a pleasure to use.

It has five sections: the Dashboard, which shows how sales are going at a glance, then Organizations, Contacts, Deals and the Pipeline board. It keeps four kinds of record: organizations, contacts, deals and activities.

## Who uses it

- One salesperson, using Accountable on their own computer every day with their own real data. They start from the sample data to look around, then clear it and type in their own records.
- The rest of the sales team joins later, which needs the sign-in and several users listed below.
- No other systems are involved.

## Not in Accountable yet

Part 1 and Part 2 leave these out throughout:

- Sign-in, user accounts, several users sharing the same data, or a record of who did what
- Reaching Accountable from anywhere but the computer it runs on
- A layout for phones
- Following the device's own dark mode setting
- AI features
- Email, calendar or phone integrations
- Currencies other than US dollars
- Reports beyond the dashboard
- Tags or custom fields
- Changing the pipeline stages
- Importing or exporting data

## Decisions

These are the project owner's decisions on the concerns raised so far.

### Decided

1. **Six stages, five brand colors: the stages keep the brand's order.** New is Sea Green, Qualified is Marigold, Proposal is Coral and Negotiation is Cerulean. Lost takes the fifth color, Raspberry, and Won is Midnight, or Sea Mist in dark mode (decision 8). The colors can't carry meaning alone: the chart validator puts Marigold and Coral just under its line for telling colors apart (14.5 against 15), and Sea Green, Marigold and Coral are all below 3:1 on white. So every stage color in this spec has the stage's name beside it.
2. **Small chips use slightly darker Raspberry and Cerulean.** White text on the brand colors is 3.62:1 and 3.96:1, below the usual 4.5:1 minimum for small text. Small chips use `#D23E62` and `#107FA4` instead, which reach 4.5:1 and look almost the same. This is an agreed exception to the brand, for small chips only. See [the color tokens](#color-tokens). The pipeline band, the funnel, the pipeline's column headers and the delete buttons keep the exact brand colors, so small white text on their Cerulean and Raspberry fills stays at 3.96:1 and 3.62:1.
3. **No undo on the pipeline.** It isn't needed yet. Dropping a card on Won replaces the expected close date and any hand-set probability, and makes the main contact a customer. Dragging it back restores none of these, but a message after the drop says exactly what changed.
4. **No backups or export.** Everything lives in `data/accountable.db`, so a reset, `git clean -x`, deleting the folder or losing the laptop loses it all. The two wipe commands show what will be lost and require typing `yes`, and `docs/STATUS.md` explains that copying the file is the backup.
5. **Linux is checked only by CI for now.** The same command has to work on Mac, Linux and Windows (C1). The build avoids anything platform-specific. Every test passes on a Mac and on Windows 11, and CI runs them all on Ubuntu Linux, but nobody has used the app on Linux yet.
6. **Chrome only for now.** It's the one supported and tested browser. Safari and Firefox may work, but nobody has checked.
7. **The project owner does the no-instructions check for H9.** The end-to-end tests prove each of the five answers is within two clicks of the dashboard, and the project owner checks by hand that someone new can find them with no instructions.
8. **Dark mode is built on the brand's dark surfaces, and Won turns Sea Mist.** The page is the brand's dark background, `#04232E`, a deep shade of Midnight, and panels and cards are black, as the brand sets them. Text is Sea Mist. A Midnight fill would nearly vanish on these surfaces, so in dark mode Won is a Sea Mist fill with Midnight text, and the revenue line and the won bars turn Sea Mist too. This is an agreed exception to "a stage keeps its color everywhere", for dark mode only. Every other stage keeps its exact color in both modes.

### Worth knowing

9. **The fonts come from npm packages, not Google Fonts.** The brand skill says Google Fonts. The packages hold the same fonts, so they look the same and work offline.
10. **The stable drag-and-drop package has gone quiet.** `@dnd-kit/core` was last released in December 2024, though it's still by far the most used, at about 40 million downloads a week. Its successor, `@dnd-kit/react`, is active but still at 0.5.3. Accountable uses the stable package, whose React range covers React 19.
11. **The Won and Lost columns only get longer.** One could reach hundreds of cards. Every deal stays on the board, each column scrolls by itself, and a test drags cards at the 500-deal limit.

### Smaller calls

These were made where nothing else decided. Say if you want any of them changed.

- Automatic stage-change entries can't be edited or deleted. They go only when their deal is deleted.
- A reopened deal keeps its close date, so it shows as late from the next day until someone sets a new date.
- A won or lost deal's close date can't be in the future, because its revenue would then be missing from the dashboard.
- A deal added straight into Won counts as a win, so its main contact becomes a customer. It gets no stage-change entry because nothing moved.
- The Won and Lost columns show their deal count and total value, but no expected revenue, because it would just repeat the value or show zero.
- Moving a deal to another stage from anywhere but the board puts it at the top of the new column. New deals go there too.
- Deal values are whole dollars, which keeps every total exact.
- The organization and contact pickers can add a missing record without leaving the form. Required links would otherwise mean cancelling a half-filled form to go and add it.
- The deal form narrows main contacts to the chosen organization, but nothing forces a match, because people change companies.
- A timeline follows the deal: changing a deal's main contact moves its entries to the new contact's timeline.
- Moving a deal to Qualified doesn't change the contact's Qualified status. They share a word and nothing else. Only Won changes a contact's status.
- The dashboard covers the last 12 months with no date filter, and the funnel covers every deal there has ever been.
- This month's figures sit beside last month's instead of showing a percentage change. Early in a month, any percentage would look like a collapse.
- The Stage column sorts in pipeline order, and the Status column sorts Lead, Qualified, Customer.
- Overdue follow-ups list oldest first.
- An activity's contact or deal can't be changed once it's logged, so the activity form needs no contact-or-deal picker.
- Sample Won and Lost columns start newest first.
- `npm test` runs the end-to-end tests on several workers at once, chosen from the machine's cores and memory. This one is the project owner's own call, so the suite can be run often.
- At 500 deals, a task of up to about 250ms while dragging counts as smooth, rather than 100ms, so that cards can slide apart during a drag. This one is the project owner's own call.
- The dashboard's won figures link to Deals showing Won deals only. Deals has no stage filter of its own, so this one only shows after following those links, with a button to show every stage.
- Moving between open stages in the deal form leaves the close date alone, including one that's just been typed. A trip through Won or Lost and back restores it.
- Leaving the When box untouched keeps an activity's exact time. The box only holds minutes.
- The chosen mode is kept in the browser, not the database. With one person on one computer that's enough, and it needs no new table or migration. A different browser, or clearing the browser's site data, starts in light mode again.
- The mode toggle is an icon button at the right end of the top bar, after today's date.

---

# Part 1: Requirements

[Not in Accountable yet](#not-in-accountable-yet) applies throughout.

## Terms

| Term | Meaning |
|---|---|
| Today | The date on the computer running the app |
| Open deal | Stage is New, Qualified, Proposal or Negotiation |
| Closed deal | Stage is Won or Lost |
| Late deal | An open deal whose close date is before today. A deal due today isn't late. |
| Expected revenue | Value times probability, rounded to the nearest dollar for each deal, then added up. Halves round up, on both the backend and the frontend, using whole-number arithmetic. Open deals only. |
| Month won | The calendar month of a Won deal's close date |
| Overdue follow-up | Not done, with a follow-up date before today |
| Upcoming follow-up | Not done, with a follow-up date of today or later |
| Blank link | A deal's organization or main contact, or a contact's organization, cleared by a delete. Shown as "None". |

## Records

- **Organization:** a company we do business with. It has many contacts and many deals.
- **Contact:** a person we deal with, including leads and customers. Each belongs to an organization and has a status: lead, qualified or customer. A lead is a contact with the lead status, so there's no separate list of leads.
- **Deal:** a potential sale, with an organization, a main contact, a stage, a value in US dollars, a probability of close and an expected or actual close date.
- **Activity:** something that happened, or needs to happen, with a contact or a deal: a note, call or email, with a description, when it happened, and optionally a follow-up date and whether it's done.

The fields are under [Data model](#data-model). Each stage has a usual probability of close, which a deal takes when it moves to that stage:

| Stage | Usual probability |
|---|---|
| New | 5% |
| Qualified | 20% |
| Proposal | 40% |
| Negotiation | 70% |
| Won | 100% |
| Lost | 0% |

## App shell

- **N1.** A top bar on every screen links to the five sections: Dashboard, Organizations, Contacts, Deals and Pipeline. The app opens on the Dashboard.
- **N2.** Every section and record has its own address, so refresh, back and forward all work.
- **N3.** The app is designed for 1280px wide and up, in light mode and dark mode. There's no phone layout.
- **N4.** Opening a record that no longer exists shows "This deal no longer exists" (or the matching word) with a link back to its section. So does an address that couldn't be a record, such as `/deals/abc`. An unknown address shows "This page no longer exists" with a link to the Dashboard, and keeps the top bar.
- **N5.** If the backend can't be reached, the app says so and says to check that Accountable is still running. It never shows a blank screen.
- **N6.** If a screen's data can't be read for any other reason, the screen says so and offers Try again. What's already showing stays, and a failed read never shows figures or an empty list as if they were real.

## Light and dark mode

- **L1.** A toggle in the top bar switches between light mode and dark mode on every screen, including the "no longer exists" screens. The switch is instant, with no reload, and keeps what's on screen: search, scroll, an open dialog and anything typed in it.
- **L2.** Light mode is the default. The choice is remembered, so it survives a refresh and a restart, and the page opens in the saved mode with no flash of the other one.
- **L3.** Everything follows the mode: every section and record page, dialogs, pickers, messages, charts and their tooltips, the board while a card is dragged, and the connection-lost message.
- **L4.** Light mode looks exactly as it did before dark mode existed, apart from the toggle.
- **L5.** Text in dark mode meets the same contrast rules as light mode: at least 4.5:1 for body and small text, with the same agreed exceptions on the brand fills (decision 2).
- **L6.** The device's own dark mode setting doesn't change the app. Only the toggle does.

## Tables

- **T1.** Organizations, Contacts and Deals each have a search box, sortable column headings, an Add button, and Edit and Delete on every row. Clicking a row opens the record.
- **T2.** Search updates as you type, ignores case, and matches any text column.
- **T3.** Clicking a heading sorts ascending, then descending. Blank values sort last either way.
- **T4.** Search, sort and page stay in the address, so coming back from a record returns to the same view.
- **T5.** Tables show 50 rows a page. Search and sort cover every row, not just the current page.
- **T6.** Contacts has a status filter (All, Lead, Qualified, Customer) showing a count for each. It works together with search.
- **T7.** An empty table invites the first record. A search with no matches says so and offers to clear the search.

| Table | Columns | Default sort |
|---|---|---|
| Organizations | Name, Industry, Website, Contacts, Open deals, Open value, Last activity | Name |
| Contacts | Name, Organization, Job title, Email, Phone, Status, Last activity | Name |
| Deals | Name, Organization, Main contact, Stage, Value, Probability, Expected revenue, Close date | Close date, earliest first |

- **T8.** A late deal shows a Late chip beside its close date in the Deals table.
- **T9.** Last activity is the date of the newest entry on that record's timeline.

## Adding and editing

- **F1.** Add and Edit open the same form in a dialog. The Add buttons on an organization's page, a contact's page and a pipeline column fill in what they already know.
- **F2.** Errors appear beside the field, in plain words such as "Enter a name".

| Record | Required | Other fields | Defaults |
|---|---|---|---|
| Organization | Name | Website, Industry, Notes | |
| Contact | Name, Organization | Email, Phone, Job title, Status | Status: Lead |
| Deal | Name, Organization, Main contact, Stage, Value, Close date | Probability | Stage: New, or the column's stage. Probability: the stage's usual one. Close date: today, if added at Won or Lost. |
| Activity | Type, Description, When, and the contact or deal it relates to | Follow-up date, Done | Type: Note. When: now. |

- **F3.** Organization and contact pickers can be searched. If nothing matches, they offer to add the record in a second dialog, then select it.
- **F4.** In the deal form, choosing an organization narrows the main contact list to that organization's contacts. Choosing a contact first fills in their organization.
- **F5.** A blank link shows as "None" and can stay blank when the record is saved. A link that's set can be changed but not cleared.
- **F6.** Email must look like an email address if given. Website must be an `http` or `https` address, and `https://` is added if it's left off. Value must be a whole number of dollars, zero or more. Probability must be a whole number from 0 to 100.
- **F7.** The close date of a won or lost deal can't be in the future. An open deal's close date can be any date.
- **F8.** Changing the stage in the deal form shows the new probability, and the new close date for Won or Lost, straight away. Both can be overtyped before saving, and what's shown is what's saved.
- **F9.** Two records can share a name.
- **F10.** A save or delete happens once, however quickly its button is pressed. If it fails, the dialog stays open with what was typed, and says so.
- **F11.** A form that can't read the lists it needs closes and says so, rather than opening with an empty picker.

## Deleting

- **D1.** Delete always asks first, in a dialog that names the record, gives the real counts and says it can't be undone. An activity is named by its description. If the counts can't be read, the dialog says so and won't delete.

| Deleting | What the dialog says happens |
|---|---|
| Organization | Its contacts and deals stay and are left with no organization |
| Contact | Their deals stay and are left with no main contact. Activities logged on the contact are deleted. |
| Deal | Its activities and stage-change entries are deleted. If it was won, its revenue leaves the dashboard. |
| Activity | It's removed from every timeline and from the dashboard |

- **D2.** Won deals stay on the dashboard after their organization or contact is deleted.
- **D3.** Activities logged on a deal stay when that deal's main contact is deleted, because they belong to the deal.

## Stage changes

- **S1.** These rules apply however a stage changes: on the board, in the deal form, or anywhere else.

| Move | Probability | Close date | Main contact | Timeline |
|---|---|---|---|---|
| To an open stage | The new stage's usual one | Unchanged | Unchanged | New entry |
| To Won | 100% | Today | Status becomes Customer | New entry |
| To Lost | 0% | Today | Unchanged | New entry |
| From Won or Lost to an open stage | The new stage's usual one | Unchanged | Unchanged, stays a Customer if they were one | New entry |

- **S2.** The entry reads "Moved from Proposal to Negotiation". It appears on the deal's timeline, on its main contact's timeline, on its organization's timeline and in the dashboard's recent activity.
- **S3.** Moving a card within its own column changes nothing but its place, and adds no entry.
- **S4.** A probability set by hand stays until the stage changes.
- **S5.** A won deal with a blank main contact is still won. There's just no contact to update.
- **S6.** A contact's status can be edited by hand at any time. Nothing else changes it back.

## Activities and timelines

- **A1.** Every contact page and deal page has a Log activity button. An activity relates to one contact or one deal, never both.
- **A2.** Activities can be edited and deleted from any timeline they appear on.
- **A3.** A follow-up can be ticked done on a timeline or on the dashboard, and unticked on a timeline. Once done, it leaves the dashboard but stays on its timeline, marked done.
- **A4.** Timelines show the newest first. Each entry shows its type, when it happened, its description, any follow-up, and a link to the contact or deal it belongs to.
- **A5.** Timelines show 50 entries at first, with a Show more button that reaches the end, however long the timeline is. If it fails, what's showing stays.

| Timeline on | Shows |
|---|---|
| Deal | Its activities and stage changes |
| Contact | Their activities, plus the activities and stage changes of deals where they're the main contact |
| Organization | Everything from its contacts and its deals, each entry once |

## Record pages

- **R1.** An organization's page shows its details and notes, its contacts, its deals and the combined timeline. It has Add contact and Add deal buttons.
- **R2.** A contact's page shows their details, status and organization, the deals where they're the main contact, and their timeline. It has an Add deal button.
- **R3.** A deal's page shows its details, stage, value, probability, expected revenue, close date, organization and main contact, a Late chip if late, and its timeline.
- **R4.** Each page has Edit and Delete. After a delete, the app returns to the section's table.
- **R5.** The contacts and deals listed on these pages are short linked lists, not tables, so T1 doesn't apply to them.

## Pipeline

- **P1.** One column per stage, in order: New, Qualified, Proposal, Negotiation, Won, Lost. Each column is headed by a solid block in its stage color.
- **P2.** Dragging a card to another column changes its stage, following S1. Dragging within a column changes its place. A card can be dropped anywhere and stays there after a refresh and a restart.
- **P3.** The board shows the total value and expected revenue of open deals. Each open column shows its deal count, total value and expected revenue. Won and Lost show their count and total value, because expected revenue means nothing for a closed deal.
- **P4.** All figures change the moment a card lands, before the server replies. If the save fails, the card returns to where it was and a message says so. Every move gets its own message, even if another move has started or the board has been left.
- **P5.** A card shows the deal's name, organization, main contact, value, probability and close date. Clicking it opens the deal.
- **P6.** A late card stands out through a Late chip and a Raspberry tint across the whole card, pale in light mode and deep in dark mode.
- **P7.** Each column has an Add deal button that opens the form at that stage.
- **P8.** After a drop on Won or Lost, a message says what else changed, such as "Marked as Won. Close date set to today. Sam Carter is now a customer."
- **P9.** Cards can also be moved with the keyboard.

## Dashboard

- **H1.** A one-line summary gives the overdue follow-ups and late deals, such as "6 follow-ups overdue and 5 deals running late."
- **H2.** Four headline figures appear, each linking to where the detail lives:

| Figure | Beside it |
|---|---|
| Revenue won this month | Last month's revenue won |
| Deals won this month | Last month's deals won |
| Open pipeline (total value of open deals) | Number of open deals |
| Expected revenue | As a percentage of the open pipeline |

- **H3.** A **pipeline band** shows the four open stages as blocks sized by value, each with its name, value and deal count. It links to the Pipeline.
- **H4.** A **line chart** shows revenue won per month, and a **bar chart** shows deals won per month. Both cover the last 12 months including the current one, with months of no wins shown as zero. The current month is marked as "so far".
- **H5.** A top-down **sales funnel** shows how much value has reached each stage, narrowing from New at the top to Won at the bottom, with the percentage carried forward from the stage before. A deal counts for every stage up to the furthest one it has been in, even if it skipped some, and moving back doesn't remove it. A lost deal counts up to the furthest stage it reached before it was lost, and every deal counts for New. Won is the last step, so Lost isn't on the funnel.
- **H6.** **Follow-ups** lists every follow-up not yet done, overdue first, then upcoming by date. Each shows what it's about, its date, a link to its contact or deal, and a tick box to mark it done. Overdue ones carry an Overdue chip. The panel's heading shows how many are overdue and upcoming, and the panel scrolls if the list is long.
- **H7.** **Recent activity** lists the 10 newest activities and stage changes, leaving out anything dated in the future. Each links to its contact or deal.
- **H8.** Every chart and list has a designed empty state, and nothing divides by zero.
- **H9.** Someone new to Accountable, with only the sample data and no instructions, can answer each of the five questions in the [Problem](#problem) within two clicks of the dashboard: which companies we deal with, who our contacts are, what's in the pipeline, what happened last with a customer and what needs doing next.

## Sample data

- **M1.** A new database is filled with sample data. "New" means the database was only just created, not that its tables are empty, so an emptied database stays empty after a restart.
- **M2.** Sample dates are worked out from the day of seeding, so a fresh copy always looks current. Running `npm run seed` later refreshes it.
- **M3.** The content is fictional, realistic and the same each time, in these rough amounts:

| Record | About | Must include |
|---|---|---|
| Organizations | 24 | At least 6 industries |
| Contacts | 75 | Every status, with the main contact of every won deal a Customer |
| Deals | 80 | 36 open across all four open stages, at least 5 of them late, and some closing in each of the next 3 months |
| | | 32 won and 12 lost across the past 12 months, with a win in every month and an upward trend |
| | | At least 2 wins dated this month, even on the 1st |
| Activities | 300 | All three types, at least 6 overdue follow-ups and at least 10 upcoming |

- **M4.** Every sample deal has a full stage history, so timelines and the funnel look right from the start.
- **M5.** Emails and websites use the reserved `.example` domain, so nothing points at a real company.

## Running and keeping data

- **C1.** `npm run dev` is the one documented command. With Node and uv installed, it fetches what's missing, starts the app and prints its address.
- **C2.** After the first run, the app starts and works with no internet connection. It loads nothing from outside the computer, including fonts.
- **C3.** Every change survives a browser refresh and a restart.
- **C4.** `npm run seed` resets to the sample data. `npm run empty` removes every record. Both show how many of each record will be lost and go ahead only if `yes` is typed.
- **C5.** After `npm run empty`, every screen still works and invites the first record.
- **C6.** Both commands are safe to run while the app is running. A refresh shows the result.

## Quality

- **Q1.** At 1,000 contacts, 500 deals and 5,000 activities: the dashboard's data arrives in under 200ms, a table opens in under a second, a search keystroke updates within 100ms, and dragging a card stays smooth.
- **Q2.** No errors in the browser's console, on any screen, at any time.
- **Q3.** All controls can be reached by keyboard, with a visible focus ring. Animations respect the system's reduced motion setting.
- **Q4.** Chrome is the supported browser.
- **Q5.** Every screen is sharp, modern and professional in both modes, follows the brand and matches the [chosen design](#chosen-design).

---

# Part 2: Design

## Architecture

```
Browser                       http://localhost:5173
  React app  ---- /api ---->  Vite dev server (proxies /api)
                                    |
                              FastAPI on 127.0.0.1:8765
                                    |
                              SQLAlchemy Core + Alembic
                                    |
                              data/accountable.db (SQLite)
```

The browser only ever talks to one address, so the backend needs no cross-origin setup.

```
package.json, package-lock.json   root scripts, npm workspace for frontend/
pyproject.toml, uv.lock           backend/accountable/ as an installable package, and the ruff, ty and coverage settings
playwright.config.ts
eslint.config.js, .prettierrc.json, .prettierignore, .gitleaks.toml   settings for npm run check
lefthook.yml                      the git pre-commit hook
.github/workflows/ci.yml          CI: gitleaks, then npm run check, on every push
.claude/settings.json             the coding agent's permissions and hooks
shared/                           expected-revenue-cases.json and website-cases.json, read by both unit test suites
scripts/
  setup.mjs                       shared setup, used by the scripts below that start things, Node built-ins only
  dev.mjs                         npm run dev
  test.mjs                        npm test
  check.mjs                       npm run check and npm run check:quick
  checks.mjs                      runs the layers behind both, side by side where it can, and prints one summary
  data.mjs                        npm run seed and npm run empty
  test-plan.mjs                   how npm test shares out the machine, and where each worker's servers are
  test-servers.mjs                starts one backend and one Vite server for each Playwright worker
  test-report.mjs                 turns what each test runner wrote into the summary that ends npm test
  agent-check-on-stop.mjs         the coding agent's hook that runs npm run check:quick when it finishes a turn
  agent-guard-env.mjs             the coding agent's hook that stops any edit to .env
  agent-hooks.mjs                 what those two hooks decide
  setup.test.mjs, test-plan.test.mjs, test-report.test.mjs, agent-hooks.test.mjs
backend/accountable/
  main.py                         app, trusted hosts, JSON-only check, startup, routers
  db.py                           engine, metadata, foreign keys, write lock, migrations on start
  cli.py                          seed and empty commands
  migrations/                     Alembic, with batch mode on
  crm/
    tables.py                     SQLAlchemy Core tables
    schemas.py                    Pydantic request and reply models
    rules.py                      stage-change rules, usual probabilities, expected revenue
    timeline.py                   merged timelines and last-activity queries
    sample_data.py                sample records, dated from a given day
    routers/                      meta, organizations, contacts, deals, activities, dashboard
backend/tests/
frontend/index.html               sets the saved mode before the app loads
frontend/src/
  main.tsx, App.tsx, styles.css   styles.css holds every color token, for both modes
  lib/                            fetch client, money and date formatting, the saved mode
  components/                     Shell, ModeToggle, DataTable, RecordPicker, ConfirmDelete, LoadFailed, Chip and others
  crm/
    queries.ts, deals.ts, Timeline.tsx
    forms/                        organization, contact, deal and activity forms
    board/                        Board, Column, DealCard
    charts/                       RevenueChart, DealsWonChart, SalesFunnel, PipelineBand
    pages/                        one file per screen
e2e/
data/                             created on first run, the *.db file is git-ignored
```

### Layout rules

Accountable will grow from a sales CRM into a Business OS, so the layout leaves room for the next business area and adds nothing else. `backend/tests/test_layout.py` and `frontend/src/layout.test.ts` enforce these.

- **`crm/` holds everything specific to the sales CRM, on both sides.** A later business area gets a folder beside it, with its own tables, routers and pages.
- **The top level holds only what every area needs.** `crm/` can import `db.py`, but `db.py` never imports `crm/`, so `main.py` passes it the function that fills a new database. Only `main.py`, `cli.py` and the migrations name `crm/`.
- **One database setup.** All tables share one `metadata` and one migration history. SQLite-specific code stays in `db.py`, so a later move to another database starts in one file. There's no raw SQL.
- **A router file holds its routes and their queries.** A module outside `routers/` exists only because several files use it. The dashboard's figures and funnel live in its router.
- **`components/` and `lib/` hold only what any area could use.** Anything that knows about deals or contacts goes in `crm/`.
- **No extra layers.** No service or repository classes, base classes, generic routers that build routes for each record, or a folder per record type. A file is split when it's become hard to work in, not before.
- **Tests stay flat for now.** Nothing imports them, so moving them later costs nothing.

## Libraries

Versions were checked on 2026-10-31. All of them accept React 19.3, and Tailwind's Vite plugin and Vitest both accept Vite 8. Several are recent major versions, so check their current docs when building rather than relying on memory, especially TanStack Table 9, React Router 8, Vite 8, Vitest 5 and Zod 4.

| Job | Library |
|---|---|
| UI, build | React 19, Vite 8 |
| Pages | React Router 8 |
| Server data | TanStack Query 5 |
| Tables | TanStack Table 9 |
| Charts | Recharts 3 |
| Drag and drop | `@dnd-kit/core` 6 |
| Dialogs | Radix UI |
| Searchable pickers | `cmdk` with Radix Popover, because Radix has no combobox |
| Styling | Tailwind CSS 4, with the brand as theme tokens |
| Forms | React Hook Form 7, Zod 4, `@hookform/resolvers` to connect them |
| Dates | date-fns |
| Messages | Sonner 2 |
| Icons | The chosen design's own icons in `components/Icon.tsx`, and lucide-react for any it doesn't show, including the mode toggle's moon and sun |
| Light and dark mode | No library. The tokens in `styles.css`, a few lines in `lib/` and one script tag do the job. |
| Fonts | `@fontsource-variable/instrument-sans`, `@fontsource/instrument-serif`, `@fontsource-variable/jetbrains-mono` (OFL-1.1, the font files ship in the packages) |
| Running both servers | concurrently |
| Backend | FastAPI, Uvicorn, SQLAlchemy Core, Alembic, Pydantic |
| Frontend tools | `typescript`, `@vitejs/plugin-react`, `@tailwindcss/vite` |
| Test tools | Vitest, `@vitest/coverage-v8`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event`, `jsdom`, `pytest`, `pytest-cov`, `httpx`, `@playwright/test` |
| Code checks | Prettier, ESLint 9 with `typescript-eslint`, `eslint-plugin-react-hooks` and `eslint-plugin-jsx-a11y`, ruff, ty, gitleaks, lefthook for the git hook, GitHub Actions for CI |

- **Two TypeScripts:** the type check uses TypeScript 7, from `frontend/`. `typescript-eslint` can't read TypeScript 7 yet, because it has no JavaScript API, so the root has TypeScript 6.0 for ESLint alone. When `typescript-eslint` supports 7, the root one goes.
- **ESLint 9:** `eslint-plugin-jsx-a11y` doesn't support ESLint 10 yet.
- **Migrations:** Alembic is here because people have real data in the database, and later features will change the tables. Without migrations, the only way to pick up a new column would be a reset that wipes that data. Migrations run by themselves when the backend starts.

## Data model

Every table also has `id` and `created_at`, and all but `stage_changes` have `updated_at`.

**organizations**

| Column | Type | Notes |
|---|---|---|
| name | text | required |
| website, industry, notes | text | optional |

**contacts**

| Column | Type | Notes |
|---|---|---|
| name | text | required |
| email, phone, job_title | text | optional |
| organization_id | foreign key | set to blank when the organization is deleted |
| status | text | `lead`, `qualified` or `customer` |

**deals**

| Column | Type | Notes |
|---|---|---|
| name | text | required |
| organization_id | foreign key | set to blank when the organization is deleted |
| main_contact_id | foreign key | set to blank when the contact is deleted |
| stage | text | one of the six stages |
| value | integer | whole US dollars, 0 or more |
| probability | integer | 0 to 100 |
| close_date | date | expected if open, actual if closed |
| position | integer | place in its column, lowest at the top |

**activities**

| Column | Type | Notes |
|---|---|---|
| type | text | `note`, `call` or `email` |
| contact_id | foreign key | deleted with the contact |
| deal_id | foreign key | deleted with the deal |
| description | text | required |
| occurred_at | datetime | stored in UTC |
| follow_up_date | date | optional |
| follow_up_done | boolean | false by default |

A check constraint makes sure exactly one of `contact_id` and `deal_id` is set.

**stage_changes**

| Column | Type | Notes |
|---|---|---|
| deal_id | foreign key | deleted with the deal |
| from_stage, to_stage | text | |
| changed_at | datetime | stored in UTC |

Stage changes get their own table because they aren't activities: they have no type or description, can't be edited, and give the funnel its history.

Notes for the build:

- **Links:** required links are enforced by the API, not the database, because deletes have to be able to blank them. The database columns allow blank.
- **New database:** a first start builds the database under a temporary name and renames it once the migrations and sample data are done, so an interrupted first start can't leave an empty database behind.
- **Ids:** never used twice, so an old address can't open a different record. SQLite would otherwise give the newest record's id to the next one after a delete. Every table gets `TABLE_OPTIONS` from `db.py`.
- **Foreign keys:** SQLite turns these off by default. Turn them on for each connection with `connection.setconfig(sqlite3.SQLITE_DBCONFIG_ENABLE_FKEY, True)` in a SQLAlchemy connect event. This keeps to the "no raw SQL" rule, and it has been checked on Python 3.12.
- **Migrations:** these run with foreign keys off, all in one transaction. SQLite makes most table changes by rebuilding the table, and dropping the old table with foreign keys on would run its delete rules, blanking links and deleting activities.
- **Indexes:** on every foreign key, `deals (stage, position)`, `activities (occurred_at)`, `activities (follow_up_date)` and `stage_changes (changed_at)`.
- **Dates:** close dates and follow-up dates are plain dates. In the frontend, always read them with date-fns `parseISO`. `new Date("2026-10-31")` reads as UTC and shows the day before in US time zones.
- **Probabilities:** the six usual probabilities live in one place in the backend. The frontend reads them from `GET /api/meta`.

## Backend rules

`rules.py` holds one function that applies a stage change, used by both the deal update and the move. It runs in one transaction, so a failure leaves nothing half done:

1. Add the `stage_changes` row.
2. Set the probability to the new stage's usual one, unless this request gave one.
3. On Won or Lost, set the close date to today, unless this request gave one.
4. On Won, set the main contact's status to customer, if there is a main contact.
5. Put the deal at the top of the new column, unless this request gave a place.

The function takes today's date as an argument, so tests can fix it.

Adding a deal at Won uses step 4 and writes no `stage_changes` row. Moving a card renumbers the target column in the same transaction. With a few hundred rows at most, this is simple and quick enough, and no fractional position scheme is needed.

Reset and empty delete rows inside a transaction and leave the file and tables in place. This is why they're safe while the app is running, and why an emptied database isn't treated as new.

## API

All routes are under `/api` and use JSON. Times are stored and sent in UTC, always with a `Z`, so the browser can't read them as local. Validation errors return 422 with a message per field, and a missing record returns 404. An id that couldn't be a record, such as one too large for SQLite, is a validation error, and so is text with no valid encoding.

| Method and path | Purpose |
|---|---|
| `GET /meta` | Stages in order with usual probabilities, statuses, activity types |
| `GET /organizations` | All rows, with contact count, open deal count, open value, last activity |
| `POST /organizations` | Add |
| `GET /organizations/{id}` | One record with its contacts and deals |
| `PATCH /organizations/{id}` | Edit the fields sent |
| `DELETE /organizations/{id}` | Delete |
| `GET /organizations/{id}/delete-impact` | The counts for the delete dialog |
| `GET /organizations/{id}/timeline?limit&offset` | Timeline |
| `/contacts`, `/contacts/{id}` and so on | The same set of routes |
| `/deals`, `/deals/{id}` and so on | The same set of routes |
| `POST /deals/{id}/move` | Body: `stage`, `before_deal_id` (null for the end of the column). Returns the deal and what else changed. |
| `POST /activities` | Add, with `contact_id` or `deal_id` |
| `PATCH /activities/{id}` | Edit, including marking a follow-up done |
| `DELETE /activities/{id}` | Delete |
| `GET /dashboard` | Everything on the dashboard, in one reply |

The list routes return every row, and the table does its searching, sorting and paging in the browser. At these limits that's small and quick, and it makes typing in the search box feel instant.

A timeline merges activities and stage changes in the backend, removes duplicates and sorts them newest first. Each entry says what it is, so the frontend can show the right controls: stage-change entries have no Edit or Delete.

## Frontend

- **Data:** TanStack Query holds all server data, and it refetches when the window regains focus. Queries and saves use `networkMode: 'always'`, because the backend is on the same computer, so losing Wi-Fi mustn't pause them. After any write, invalidate everything. With one user and this little data, that's simple and hard to get wrong.
- **Today:** the page can stay open for days, so anything on screen that depends on the date uses `useToday`, which checks the clock every minute and whenever the window is used again. The dashboard reads its figures again when the day changes.
- **Instant updates:** only the pipeline move and the follow-up tick update the screen before the server replies, and both roll back on failure. Moves are sent one at a time and in order, and every backend write takes one lock, so two quick moves can't undo each other.
- **Board figures:** worked out in the browser from the deals list, so they change as a card lands. They use the same formula as the backend, with a unit test on each side using the same cases.
- **Modes:** the mode is a `data-theme="dark"` attribute on the `<html>` element, absent in light mode. `styles.css` declares every color token once in `@theme` with its light value, then gives the dark values in one `[data-theme="dark"]` block beside it. Components use only tokens, so nothing else in the code knows which mode is on: no Tailwind `dark:` variants, and no color values in components, including the white text on Cerulean and Raspberry, and the shadows and dialog overlays, which become tokens too. The page sets `color-scheme` to match the mode, so scrollbars and the browser's own date pickers follow it. Sonner's messages take their colors from the tokens rather than Sonner's own themes.
- **Saving the mode:** the toggle saves `light` or `dark` under `accountable-mode` in the browser's `localStorage`. A small script in `index.html` reads it and sets the attribute before anything is drawn, which is what stops a flash of light mode. A missing or unknown value means light. If storage can't be used, the toggle still works until the page is closed, and nothing is logged to the console.
- **Dragging:** a 6px move starts a drag, so a click still opens the deal. Keyboard dragging comes from dnd-kit's keyboard sensor. Cards are memoized to stay smooth at 500 deals. Columns aren't virtualized, because that conflicts with dropping a card anywhere. Each column is a droppable, and the board has one draggable that's pointed at a card as it's picked up. While a card is dragged, the others slide apart around a pale slot showing where it will land, and the gap closes behind it. `@dnd-kit/sortable` was dropped: its per-card hooks re-render every card each time a drag crosses a card, which took 241ms at 500 deals. The longest task on this board is about 70ms to 180ms, slowest on the first drags after loading.

## Screens

### Shell

A rounded bar across the top, in the Panel color, holds the Accountable wordmark, set in Instrument Sans, then the five sections with icons and labels, then today's date and the mode toggle at the far right. The current section is a Sea Green pill with Midnight text, in both modes. The bar floats on the page background with space around it, so there's no line across the top of the page. There's no logo yet: `assets/accountable.jpg` is the course illustration.

The mode toggle is a 32px icon button, like the table row buttons. It shows a moon in light mode and a sun in dark mode. Its accessible name is always "Dark mode", and it's a toggle button that reads as pressed while dark mode is on, so screen readers announce the state rather than a changing label.

### Dashboard

Everything fits on one screen at 1440 by 900 with no page scrolling, so what needs doing next is always in view. The page only scrolls on windows under 760px tall. Follow-ups and Recent activity each scroll by themselves.

The revenue chart is the one bold thing on this screen, in both modes: a large figure over a solid Sea Green area that runs to the panel's edges. Everything around it stays quiet.

```
+-----------------------------------------------------------------------------+
| Accountable  [Dashboard]  Organizations  Contacts  Deals  Pipeline  Oct 31, 2026 |
+-----------------------------------------------------------------------------+
Dashboard   6 follow-ups overdue and 5 deals running late.

+---------------------------------------------------+ +-----------------------+
| Revenue won in October                      $100k | | Follow-ups            |
| $84,500                                           | |   6 overdue, 10 upcoming
| September $72,000                                 | | [ ] Send revised quote|
|        solid Sea Green area under the line        | |     Overdue    Oct 12 |
+---------------------------------------------------+ |                       |
| Open pipeline  Expected revenue  [New|Qual|Pro|Neg] | +-----------------------+
+---------------------------------------------------+ | Recent activity       |
| Deals won in October 6  | Sales funnel            | | Moved from Proposal   |
| bars for 12 months      | top-down, with values   | |   to Negotiation      |
+-------------------------+-------------------------+ +-----------------------+
```

The right column is 396px wide and the left takes the rest, with 12px gaps. Under the revenue chart, the strip holds Open pipeline, Expected revenue and the pipeline band. The bottom row gives Deals won about 40% of the width and the funnel about 60%.

In this narrow column, a follow-up shows its action and a link to its contact or deal, with the organization left out. An activity shows the link and the time on its second line.

### Tables

A page title with the Add button beside it, then the search box, then the table on a panel. Rows are separated by space and a hover tint, not lines. Row height is 44px. Edit and Delete are icon buttons at the end of each row, always visible, with labels for screen readers.

### Record pages

Two columns of panels on the page background. The left, narrower one holds the details, plus the linked contacts and deals. The right one holds the timeline, as the main thing on the page, with Log activity at its top. Each timeline entry has a round colored icon showing its type.

### Pipeline

```
Pipeline                      Open pipeline $1,240,000   Expected revenue $369,500

+-----------+ +-----------+ +-----------+ +-----------+ +-----------+ +-----------+
| New    11 | | Qualified | | Proposal  | | Negotiat. | | Won    32 | | Lost   12 |
| $310,000  | | $420,000  | | $290,000  | | $220,000  | | $494,500  | | $186,000  |
| Expected  | | Expected  | | Expected  | | Expected  | |           | |           |
| + Add deal| | + Add deal| | + Add deal| | + Add deal| | + Add deal| | + Add deal|
+-----------+ +-----------+ +-----------+ +-----------+ +-----------+ +-----------+
+-----------+ +-----------+
| $36,000   | | $36,000 Late   (late card: Raspberry tint)
| Deal name | | Deal name |
| Org       | | Org       |
| Contact   | | Contact   |
| 5%   Date | | 20%  Date |
+-----------+ +-----------+
```

Each column is headed by a solid block in its stage color, using the text color from the stage table. The block holds the stage name and deal count, the total value, the expected revenue for open stages, and Add deal. It stays put while the cards below it scroll, and the page header stays put too.

Cards are in the Panel color on the page background and lead with their value, so the money is the first thing read down a column. A dragged card lifts with a soft shadow, the only shadow besides dialogs. Card text is cut off with an ellipsis if it doesn't fit, with the full text in the browser's own tooltip, because a component on each of 500 cards would slow dragging.

## Visual design

The brand skill is the source for all of this, and it takes priority over any general design guidance.

### Color tokens

Every color is a token in `styles.css`, with a light value and a dark value. The light values are the ones Accountable had before dark mode. The dark surfaces and ink come from the brand: page `#04232E`, black panels and cards, Sea Mist ink. Contrast figures for dark values are against black, then against the dark Page.

| Token | Light | Dark | Use |
|---|---|---|---|
| Page | `#F0F4F5` | `#04232E` | Page background, row hover, inputs, secondary buttons |
| Panel | `#FFFFFF` | `#000000` | Panels, cards, the top bar, dialogs, messages, tooltips |
| Ink | `#073B4C` Midnight | `#CDD8DB` Sea Mist | All body text and headings (dark: 14.44:1, 11.24:1) |
| Muted ink | `#4A6B76` | `#8FA6AD` | Secondary text (light: 5.74:1 on white, 5.19:1 on Page. Dark: 8.23:1, 6.40:1) |
| Primary | `#06D6A0` Sea Green, Midnight text | The same | Main buttons, current section |
| Sea Green text | `#047A5B` | `#5EE6C1` | If Sea Green is ever needed as text (light: 5.33:1 on white, 4.81:1 on Page. Dark: 13.56:1, 10.56:1) |
| Marigold text | `#866522` | `#FFD27A` | If Marigold is ever needed as text (light: 5.39:1 on white, 4.86:1 on Page. Dark: 14.75:1, 11.48:1) |
| Information | `#118AB2` Cerulean, white text | The same | Focus rings, stage-change entries, charts (dark: 5.30:1, 4.13:1, so the focus ring stays clear) |
| Alert | `#EF476F` Raspberry, white text | The same | Delete buttons, charts |
| Small chip, Information | `#107FA4`, white text | The same | Negotiation chips (4.57:1) |
| Small chip, Alert | `#D23E62`, white text | The same | Late, Overdue and Lost chips (4.56:1) |
| Late tint | `#FDECF1` | `#3A0F1C` | Late cards (light: Midnight on it is 10.61:1. Dark: Sea Mist on it is 11.42:1, Muted ink 6.50:1) |
| Won | `#073B4C` Midnight, Sea Mist text | `#CDD8DB` Sea Mist, Midnight text | Won fills and chips, the revenue line, the won bars (8.30:1 both ways) |
| Current month bar | `#839DA5` | `#7E959C` | The "so far" bar, a softer shade of the Won color |
| Grid | `#E4ECEE` | `#163A45` | Chart grid lines |
| Edge | None | `#2B5A68` | The 1px outline on floating layers in dark mode, see [Shapes](#shapes) |
| Overlay | Midnight at 40% | Black at 60% | Behind dialogs |
| Shadow | Midnight, soft | None | Dialogs and the dragged card in light mode |

Text on a brand fill keeps the same color in both modes, because the fill doesn't change: Midnight on Sea Green, Marigold and Coral, and white on Cerulean and Raspberry. Those ratios are the same in both modes. Only Won swaps its pair.

### Stage, chip and chart colors

| Stage | Fill | Text on it |
|---|---|---|
| New | Sea Green `#06D6A0` | Midnight |
| Qualified | Marigold `#FFC145` | Midnight |
| Proposal | Coral `#F78C6B` | Midnight |
| Negotiation | Cerulean `#118AB2` | White |
| Won | Midnight `#073B4C`, or Sea Mist `#CDD8DB` in dark mode | Sea Mist `#CDD8DB`, or Midnight `#073B4C` in dark mode |
| Lost | Raspberry `#EF476F` | White |

A stage keeps its color everywhere, except Won in dark mode (decision 8). Negotiation and Lost chips use the small chip shades above, and larger fills, such as the pipeline band, the funnel and the pipeline's column headers, use the colors in this table. Other sets of three follow the brand's trio:

| Set | Sea Green | Marigold | Coral |
|---|---|---|---|
| Contact status | Customer | Qualified | Lead |
| Activity type | Call | Email | Note |

Stage-change entries use Cerulean, which marks them as information.

### Type

The fonts are bundled through Fontsource, so nothing loads from outside the computer (C2).

| Use | Font | Size and line height | Weight |
|---|---|---|---|
| Page title | Instrument Sans | 28/36 | 600 |
| Section heading | Instrument Sans | 16/24 | 600 |
| Body, table text | Instrument Sans | 14/20 | 400 |
| Label, chip | Instrument Sans | 13/18 | 600 |
| Dashboard summary line | Instrument Serif | 22/30 | 400 |
| Revenue won figure | JetBrains Mono | 52/60 | 500 |
| Other headline figures, column totals | JetBrains Mono | 24/30 | 500 |
| Board totals | JetBrains Mono | 20/26 | 500 |
| Card value | JetBrains Mono | 19/26 | 500 |
| Money, counts, dates in tables | JetBrains Mono | 13/20 | 400 |
| Probability and date on cards | JetBrains Mono | 12/18 | 400 |
| Chart axis | JetBrains Mono | 12/16 | 400 |

Numbers are always in JetBrains Mono, so columns of figures line up. Instrument Serif appears in one place only: the dashboard's summary line.

### Shapes

- Panels have a 16px radius, cards 10px, inputs and buttons 8px, and chips are fully round.
- Panels are white on the page background in light mode, and black on it in dark mode, with no outline and no shadow.
- In dark mode a shadow can't be seen, so the layers that float over the page take a 1px outline in the Edge color instead: dialogs, picker lists, chart tooltips, messages and the dragged card. Panels and cards at rest never have one.
- There are no gradient fills, and no borders on one edge of a panel. There's no line across the top of the page.
- Late cards are marked by the chip and tint, never a colored edge.
- Pipeline columns are headed by a solid block in the stage color, never a colored bar or edge.
- Labels are in sentence case, not capitals. No text runs joined with middle dots, and no arrows added to link text.

### Charts

- **Line chart:** a 2px line in the Won color over a solid Sea Green area that runs to the panel's left, right and bottom edges. Won is Midnight, and the fill brings in the brand's primary color without losing the line. In dark mode the line is Sea Mist and the fill stays Sea Green. The money axis sits inside the panel on the right, in ink. The month labels sit on the fill, so they're Midnight in both modes: Sea Mist on Sea Green would be 1.3:1. The revenue figure sits at the top left on a backing in the Panel color, so grid lines don't run through it. The current month's dot is the Won color with a ring in the Panel color.
- **Line's current month:** the last segment is dashed, so an unfinished month doesn't look like a fall in sales.
- **Bar chart:** thin bars in the Won color with 4px rounded tops, Midnight in light mode and Sea Mist in dark. The current month is the softer Current month bar shade, labeled "so far".
- **Sales funnel:** stacked segments narrowing from top to bottom, in stage colors, with 2px gaps and softly rounded corners. The top edge of each segment is as wide as the value that reached it, and the last segment tapers a little further so the shape ends in a neat spout. Each stage name sits inside its segment in the stage's text color. Its full value sits to the right in ink, joined by a dotted leader line. The percentage carried forward sits in a pill in the Page color, level with the join between two stages, because it describes the step between them. Build it with Recharts' `FunnelChart` and a custom `shape`.
- **Pipeline band:** compact blocks, 76px tall, sized by value with 2px gaps. A small stage keeps a minimum width so its label still fits.
- **All charts:** one axis per chart, so revenue and deal count are never on the same one. Faint horizontal grid lines only, in the Grid color. Direct labels on the current month only, which is usually the highest in the sample data. Text is in ink, never the series color, except text sitting on a brand fill, which takes that fill's text color. Each chart has a hover tooltip, in the Panel color with ink text.
- **Dark mode:** every chart reads its colors from the tokens, so it changes with the mode while it's on screen, with no reload and no fresh draw-in animation.
- **Money on axes:** shortened with the currency, such as `$40k` and `$1.2M`.

### Motion

The revenue line and its fill draw in once on load. Cards slide apart while one is dragged, and settle into place when dropped. Dialogs fade in quickly. Switching mode is instant, with no fade. Nothing else moves, and all of it stops under reduced motion.

### Words

Plain business English, short labels, no exclamation marks.

| Where | Text |
|---|---|
| Buttons | Add deal, Save deal, Delete deal, Log activity |
| Messages | Deal saved. Deal deleted. |
| Errors | Enter a name. Choose an organization. |
| Empty table | No deals yet. Add the first one. |
| Empty funnel | Deals will show here once you've added some. |
| Empty follow-ups | No follow-ups due. |
| Connection lost | Can't reach Accountable. Check that it's still running. |
| Failed read | Couldn't load this. |
| Failed read, with something already showing | Couldn't refresh this, so it may be out of date. |
| Delete dialog | Delete Harbor & Pine? Its 4 contacts and 3 deals will stay, with no organization. This can't be undone. |

Money always carries its currency, as in `$48,000`. Dates read `Oct 31, 2026`, and times read `Oct 31, 3:20 PM`.

## Chosen design

The project owner compared three mockups and chose:

- **Mockup 2, Work desk:** the page shell and the dashboard.
- **Mockup 3, Deal wall:** the style of the pipeline board.
- **A new top-down sales funnel** in place of Mockup 2's funnel bars, in the style common in sales CRMs.

`docs/mockups/4-chosen-design.html` brings these together, with `4-chosen-design-dashboard.png` and `4-chosen-design-pipeline.png` beside it. The app matches it in light mode, and any change to the look is compared with it. Mockups 1 to 3 stay in the folder as a record of the options, and aren't a reference.

`docs/mockups/5-dark-mode.html` is the same design in dark mode, with `5-dark-mode-dashboard.png` and `5-dark-mode-pipeline.png` beside it. The project owner approved it before dark mode was built. The app matches it in dark mode, and any change to the look is compared with both.

The figures in the mockups come from `docs/mockups/shared.js` and are examples. The app's sample data follows M1 to M5.

## Commands and first run

| Command | What it does |
|---|---|
| `npm run dev` | Sets up if needed, starts the app, prints its address |
| `npm test` | Sets up if needed, runs the type checks and all tests, fails if any fail or unit coverage is under 80% |
| `npm run check` | Runs the code checks below, then everything `npm test` runs, and fails if any of them fail |
| `npm run check:quick` | The same, without the end-to-end and speed tests |
| `npm run format` | Fixes the formatting with Prettier and ruff |
| `npm run seed` | Resets to the sample data, after asking |
| `npm run empty` | Empties the database, after asking |

`npm run dev` can't depend on any npm package, because on the first run none are installed. So `scripts/dev.mjs` uses only what comes with Node:

1. Check that Node is version 24 or later and that uv is installed. If not, say which is missing and how to get it, then stop.
2. Run `npm install` if `node_modules` is missing, or if `package-lock.json` is more than 2 seconds newer than `node_modules/.package-lock.json`. Compare that file and not the folder, because the folder's date doesn't reliably change and a needless install would break offline starts. npm writes the two files less than a millisecond apart, hence the margin. If an install fails with `node_modules` already there, warn and carry on.
3. Run `uv sync --frozen` on every start, with no date check. With nothing to do it takes about a millisecond and reaches no network. uv fetches Python 3.12 if needed.
4. Start the backend and frontend with concurrently, using `uv run --no-sync`, so nothing reaches for the network after the first run.
5. When both answer, print `Accountable is running at http://localhost:5173` and to keep the window open while using it.
6. Ctrl+C stops both servers on every platform.

If a port is taken, stop and say "Port 5173 is in use. Is Accountable already running?". Scripts run through Node, with no shell-specific syntax, so they behave the same on all three platforms.

`npm run seed` and `npm run empty` run the same setup first, so they work before the first `npm run dev`. They accept `--yes` for tests. Without it, they ask, and if there's no one at the keyboard to answer, they stop without wiping anything.

`data/accountable.db` is the default database path, and the `ACCOUNTABLE_DB` setting overrides it for tests.

`docs/STATUS.md` is where the run instructions live, because `README.md` is the course's own guide. Written for someone non-technical, it covers installing Node and uv, running `npm run dev`, keeping the window open, stopping with Ctrl+C, the seed and empty commands, and copying `data/accountable.db` as a backup.

## Security

There's no sign-in, so the app relies on being reachable only from this computer:

- The backend and Vite listen on the local machine only.
- No cross-origin access is allowed, and the backend's trusted host check accepts only `localhost` and `127.0.0.1`. This stops other websites in the same browser from reading or changing customer data.
- The same goes for Vite, because it's the address the browser uses and it sits in front of the backend. Its CORS support is off, since by default it trusts pages on other local ports, and it serves only `frontend/` and the packages, since by default it serves the whole repo, database included.
- The API accepts only JSON request bodies.
- Website links must be `http` or `https`, so a saved value can't run a script when clicked.
- The database file stays out of git, which `.gitignore` already handles.

## Testing

`npm test` runs the type checks, tsc on the frontend, because Vite doesn't check types, and ty on the backend, then all three layers, and uses databases of its own. `scripts/checks.mjs` picks the database path once and passes it down. Pytest and Playwright refuse to start without it, or with a path inside `data/`, so a test can never wipe real data.

**Backend (pytest)**, on a fresh temporary database each test:

- Every row of the stage rules, with today's date fixed, including hand-set probabilities and blank main contacts
- Delete outcomes and the counts in `delete-impact`
- Required fields, and the rules on blank links
- Dashboard figures against a small dataset with known answers, including month boundaries, an edited close date and a reopened deal
- The funnel, including skipped stages, a deal moved backwards, a lost deal and a deal added at Won
- All three timelines, with no duplicates
- Sample data meets every line of M3, including when seeded on the 1st of a month
- An emptied database stays empty after a restart
- Migrations build the same tables as `tables.py`
- Every route the app has gets the security and bad-input checks, taken from the app's own list of routes

**Frontend (Vitest):** the mode toggle and saving the mode, including a missing, unknown or unreadable saved value, a contrast check that reads the light and dark tokens from `styles.css` and holds every text pair in [Color tokens](#color-tokens) to its ratio, money and date formatting, including dates near midnight, expected revenue and board totals using the same cases as the backend, the deal form's stage behavior, the table's search and sort, and every page, chart and the pipeline board as a user sees them, with the API stood in for by `mockApi` in `src/test-utils.tsx`. The board's tests give jsdom a plain layout, because jsdom lays nothing out, and move cards with the keyboard and the pointer.

**Unit coverage:** `npm test` fails if the unit tests cover less than 80% of the app code. For `frontend/src` that's lines, statements, functions and branches, leaving out the tests and their helpers, `test-setup.ts` and `test-utils.tsx`. For `backend/accountable` it's lines and branches together. The end-to-end tests don't count towards it.

**Code checks:** `npm run check` runs these alongside the type checks and unit tests, then the browser tests, and fails if any of them fail. Warnings fail it too.

- Prettier on the code, settings and styles, 120 characters wide, as the code was already written. It leaves out Markdown, `docs/`, `course/`, `package-lock.json`, `.claude/` and `.mcp.json`, because their authors or their tools write them.
- ESLint on all the JavaScript and TypeScript, with the recommended rules from ESLint, `typescript-eslint`, React Hooks and `jsx-a11y`, the last two on `frontend/src` only.
- ruff format and ruff check on the backend, with ruff's default rules, 120 characters wide. Ruff also formats Python inside Markdown, so Markdown is left out.
- A complexity of at most 15 per function, through ESLint's `complexity` rule and ruff's C901.
- `.gitattributes` checks text files out with LF line endings on every platform, so Prettier sees the same files on Windows.
- gitleaks on every commit and on the files as they are now, with gitleaks' own rules. `.gitleaks.toml` allows only `.env` and, on Windows, `.venv/Lib/site-packages`, both of which git ignores. gitleaks' own rules already skip a virtual environment's packages in the Mac and Linux layout. gitleaks is a program of its own, not an npm or Python package, so it has to be installed, and the check says how if it's missing. It names the file and line of anything it finds, with the secret itself hidden.

`npm run check:quick -- --failures-only` shows only the output of the checks that fail, then the summary.

**Hooks:**

- Before each commit, lefthook formats the staged files with Prettier and ruff and adds the changes to the commit. Then it runs ESLint and ruff check on those files, tsc and ty on the whole project, and gitleaks on what's staged. It leaves out the tests, so a commit takes a few seconds. `npm install` sets it up. If a staged file also has unstaged changes on the lines formatting touches, lefthook stops the commit and leaves both as they were, rather than mix them.
- When the coding agent finishes a turn, a hook in `.claude/settings.json` runs `npm run check:quick -- --failures-only` and sends what failed back to the agent to fix. It does that once a turn: the next time the agent stops, the hook lets it, so it can't loop. The check takes about 30 seconds, so every turn ends with that wait.
- Another hook stops the agent's file tools from changing any file called `.env`, and stops any shell command that names `.env`, because a command can change a file in too many ways to tell a read from a write. It guards against mistakes. It isn't a sandbox: a command could still reach the file without naming it. If the hook itself fails, the edit or command is stopped too.

**CI:** `.github/workflows/ci.yml` runs on every push, to any branch, on GitHub's Ubuntu runner. It installs gitleaks and runs it on every commit first, so a leaked secret fails the run straight away. Then it installs Node 26 and the latest uv, and runs `npm run check`, with the Google Chrome the runner already has. If that fails, it uploads the Playwright report. It uses no secrets, and its token can only read the repo.

**End to end (Playwright Test)**, with the installed Chrome, in CI too:

- Each Playwright worker has its own servers, on ports from 5200 and 8800, and its own temporary database, with `reuseExistingServer` off. If they reused a server, they could attach to a running copy of the app and change real data.
- Every test fails on any console error, and on any request to an address outside the computer. The second check proves the offline requirement.
- Drags use `page.mouse` with several small moves, because dnd-kit needs to see the pointer travel.
- A stress run fills a test database to the limits in Q1 and checks the timings. It runs last and alone, because timings need a quiet machine.
- Tests reach the app at 127.0.0.1, so a slow lookup of the name `localhost` can't stall them, and Chrome runs with `--disable-gpu`, because browsers compiling shaders side by side can hang on macOS.
- Each run leaves an HTML report, with a screenshot of each failure, in `playwright-report/main` and `playwright-report/speed`.

| Area | Requirements | Where it's tested |
|---|---|---|
| Starting and landing on the dashboard | C1, C2, N1 to N5, M1 to M5 | `e2e/start.spec.ts` |
| Tables, adding, editing, deleting, reset and empty | T1 to T9, F1 to F9, D1 to D3, C3 to C6 | `e2e/records.spec.ts`, `e2e/data.spec.ts` |
| Status filter and record pages | T6, R1 to R5 | `e2e/records.spec.ts` |
| Pipeline | P1 to P9, S1 to S6 | `e2e/pipeline.spec.ts` |
| Activities and timelines | A1 to A5, S2, H6 | `e2e/activities.spec.ts` |
| Dashboard figures | H1 to H8, S1 | `e2e/dashboard.spec.ts` |
| Look and brand | Q5, Visual design | Checked by eye against the chosen design, in both modes |
| Five answers within two clicks | H9 | `e2e/problem.spec.ts`, then see decision 7 |
| Real use | Everything | By hand, below |
| Layout, console, keyboard, Chrome | N3, Q2, Q3, Q4 | `e2e/quality.spec.ts` |
| Light and dark mode | L1 to L6 | `e2e/modes.spec.ts`: light by default, even with the device set to dark, the toggle switches every section, and the choice survives a reload. Contrast in `frontend/src/theme.test.ts`. The look is checked by eye against both chosen designs. |
| Speed at the limits | Q1 | `e2e/stress.spec.ts` |
| Keeping data on this computer | Security | `e2e/security.spec.ts`, `backend/tests/test_every_route.py`, `backend/tests/test_security.py` |
| When things go wrong | N4, N6, F10, F11, D1, P4 | `e2e/failures.spec.ts`, `frontend/src/crm/forms/forms.test.tsx`, `frontend/src/crm/queries.test.tsx` |
| Layout rules | Layout rules | `backend/tests/test_layout.py`, `frontend/src/layout.test.ts` |

**By hand:** before a change is called done, the agent uses it in a real browser at 1440 by 900 and 1280 by 720, the way a salesperson would, with no errors in the console. That covers every section and action the change touches, in light mode and dark mode, and an emptied database, a restart and starting the app with the network off wherever the change could affect them. It looks at each screen, compares it with the chosen design and fixes what it finds. Then the project owner uses it and has the final say, including on how it looks. Passing tests is necessary, but it isn't enough.
