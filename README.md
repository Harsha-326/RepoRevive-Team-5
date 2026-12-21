# Campus Lost & Found — RepoRevive Starter Project

## 1. Project Title

**Campus Lost & Found**  
*Starter Repository for the RepoRevive 90-Minute GitHub Collaboration Event*

---

## 2. Problem Statement

Students frequently lose personal belongings—such as ID cards, laptop chargers, keys, notebooks, water bottles, and accessories—across college classrooms, libraries, cafeterias, and hostels. Currently, there is no centralized platform where students can report lost or found items and search for belongings reported by others, leading to fragmented messages across bulletin boards and chat groups.

---

## 3. Project Objectives

The objective of this starter project is to provide the initial foundation of a centralized Campus Lost & Found web application that student teams can collaboratively complete and improve during the 90-minute RepoRevive sprint.

Specifically, participants will:
- Connect form submissions to browser `localStorage` persistence.
- Implement working search and category filtering on the Browse page.
- Add form validation, empty states, error handling, and dynamic statistics.
- Complete the item details experience and improve the responsive user interface.

---

## 4. Target Users

- **Students who lost an item:** Need to browse reported found items and post details about their missing belonging.
- **Students who found an item:** Need a quick way to report where and when they found an item and how the owner can reach them.
- **Campus help desks / student volunteers:** Need a clear view of recent lost and found reports across campus locations.

---

## 5. Technology Stack

- **React 18** — UI component library
- **Vite** — Development server and bundler
- **JavaScript (ES6+)** — Application logic
- **CSS** — Basic stylesheet (`src/index.css`)
- **React Router (`react-router-dom`)** — Client-side routing
- **LocalStorage** — Browser-based persistence (no backend or external API required)
- **Lucide React (`lucide-react`)** — Lightweight UI icons

---

## 6. Installation Instructions

Ensure **Node.js (v18+)** and **npm** are installed on your machine.

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd campus-lost-and-found
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

---

## 7. Commands to Run the Project

- **Start the development server:**
  ```bash
  npm run dev
  ```
  Then open the local URL printed in the terminal (typically `http://localhost:5173`).

- **Create a production build (to verify there are no build errors):**
  ```bash
  npm run build
  ```

- **Preview the production build locally:**
  ```bash
  npm run preview
  ```

---

## 8. Folder Structure

```text
campus-lost-and-found/
├── index.html                 # HTML entry point
├── package.json               # Project metadata and npm scripts
├── vite.config.js             # Vite configuration
├── .gitignore                 # Ignored build and dependency files
├── README.md                  # Project documentation
└── src/
    ├── components/
    │   ├── Navbar.jsx         # Top navigation bar
    │   ├── ItemCard.jsx       # Reusable summary card for an item
    │   ├── SearchBar.jsx      # Search input component
    │   └── Footer.jsx         # Page footer
    ├── pages/
    │   ├── Dashboard.jsx      # Home / Dashboard page
    │   ├── BrowseItems.jsx    # Browse, search, and filter items
    │   ├── ReportLost.jsx     # Report a lost item form
    │   ├── ReportFound.jsx    # Report a found item form
    │   ├── ItemDetails.jsx    # Single item detail view
    │   └── About.jsx          # About / Help information page
    ├── data/
    │   └── sampleItems.js     # Initial sample dataset & categories
    ├── services/
    │   └── storage.js         # LocalStorage helper stubs
    ├── App.jsx                # Route definitions and layout shell
    ├── main.jsx               # React root render
    └── index.css              # Basic neutral starter styles
```

---

## 9. Application Architecture

The application follows a simple client-side React architecture:

1. **Routing Shell (`src/App.jsx`):** Wraps the app in `BrowserRouter`, renders a persistent `Navbar` and `Footer`, and maps URL paths to page components inside `src/pages/`.
2. **Pages (`src/pages/`):** Each route renders a dedicated page component kept focused so multiple contributors can work on separate pages in parallel without merge conflicts.
3. **Reusable Components (`src/components/`):** Shared UI pieces (`Navbar`, `ItemCard`, `SearchBar`, `Footer`) used across pages.
4. **Data & Persistence (`src/data/` and `src/services/`):**
   - `sampleItems.js` holds the initial seed items and shared `CATEGORIES` list.
   - `storage.js` is the single data access layer intended to wrap `localStorage` read/write operations (`getItems`, `saveItem`, `getItemById`, `resetStorage`).

