import { createServer, IncomingMessage, ServerResponse } from 'node:http';
import { randomUUID } from 'node:crypto';

const PORT = Number(process.env.PORT || 3002);

type User = {
  id: string;
  name: string;
  email: string;
  mobileNo: string;
  githubUsername: string;
  rollNo: string;
  accessCode: string;
  token: string;
};

type NotificationItem = {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};

type LogEntry = {
  id: string;
  stack: string;
  level: string;
  package: string;
  message: string;
  timestamp: string;
};

const users: User[] = [];
const notifications: NotificationItem[] = [];
const logs: LogEntry[] = [];

function setCorsHeaders(response: ServerResponse) {
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function sendJson(response: ServerResponse, status: number, payload: any) {
  response.statusCode = status;
  response.setHeader('Content-Type', 'application/json');
  setCorsHeaders(response);
  response.end(JSON.stringify(payload));
}

function parseJsonBody(request: IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    request.on('data', (chunk) => chunks.push(chunk));
    request.on('end', () => {
      try {
        const body = Buffer.concat(chunks).toString('utf8');
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
    request.on('error', reject);
  });
}

function getToken(request: IncomingMessage): string | null {
  const authHeader = request.headers['authorization'];
  if (!authHeader || typeof authHeader !== 'string') {
    return null;
  }
  const parts = authHeader.split(' ');
  return parts.length === 2 ? parts[1] : null;
}

function findUserByToken(token: string): User | undefined {
  return users.find((user) => user.token === token);
}

function findUserByGithub(username: string): User | undefined {
  return users.find((user) => user.githubUsername === username);
}

function createNotification(userId: string, title: string, message: string) {
  const item: NotificationItem = {
    id: randomUUID(),
    userId,
    title,
    message,
    read: false,
    createdAt: new Date().toISOString(),
  };
  notifications.unshift(item);
  return item;
}

function validateRegister(payload: any) {
  if (!payload || typeof payload !== 'object') return 'Invalid data.';
  const fields = ['name', 'email', 'mobileNo', 'githubUsername', 'rollNo', 'accessCode'];
  for (const field of fields) {
    if (typeof payload[field] !== 'string' || !payload[field].trim()) {
      return `${field} is required.`;
    }
  }
  return null;
}

function validateAuth(payload: any) {
  if (!payload || typeof payload !== 'object') return 'Invalid data.';
  if (typeof payload.githubUsername !== 'string' || !payload.githubUsername.trim()) return 'GitHub username required.';
  if (typeof payload.accessCode !== 'string' || !payload.accessCode.trim()) return 'Access code required.';
  return null;
}

function validateNotification(payload: any) {
  if (!payload || typeof payload !== 'object') return 'Invalid data.';
  if (typeof payload.title !== 'string' || !payload.title.trim()) return 'Title is required.';
  if (typeof payload.message !== 'string' || !payload.message.trim()) return 'Message is required.';
  return null;
}

function validateLog(payload: any) {
  if (!payload || typeof payload !== 'object') return 'Invalid data.';
  if (typeof payload.stack !== 'string' || !payload.stack.trim()) return 'Stack is required.';
  if (typeof payload.level !== 'string' || !payload.level.trim()) return 'Level is required.';
  if (typeof payload.package !== 'string' || !payload.package.trim()) return 'Package is required.';
  if (typeof payload.message !== 'string' || !payload.message.trim()) return 'Message is required.';
  return null;
}

async function handleRegister(request: IncomingMessage, response: ServerResponse) {
  const payload = await parseJsonBody(request);
  const error = validateRegister(payload);
  if (error) return sendJson(response, 400, { success: false, error });

  if (findUserByGithub(payload.githubUsername)) {
    return sendJson(response, 409, { success: false, error: 'GitHub username already exists.' });
  }

  const user: User = {
    id: randomUUID(),
    name: payload.name.trim(),
    email: payload.email.trim(),
    mobileNo: payload.mobileNo.trim(),
    githubUsername: payload.githubUsername.trim(),
    rollNo: payload.rollNo.trim(),
    accessCode: payload.accessCode.trim(),
    token: randomUUID(),
  };

  users.push(user);
  createNotification(user.id, 'Welcome!', 'You are registered and ready to use the app.');
  createNotification(user.id, 'Hello from backend', 'This is a beginner project made by a fresher.');

  return sendJson(response, 201, {
    success: true,
    token: user.token,
    user: {
      name: user.name,
      email: user.email,
      githubUsername: user.githubUsername,
      rollNo: user.rollNo,
    },
  });
}

async function handleAuth(request: IncomingMessage, response: ServerResponse) {
  const payload = await parseJsonBody(request);
  const error = validateAuth(payload);
  if (error) return sendJson(response, 400, { success: false, error });

  const user = users.find(
    (item) => item.githubUsername === payload.githubUsername.trim() && item.accessCode === payload.accessCode.trim(),
  );

  if (!user) {
    return sendJson(response, 401, { success: false, error: 'Invalid credentials.' });
  }

  return sendJson(response, 200, {
    success: true,
    token: user.token,
    user: {
      name: user.name,
      email: user.email,
      githubUsername: user.githubUsername,
      rollNo: user.rollNo,
    },
  });
}

async function handleNotifications(request: IncomingMessage, response: ServerResponse) {
  const token = getToken(request);
  if (!token) return sendJson(response, 401, { success: false, error: 'No token provided.' });

  const user = findUserByToken(token);
  if (!user) return sendJson(response, 401, { success: false, error: 'Invalid token.' });

  if (request.method === 'GET') {
    const userNotifications = notifications.filter((item) => item.userId === user.id);
    return sendJson(response, 200, { success: true, notifications: userNotifications });
  }

  if (request.method === 'POST') {
    const payload = await parseJsonBody(request);
    const error = validateNotification(payload);
    if (error) return sendJson(response, 400, { success: false, error });

    const notification = createNotification(user.id, payload.title.trim(), payload.message.trim());
    return sendJson(response, 201, { success: true, notification });
  }

  return sendJson(response, 405, { success: false, error: 'Method not allowed.' });
}

async function handleLogs(request: IncomingMessage, response: ServerResponse) {
  const token = getToken(request);
  if (!token) return sendJson(response, 401, { success: false, error: 'No token provided.' });

  const user = findUserByToken(token);
  if (!user) return sendJson(response, 401, { success: false, error: 'Invalid token.' });

  const payload = await parseJsonBody(request);
  const error = validateLog(payload);
  if (error) return sendJson(response, 400, { success: false, error });

  const entry: LogEntry = {
    id: randomUUID(),
    stack: payload.stack,
    level: payload.level,
    package: payload.package,
    message: payload.message,
    timestamp: new Date().toISOString(),
  };
  logs.push(entry);

  console.log('Log entry:', entry);
  return sendJson(response, 201, { success: true });
}

function handleOptions(request: IncomingMessage, response: ServerResponse) {
  setCorsHeaders(response);
  response.statusCode = 204;
  response.end();
}

async function handler(request: IncomingMessage, response: ServerResponse) {
  if (request.method === 'OPTIONS') {
    return handleOptions(request, response);
  }

  if (request.url === '/register' && request.method === 'POST') {
    return handleRegister(request, response);
  }

  if (request.url === '/auth' && request.method === 'POST') {
    return handleAuth(request, response);
  }

  if (request.url === '/notifications' && (request.method === 'GET' || request.method === 'POST')) {
    return handleNotifications(request, response);
  }

  if (request.url === '/logs' && request.method === 'POST') {
    return handleLogs(request, response);
  }

  if (request.url === '/' && request.method === 'GET') {
    return sendJson(response, 200, {
      success: true,
      message: 'Notification backend is alive',
      routes: ['/register', '/auth', '/notifications', '/logs'],
    });
  }

  return sendJson(response, 404, { success: false, error: 'Not found' });
}

const server = createServer((request, response) => {
  console.log(`Request: ${request.method} ${request.url}`);
  handler(request, response).catch((error) => {
    console.error('Unexpected error:', error);
    sendJson(response, 500, { success: false, error: 'Server error.' });
  });
});

server.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
