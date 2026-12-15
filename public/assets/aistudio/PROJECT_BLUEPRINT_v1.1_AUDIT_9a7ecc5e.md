# PROJECT_BLUEPRINT.md
# Paper Inventory Management System

**Document status:** Updated for Audit readiness — pending confirmation of Firestore rules, Firestore location, and remaining operating details  
**Version:** 1.1 (Audit update)  
**Date:** 15 December 2026

## 1. Goal and MVP

Build a responsive web application for the Printing Services Department to manage paper inventory.

The system must:
- Show current paper stock by paper type, size, and grammage.
- Record paper receipts and issues.
- Support stock quantities in unopened packs/bundles and loose sheets.
- Track the person receiving/issuing paper and the job or reason.
- Show transaction history and low-stock/out-of-stock warnings.
- Provide an Admin area for master data, staff names, stock adjustments, and reports.
- Generate QR labels for paper items and scan them to select an item on the issue form.

The first release (V1) prioritizes accurate stock movements, traceability, physical stock counts, reconciliation, and audit-ready reports. Advanced analytics and external integrations are out of scope.

## 2. Users and Security

### User groups
- **Admin:** Signs in with Google. Manages master data, staff list, stock adjustments, and exports. Admin is the authenticated application operator in the selected login model.
- **Staff:** Does not sign in. Selects their name from the staff list when recording a receipt or issue.
- **Department Head:** Uses the general dashboard, stock view, transaction history, and reports. No separate authenticated identity is currently specified.
- **Procurement:** Uses stock and low-stock views and reports to plan purchasing. No separate authenticated identity is currently specified.

### Selected login decision
Only Admin signs in with Google. Staff, Department Head, and Procurement do not sign in.

### Security limitation — must be resolved before real deployment
With no sign-in for non-Admin users, Firestore cannot reliably identify which staff member submitted an unauthenticated write. A staff name selected from a dropdown is an attribution field, not verified identity. If Firestore rules allow unauthenticated writes, anyone who can access the app may potentially submit or alter data within the permissions allowed by those rules.

The exact `firestore.rules` file has not yet been provided. The user instructed that it must not be modified. Therefore:
- Do not change or replace `firestore.rules`.
- Inspect the supplied rules before implementing Firebase reads/writes.
- Do not claim the chosen login model is secure until the rules have been checked.
- If the rules do not support the selected workflow safely, stop and explain the conflict. Ask the user to choose a safer access model or approve a different architecture.
- Do not bypass rules using public write access or expose privileged credentials in the browser.

**Provisional security classification:** Not yet finalized. The requested shared workflow with only Admin login does not fit the defined Level 2 model (known users authenticated and role-enforced). It must not be represented as Level 2 unless the access model is changed and all users are authenticated/authorized. Until resolved, use demo/sample data only for UI development and testing.

## 3. Platform and Technical Architecture

- **Frontend:** React + Tailwind CSS.
- **Development:** Google AI Studio Build Mode.
- **Database:** Cloud Firestore on Firebase Spark plan, subject to rules and location confirmation.
- **Authentication:** Firebase Authentication with Google Sign-In for Admin only, subject to rules compatibility.
- **Hosting:** Netlify via GitHub, as requested.
- **QR generation:** A browser-compatible QR code library such as `qrcode.react` or equivalent.
- **QR scanning:** `html5-qrcode` or an equivalent browser-compatible library. Camera access requires HTTPS and user permission.
- **Export:** CSV generated in the browser for V1. Excel-compatible CSV is sufficient initially; a true `.xlsx` export can be considered later if needed.

### Cost constraints
- Remain on Firebase Spark/free services.
- Do not use Cloud Functions, Cloud Run, Cloud Storage, or services requiring billing unless the user explicitly approves.
- Do not place secret keys, service-account credentials, or privileged credentials in frontend code or Firestore.
- Firebase web configuration is not a secret, but Firestore Security Rules must protect the data.
- No Gemini API integration is required for V1.

### Hosting note
The user selected Netlify via GitHub rather than Firebase Hosting. Use a static React build on Netlify. Confirm environment-variable handling and Firebase configuration before deployment. Do not assume Netlify hosting makes Firestore access secure.

## 4. Core Workflow

