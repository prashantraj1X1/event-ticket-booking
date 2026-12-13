# Gather frontend

React, TypeScript, Vite, Tailwind CSS, React Router, and Axios client for the
event booking API.

## Run locally

In PowerShell:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Set `VITE_API_URL` in `.env` to the backend API base URL. The default example
uses `http://localhost:3000/api`.

## Checks

```powershell
npm test
npm run build
```