Currently, the starter app runs using static sample data and placeholder handlers marked with `// TODO:` comments.

---

## 10. Description of Every Page

| Page | Route | Current Starter State & Purpose |
| :--- | :--- | :--- |
| **Dashboard** (`Dashboard.jsx`) | `/` | Displays the app title, quick navigation links, static summary counts, and 4 recent sample items. Dynamic stats and refresh behavior are left as `TODO`s. |
| **Browse Items** (`BrowseItems.jsx`) | `/browse` | Renders `SearchBar`, a category dropdown, and a grid of all sample items. Search filtering, category filtering, and empty states are left as `TODO`s. |
| **Report Lost Item** (`ReportLost.jsx`) | `/report-lost` | Displays the form for reporting a lost item with a placeholder submit handler. Validation and saving to `localStorage` are left as `TODO`s. |
| **Report Found Item** (`ReportFound.jsx`) | `/report-found` | Displays the form for reporting a found item with a placeholder submit handler. Validation and saving to `localStorage` are left as `TODO`s. |
| **Item Details** (`ItemDetails.jsx`) | `/items/:id` | Displays details of a selected item (`lost` or `found` status, description, category, location, date, contact). Incomplete action buttons and error/not-found polish are marked as `TODO`s. |
| **About / Help** (`About.jsx`) | `/about` | Explains how students should use the platform, campus pickup guidance, and notes for sprint contributors. |

---

## 11. Initial Functionalities to Be Implemented

Participants are expected to complete the following core functionalities during the 90-minute sprint:

1. **LocalStorage Persistence (`src/services/storage.js`):**
   - Initialize `localStorage` with `sampleItems` on first load if empty.
   - Implement `getItems()`, `saveItem(itemData)`, and `getItemById(id)` with safe `JSON.parse` error handling.
2. **Report Lost & Report Found Forms (`ReportLost.jsx`, `ReportFound.jsx`):**
   - Add client-side form validation (required fields, non-empty checks, valid contact info).
   - Display inline validation errors when invalid data is submitted.
   - Save valid submissions to `localStorage` with `status: 'lost'` or `status: 'found'` and redirect or show clear confirmation.
3. **Functional Search & Category Filtering (`BrowseItems.jsx`, `SearchBar.jsx`):**
   - Filter displayed items in real time (or on submit) by keyword matching `name`, `description`, or `location`.
   - Filter items by the selected category (and optionally by `lost` / `found` status).
   - Show a helpful empty state message when no items match the active filters.
4. **Dynamic Dashboard Statistics (`Dashboard.jsx`):**
   - Replace hardcoded placeholder counts with live totals computed from stored items (Total, Lost, Found) and display the most recently added items.
5. **Complete Item Details & Error Handling (`ItemDetails.jsx`):**
   - Ensure newly submitted items saved in `localStorage` load properly on `/items/:id`.
   - Provide a clear not-found error state for invalid item IDs and complete item action buttons (e.g., marking an item as claimed/returned or copying contact info).
6. **UI & Responsive Refinements (`src/index.css`, `Navbar.jsx`):**
   - Improve spacing consistency, mobile responsiveness (grid columns and navbar on small screens), form feedback styling, and overall readability.

---

## 12. Form Field Specifications

### Report Lost Item Form (`/report-lost`)

| Field | Key | Input Type | Required | Description / Example |
| :--- | :--- | :--- | :--- | :--- |
| Item Name | `name` | Text | Yes | Short descriptive title (e.g., `"Silver MacBook Air Charger"`) |
| Category | `category` | Select | Yes | One of: `Electronics`, `ID Cards & Keys`, `Books & Stationery`, `Bags & Clothing`, `Accessories`, `Other` |
| Description | `description` | Textarea | Yes | Identifying details (color, brand, stickers, condition) |
| Last Seen Location | `location` | Text | Yes | Campus building/room where it was last seen |
| Date Lost | `date` | Date | Yes | Date format `YYYY-MM-DD` |
| Contact Information | `contact` | Text | Yes | Campus email or phone number |

### Report Found Item Form (`/report-found`)