### 4.1 Initial setup
1. Admin signs in with Google.
2. Admin creates paper master records.
3. Admin creates staff names for selection on transaction forms.
4. Admin records opening stock based on a physical count. This is a new system baseline, not reconstructed historical data. For opened packs with unknown sheet counts, physically count the sheets first; do not enter estimates.
5. Record the count date, counter, and (if applicable) reviewer/approver for the opening count.
6. Admin sets the minimum stock threshold for each paper item.
7. The system generates a QR code for each paper item.

### 4.2 Receive stock
1. Select a paper item (or open it from its QR label where supported).
2. Choose one of two input methods:
   - **Per-pack method:** Enter the number of packs and the actual sheet count for each pack.
   - **Total method:** Enter the number of packs and the total sheet count received.
3. Enter supplier/reference and note if applicable.
4. Save the receipt and record the transaction.

The system must not assume every pack contains 500 sheets. Pack sheet counts can vary.

### 4.3 Issue stock
1. Select the paper item by search/dropdown or scan its QR code.
2. Select the staff member from the staff list.
3. Choose issue unit: unopened pack/bundle or loose sheets.
4. Enter quantity and job/reason.
5. Validate availability and save the transaction.

The system must support issuing a whole unopened pack and issuing loose sheets. It must not allow negative stock.

### 4.4 Opening a pack
Proposed V1 behavior, pending user confirmation:
- Provide an **Open pack** action (workflow still requires user confirmation).
- Before converting a sealed pack into loose sheets, record the actual sheet count in that specific pack.
- Decrease unopened-pack count by one and increase loose-sheet count by the actual counted sheets.
- Record the action in transaction history.

Never assume a fixed sheet count per pack (including 500). If the pack is opened and its sheet count is unknown, it must be physically counted before its quantity is entered or converted into loose-sheet stock.

### 4.5 Opening balance and initial physical count
Because no reliable historical opening-balance records are available, the system must not invent or backdate opening quantities. The first baseline is established by a physical count on a clearly recorded effective date.

- Record sealed packs as a pack quantity. Do not infer sheet counts from pack counts.
- Record loose sheets only after an actual count.
- Any opened pack with an unknown sheet quantity must be counted before its sheets are entered. This is a confirmed user decision. Estimates are not permitted for this initial baseline.
- Store count date/time, counted by, reviewed/approved by if used, and notes.
- Mark the opening transaction clearly as `opening_balance` / “ยอดตั้งต้นจากการตรวจนับจริง”.
- Keep the opening snapshot and its supporting record immutable after confirmation; corrections must use a separately recorded adjustment with a reason and actor.
- The report must disclose that historical movements before the baseline date are unavailable and that the opening balance came from a physical count.

### 4.6 Stock adjustment
1. Admin selects a paper item.
2. Admin enters the counted balance or adjustment quantity.
3. Admin must enter a reason.
4. System records before/after quantities, actor, timestamp, and reason as an adjustment transaction.
5. Existing transaction records must not be silently overwritten.

### 4.7 Low-stock alert
Compare the current balance with the item's configured minimum stock threshold. Show normal, low-stock, and out-of-stock states. Because packs and sheets are different units, the threshold unit must be defined per paper item and comparisons must use the same unit. Do not add packs and sheets together as if they were interchangeable.

### 4.8 QR code
- Each paper master record has a unique stable code, e.g. `PAPER-001`.
- QR code contains only the stable paper code or an app URL with that code as a parameter.
- Do not encode changing stock quantities in the QR code.
- Scanning selects the matching paper item on the issue form.
- If camera permission is denied or scanning is unavailable, provide manual search as a fallback.
- Camera scanning must be tested on an HTTPS deployment and supported mobile browsers.

## 5. Audit Readiness and Physical Stock Reconciliation

Audit support is a core V1 requirement, not an optional enhancement. The system must be able to produce the stock-on-hand report (A), receipt/issue transaction report (B), and physical-count reconciliation report (C).

### 5.1 Required audit reports
- **A — Stock balance report:** As-of date, paper code/name/type/size/grammage, unopened packs, loose sheets, minimum threshold, and status. Pack and sheet units must remain separate.
- **B — Receipt/issue ledger:** Chronological transactions with timestamp, type, paper item, quantity and unit, staff attribution, recorded-by account where available, job/reason, supplier/reference/document number if captured, and before/after balances.
- **C — Physical count and reconciliation:** Count session/date, counted-by, reviewed-by if used, system balance at count time, physical count, variance by unit, explanation, disposition, and linked adjustment/reversal transaction if one is posted.
- **D — Adjustment and audit history:** Before/after values, reason, timestamp, authenticated actor where available, and link to the original transaction when correcting it.

