# TeamFlow Frontend

Responsive React + Vite frontend for the TeamFlow MERN project.

## Run locally
1. Open a terminal in this folder.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `VITE_API_URL` to the backend origin (default: `http://localhost:5000`).
4. Run `npm run dev`.
5. Run `npm run build` to create the production bundle.

## Existing backend routes used
- `GET/POST/PUT/DELETE /api/users`
- `GET/POST/PUT/DELETE /api/projects`
- `GET/POST/PUT/DELETE /api/project-members`
- `GET/POST/PUT/DELETE /api/tasks`
- `GET/POST/PUT/DELETE /api/task-comments`
- `GET /api/activity-logs`

## Important backend limitations discovered
The current TeamFlow backend has no `/api/auth/login`, JWT authentication middleware, or password-change endpoint. The entry screen therefore selects an existing active user for UI preview only; it does NOT verify a password and is NOT secure authentication. Do not deploy this preview flow as a production login.

The API also has no server-side role/ownership authorization. Frontend role-based navigation is only a user-interface convenience and cannot secure data. Before production/demo with real accounts, add backend authentication and authorization, then enforce Admin, Project Manager, and Team Member permissions on every protected route.

The backend's existing models use `projectName`, `projectManager`, `projectId`, `createdBy`, `assignedTo`, `originalDeadline`, `currentDeadline`, and comment `userId`. The frontend sends those fields where required.
