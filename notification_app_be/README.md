# Notification Backend

This backend forwards requests to the evaluation service and exposes two routes:

- `POST /register` — forwards registration data to `http://4.224.186.213/evaluation-service/register`
- `GET /notifications` — fetches notifications from `http://4.224.186.213/evaluation-service/notifications`

## Run

```bash
cd QUESTION1
npm run start-be
```

## Example requests

Register a user:

```bash
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d '{"email":"ramkrishna@abc.edu","name":"Ram Krishna","mobileNo":"9999999999","githubUsername":"github","rollNo":"aa1bb","accessCode":"xgAsNC"}'
```

Fetch notifications:

```bash
curl http://localhost:3000/notifications
```

If the protected notifications route requires authorization, include the header in the request and this backend will forward it:

```bash
curl http://localhost:3000/notifications \
  -H "Authorization: Bearer YOUR_TOKEN"
```
