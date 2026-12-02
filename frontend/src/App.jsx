import { useState } from 'react';
import TopBar from './components/TopBar.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import { loadSession, saveSession, clearSession } from './session.js';

// Sections of increment 1. Reservations (HU-03 and HU-04) arrive in Sprint 2.
const TABS = {
  catalog: { id: 'catalog', label: 'Catálogo de espacios' },
  search: { id: 'search', label: 'Buscar espacios' },
};

const tabsFor = (role) => (role === 'encargado' ? [TABS.catalog, TABS.search] : [TABS.search]);

export default function App() {
  const [session, setSession] = useState(loadSession);
  const [section, setSection] = useState(() => tabsFor(session?.user.role)[0].id);

  const handleLogin = (data, remember) => {
    saveSession(data, remember);
    setSession(data);
    setSection(tabsFor(data.user.role)[0].id);
  };

  const handleLogout = () => {
    clearSession();
    setSession(null);
  };

  if (!session) return <LoginPage onLogin={handleLogin} />;

  const pageProps = { token: session.token, onSessionExpired: handleLogout };
  return (
    <div className="app">
      <TopBar
        user={session.user}
        tabs={tabsFor(session.user.role)}
        current={section}
        onNavigate={setSection}
        onLogout={handleLogout}
      />
      <main className="page">
        {section === 'catalog' ? <CatalogPage {...pageProps} /> : <SearchPage {...pageProps} />}
      </main>
    </div>
  );
}
