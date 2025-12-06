Frontend (minimal)

This repository includes a minimal frontend plan. For the assignment demo you can either:

- Build a Next.js app in `frontend/` with pages for login, onboarding, and dashboard that call the backend's `/api/metrics/overview` and other endpoints.
- Or, for a quick demo, use `curl` and Postman against the backend endpoints and show the dashboard via simple static HTML that fetches the metrics with a JWT.

Suggested start (Next.js):

```powershell
mkdir frontend && cd frontend
npx create-next-app@latest .
```

Then implement pages: `/login`, `/dashboard`, `/admin/tenants` and call backend endpoints described in README.