### 5.2 Physical count sessions
Provide a dedicated workflow to create a count session (for example monthly, quarterly, or year-end). The schedule/frequency is not yet confirmed. Capture the system balance as a snapshot when the count begins, enter actual physical quantities separately for packs and sheets, calculate variances, and retain the count result. A count session must not silently change stock. Posting a variance adjustment is a separate controlled action with a mandatory reason and audit record.

### 5.3 Audit trail and correction policy
- Every stock-changing event must create an append-only ledger entry.
- Do not silently overwrite or delete posted receipts, issues, opening balances, count sessions, or adjustments.
- If a posted transaction is wrong, use a reversal/correction transaction linked to the original and enter a reason. The exact correction/approval workflow remains to be confirmed.
- Record server-generated timestamps and authenticated actor identifiers where the approved architecture supports them. Do not treat a typed or dropdown-selected staff name as verified identity.
- Keep before/after balances and the reason for every adjustment.
- Restrict exports and administrative actions according to the Firestore rules and approved access model.

### 5.4 Opening baseline when historical records are missing
The system starts with a physically verified baseline on the go-live/count date. It must not fabricate prior balances or transactions. Reports must identify the baseline date and explain that movements before that date are not available in this system. Opened packs with unknown sheet counts must be physically counted before entry; the user explicitly selected this rule.

### 5.5 Evidence and attachments
Support for entering reference/document numbers (such as delivery note or issue slip) is recommended. Uploading files/photos is not yet approved because it may require storage services outside the current free-tier constraints. Keep attachments as a pending decision; do not add Cloud Storage or another paid service without approval.

## 6. Functional Requirements and Priorities

### MUST HAVE
- Physically verified opening balance with count date and counter.
- Physical count sessions and system-vs-actual reconciliation.
- Audit-ready stock balance, receipt/issue, and variance reports.
- Append-only stock ledger with correction/reversal trail.
- Dashboard with total item count, low-stock count, out-of-stock count, and today's issued quantity.
- Paper master list and search/filter.
- Receive stock with both input methods.
- Issue stock by pack or sheet.
- Staff-name selection.
- Transaction history with filters.
- Stock adjustment with mandatory reason.
- Admin Google Sign-In.
- Role/access behavior only as supported by verified Firestore rules.
- QR code generation and scanning with manual fallback.
- Responsive layout for desktop and tablet/mobile.
- CSV export for current stock and transaction history.

### SHOULD HAVE
- Low-stock list for Procurement.
- Printable QR labels.
- Filters by date, paper type, size, staff member, and transaction type.
- Clear empty, loading, error, and success states.

### COULD HAVE
- Usage trend charts.
- Usage summaries by paper type and staff member.
- More advanced report filters.

### LATER
- Google Sheets integration.
- Email notifications.
- AI-assisted forecasting.
- Automated purchase-order workflows.

## 7. Data Model (Proposed — subject to Firestore rules review)

Do not implement or freeze collections until the actual `firestore.rules` file has been reviewed and the Firestore location has been confirmed.

### `paperItems`
Suggested fields:
- `code` (string, unique stable code such as `PAPER-001`)
- `name` (string)
- `paperType` (string; e.g. bond, art paper, sticker)
- `size` (string; e.g. A4, A3, cut size)
- `grammage` (number or string, consistently defined)
- `basePackLabel` (string; e.g. pack/bundle)
- `minStockValue` (number)
- `minStockUnit` (string; pack or sheet)
- `sealedPackCount` (integer)
- `looseSheetCount` (integer)
- `active` (boolean)
- `createdAt`, `updatedAt` (timestamps)
- `createdBy`, `updatedBy` (authenticated Admin UID where available)

### `staff`
Suggested fields:
- `displayName` (string)
- `active` (boolean)
- `createdAt`, `updatedAt` (timestamps)

### `transactions`
Append-only transaction records:
- `paperItemId` (reference or stable ID)
- `paperCode` (string snapshot)
- `type` (receipt, issue, opening, adjustment, opening_balance)
- `quantity` (integer)
- `unit` (pack or sheet)
- `packSheetCounts` (array of integers when per-pack receipt is used)
- `totalSheets` (integer when total method is used)
- `staffId` / `staffName` (selected attribution for non-Admin operator)
- `jobOrReason` (string)
- `beforeSealedPackCount`, `afterSealedPackCount`
- `beforeLooseSheetCount`, `afterLooseSheetCount`
- `createdAt` (timestamp)
- `createdByUid` (authenticated Admin UID where available; must not be misrepresented as the actual staff identity)
- `reason` / `jobOrReason` and optional `documentReference`
- `relatedTransactionId` (for reversal/correction linkage)

