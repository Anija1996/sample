# TeamFlow Frontend

Responsive React + Vite frontend for the TeamFlow MERN project.

## Run locally
1. Open a terminal in this folder.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `VITE_API_URL` to the backend origin (default in code: `http://localhost:5000`).
4. Run `npm run dev` and open the URL printed by Vite.
5. Run `npm run build` to verify the production build.

## Backend endpoints used
- `POST /api/auth/login`
- `GET /api/projects`, `POST/PUT/DELETE /api/projects/:id`
- `GET /api/tasks`, `POST/PUT/DELETE /api/tasks/:id`
- `GET /api/users`, `POST /api/users`, `DELETE /api/users/:id`
- `GET /api/project-members/:projectId`, `POST /api/project-members`
- `GET /api/task-comments/:taskId`, `POST /api/task-comments`
- `GET /api/activity-logs`
- `PUT /api/auth/change-password`

## Important integration notes
This UI calls the existing backend and uses its JWT login. Role-based page visibility is a frontend convenience only; the backend must remain the authority for authorization. Some profile and project-member actions may require matching backend controller support and permissions. Password reset UI is not included because reset links are generated and delivered by the backend mailer. Check the backend's exact API port, CORS origin, request field names, and response envelopes before demoing.
