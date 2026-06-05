# Notification Backend

A professional Node + TypeScript backend for the notification app.

## Overview

- `POST /register` — register a new user
- `POST /auth` — authenticate existing users
- `GET /notifications` — return notifications for the authenticated user
- `POST /notifications` — add a new notification for the authenticated user
- `POST /logs` — store application log events

## Run

```powershell
cd "QUESTION1"
npm install
npm run start-be
```

## Example requests

Register a user:

```bash
curl -X POST http://localhost:3002/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ram Krishna","email":"ramkrishna@abc.edu","mobileNo":"9999999999","githubUsername":"github","rollNo":"aa1bb","accessCode":"xgAsNC"}'
```

Authenticate:

```bash
curl -X POST http://localhost:3002/auth \
  -H "Content-Type: application/json" \
  -d '{"githubUsername":"github","accessCode":"xgAsNC"}'
```

Fetch notifications:

```bash
curl http://localhost:3002/notifications \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Post a log event:

```bash
curl -X POST http://localhost:3002/logs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"stack":"Error stack trace","level":"error","package":"notification-app","message":"An error occurred."}'
```