### `stockCounts` (proposed)
- `countSessionId`, `paperItemId`, `countedAt`, `countedBy`, `reviewedBy` (optional)
- `systemSealedPackCount`, `systemLooseSheetCount` (snapshot at count start)
- `physicalSealedPackCount`, `physicalLooseSheetCount`
- `varianceSealedPacks`, `varianceLooseSheets`
- `notes`, `status` (draft/reviewed/closed), `createdAt`, `createdByUid`
- Any posted variance must also create a linked adjustment transaction; count entry alone must not alter stock.

### Data integrity requirements
- Use integer quantities for packs and sheets.
- Never combine pack count and sheet count into one unqualified number.
- Every stock change must create a corresponding immutable ledger transaction.
- Physical count records must preserve both the system snapshot and actual counted quantities.
- Variance adjustments must be separately authorized/recorded with a reason; never silently overwrite the count or ledger.
- Prevent negative balances.
- Prevent duplicate paper codes.
- Use safe atomic/transactional writes for stock and transaction updates where supported by the approved Firestore rules.
- Avoid full-collection reads and unnecessary realtime listeners.
- Preserve transaction history; deactivate discontinued paper items instead of deleting items with history.

## 8. UI and Navigation

Clean, minimal, responsive UI inspired by the supplied SmartHR dashboard, simplified for a paper stock workflow.

### Main navigation
- Dashboard
- Paper Stock
- Receive Stock
- Issue Stock
- Transaction History
- Reports

### Admin navigation
- Paper Master Data
- Staff Management
- Stock Adjustment / Opening Balance
- QR Label Management
- Admin Settings (only if required)

### Dashboard content
- Summary metrics: total paper items, low-stock items, out-of-stock items, today's issued amount.
- Stock table with paper type, size, grammage, sealed packs, loose sheets, minimum threshold, and status.
- Quick actions: Receive, Issue/Scan QR.
- Low-stock items prominently visible.

Avoid unnecessary charts, nested cards, and decorative panels. Make the issue workflow usable with large touch targets.

## 9. Validation and Business Rules

- Paper code must be unique.
- Required paper attributes must be validated.
- Quantities must be positive whole numbers.
- Pack and sheet units must be explicit on every transaction.
- Per-pack receipt requires a valid sheet count for every pack.
- Total receipt requires pack count and total sheets; it must not invent a per-pack distribution.
- Opening a pack requires the actual sheet count for that pack.
- Issue quantity cannot exceed available stock.
- Issue of a pack decrements sealed packs; issue of sheets decrements loose sheets.
- If issuing sheets from a sealed pack is allowed without a separate opening action, the workflow must first record opening and actual sheet count.
- Adjustment requires a non-empty reason.
- Discontinued paper with transaction history should be deactivated, not physically deleted.
- Staff selection must use active staff records.
- All timestamps should be stored consistently (Firestore Timestamp) and displayed in the intended local timezone.
- User-entered staff names are attribution, not authentication.

## 10. Reports and Exports

V1 exports:
- Stock balance report as of a selected date (CSV).
- Receipt/issue ledger report with filters (CSV).
- Physical count and reconciliation report (CSV).
- Adjustment and correction history report (CSV).

Include paper code, paper name, type, size, grammage, pack balance, sheet balance, unit, transaction type, quantity, staff attribution, recorded-by account where available, reason/job, document reference, timestamp, before/after balances, count variances, and linked correction IDs where appropriate and permitted. Reports must clearly state the selected “as of” date and the opening baseline date. Do not claim CSV is a native Excel workbook.

Do not claim a CSV is a native Excel workbook. It should open in common spreadsheet software.

## 11. Deployment

1. Develop in Google AI Studio Build Mode.
2. Keep source in GitHub.
3. Deploy the frontend to Netlify.
4. Configure Firebase project, Authentication, Firestore, and Spark plan.
5. Confirm Firestore location before creating the database; location cannot be changed later.
6. Review and test Firestore rules before connecting real data.
7. Test camera scanning on HTTPS mobile browsers.
8. Verify no secrets or privileged credentials are present in frontend bundles or repository.
9. Do not deploy real operational data until security model and rules are approved.

