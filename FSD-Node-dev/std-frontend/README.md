# Student API frontend

A standalone React + Vite dashboard for the `std-backend-mongo` API.

## Run locally

1. Start the backend from `std-backend-mongo` with `npm run dev`. By default, it listens on `http://localhost:3000`.
2. In this directory, install dependencies and start the frontend:

   ```sh
   npm install
   cp .env.example .env
   npm run dev
   ```

3. Open `http://localhost:5173`.

Set `VITE_API_URL` in `.env` if the backend is hosted at another URL. The backend's `CLIENT_URL` must allow the frontend's origin.

## Included screens

- Overview with student/course totals
- Student directory with search and an admin-only create form
- Course catalog and course creation
- Paginated student reports with age and sorting filters
- Login and signup connected to `/api/auth`

New signups use the API's default `student` role. Creating students requires an account whose API role is `admin`.

## Project structure

```text
src/
  app/                 Application shell and page selection
  components/
    layout/            Sidebar, top bar, page heading, auth modal, toast
    students/          Shared student table
    ui/                Reusable display components
  features/
    dashboard/         Overview screen
    students/          Student directory and create form
    courses/           Course catalog and create form
    reports/           Filtered, paginated student report
  hooks/               Dashboard state and API actions
  services/            HTTP client
  utils/               Formatting helpers
```
