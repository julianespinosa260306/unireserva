const ROLE_LABELS = {
  estudiante: 'Estudiante',
  docente: 'Docente',
  encargado: 'Encargado',
  administrador: 'Administrador',
};

const initials = (name) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

/** Top navigation bar with the tabs allowed for the user's role. */
export default function TopBar({ user, tabs, current, onNavigate, onLogout }) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark">U</span>
        <span>UniReserva</span>
      </div>
      <nav className="tabs" aria-label="Secciones">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`tab ${tab.id === current ? 'tab-active' : ''}`}
            aria-current={tab.id === current ? 'page' : undefined}
            onClick={() => onNavigate(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      <div className="user">
        <span>
          {user.name} · {ROLE_LABELS[user.role]}
        </span>
        <span className="avatar" aria-hidden="true">
          {initials(user.name)}
        </span>
        <button type="button" className="link-light" onClick={onLogout}>
          Salir
        </button>
      </div>
    </header>
  );
}
