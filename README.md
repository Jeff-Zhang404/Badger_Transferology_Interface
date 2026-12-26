# Badger Transferology Interface

A React interface prototype for exploring how transfer courses may satisfy
UW-Madison breadth and general education requirements.

[View the live demo](https://jeff-zhang404.github.io/Badger_Transferology_Interface/)

> **Demonstration only:** All course records in this project are mock data.
> This project is not affiliated with UW-Madison or Transferology and should not
> be used for academic planning or official transfer-credit decisions.

## Overview

Badger Transferology Interface is an individual design and development project
focused on making transfer-course discovery easier to scan, filter, and revisit.
It combines an HCI design process with a React interface and an optional
Python bookmark API for local development.

The project began with interviews with three students to identify pain points in
the Transferology search process. The interface was then explored through 10
low-fidelity and 14 high-fidelity Figma screens before implementation.

## Features

- Search 200 mock course records from 14 institutions
- Match every selected requirement with **AND** filtering
- Match at least one selected requirement with **OR** filtering
- Browse five schools, requirements, or courses per page and return to the same page when navigating back
- Expand course cards to view descriptions, credits, and reference links
- Save and remove course bookmarks without creating an account
- Store bookmarks in `localStorage` on GitHub Pages or SQLite in local API mode
- Synchronize saved-course changes across browser tabs
- View responsive About and FAQ pages with project documentation

## Technology

- React 19
- Vite 7
- React Router
- React Bootstrap and Bootstrap
- Python, FastAPI, and SQLite (optional local API)
- Browser `localStorage`
- Static JSON data
- GitHub Pages

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

```bash
git clone https://github.com/Jeff-Zhang404/Badger_Transferology_Interface.git
cd Badger_Transferology_Interface
npm install
npm run dev
```

Open the local URL printed by Vite. Because the project uses a GitHub Pages base
path, the development URL may include `/Badger_Transferology_Interface/`.

### Run the Python API locally

The live demo and `npm run dev` work without Python. To try server-side
bookmarks, use Python 3.10+ and two terminals in the repository root.
Run `npm install` once if you have not installed the frontend dependencies.

In PowerShell, set up the Python environment once and start the API.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.main:create_app --factory --reload
```

On macOS or Linux, use `python3` to create the environment and
`.venv/bin/python` for the remaining Python commands.

In the second terminal, run `npm run dev:api`. Open the URL printed by Vite.
Vite forwards bookmark requests to `http://127.0.0.1:8000`. You can inspect
the routes at [FastAPI docs](http://127.0.0.1:8000/docs).

Try selecting **Communication A**, then **Search → Madison Area Technical
College → Save**. Open **Saved Courses**, refresh, and select **Unsave**.
The two modes keep separate bookmark lists. Switching modes does not migrate
or overwrite the other list.

Run the catalog checks and API tests from the repository root. The API tests use a temporary database.

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s backend -v
```

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite with browser bookmarks |
| `npm run dev:api` | Start Vite with the local Python API proxy |
| `npm run build` | Create the production build in `docs/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint with the repository configuration |

## How It Works

Course records are loaded from a static JSON file through a shared React context.
The search interface filters those records against the selected requirements and
groups matching results by institution.

`Match all (AND)` keeps records that satisfy every selected requirement.
`Match any (OR)` keeps records that satisfy at least one selected requirement and
lets the user continue browsing by requirement. School groups show only the
selected requirements that matched. Each course shows all its tags.

In this mock catalog, Literature implies Humanities. Biological Science and
Physical Science each imply Natural Science and stay separate from humanities
and social science subjects. Communication A and B never occur on one course.
For example, Programming AND Biological Science matches Computational Genetics,
while Communication A AND Communication B returns no results.

### Bookmark API

In the default mode, React stores course identifiers in the browser's
`localStorage`. In API mode, React generates a random UUID once per browser
origin, stores it in `localStorage`, and sends it in the `X-Browser-Id` header.
FastAPI validates the UUID and stores bookmarks in `backend/bookmarks.sqlite3`.

| Method | Endpoint | Result |
| --- | --- | --- |
| GET | `/api/bookmarks` | 200 with the browser's list of course IDs |
| PUT | `/api/bookmarks/{course_id}` | 204 when saved, including repeat requests |
| DELETE | `/api/bookmarks/{course_id}` | 204 even if the bookmark was already removed |

The course ID is the URL-encoded key built from the institution, code, and
title. PUT checks it against the same JSON catalog as React and returns 404
for unknown courses. Missing or malformed browser IDs return 422.

The SQLite primary key is `(browser_id, course_id)`. Repeating a PUT for
the same pair leaves one row, while another browser can save the same course.
After a successful write, React reloads the list and signals other open tabs
to do the same. If a request fails, Retry reads the current list from the API.

## Project Structure

```text
backend/
  main.py                         # FastAPI routes and SQLite queries
  test_bookmarks.py               # API tests using temporary databases
src/
  components/
    DataContext.js                # Shared React context
    DataProvider.jsx              # Loads courses and shares bookmark state
    BadgerTransferology.jsx       # Shared application layout
    nav/
      BadgerTransRouter.jsx       # Client-side routes
      BadgerTransNavBar.jsx       # Main navigation
      pages/
        HomePage.jsx              # Search and results workflow
        PaginatedResults.jsx      # Shared result pages and navigation
        RequirementBox.jsx        # Requirement and match controls
        SavedCoursesPage.jsx      # Saved courses and removal
        useSavedCourseIds.js      # Bookmark state and tab synchronization
        bookmarkStore.js          # Browser storage or API requests
        AboutPage.jsx             # Project and creator background
        FaqPage.jsx               # Product and data explanations
public/
  Data/                            # Mock course records
docs/                              # Production files for GitHub Pages
```

## Deployment

The Vite production output is configured for the repository path and written to
`docs/` for GitHub Pages.

```bash
npm run build
git add -A
git commit -m "Build GitHub Pages site"
git push origin main
```

GitHub Pages should publish from the `main` branch and the `/docs` directory.

## Limitations and Privacy

- The dataset is intentionally small and does not represent official course data.
- Search results are not transfer-credit guarantees.
- The GitHub Pages demo keeps all bookmarks in the browser.
- The local API uses an anonymous ID for grouping bookmarks. Anyone with
  that ID can read or change its list. Keep the API local to your machine.
- Clearing browser storage deletes browser-only bookmarks and loses the link
  to existing SQLite rows. Those rows remain on the server.
- Renaming a course changes its key. A larger catalog would need stable IDs.
- Saved courses do not automatically transfer to another browser or device.

For real transfer-credit planning, use the official Transferology service and
consult an academic advisor.

## Author

**Xuantao (Jeff) Zhang**

- M.S. in Computer Science student at UCLA
- B.S in Computer Sciences, Mathematics (Programming and
  Computing), and Statistics at UW-Madison, graduated with Distinction

Course supervisor: **Cole Nelson**
