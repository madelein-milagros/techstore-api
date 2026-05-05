import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Users() {
  const [users, setUsers] = useState([]);

  const fetchUsers = async () => {
    const { data } = await api.get('/users');
    setUsers(data);
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleDeactivate = async (id) => {
    if (!confirm('¿Desactivar este usuario?')) return;
    try {
      await api.patch(`/users/${id}/desactivar`);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.error || 'Error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Usuarios</h2>
          <p className="page-sub">Gestión de usuarios del sistema</p>
        </div>
      </div>
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Email</th>
              <th>Tienda</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td><strong>{u.nombre_completo}</strong></td>
                <td>{u.email}</td>
                <td>{u.tienda_id}</td>
                <td>
                  <span className={`badge ${u.activo ? 'badge-empleado' : 'badge-auditor'}`}>
                    {u.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td>
                  {u.activo && (
                    <button className="btn-delete" onClick={() => handleDeactivate(u.id)}>
                      Desactivar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}