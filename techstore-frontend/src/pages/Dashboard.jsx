import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Products from './Products';
import Roles from './Roles';
import Users from './Users';
import './Dashboard.css';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [page, setPage] = useState('products');

  const menuItems = [
    { id: 'products', label: '📦 Productos', roles: ['Administrador', 'Gerente', 'Empleado', 'Auditor'] },
    { id: 'roles', label: '🛡️ Roles', roles: ['Administrador'] },
    { id: 'users', label: '👥 Usuarios', roles: ['Administrador'] },
  ].filter(item => item.roles.includes(user?.role));

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">TS</div>
          <span>TechStore</span>
        </div>
        <nav className="sidebar-nav">
          {menuItems.map(item => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? 'active' : ''}`}
              onClick={() => setPage(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user?.role?.[0]}</div>
            <div>
              <p className="user-role">{user?.role}</p>
              <p className="user-label">Usuario activo</p>
            </div>
          </div>
          <button className="btn-logout" onClick={logout}>Cerrar sesión</button>
        </div>
      </aside>
      <main className="main-content">
        {page === 'products' && <Products />}
        {page === 'roles' && <Roles />}
        {page === 'users' && <Users />}
      </main>
    </div>
  );
}