| Field | Key | Input Type | Required | Description / Example |
| :--- | :--- | :--- | :--- | :--- |
| Item Name | `name` | Text | Yes | Short descriptive title (e.g., `"Blue Insulated Water Bottle"`) |
| Category | `category` | Select | Yes | Same category list as above |
| Description | `description` | Textarea | Yes | Visible characteristics of the found item |
| Found Location | `location` | Text | Yes | Campus location where the item was found |
| Date Found | `date` | Date | Yes | Date format `YYYY-MM-DD` |
| Contact Information | `contact` | Text | Yes | Finder email, phone, or campus help desk drop-off point |

---

## 13. Data Structure for Lost and Found Items

Every item stored in `sampleItems.js` and `localStorage` uses the following flat JSON object structure:

```json
{
  "id": "item-1",
  "name": "Silver MacBook Air Charger (67W)",
  "category": "Electronics",
  "description": "White USB-C charging brick with braided cable. Has a small blue sticker near the plug.",
  "status": "lost",
  "location": "Main Library - 2nd Floor Study Tables",
  "date": "2026-12-18",
  "contact": "arjun.mehta@campus.edu"
}
```

| Property | Type | Allowed Values / Format |
| :--- | :--- | :--- |
| `id` | `string` | Unique identifier (e.g., `"item-1"` or `item-${Date.now()}`) |
| `name` | `string` | Name of the item |
| `category` | `string` | Category from `CATEGORIES` |
| `description` | `string` | Item description |
| `status` | `string` | `"lost"` or `"found"` |
| `location` | `string` | Last seen location or found location |
| `date` | `string` | ISO date string (`YYYY-MM-DD`) |
| `contact` | `string` | Contact email, phone, or desk information |

---

## 14. Expected User Workflows

1. **Browsing & Searching for an Item:**
   - User opens `/` (Dashboard) or navigates to `/browse`.
   - User enters a keyword in the search bar and/or chooses a category.
   - Matching lost and found item cards appear.
   - User clicks **View Details** on a card to open `/items/:id` and read full details and contact info.
2. **Reporting a Lost Item:**
   - User clicks **Report Lost Item** from the Dashboard or Navbar (`/report-lost`).
   - User fills in item name, category, description, last seen location, date lost, and contact info.
   - Validation ensures no required fields are empty.
   - Upon submission, the item is saved to `localStorage` with `status: "lost"`, appears in `/browse` and `/`, and its detail page is accessible.
3. **Reporting a Found Item:**
   - User clicks **Report Found Item** (`/report-found`).
   - User completes all form fields and submits.
   - Upon validation and save (`status: "found"`), the item persists in `localStorage` and updates the Browse list and Dashboard summary counts.

---

## 15. Functional Acceptance Criteria

A completed team submission should satisfy the following criteria:

- [ ] `localStorage` initializes with the sample dataset and persists newly added lost/found items across page reloads.
- [ ] Submitting `/report-lost` or `/report-found` with empty required fields shows clear validation errors and blocks submission.
- [ ] Submitting a valid lost or found form saves the item, updates Dashboard counts dynamically, and displays the new item in Browse Items and Item Details.
- [ ] Typing in the search bar on `/browse` filters items by name, description, or location.
- [ ] Selecting a category on `/browse` filters items accurately, and combining search + category works together.
- [ ] When search/filter yields zero results, a clear empty-state message (with a reset option) is displayed.
- [ ] Visiting `/items/:id` shows complete item details, clearly indicates Lost vs. Found, displays contact info, and handles unknown IDs gracefully.
- [ ] The layout is clean, consistent, and usable on both desktop and mobile viewports without horizontal overflow.
- [ ] `npm run build` succeeds with zero errors.

---

## 16. Suggested Implementation Order

To minimize merge conflicts and unblock dependent features early, tackle tasks in this order:

1. **Step 1 — Storage Layer (`src/services/storage.js`):** Implement `getItems`, `saveItem`, and `getItemById` using `localStorage` with `try/catch` error handling.
2. **Step 2 — Forms & Validation (`ReportLost.jsx`, `ReportFound.jsx`):** Wire validation and `saveItem` submissions.
3. **Step 3 — Search, Filtering & Empty States (`BrowseItems.jsx`, `SearchBar.jsx`):** Implement keyword search, category filtering, and empty states.
4. **Step 4 — Dynamic Dashboard & Item Details (`Dashboard.jsx`, `ItemDetails.jsx`):** Replace static stats with live counts and finish item detail actions and not-found handling.
5. **Step 5 — UI & Responsive Polish (`src/index.css`, `Navbar.jsx`, `ItemCard.jsx`):** Refine spacing, mobile responsiveness, and visual clarity.

