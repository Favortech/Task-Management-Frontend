# Task Management – Frontend

React + TypeScript single-page app for the Task Management assessment. It talks to the Express/SQL Server API in the companion repository: [Task-Management-Backend](https://github.com/Favortech/Task-Management-Backend).

## Features

- **Paginated task table** (title, description, status, created, last updated), loaded one page at a time from `GET /api/tasks`
- **Filters**: status tabs (All / Pending / In Progress / Completed) with live counts, plus a title search (debounced, so typing doesn't send a request per key)
- **Pagination controls**: "Showing 11–20 of 42", rows per page (5/10/20/50), Previous / page numbers / Next
- **Create task modal**: title, optional description, initial status (`POST /api/tasks`)
- **Update status modal**: shows the task's details and lets you pick a new status (`PATCH /api/tasks/:id/status`)
- Loading, refreshing (the old page stays visible, dimmed), empty and error states, with *Try again*
- Server validation messages shown inside the modal; success messages after create and update
- Accessible: native `<dialog>` modals (focus trapped, Esc to close, focus returns to the opener), labelled controls, `aria-pressed` / `aria-current` on filters and pages
- Responsive: the table scrolls sideways on small screens and the toolbar wraps

## Tech stack

- React 19 + TypeScript (strict)
- Vite (dev server, proxy and build)
- ESLint (typescript-eslint, react-hooks)
- Plain CSS with custom properties, no UI framework

## Architecture

The front end uses the same **Clean Architecture** as the backend. Dependencies only point **inward**:

```
main  ──▶  presentation / infrastructure  ──▶  application  ──▶  domain
```

| Layer | Folder | Contains | Must not import |
| --- | --- | --- | --- |
| Domain | `src/domain` | `Task` entity (real `Date`s), statuses, `createNewTask()` rules, `ValidationError` | React, fetch, any other layer |
| Application | `src/application` | use cases, the `TaskGateway` **port**, `ServiceError` | React, infrastructure, presentation |
| Infrastructure | `src/infrastructure` | `HttpTaskGateway` (the **adapter**: URLs, JSON DTO → domain mapping), `apiRequest` (the only `fetch`) | presentation, React |
| Presentation | `src/presentation` | React pages, components, hooks, CSS; gets use cases from **React context** | infrastructure |
| Main | `src/main` + `main.tsx` | composition root: `HttpTaskGateway` → use cases → `<TaskUseCasesContext>` | – |

- Components call use cases (`useTaskUseCases().createTask.execute(...)`) and never touch `fetch` or URLs.
- Business rules (title required, length limits) live in the domain. The form shows the domain's `ValidationError` without sending a request, and the backend checks again.
- `npm run lint` **enforces** the layer boundaries with `no-restricted-imports` rules in `eslint.config.js`. For example, a component importing the HTTP gateway fails the build.

## Project structure

```
src/
├── domain/
│   ├── task.ts                  # Task, statuses, TaskListQuery/TaskPage, createNewTask()
│   └── errors.ts                # ValidationError
├── application/
│   ├── ports/task-gateway.ts    # TaskGateway interface
│   ├── use-cases/               # list-tasks, create-task, update-task-status
│   ├── errors.ts                # ServiceError (server unreachable / failed)
│   └── task-use-cases.ts
├── infrastructure/http/
│   ├── api-client.ts            # fetch wrapper → ValidationError / ServiceError
│   └── http-task-gateway.ts     # implements TaskGateway, maps DTOs → domain
├── presentation/
│   ├── context/                 # TaskUseCasesContext + useTaskUseCases()
│   ├── hooks/                   # useTaskList, useDebouncedValue
│   ├── components/              # Modal, TaskTable, Pagination, StatusFilter, TaskForm, modals...
│   ├── pages/TasksPage.tsx      # view state: page, filters, open modals
│   ├── utils/                   # error messages, date formatting
│   ├── styles/index.css
│   └── status-labels.ts         # in_progress → "In Progress"
├── main/container.ts            # composition root
└── main.tsx                     # entry point: provides the use cases, renders TasksPage
```

## Getting started

### Prerequisites

- Node.js 20.19+ (or 22.12+) and npm
- The backend API running (by default on `http://localhost:5000`). See the backend README.

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables (optional)

```bash
cp .env.example .env      # PowerShell: Copy-Item .env.example .env
```

| Variable                | Description                                                            | Default                 |
| ----------------------- | ---------------------------------------------------------------------- | ----------------------- |
| `VITE_API_BASE_URL`     | Base URL of the API. Leave empty in development to use the Vite proxy. | *(empty)*               |
| `VITE_API_PROXY_TARGET` | Where the dev server forwards `/api/*` requests.                       | `http://localhost:5000` |

In development the browser calls `/api/...` on the Vite server, which proxies to the backend, so you don't need any CORS configuration locally. For a production build, set `VITE_API_BASE_URL` to the deployed API's URL and add the site's origin to the backend's `CORS_ORIGIN`.

### 3. Run it

```bash
npm run dev
```

Open http://localhost:5173.

### Other scripts

```bash
npm run build     # type-check and build to dist/
npm run preview   # serve the production build locally
npm run lint      # ESLint, including the architecture (layer) rules
```

## CI

`.github/workflows/ci.yml` runs lint, type-check and build on every push and pull request.