## 12. Decisions Log

| Decision | Current status |
|---|---|
| App purpose: paper inventory for Printing Services | Confirmed |
| React + Tailwind | Confirmed |
| Google AI Studio Build Mode | Confirmed |
| Firebase Spark plan | Confirmed |
| Netlify via GitHub | Confirmed |
| Paper units: packs and sheets | Confirmed |
| Receipt input: per-pack or total | Confirmed |
| Issue: packs and sheets | Confirmed |
| Only Admin uses Google Login | Confirmed |
| Other users select staff name without login | Confirmed, security implications unresolved |
| Existing stock entered manually | Confirmed; establish baseline by physical count |
| No reliable historical opening-balance records | Confirmed; do not fabricate/backdate history |
| Opened pack with unknown sheet count | Confirmed: physically count actual sheets before entering |
| Audit scope | Confirmed goal: reports A, B, C plus adjustment history |
| Physical count frequency | Pending confirmation (monthly/quarterly/year-end options) |
| No direct deletion/overwrite of posted transactions | Proposed control; user confirmation pending |
| Reference document numbers / file attachments | Pending confirmation; file uploads not approved |
| Opening-pack workflow | Proposed; user confirmation pending |
| Staff selector plus job/reason field | Proposed; user confirmation pending |
| Firestore rules | Awaiting user file; must not modify |
| Firestore location | Awaiting user confirmation |
| Date display format | Recommended: Thai Buddhist Era (พ.ศ.) for UI/reports; user confirmation pending |
| Security level | Not finalized; current login model does not meet Level 2 identity enforcement |

## 13. Milestone Plan

1. **Module 1 — Foundation UI:** App shell, responsive navigation, dashboard layout with clearly marked sample data, stock table, quick-action entry points. No real Firestore writes yet.
2. **Module 2 — Firebase Configuration & Admin Authentication:** Connect Firebase, Google Sign-In, and verify Admin access against the supplied rules. Proceed only after security review.
3. **Module 3 — Paper Master Data & Staff List:** CRUD, validation, unique paper codes, active/inactive records.
4. **Module 4 — Stock Ledger & Opening Baseline:** Physically counted opening balances, receiving, opening packs, issuing packs/sheets, immutable transactions, atomic stock updates.
5. **Module 5 — QR Labels & Scanner:** Generate/print labels, scan to select paper, manual fallback.
6. **Module 6 — Audit, Reconciliation, Reports & Alerts:** Physical count sessions, variance comparison, controlled adjustments/reversals, low-stock logic, dashboard metrics, audit CSV exports.
7. **Module 7 — Final QA & Deployment:** Security audit, report reconciliation tests, responsive testing, regression tests, HTTPS camera testing, Netlify deployment.

## 14. Definition of Done

The V1 is ready for operational use only when:
- The security model is explicitly approved and enforced by Firestore rules.
- Admin authentication and all allowed operations have been tested.
- Opening balances are physically counted and clearly identified as the system baseline; no fabricated historical movements exist.
- Stock balances reconcile with the immutable transaction ledger.
- Stock balance, receipt/issue, physical count/variance, and adjustment reports can be exported and cross-checked.
- Count variances never change stock until a separately recorded adjustment is posted.
- Pack and sheet balances remain correct through receipt, opening, issue, and adjustment.
- Negative stock and invalid transactions are blocked.
- QR scan and manual fallback both work.
- CSV exports match displayed data.
- Desktop and mobile/tablet layouts are tested.
- No secrets are exposed.
- User tests confirm the workflows work as intended.

---

# MODULE 1 PROMPT — FOUNDATION UI

**Use in Google AI Studio → Build → New App**

Build the first module of a responsive Paper Inventory Management System for a university Printing Services Department.

## OBJECTIVE
Create a clean, professional frontend foundation using React and Tailwind CSS. The interface should be inspired by the supplied SmartHR admin dashboard layout, but simplified for paper inventory operations. This module is UI only and must use clearly labeled sample data.

## CONTEXT
The application manages paper by type, size, and grammage. Inventory is tracked separately as:
- Unopened packs/bundles.
- Loose sheets.

Do not assume every pack contains 500 sheets. Pack sizes vary.

The intended users are Admin, Staff, Department Head, and Procurement. The current decision is that only Admin signs in with Google; other users do not sign in and would select a staff name when recording a transaction. This security model is not yet approved for production because Firestore rules have not yet been reviewed.

