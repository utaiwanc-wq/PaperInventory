# PROJECT_BLUEPRINT.md
# Paper Inventory Management System

**Document status:** Designed — pending confirmation of Firestore rules, Firestore location, and final operating details  
**Version:** 1.0  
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

The first release (V1) prioritizes accurate stock movements and fast daily use. Advanced analytics and external integrations are out of scope.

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
4. Admin enters opening stock through a controlled opening-balance/stock-adjustment workflow, with a required reason.
5. Admin sets the minimum stock threshold for each paper item.
6. The system generates a QR code for each paper item.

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
- Provide an **Open pack** action.
- Admin/staff records the actual sheet count in the pack being opened.
- Decrease unopened-pack count by one and increase loose-sheet count by the actual sheet count.
- Record the action in transaction history.

If the user chooses not to track opening as a separate action, the issue workflow must still collect enough information to keep pack and loose-sheet balances accurate. Do not silently assume 500 sheets per pack.

### 4.5 Stock adjustment
1. Admin selects a paper item.
2. Admin enters the counted balance or adjustment quantity.
3. Admin must enter a reason.
4. System records before/after quantities, actor, timestamp, and reason as an adjustment transaction.
5. Existing transaction records must not be silently overwritten.

### 4.6 Low-stock alert
Compare the current balance with the item's configured minimum stock threshold. Show normal, low-stock, and out-of-stock states. Because packs and sheets are different units, the threshold unit must be defined per paper item and comparisons must use the same unit. Do not add packs and sheets together as if they were interchangeable.

### 4.7 QR code
- Each paper master record has a unique stable code, e.g. `PAPER-001`.
- QR code contains only the stable paper code or an app URL with that code as a parameter.
- Do not encode changing stock quantities in the QR code.
- Scanning selects the matching paper item on the issue form.
- If camera permission is denied or scanning is unavailable, provide manual search as a fallback.
- Camera scanning must be tested on an HTTPS deployment and supported mobile browsers.

## 5. Functional Requirements and Priorities

### MUST HAVE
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

## 6. Data Model (Proposed — subject to Firestore rules review)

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
- `createdByUid` (Admin UID where available; must not be misrepresented as the actual staff identity)

### Data integrity requirements
- Use integer quantities for packs and sheets.
- Never combine pack count and sheet count into one unqualified number.
- Every stock change must create a corresponding transaction.
- Prevent negative balances.
- Prevent duplicate paper codes.
- Use safe atomic/transactional writes for stock and transaction updates where supported by the approved Firestore rules.
- Avoid full-collection reads and unnecessary realtime listeners.
- Preserve transaction history; deactivate discontinued paper items instead of deleting items with history.

## 7. UI and Navigation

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

## 8. Validation and Business Rules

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

## 9. Reports and Exports

V1 exports:
- Current stock report (CSV).
- Transaction history report (CSV).

Include paper code, paper name, type, size, grammage, pack balance, sheet balance, unit, transaction type, quantity, staff name, reason/job, timestamp, and Admin UID where appropriate and permitted.

Do not claim a CSV is a native Excel workbook. It should open in common spreadsheet software.

## 10. Deployment

1. Develop in Google AI Studio Build Mode.
2. Keep source in GitHub.
3. Deploy the frontend to Netlify.
4. Configure Firebase project, Authentication, Firestore, and Spark plan.
5. Confirm Firestore location before creating the database; location cannot be changed later.
6. Review and test Firestore rules before connecting real data.
7. Test camera scanning on HTTPS mobile browsers.
8. Verify no secrets or privileged credentials are present in frontend bundles or repository.
9. Do not deploy real operational data until security model and rules are approved.

## 11. Decisions Log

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
| Existing stock entered manually | Confirmed |
| Opening-pack workflow | Proposed; user confirmation pending |
| Staff selector plus job/reason field | Proposed; user confirmation pending |
| Firestore rules | Awaiting user file; must not modify |
| Firestore location | Awaiting user confirmation |
| Security level | Not finalized; current login model does not meet Level 2 identity enforcement |

## 12. Milestone Plan

1. **Module 1 — Foundation UI:** App shell, responsive navigation, dashboard layout with clearly marked sample data, stock table, quick-action entry points. No real Firestore writes yet.
2. **Module 2 — Firebase Configuration & Admin Authentication:** Connect Firebase, Google Sign-In, and verify Admin access against the supplied rules. Proceed only after security review.
3. **Module 3 — Paper Master Data & Staff List:** CRUD, validation, unique paper codes, active/inactive records.
4. **Module 4 — Stock Ledger:** Opening balances, receiving, opening packs, issuing packs/sheets, atomic stock updates, transaction history.
5. **Module 5 — QR Labels & Scanner:** Generate/print labels, scan to select paper, manual fallback.
6. **Module 6 — Reports & Alerts:** Low-stock logic, dashboard metrics, CSV exports.
7. **Module 7 — Final QA & Deployment:** Security audit, responsive testing, regression tests, HTTPS camera testing, Netlify deployment.

## 13. Definition of Done

The V1 is ready for operational use only when:
- The security model is explicitly approved and enforced by Firestore rules.
- Admin authentication and all allowed operations have been tested.
- Stock balances reconcile with transaction history.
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
