import { useState } from 'react';
import TopBar from './components/TopBar.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import MyReservationsPage from './pages/MyReservationsPage.jsx';
import { loadSession, saveSession, clearSession } from './session.js';

// Sections by role. Students and teachers reserve and see Mis reservaciones (HU-03).
const TABS = {
  catalog: { id: 'catalog', label: 'Catálogo de espacios' },
  search: { id: 'search', label: 'Buscar espacios' },
  mine: { id: 'mine', label: 'Mis reservaciones' },
};

const tabsFor = (role) => {
  if (role === 'encargado') return [TABS.catalog, TABS.search];
  if (role === 'estudiante' || role === 'docente') return [TABS.search, TABS.mine];
  return [TABS.search];
};

const PAGES = { catalog: CatalogPage, search: SearchPage, mine: MyReservationsPage };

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

  const pageProps = { token: session.token, user: session.user, onSessionExpired: handleLogout };
  const Page = PAGES[section] || SearchPage;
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
        <Page key={section} {...pageProps} />
      </main>
    </div>
  );
}