The selected stack is React + Tailwind CSS, Firebase Spark plan for later backend integration, and Netlify deployment via GitHub.

## SCOPE — MODULE 1 ONLY
Create:
1. Responsive application shell.
2. Left sidebar navigation on desktop and a compact mobile navigation pattern.
3. Header with app name, page title, breadcrumb, and a clear sample/demo indicator.
4. Dashboard page.
5. Paper Stock page with searchable/filterable sample table.
6. Receive Stock page UI placeholder/form layout.
7. Issue Stock page UI placeholder/form layout with a prominent Scan QR Code entry point and manual item selection fallback.
8. Transaction History page with sample rows and basic filter controls.
9. Reports page placeholder with CSV export buttons visibly disabled or clearly marked as not implemented yet.
10. Admin section navigation placeholders for Paper Master Data, Staff Management, Stock Adjustment, and QR Label Management.

## DASHBOARD UI
Show summary cards for:
- Total paper items.
- Low-stock items.
- Out-of-stock items.
- Sheets issued today (do not mix pack count and sheet count).

Show:
- A stock overview table with paper name, type, size, grammage, unopened packs, loose sheets, minimum threshold, and status.
- A compact low-stock list.
- Quick action buttons for Receive Stock and Issue Stock.

Use sample data such as:
- Bond paper A4 80 gsm.
- Art paper A4 130 gsm.
- Sticker paper A4.
Clearly label all sample values as demo data. Do not imply these are actual department balances.

## UX AND VISUAL DESIGN
- Clean, minimal, professional administrative interface.
- White or very light neutral background, restrained dark teal/navy accents, and clear status colors.
- Green = normal, amber = low stock, red = out of stock.
- Large, accessible buttons and touch targets.
- Clear Thai labels for the user-facing interface, with concise wording.
- Use a Thai-compatible font such as Noto Sans Thai if available; include a sensible fallback.
- Ask the user later whether dates should display in Buddhist Era (พ.ศ.) or Common Era (ค.ศ.). For this module, avoid hardcoding ambiguous date formats.
- Avoid excessive charts, decorative cards, nested panels, and dense text.
- Ensure the layout works on desktop, tablet, and mobile.

## INTERACTION
- Sidebar navigation must switch between the UI pages.
- Search and filters on the sample stock table must work locally.
- Buttons may navigate to their relevant UI pages.
- Do not simulate a successful stock transaction.
- Do not create fake authentication.
- QR scanning button should show a clear “QR scanning will be implemented in a later module” message; do not request camera access in Module 1.
- Export buttons should remain disabled or clearly marked as coming in a later module.

## DATA
Use small, local, clearly labeled demo arrays only.
Do not connect Firebase or create Firestore collections in this module.
Do not add local storage as a substitute database.
Do not create a backend, API, Cloud Function, Apps Script, or external integration.

## PRESERVE AND ARCHITECTURE
- Use React and Tailwind CSS.
- Keep components modular and readable.
- Do not add a different framework.
- Do not install unnecessary dependencies.
- Do not create or modify Firebase configuration.
- Do not create, modify, or assume any Firestore Security Rules.
- Do not implement authentication, real CRUD, stock calculations, or persistent transactions in this module.
- Do not rename or restructure unrelated files if a project scaffold already exists.

## OUT OF SCOPE
Firebase, Google Sign-In, Firestore, security rules, real stock operations, QR generation/scanning, CSV export, role enforcement, and deployment configuration.

## DEFINITION OF DONE
- App loads without runtime errors.
- All navigation destinations render.
- Dashboard and stock table display clearly labeled demo data.
- Search and local filters work.
- Responsive layout is usable on desktop, tablet, and mobile.
- No action falsely claims to save or update real inventory.
- No backend or Firebase integration has been added.

## HOW TO TEST
1. Open the app and confirm the Dashboard appears.
2. Click each sidebar item and confirm the correct page opens.
3. Search for “A4” on the Paper Stock page and confirm the sample list filters.
4. Resize the browser to tablet and mobile widths and check that navigation and tables remain usable.
5. Click the QR scan entry point and confirm it displays the planned-later message without opening the camera.
6. Confirm no Firebase connection or real stock-saving behavior exists yet.

After implementation, report:
- Files created or changed.
- Pages and interactions implemented.
- Any build/runtime errors.
- Any assumptions made.

Do not proceed to Module 2 until the user has tested and approved Module 1.
