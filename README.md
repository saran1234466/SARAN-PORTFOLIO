# Saran B Portfolio

## Run locally

Start MongoDB on `localhost:27017` (or set `SPRING_DATA_MONGODB_URI`), then start the Spring Boot backend from `portfolio/backend`:

```powershell
$env:MAIL_HOST = "smtp.gmail.com"
$env:MAIL_PORT = "587"
$env:MAIL_USERNAME = "your-sender@example.com"
$env:MAIL_PASSWORD = "your-smtp-app-password"
$env:CONTACT_TO = "your-inbox@example.com"
mvn spring-boot:run
```

Set `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, and `CONTACT_TO` to the values from your SMTP provider. `MAIL_FROM` is optional and defaults to `MAIL_USERNAME`. For Gmail, use a Google App Password (with 2-Step Verification enabled), not your normal account password. If delivery fails, check the backend log for the SMTP response; never paste credentials into logs or issue reports. Keep credentials in environment variables; do not commit them.

In another terminal, start the frontend from `portfolio/frontend`:

```powershell
npm install
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` requests to the backend at `http://localhost:8080`; the contact form needs both services and MongoDB running. SMTP credentials must be set in the same terminal session that starts the backend.

Content lives in `frontend/src/data.js`. Put your resume PDF at `frontend/public/Saran_B_Resume.pdf` and photo at `frontend/public/saran.jpg`.
