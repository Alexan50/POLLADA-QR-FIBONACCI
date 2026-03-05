import { useState, useEffect } from 'react';
import { actividadesAPI, despachoAPI } from '../services/api';

export default function Modulo5() {
  const [actividades, setActividades] = useState([]);
  const [actividadId, setActividadId] = useState('');
  const [tickets, setTickets] = useState([]);
  const [entregados, setEntregados] = useState([]);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [buscador, setBuscador] = useState('');

  useEffect(() => { actividadesAPI.listar().then(r => setActividades(r.data)); }, []);

  const cargar = async (id) => {
    setActividadId(id);
    if (!id) { setTickets([]); return; }
    const { data } = await despachoAPI.pendientes(id);
    setTickets(data);
  };

  const entregar = async (ticket_id, nombre) => {
    setLoading(true);
    try {
      await despachoAPI.entregar({ ticket_id, nombre_despachador: 'Despachador' });
      const ticket = tickets.find(t => t.id === ticket_id);
      setEntregados(prev => [ticket, ...prev]);
      setTickets(prev => prev.filter(t => t.id !== ticket_id));
      setMsg(`✅ Entregado a ${nombre}`);
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg('❌ Error al entregar');
    }
    setLoading(false);
  };

  const ticketsFiltrados = tickets.filter(t =>
    t.nombre_cliente.toLowerCase().includes(buscador.toLowerCase()) ||
    t.celular_cliente.includes(buscador)
  );

  return (
    <div>

      {msg && (
        <div className="alert-success" style={{ maxWidth: '500px', marginBottom: '20px' }}>{msg}</div>
      )}

      <div style={{ marginBottom: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div style={{ flex: '0 0 320px' }}>
          <label className="label-food">🐔 Seleccionar Actividad</label>
          <select className="input-food" onChange={e => cargar(e.target.value)} value={actividadId}>
            <option value="">-- Elegir actividad --</option>
            {actividades.map(a => <option key={a.id} value={a.id}>{a.nombre}</option>)}
          </select>
        </div>
        {actividadId && (
          <div style={{ flex: '0 0 280px' }}>
            <label className="label-food">🔍 Buscar cliente</label>
            <input className="input-food" placeholder="Nombre o celular..." value={buscador} onChange={e => setBuscador(e.target.value)} />
          </div>
        )}
      </div>

      {actividadId && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '28px', maxWidth: '500px' }}>
          <div className="stat-box">
            <div className="stat-number" style={{ color: '#e67e22' }}>{tickets.length}</div>
            <div className="stat-label">Pendientes</div>
          </div>
          <div className="stat-box">
            <div className="stat-number" style={{ color: '#27ae60' }}>{entregados.length}</div>
            <div className="stat-label">Entregados</div>
          </div>
          <div className="stat-box">
            <div className="stat-number">{tickets.reduce((s, t) => s + t.cantidad, 0)}</div>
            <div className="stat-label">Platos pend.</div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Pendientes */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ width: '38px', height: '38px', background: 'linear-gradient(135deg, #e67e22, #f39c12)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>⏳</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '16px', color: '#2c3e50' }}>Por Despachar</div>
              <div style={{ fontSize: '12px', color: '#95a5a6' }}>{ticketsFiltrados.length} pedidos</div>
            </div>
          </div>

          {!actividadId ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#bdc3c7' }}>
              <div style={{ fontSize: '40px', marginBottom: '10px' }}>📦</div>
              <div>Selecciona una actividad para ver los pedidos</div>
            </div>
          ) : ticketsFiltrados.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#bdc3c7' }}>
              <div style={{ fontSize: '40px', marginBottom: '10px' }}>🎉</div>
              <div style={{ fontWeight: 700 }}>{buscador ? 'No se encontró ese cliente' : '¡Todos los pedidos entregados!'}</div>
            </div>
          ) : (
            ticketsFiltrados.map(t => (
              <div key={t.id} className="item-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: '16px', color: '#2c3e50', marginBottom: '2px' }}>
                    📢 {t.nombre_cliente}
                  </div>
                  <div style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: '6px' }}>📱 {t.celular_cliente}</div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <span style={{ background: '#ffeaea', color: '#c0392b', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 700 }}>
                      {t.cantidad} 🍗
                    </span>
                    <span style={{ background: '#fff3cd', color: '#856404', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 700, textTransform: 'capitalize' }}>
                      {t.tipo_pieza}
                    </span>
                  </div>
                </div>
                <button className="btn-success" onClick={() => entregar(t.id, t.nombre_cliente)} disabled={loading}
                  style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
                  ✅ Entregar
                </button>
              </div>
            ))
          )}
        </div>

        {/* Entregados */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ width: '38px', height: '38px', background: 'linear-gradient(135deg, #27ae60, #2ecc71)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>✅</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '16px', color: '#2c3e50' }}>Entregados</div>
              <div style={{ fontSize: '12px', color: '#95a5a6' }}>{entregados.length} pedidos</div>
            </div>
          </div>

          {entregados.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#bdc3c7' }}>
              <div style={{ fontSize: '40px', marginBottom: '10px' }}>📋</div>
              <div>Los pedidos entregados aparecerán aquí</div>
            </div>
          ) : (
            entregados.map(t => (
              <div key={t.id} style={{ background: '#f0fff4', border: '1px solid #c3e6cb', borderRadius: '12px', padding: '14px 16px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '15px', color: '#155724', marginBottom: '2px' }}>✅ {t.nombre_cliente}</div>
                  <div style={{ fontSize: '12px', color: '#1e7e34' }}>{t.cantidad} platos de {t.tipo_pieza}</div>
                </div>
                <span className="badge-delivered">Entregado</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}