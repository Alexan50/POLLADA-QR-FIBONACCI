import { useState, useEffect } from 'react';
import { actividadesAPI } from '../services/api';

export default function Modulo1() {
  const [form, setForm] = useState({ nombre: '', fecha: '', total_platos: '' });
  const [actividades, setActividades] = useState([]);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { cargar(); }, []);

  const cargar = async () => {
    try {
      const { data } = await actividadesAPI.listar();
      setActividades(data);
    } catch {}
  };

  const handleSubmit = async () => {
    if (!form.nombre || !form.fecha || !form.total_platos) {
      setMsg('⚠️ Completa todos los campos');
      setMsgType('error');
      return;
    }
    setLoading(true);
    try {
      await actividadesAPI.crear(form);
      setMsg('✅ ¡Actividad creada exitosamente!');
      setMsgType('success');
      setForm({ nombre: '', fecha: '', total_platos: '' });
      cargar();
    } catch (err) {
      setMsg('❌ Error: ' + err.response?.data?.error);
      setMsgType('error');
    }
    setLoading(false);
  };

  const totalPlatos = actividades.reduce((s, a) => s + a.total_platos, 0);
  const totalDisp = actividades.reduce((s, a) => s + a.platos_disponibles, 0);

  return (
    <div>
      <div className="page-layout">
        {/* Formulario */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px' }}>
            <div style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg, #c0392b, #e74c3c)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>🍗</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '18px', color: '#2c3e50' }}>Nueva Actividad</div>
              <div style={{ fontSize: '13px', color: '#95a5a6' }}>Módulo 1</div>
            </div>
          </div>

          {msg && <div className={msgType === 'success' ? 'alert-success' : 'alert-error'}>{msg}</div>}

          <div style={{ marginBottom: '18px' }}>
            <label className="label-food">🏷️ Nombre de la Pollada</label>
            <input className="input-food" placeholder="Ej: Gran Pollada Familiar 2025" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} />
          </div>

          <div style={{ marginBottom: '18px' }}>
            <label className="label-food">📅 Fecha del Evento</label>
            <input type="date" className="input-food" value={form.fecha} onChange={e => setForm({ ...form, fecha: e.target.value })} />
          </div>

          <div style={{ marginBottom: '28px' }}>
            <label className="label-food">🍽️ Total de Platos</label>
            <input type="number" className="input-food" placeholder="Ej: 100" min="1" value={form.total_platos} onChange={e => setForm({ ...form, total_platos: e.target.value })} />
          </div>

          <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? '⏳ Creando...' : '🚀 Crear Actividad'}
          </button>
        </div>

        {/* Lista */}
        <div>
          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
            <div className="stat-box">
              <div className="stat-number">{actividades.length}</div>
              <div className="stat-label">Actividades</div>
            </div>
            <div className="stat-box">
              <div className="stat-number">{totalPlatos}</div>
              <div className="stat-label">Total Platos</div>
            </div>
            <div className="stat-box">
              <div className="stat-number" style={{ color: '#27ae60' }}>{totalDisp}</div>
              <div className="stat-label">Disponibles</div>
            </div>
          </div>

          <div className="card">
            <div style={{ fontWeight: 800, fontSize: '16px', color: '#2c3e50', marginBottom: '20px' }}>
              📊 Actividades Registradas
            </div>
            {actividades.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#bdc3c7' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>🍽️</div>
                <div>Aún no hay actividades registradas</div>
              </div>
            ) : (
              actividades.map(a => (
                <div key={a.id} className="item-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '16px', color: '#2c3e50', marginBottom: '4px' }}>🐔 {a.nombre}</div>
                      <div style={{ fontSize: '13px', color: '#7f8c8d' }}>📅 {new Date(a.fecha).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                    </div>
                    <span className={a.estado === 'activo' ? 'badge-active' : 'badge-delivered'}>{a.estado === 'activo' ? '🟢 Activo' : '⚫ Cerrado'}</span>
                  </div>
                  <div className="divider" />
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontWeight: 800, fontSize: '20px', color: '#e74c3c' }}>{a.total_platos}</div>
                      <div style={{ fontSize: '11px', color: '#95a5a6', textTransform: 'uppercase' }}>Total</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontWeight: 800, fontSize: '20px', color: '#27ae60' }}>{a.platos_disponibles}</div>
                      <div style={{ fontSize: '11px', color: '#95a5a6', textTransform: 'uppercase' }}>Disponibles</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontWeight: 800, fontSize: '20px', color: '#e67e22' }}>{a.total_platos - a.platos_disponibles}</div>
                      <div style={{ fontSize: '11px', color: '#95a5a6', textTransform: 'uppercase' }}>Asignados</div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}