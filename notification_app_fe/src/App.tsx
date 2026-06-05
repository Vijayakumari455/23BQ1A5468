import { FormEvent, useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3002';

function App() {
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [token, setToken] = useState('');
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [status, setStatus] = useState('Welcome! Please register or login.');
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [logText, setLogText] = useState('This is a fresher log message.');
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    mobileNo: '',
    githubUsername: '',
    rollNo: '',
    accessCode: '',
  });
  const [loginForm, setLoginForm] = useState({
    githubUsername: '',
    accessCode: '',
  });

  useEffect(() => {
    if (token) {
      fetchNotifications();
    }
  }, [token]);

  function reportStatus(message: string) {
    setStatus(message);
    setTimeout(() => setStatus(''), 4000);
  }

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerForm),
      });
      const data = await response.json();

      if (!response.ok || !data.token) {
        reportStatus(data.error || 'Registration failed.');
        return;
      }

      setToken(data.token);
      setUser({ name: data.user.name });
      reportStatus('Account created successfully.');
    } catch (error) {
      reportStatus('Error connecting to backend.');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      });
      const data = await response.json();

      if (!response.ok || !data.token) {
        reportStatus(data.error || 'Login failed.');
        return;
      }

      setToken(data.token);
      setUser({ name: data.user.name });
      reportStatus('Logged in successfully.');
    } catch (error) {
      reportStatus('Error connecting to backend.');
    } finally {
      setLoading(false);
    }
  }

  async function fetchNotifications() {
    if (!token) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) {
        reportStatus(data.error || 'Unable to load notifications.');
        return;
      }
      setNotifications(data.notifications || []);
    } catch (error) {
      reportStatus('Error loading notifications.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateNotification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) {
      reportStatus('Please login first.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/notifications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, message }),
      });
      const data = await response.json();
      if (!response.ok) {
        reportStatus(data.error || 'Could not add notification.');
        return;
      }
      setTitle('');
      setMessage('');
      fetchNotifications();
      reportStatus('Notification added.');
    } catch (error) {
      reportStatus('Error saving notification.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSendLog() {
    if (!token) {
      reportStatus('Please login first.');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/logs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          stack: 'frontend',
          level: 'info',
          package: 'notification-ui',
          message: logText,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        reportStatus(data.error || 'Could not send log.');
        return;
      }
      reportStatus('Log sent to backend.');
    } catch (error) {
      reportStatus('Error sending log.');
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    setToken('');
    setUser(null);
    setNotifications([]);
    reportStatus('Logged out.');
  }

  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <div className="page-shell">
      <div className="app-shell">
        <header className="hero-card">
          <div>
            <span className="eyebrow">Fresher Project</span>
            <h1>Simple Notification App</h1>
            <p>This project is written in React by a fresher. It connects to a local backend server.</p>
          </div>
          <div className="status-panel">
            <p>{status}</p>
            {loading && <span className="status-badge">Loading...</span>}
          </div>
        </header>

        <main className="grid-two">
          <section className="card section-card">
            <div className="section-header">
              <h2>Sign in</h2>
              <div className="tab-list">
                <button className={mode === 'register' ? 'tab active' : 'tab'} onClick={() => setMode('register')}>
                  Register
                </button>
                <button className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => setMode('login')}>
                  Login
                </button>
              </div>
            </div>

            {mode === 'register' ? (
              <form className="form-grid" onSubmit={handleRegister}>
                <label>
                  Name
                  <input value={registerForm.name} onChange={(event) => setRegisterForm({ ...registerForm, name: event.target.value })} required />
                </label>
                <label>
                  Email
                  <input type="email" value={registerForm.email} onChange={(event) => setRegisterForm({ ...registerForm, email: event.target.value })} required />
                </label>
                <label>
                  Mobile
                  <input value={registerForm.mobileNo} onChange={(event) => setRegisterForm({ ...registerForm, mobileNo: event.target.value })} required />
                </label>
                <label>
                  GitHub username
                  <input value={registerForm.githubUsername} onChange={(event) => setRegisterForm({ ...registerForm, githubUsername: event.target.value })} required />
                </label>
                <label>
                  Roll number
                  <input value={registerForm.rollNo} onChange={(event) => setRegisterForm({ ...registerForm, rollNo: event.target.value })} required />
                </label>
                <label>
                  Access code
                  <input type="password" value={registerForm.accessCode} onChange={(event) => setRegisterForm({ ...registerForm, accessCode: event.target.value })} required />
                </label>
                <button type="submit" disabled={loading} className="primary-button">Create account</button>
              </form>
            ) : (
              <form className="form-grid" onSubmit={handleLogin}>
                <label>
                  GitHub username
                  <input value={loginForm.githubUsername} onChange={(event) => setLoginForm({ ...loginForm, githubUsername: event.target.value })} required />
                </label>
                <label>
                  Access code
                  <input type="password" value={loginForm.accessCode} onChange={(event) => setLoginForm({ ...loginForm, accessCode: event.target.value })} required />
                </label>
                <button type="submit" disabled={loading} className="primary-button">Login</button>
              </form>
            )}
          </section>

          <section className="card section-card">
            <div className="section-header">
              <h2>My notifications</h2>
              {user ? (
                <div className="user-banner">
                  <span>{user.name}</span>
                  <button className="secondary-button" onClick={handleLogout}>Logout</button>
                </div>
              ) : (
                <p>Register or login to use the app.</p>
              )}
            </div>

            {user ? (
              <div className="info-grid">
                <div className="info-tile">
                  <h3>Total</h3>
                  <p>{notifications.length}</p>
                </div>
                <div className="info-tile">
                  <h3>Unread</h3>
                  <p>{unreadCount}</p>
                </div>
              </div>
            ) : null}

            <div className="panel-card">
              <h3>Add notification</h3>
              <form className="form-grid" onSubmit={handleCreateNotification}>
                <label>
                  Title
                  <input value={title} onChange={(event) => setTitle(event.target.value)} required />
                </label>
                <label>
                  Message
                  <textarea value={message} onChange={(event) => setMessage(event.target.value)} required />
                </label>
                <button className="primary-button" type="submit" disabled={!user || loading}>Add notification</button>
              </form>
              <label>
                Log message
                <input value={logText} onChange={(event) => setLogText(event.target.value)} />
              </label>
              <button className="secondary-button" onClick={handleSendLog} disabled={!user || loading}>Send log</button>
            </div>
          </section>
        </main>

        {user ? (
          <section className="card notification-card">
            <div className="section-header">
              <h2>Notification list</h2>
              <button className="ghost-button" onClick={fetchNotifications} disabled={loading}>Refresh</button>
            </div>
            {notifications.length === 0 ? (
              <p className="empty-state">No notifications yet.</p>
            ) : (
              <div className="notification-list">
                {notifications.map((item) => (
                  <article key={item.id} className={item.read ? 'notification-item read' : 'notification-item'}>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.message}</p>
                    </div>
                    <span>{new Date(item.createdAt).toLocaleString()}</span>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : null}
      </div>
    </div>
  );
}

export default App;
