import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  MdDashboard, MdMedication, MdCategory, MdLocalShipping,
  MdShoppingCart, MdPointOfSale, MdReceipt, MdInventory,
  MdAssessment, MdLogout
} from 'react-icons/md';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { section: 'Overview', items: [
      { path: '/', icon: MdDashboard, label: 'Dashboard', roles: ['ADMIN', 'PHARMACIST'] },
    ]},
    { section: 'Management', items: [
      { path: '/medicines', icon: MdMedication, label: 'Medicines', roles: ['ADMIN'] },
      { path: '/categories', icon: MdCategory, label: 'Categories', roles: ['ADMIN'] },
      { path: '/suppliers', icon: MdLocalShipping, label: 'Suppliers', roles: ['ADMIN'] },
      { path: '/inventory', icon: MdInventory, label: 'Inventory', roles: ['ADMIN', 'PHARMACIST'] },
    ]},
    { section: 'Transactions', items: [
      { path: '/purchases', icon: MdShoppingCart, label: 'Purchases', roles: ['ADMIN'] },
      { path: '/billing', icon: MdPointOfSale, label: 'Billing (POS)', roles: ['ADMIN', 'PHARMACIST'] },
      { path: '/sales', icon: MdReceipt, label: 'Sales History', roles: ['ADMIN', 'PHARMACIST'] },
    ]},
    { section: 'Analytics', items: [
      { path: '/reports', icon: MdAssessment, label: 'Reports', roles: ['ADMIN'] },
    ]},
  ];

  // Filter sections and items based on role
  const filteredNav = navItems.map(group => ({
    ...group,
    items: group.items.filter(item => item.roles.includes(user?.role))
  })).filter(group => group.items.length > 0);

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">Rx</div>
        <div className="sidebar-brand">
          <h1>PharmaCare</h1>
          <p>Inventory & Billing</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {filteredNav.map((group) => (
          <div key={group.section}>
            <div className="sidebar-section-title">{group.section}</div>
            {group.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `sidebar-link ${isActive && (item.path === '/' ? location.pathname === '/' : true) ? 'active' : ''}`
                }
                end={item.path === '/'}
              >
                <item.icon />
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="sidebar-link" onClick={logout} style={{ width: '100%', border: 'none', background: 'none', textAlign: 'left' }}>
          <MdLogout />
          Logout
        </button>
      </div>
    </aside>
  );
}
