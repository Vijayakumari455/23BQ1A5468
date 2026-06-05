# Logging Middleware

This folder contains a reusable frontend logging module for sending structured logs to a test server.

## Usage

```ts
import { Log } from './logging_middleware';

async function sendLog() {
  const result = await Log(
    'notificationApp/notifyUser',
    'info',
    'notification_app_fe',
    'User opened notification panel',
  );

  if (result.success) {
    console.log('Log sent');
  } else {
    console.log('Log error:', result.error);
  }
}

sendLog();
```

## Log structure

- `stack`: execution context or module path
- `level`: `debug | info | warn | error`
- `package`: consumer package name
- `message`: descriptive event text
- `timestamp`: ISO timestamp added automatically

## Notes

- Update `LOG_ENDPOINT` to the actual test server URL for your environment.
- This module is written in TypeScript for frontend consumption.
