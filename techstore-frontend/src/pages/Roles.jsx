import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Roles() {
  const [roles, setRoles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nombre: '', descripcion: '' });

  const fetchRoles = async () => {
    const { data } = await api.get('/roles');
    setRoles(data);
  };

  useEffect(() => { fetchRoles(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ nombre: '', descripcion: '' });
    setShowModal(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({ nombre: r.nombre, descripcion: r.descripcion });
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      if (editing) await api.put(`/roles/${editing.id}`, form);
      else await api.post('/roles', form);
      setShowModal(false);
      fetchRoles();
    } catch (err) {
      alert(err.response?.data?.error || 'Error al guardar');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este rol?')) return;
    try {
      await api.delete(`/roles/${id}`);
      fetchRoles();
    } catch (err) {
      alert(err.response?.data?.error || 'Error al eliminar');
    }
  };

  const badgeClass = (nombre) => {
    const map = { Administrador: 'badge-admin', Gerente: 'badge-gerente', Empleado: 'badge-empleado', Auditor: 'badge-auditor' };
    return map[nombre] || 'badge-normal';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Roles</h2>
          <p className="page-sub">Control de acceso basado en roles</p>
        </div>
        <button className="btn-add" onClick={openCreate}>+ Nuevo rol</button>
      </div>
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Creado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {roles.map(r => (
              <tr key={r.id}>
                <td><span className={`badge ${badgeClass(r.nombre)}`}>{r.nombre}</span></td>
                <td>{r.descripcion}</td>
                <td>{new Date(r.fecha_creacion).toLocaleDateString()}</td>
                <td>
                  <button className="btn-edit" onClick={() => openEdit(r)}>Editar</button>
                  <button className="btn-delete" onClick={() => handleDelete(r.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editing ? 'Editar rol' : 'Nuevo rol'}</h3>
            <div className="input-group">
              <label>Nombre</label>
              <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} />
            </div>
            <div className="input-group">
              <label>Descripción</label>
              <input value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} />
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn-add" onClick={handleSave}>Guardar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}