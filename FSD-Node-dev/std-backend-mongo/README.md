# Student API integrations

The existing server remains the application entry point. Integration routes are
registered by `app.js`; `server.js` continues to connect MongoDB and start that
same Express app.

## Deploying to Render

1. Push the project to a GitHub repository connected to Render.
2. In Render, create a **Web Service** for that repository. Set **Root
   Directory** to `std-backend-mongo`, **Runtime** to Node, **Build Command** to
   `npm ci`, and **Start Command** to `npm start`.
3. Add the environment variables listed below in the service's **Environment**
   settings. Do not upload or commit `.env`; it is ignored by Git. Set
   `MONGO_DB_URI` to a reachable MongoDB Atlas connection string and provide a
   strong, unique `JWT_SECRET`. Set `NODE_ENV` to `production`.
4. Configure MongoDB Atlas Network Access to allow connections from your Render
   service. Prefer restricting access to Render's outbound IPs where available.
   If you use `0.0.0.0/0`, use a dedicated database user with a strong password
   and only the permissions this application needs.
5. Optionally set **Health Check Path** to `/`. The root route returns HTTP 200
   when the app is running.
6. Deploy, then use the `https://<service-name>.onrender.com` URL as the API
   base URL. Render provides `PORT`; do not set it manually.

Set `CLIENT_URL` to the deployed frontend's origin if browser requests should be
allowed from that frontend. Add Google, SMTP, and Razorpay environment variables
only when using those integrations. Configure any provider callbacks/webhooks
with the deployed HTTPS URL.

## Configuration

Keep these values in the ignored `.env` file. Do not commit provider secrets.

```text
MONGO_DB_URI=mongodb://127.0.0.1:27017/student_db
GOOGLE_CLIENT_ID=
CLIENT_URL=http://localhost:5173

SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

For MongoDB Atlas, set `MONGO_DB_URI` to your Atlas connection string instead.
The server waits for MongoDB to connect before it starts listening.

The existing `JWT_SECRET`, `JWT_ISSUER`, and `JWT_AUDIENCE` settings are also
required to issue and validate application JWTs. Configure the Google OAuth
client ID for the same client that obtains the Google ID token. Configure SMTP
with a sender address, and register
`POST /api/payments/webhook` in Razorpay with the `payment.captured` event and
the matching webhook secret.

Enrollment looks up a Student record by the authenticated User's email. The
Student record must already exist (created through the existing student
management workflow). Course fees are read from MongoDB as rupees and converted
to integer paise for Razorpay orders.

## Added endpoints

- `GET /api/students` and `POST /api/students` — list or create students.
- `PUT /api/students/:id` and `DELETE /api/students/:id` — update or delete a
  student.
- `GET /api/courses` and `POST /api/courses` — list or create courses.
- `GET /api/reports/students` — student report.
- `POST /api/auth/google` — accepts `{ "idToken": "..." }`; returns the normal
  application JWT after server-side Google token verification.
- `POST /api/auth/forgot-password` — accepts `{ "email": "..." }`; sends a
  single-use reset link when that account exists.
- `POST /api/auth/reset-password` — accepts `{ "token": "...", "password":
  "..." }`; reset tokens expire after one hour.
- `POST /api/payments/orders` — student JWT required; accepts `{ "courseId":
  "..." }` and an `Idempotency-Key` header.
- `POST /api/payments/verify` — student JWT required; accepts `orderId`,
  `paymentId`, and Razorpay `signature`. Payment status is also fetched from
  Razorpay before enrollment is activated.
- `POST /api/payments/webhook` — public Razorpay webhook, authenticated using
  the webhook HMAC signature over the raw request body.
- `GET /api/enrollments/me` — student JWT required; returns that student's
  enrollments.

The test command is `npm test`.
