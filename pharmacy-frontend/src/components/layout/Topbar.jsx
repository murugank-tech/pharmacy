import { useAuth } from '../../context/AuthContext';

export default function Topbar({ title }) {
  const { user } = useAuth();

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <header className="topbar">
      <h2 className="topbar-title">{title}</h2>
      <div className="topbar-actions">
        <div className="topbar-user">
          <div className="topbar-avatar">{getInitials(user?.fullName)}</div>
          <div className="topbar-user-info">
            <span>{user?.fullName || user?.username}</span>
            <small>{user?.role}</small>
          </div>
        </div>
      </div>
    </header>
  );
}