---

## 17. Contribution Guidelines

- Keep components small and focused; avoid placing unrelated logic inside a single file.
- Follow the existing folder structure (`components/`, `pages/`, `services/`, `data/`).
- Resolve or remove `// TODO:` comments once you finish the corresponding feature.
- Keep commits small, descriptive, and scoped to one task or fix.
- Verify the app runs (`npm run dev`) and builds (`npm run build`) before opening a pull request.

---

## 18. GitHub Branch and Pull Request Workflow

1. **Sync `main` before starting:**
   ```bash
   git checkout main
   git pull origin main
   ```
2. **Create a feature branch per task:**
   ```bash
   git checkout -b feat/localstorage-persistence
   ```
   Suggested branch naming:
   - `feat/storage-service`
   - `feat/report-forms-validation`
   - `feat/browse-search-filter`
   - `feat/dashboard-stats`
   - `fix/responsive-ui`
3. **Commit your changes with clear messages:**
   ```bash
   git add .
   git commit -m "Implement localStorage persistence in storage.js"
   ```
4. **Push your branch and open a Pull Request:**
   ```bash
   git push -u origin feat/localstorage-persistence
   ```
   - Reference which requirements or `TODO`s your PR resolves.
   - Have at least one teammate review and test the branch before merging into `main`.

---

## 19. Testing Instructions

Before submitting or merging a branch, manually verify the following in the browser:

1. **Startup & Routing Check:**
   - Run `npm run dev` and open every route: `/`, `/browse`, `/report-lost`, `/report-found`, `/items/item-1`, and `/about`.
   - Confirm there are no errors in the browser DevTools console.
2. **Persistence Check (after implementing `storage.js`):**
   - Submit a new lost item and a new found item.
   - Refresh the page (`F5`) and verify both items remain visible in `/browse`, `/`, and `/items/:id`.
3. **Validation & Error Check:**
   - Try submitting empty forms on `/report-lost` and `/report-found`; confirm validation errors appear.
   - Visit `/items/non-existent-id`; confirm the not-found message renders cleanly without crashing.
4. **Search & Filter Check:**
   - Search for keywords like `"Charger"` or `"Library"` and test category dropdown combinations.
   - Search for a nonsense string like `"zzzzz"` and verify the empty-state message appears.
5. **Production Build Check:**
   - Run `npm run build` and verify it exits cleanly with zero errors.

---

## 20. Filter Matching Criteria (`/browse`)

### Category Filter
Defined in `CATEGORIES` (`src/data/sampleItems.js`). Uses an **exact string match** against the selected option:
- `Electronics`
- `ID Cards & Keys`
- `Books & Stationery`
- `Bags & Clothing`
- `Accessories`
- `Other`

### Campus Location Filter
Defined in `CAMPUS_LOCATIONS` (`src/utils/locationFilter.js`). Because item locations are entered as free text, the filter performs a **case-insensitive substring match** against the following keywords:

| Filter Option | Matches if `item.location` contains... |
| :--- | :--- |
| **Library** | `library` |
| **Canteen / Cafeteria** | `canteen`, `cafeteria`, `coffee`, `mess`, `food court` |
| **Labs** | `lab`, `laboratory` |
| **Auditorium** | `auditorium` |
| **Classrooms & Halls** | `classroom`, `lecture hall`, `seminar hall`, `examination hall`, `room ` *(trailing space)*, `block ` *(trailing space)* |
| **Sports Complex** | `sports`, `court`, `gym`, `ground`, `field` |
| **Hostel & Gates** | `hostel`, `gate`, `bus stop`, `parking` |
| **Other Locations** | Any location that does not match the keywords above |

> **Note:** When reporting an item, include one of the keywords above in the location field so it is grouped under the matching campus area instead of **Other Locations**.

### Status Filter
Uses `item.status` (`lost` or `found`) and `item.resolutionStatus` (`open`, `claimed`, or `returned`):
- **All Statuses:** Shows all items.
- **Lost:** Active lost items (`status === 'lost'` and `resolutionStatus === 'open'`).
- **Found:** Active found items (`status === 'found'` and `resolutionStatus === 'open'`).
- **Claimed / Returned:** Resolved items (`resolutionStatus` is `'claimed'` or `'returned'`).
