import { useState, useEffect } from 'react';
import { actividadesAPI, distribuidoresAPI } from '../services/api';

export default function Modulo2() {
  const [actividades, setActividades] = useState([]);
  const [distribuidores, setDistribuidores] = useState([]);
  const [form, setForm] = useState({ actividad_id: '', nombre: '', celular: '', cantidad_asignada: '' });
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('');
  const [loading, setLoading] = useState(false);
  const [actSelected, setActSelected] = useState(null);

  useEffect(() => {
    actividadesAPI.listar().then(r => setActividades(r.data));
  }, []);

  const seleccionarActividad = async (id) => {
    setForm({ ...form, actividad_id: id });
    if (!id) { setDistribuidores([]); setActSelected(null); return; }
    const act = actividades.find(a => a.id == id);
    setActSelected(act);
    const { data } = await distribuidoresAPI.listar(id);
    setDistribuidores(data);
  };

  const handleSubmit = async () => {
    if (!form.actividad_id || !form.nombre || !form.cantidad_asignada) {
      setMsg('⚠️ Completa todos los campos requeridos'); setMsgType('error'); return;
    }
    setLoading(true);
    try {
      await distribuidoresAPI.asignar(form);
      setMsg('✅ Distribuidor asignado correctamente');
      setMsgType('success');
      setForm({ ...form, nombre: '', celular: '', cantidad_asignada: '' });
      const { data } = await distribuidoresAPI.listar(form.actividad_id);
      setDistribuidores(data);
      const acts = await actividadesAPI.listar();
      setActividades(acts.data);
      const act = acts.data.find(a => a.id == form.actividad_id);
      setActSelected(act);
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.error || 'Error al asignar'));
      setMsgType('error');
    }
    setLoading(false);
  };

  const totalVendido = distribuidores.reduce((s, d) => s + d.cantidad_vendida, 0);
  const totalAsignado = distribuidores.reduce((s, d) => s + d.cantidad_asignada, 0);

  return (
    <div>

      <div className="page-layout">
        {/* Form */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px' }}>
            <div style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg, #e67e22, #f39c12)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>👥</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '18px', color: '#2c3e50' }}>Asignar Distribuidor</div>
              <div style={{ fontSize: '13px', color: '#95a5a6' }}>Módulo 2</div>
            </div>
          </div>

          {msg && <div className={msgType === 'success' ? 'alert-success' : 'alert-error'}>{msg}</div>}

          <div style={{ marginBottom: '18px' }}>
            <label className="label-food">🐔 Seleccionar Actividad</label>
            <select className="input-food" value={form.actividad_id} onChange={e => seleccionarActividad(e.target.value)}>
              <option value="">-- Elegir actividad --</option>
              {actividades.map(a => <option key={a.id} value={a.id}>{a.nombre} (disponibles: {a.platos_disponibles})</option>)}
            </select>
          </div>

          {actSelected && (
            <div style={{ background: 'linear-gradient(135deg, #fff9f5, #fff3e0)', border: '1px solid #f0d9c8', borderRadius: '12px', padding: '14px', marginBottom: '18px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#7f4f2e', marginBottom: '8px' }}>📊 Estado de la Actividad</div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: '22px', color: '#c0392b' }}>{actSelected.total_platos}</div>
                  <div style={{ fontSize: '11px', color: '#95a5a6' }}>TOTAL</div>
                </div>
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: '22px', color: '#27ae60' }}>{actSelected.platos_disponibles}</div>
                  <div style={{ fontSize: '11px', color: '#95a5a6' }}>LIBRES</div>
                </div>
              </div>
            </div>
          )}

          <div style={{ marginBottom: '18px' }}>
            <label className="label-food">👤 Nombre del Distribuidor</label>
            <input className="input-food" placeholder="Nombre completo" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} />
          </div>

          <div style={{ marginBottom: '18px' }}>
            <label className="label-food">📱 Celular (opcional)</label>
            <input className="input-food" placeholder="Ej: 987654321" value={form.celular} onChange={e => setForm({ ...form, celular: e.target.value })} />
          </div>

          <div style={{ marginBottom: '28px' }}>
            <label className="label-food">🍽️ Cantidad a Distribuir</label>
            <input type="number" className="input-food" placeholder="Ej: 20" min="1" value={form.cantidad_asignada} onChange={e => setForm({ ...form, cantidad_asignada: e.target.value })} />
          </div>

          <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? '⏳ Asignando...' : '✅ Asignar Distribuidor'}
          </button>
        </div>

        {/* Lista */}
        <div>
          {distribuidores.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
              <div className="stat-box">
                <div className="stat-number">{distribuidores.length}</div>
                <div className="stat-label">Distribuidores</div>
              </div>
              <div className="stat-box">
                <div className="stat-number">{totalAsignado}</div>
                <div className="stat-label">Asignados</div>
              </div>
              <div className="stat-box">
                <div className="stat-number" style={{ color: '#27ae60' }}>{totalVendido}</div>
                <div className="stat-label">Vendidos</div>
              </div>
            </div>
          )}

          <div className="card">
            <div style={{ fontWeight: 800, fontSize: '16px', color: '#2c3e50', marginBottom: '20px' }}>👥 Lista de Distribuidores</div>
            {distribuidores.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#bdc3c7' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>👤</div>
                <div>{form.actividad_id ? 'No hay distribuidores para esta actividad' : 'Selecciona una actividad para ver distribuidores'}</div>
              </div>
            ) : (
              distribuidores.map(d => {
                const porcentaje = Math.round((d.cantidad_vendida / d.cantidad_asignada) * 100);
                return (
                  <div key={d.id} className="item-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '16px', color: '#2c3e50' }}>👤 {d.nombre}</div>
                        {d.celular && <div style={{ fontSize: '13px', color: '#7f8c8d' }}>📱 {d.celular}</div>}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 800, color: '#e67e22', fontSize: '18px' }}>{d.cantidad_vendida}/{d.cantidad_asignada}</div>
                        <div style={{ fontSize: '11px', color: '#95a5a6' }}>vendidos</div>
                      </div>
                    </div>
                    <div style={{ background: '#f0d9c8', borderRadius: '10px', height: '8px', overflow: 'hidden' }}>
                      <div style={{ width: `${porcentaje}%`, height: '100%', background: 'linear-gradient(to right, #e74c3c, #e67e22)', borderRadius: '10px', transition: 'width 0.5s' }} />
                    </div>
                    <div style={{ fontSize: '12px', color: '#95a5a6', marginTop: '4px', textAlign: 'right' }}>{porcentaje}% vendido</div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}