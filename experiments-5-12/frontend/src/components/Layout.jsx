import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import api from '../services/api';

const links = [
  { to: '/', label: 'Dashboard', num: '01' },
  { to: '/sentiment', label: 'Sentiment', num: '02' },
  { to: '/image', label: 'Image', num: '03' },
  { to: '/history', label: 'History', num: '04' },
];

// Header + sidebar shared by every page. The health check shows whether
// Flask and MongoDB are reachable.
export default function Layout() {
  const [health, setHealth] = useState({ api: 'checking', db: 'checking' });
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    api.get('/health')
      .then((res) => setHealth({ api: 'online', db: res.data.database }))
      .catch(() => setHealth({ api: 'offline', db: 'unknown' }));
  }, []);

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <b>Intelligent Web Dashboard</b>
          <span>React + Flask + MongoDB</span>
        </div>
        <div className="status">
          <span className={`dot ${health.api === 'online' ? 'ok' : health.api === 'offline' ? 'bad' : ''}`}>
            API {health.api}
          </span>
          <span className={`dot ${health.db === 'connected' ? 'ok' : health.db === 'checking' ? '' : 'bad'}`}>
            MongoDB {health.db}
          </span>
          <button className="menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">Menu</button>
        </div>
      </header>

      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <nav>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end onClick={() => setMenuOpen(false)}>
              <i>{l.num}</i>{l.label}
            </NavLink>
          ))}
        </nav>
        <p className="side-note">Lubega Mahad Ishaaq<br />92400198030</p>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
