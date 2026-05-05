import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Products() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    nombre: '', descripcion: '', precio: '', stock: '',
    categoria: '', tienda_id: '', es_premium: false
  });

  const canCreate = ['Administrador', 'Gerente', 'Empleado'].includes(user?.role);
  const canDelete = ['Administrador', 'Gerente'].includes(user?.role);
  const isEmpleado = user?.role === 'Empleado';

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ nombre: '', descripcion: '', precio: '', stock: '', categoria: '', tienda_id: '', es_premium: false });
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      nombre: p.nombre, descripcion: p.descripcion, precio: p.precio,
      stock: p.stock, categoria: p.categoria, tienda_id: p.tienda_id, es_premium: p.es_premium
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      if (editing) {
        const payload = isEmpleado ? { stock: form.stock } : form;
        await api.put(`/products/${editing.id}`, payload);
      } else {
        await api.post('/products', { ...form, precio: parseFloat(form.precio), stock: parseInt(form.stock) });
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.error || 'Error al guardar');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este producto?')) return;
    try {
      await api.delete(`/products/${id}`);
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.error || 'Error al eliminar');
    }
  };

  if (loading) return <div className="empty-state">Cargando productos...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Productos</h2>
          <p className="page-sub">Gestión de inventario · {user?.role}</p>
        </div>
        {canCreate && <button className="btn-add" onClick={openCreate}>+ Nuevo producto</button>}
      </div>

      <div className="table-card">
        {products.length === 0 ? (
          <div className="empty-state">No hay productos registrados</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Categoría</th>
                <th>Tienda</th>
                <th>Tipo</th>
                {(canCreate || canDelete) && <th>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td><strong>{p.nombre}</strong><br/><span style={{fontSize:12,color:'var(--text-light)'}}>{p.descripcion}</span></td>
                  <td>S/ {parseFloat(p.precio).toFixed(2)}</td>
                  <td>{p.stock}</td>
                  <td>{p.categoria}</td>
                  <td>{p.tienda_id}</td>
                  <td><span className={`badge ${p.es_premium ? 'badge-premium' : 'badge-normal'}`}>{p.es_premium ? 'Premium' : 'Normal'}</span></td>
                  {(canCreate || canDelete) && (
                    <td>
                      {canCreate && <button className="btn-edit" onClick={() => openEdit(p)}>Editar</button>}
                      {canDelete && <button className="btn-delete" onClick={() => handleDelete(p.id)}>Eliminar</button>}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editing ? 'Editar producto' : 'Nuevo producto'}</h3>
            {isEmpleado ? (
              <div className="input-group">
                <label>Stock</label>
                <input type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} />
              </div>
            ) : (
              <>
                <div className="input-group">
                  <label>Nombre</label>
                  <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} />
                </div>
                <div className="input-group">
                  <label>Descripción</label>
                  <input value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} />
                </div>
                <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
                  <div className="input-group">
                    <label>Precio</label>
                    <input type="number" value={form.precio} onChange={e => setForm({...form, precio: e.target.value})} />
                  </div>
                  <div className="input-group">
                    <label>Stock</label>
                    <input type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} />
                  </div>
                </div>
                <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
                  <div className="input-group">
                    <label>Categoría</label>
                    <input value={form.categoria} onChange={e => setForm({...form, categoria: e.target.value})} />
                  </div>
                  <div className="input-group">
                    <label>Tienda ID</label>
                    <input value={form.tienda_id} onChange={e => setForm({...form, tienda_id: e.target.value})} />
                  </div>
                </div>
                <div className="input-group" style={{display:'flex', alignItems:'center', gap:10}}>
                  <input type="checkbox" id="premium" checked={form.es_premium} onChange={e => setForm({...form, es_premium: e.target.checked})} />
                  <label htmlFor="premium" style={{margin:0}}>Producto Premium</label>
                </div>
              </>
            )}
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