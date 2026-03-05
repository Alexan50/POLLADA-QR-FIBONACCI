import { useState, useEffect } from 'react';
import { actividadesAPI, distribuidoresAPI, ticketsAPI } from '../services/api';
import { QRCodeSVG } from 'qrcode.react';

export default function Modulo3() {
  const [actividades, setActividades] = useState([]);
  const [distribuidores, setDistribuidores] = useState([]);
  const [form, setForm] = useState({
    distribuidor_id: '',
    actividad_id: '',
    nombre_cliente: '',
    celular_cliente: '',
  });
  const [cantidad, setCantidad] = useState(1);
  const [platos, setPlatos] = useState([{ tipo_pieza: 'pecho' }]);
  const [ticketGenerado, setTicketGenerado] = useState(null);
  const [ticketsLista, setTicketsLista] = useState([]);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('');
  const [loading, setLoading] = useState(false);
  const [paso, setPaso] = useState(1);

  useEffect(() => { actividadesAPI.listar().then(r => setActividades(r.data)); }, []);

  const seleccionarActividad = async (id) => {
    setForm({ ...form, actividad_id: id, distribuidor_id: '' });
    if (!id) { setDistribuidores([]); return; }
    const { data } = await distribuidoresAPI.listar(id);
    setDistribuidores(data);
  };

  const actualizarCantidad = (n) => {
    const num = Math.max(1, n);
    setCantidad(num);
    setPlatos(Array.from({ length: num }, (_, i) => ({
      tipo_pieza: platos[i]?.tipo_pieza || 'pecho'
    })));
  };

  const cambiarTipoPlato = (index, tipo) => {
    const nuevos = [...platos];
    nuevos[index] = { tipo_pieza: tipo };
    setPlatos(nuevos);
  };

  // Todos pecho
  const todoPecho = () => setPlatos(platos.map(() => ({ tipo_pieza: 'pecho' })));
  // Todos pierna
  const todoPierna = () => setPlatos(platos.map(() => ({ tipo_pieza: 'pierna' })));

  const irAPasoPlatos = () => {
    if (!form.actividad_id || !form.distribuidor_id || !form.nombre_cliente || !form.celular_cliente) {
      setMsg('⚠️ Completa todos los campos'); setMsgType('error'); return;
    }
    setMsg('');
    setPaso(2);
  };

  const confirmarVenta = async () => {
    setLoading(true);
    try {
      const { data } = await ticketsAPI.crear({
        ...form,
        cantidad,
        platos, // Array con tipo_pieza de cada plato
      });

      setTicketGenerado(data);

      // Agregar a la lista de tickets
      setTicketsLista(prev => [{
        nombre: form.nombre_cliente,
        celular: form.celular_cliente,
        cantidad,
        platos,
        pechos: data.pechos,
        piernas: data.piernas,
        clave: data.clave_confirmacion,
        qr: data.codigo_qr,
        qrImage: data.qrImage,
      }, ...prev]);

      setPaso(3);
      setMsg('');
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.error || 'Error al crear ticket'));
      setMsgType('error');
    }
    setLoading(false);
  };

  const nuevoCliente = () => {
    setForm({ ...form, nombre_cliente: '', celular_cliente: '' });
    setCantidad(1);
    setPlatos([{ tipo_pieza: 'pecho' }]);
    setTicketGenerado(null);
    setPaso(1);
    setMsg('');
  };

  const distSelected = distribuidores.find(d => d.id == form.distribuidor_id);
  const cupoLibre = distSelected ? distSelected.cantidad_asignada - distSelected.cantidad_vendida : 0;
  const pechos = platos.filter(p => p.tipo_pieza === 'pecho').length;
  const piernas = platos.filter(p => p.tipo_pieza === 'pierna').length;

  return (
    <div>

      <div style={{ display: 'grid', gridTemplateColumns: '460px 1fr', gap: '28px', alignItems: 'start' }}>

        {/* ===== IZQUIERDA: FORMULARIO ===== */}
        <div className="card">

          {/* PASO 1: Datos */}
          {paso === 1 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                <div style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg, #f39c12, #f1c40f)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>📝</div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '18px', color: '#2c3e50' }}>Datos del Cliente</div>
                  <div style={{ fontSize: '13px', color: '#95a5a6' }}>Paso 1 de 2</div>
                </div>
              </div>

              {msg && <div className={msgType === 'success' ? 'alert-success' : 'alert-error'}>{msg}</div>}

              <div style={{ marginBottom: '14px' }}>
                <label className="label-food">🐔 Actividad</label>
                <select className="input-food" value={form.actividad_id} onChange={e => seleccionarActividad(e.target.value)}>
                  <option value="">-- Seleccionar actividad --</option>
                  {actividades.map(a => <option key={a.id} value={a.id}>{a.nombre}</option>)}
                </select>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label className="label-food">👤 Distribuidor</label>
                <select className="input-food" value={form.distribuidor_id} onChange={e => setForm({ ...form, distribuidor_id: e.target.value })}>
                  <option value="">-- Seleccionar distribuidor --</option>
                  {distribuidores.map(d => <option key={d.id} value={d.id}>{d.nombre} (cupo: {d.cantidad_asignada - d.cantidad_vendida})</option>)}
                </select>
              </div>

              {distSelected && (
                <div style={{ background: '#fff3cd', border: '1px solid #ffc107', borderRadius: '10px', padding: '10px 14px', marginBottom: '14px', fontSize: '13px', fontWeight: 600, color: '#856404' }}>
                  🍽️ Cupo disponible: <strong>{cupoLibre} platos</strong>
                </div>
              )}

              <div style={{ marginBottom: '14px' }}>
                <label className="label-food">👤 Nombre del Cliente</label>
                <input className="input-food" placeholder="Nombre completo" value={form.nombre_cliente} onChange={e => setForm({ ...form, nombre_cliente: e.target.value })} />
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label className="label-food">📱 Celular</label>
                <input className="input-food" placeholder="Ej: 987654321" value={form.celular_cliente} onChange={e => setForm({ ...form, celular_cliente: e.target.value })} />
              </div>

              <div style={{ marginBottom: '28px' }}>
                <label className="label-food">🍽️ Cantidad de Platos</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '8px' }}>
                  <button onClick={() => actualizarCantidad(cantidad - 1)}
                    style={{ width: '48px', height: '48px', borderRadius: '12px', border: '2px solid #f0d9c8', background: '#fffaf6', fontSize: '24px', cursor: 'pointer', fontWeight: 800, color: '#c0392b', flexShrink: 0 }}>−</button>
                  <div style={{ flex: 1, textAlign: 'center' }}>
                    <div style={{ fontSize: '48px', fontWeight: 900, color: '#c0392b', fontFamily: '"Playfair Display", serif', lineHeight: 1 }}>{cantidad}</div>
                    <div style={{ fontSize: '12px', color: '#95a5a6', marginTop: '2px' }}>platos</div>
                  </div>
                  <button onClick={() => actualizarCantidad(cantidad + 1)}
                    style={{ width: '48px', height: '48px', borderRadius: '12px', border: '2px solid #f0d9c8', background: '#fffaf6', fontSize: '24px', cursor: 'pointer', fontWeight: 800, color: '#c0392b', flexShrink: 0 }}>+</button>
                </div>
              </div>

              <button className="btn-primary" onClick={irAPasoPlatos}>
                Siguiente: Elegir Piezas →
              </button>
            </div>
          )}

          {/* PASO 2: Selección de piezas */}
          {paso === 2 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg, #e67e22, #f39c12)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>🍗</div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '18px', color: '#2c3e50' }}>Elegir Piezas</div>
                  <div style={{ fontSize: '13px', color: '#95a5a6' }}>{cantidad} platos para <strong>{form.nombre_cliente}</strong></div>
                </div>
              </div>

              {/* Resumen contador */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
                <div style={{ background: 'linear-gradient(135deg, #ffeaea, #fff5f5)', border: `2px solid ${pechos > 0 ? '#e74c3c' : '#f0d9c8'}`, borderRadius: '12px', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontWeight: 900, fontSize: '32px', color: '#c0392b', fontFamily: '"Playfair Display", serif' }}>{pechos}</div>
                  <div style={{ fontSize: '12px', color: '#7f8c8d', fontWeight: 700 }}>🍗 PECHOS</div>
                </div>
                <div style={{ background: 'linear-gradient(135deg, #fff8e1, #fff3cd)', border: `2px solid ${piernas > 0 ? '#f39c12' : '#f0d9c8'}`, borderRadius: '12px', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontWeight: 900, fontSize: '32px', color: '#e67e22', fontFamily: '"Playfair Display", serif' }}>{piernas}</div>
                  <div style={{ fontSize: '12px', color: '#7f8c8d', fontWeight: 700 }}>🍗 PIERNAS</div>
                </div>
              </div>

              {/* Botones rápidos */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
                <button onClick={todoPecho} style={{ flex: 1, padding: '8px', background: '#ffeaea', border: '1px solid #e74c3c', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, color: '#c0392b', fontSize: '12px', fontFamily: 'Nunito, sans-serif' }}>
                  Todo Pecho
                </button>
                <button onClick={todoPierna} style={{ flex: 1, padding: '8px', background: '#fff8e1', border: '1px solid #f39c12', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, color: '#e67e22', fontSize: '12px', fontFamily: 'Nunito, sans-serif' }}>
                  Todo Pierna
                </button>
              </div>

              {/* Lista de platos */}
              <div style={{ maxHeight: '280px', overflowY: 'auto', marginBottom: '16px', paddingRight: '4px' }}>
                {platos.map((plato, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '10px 12px', marginBottom: '8px', borderRadius: '12px',
                    background: '#fffaf6', border: '1px solid #f0d9c8',
                  }}>
                    <div style={{
                      width: '30px', height: '30px', background: 'linear-gradient(135deg, #c0392b, #e74c3c)',
                      borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', fontWeight: 900, fontSize: '13px', flexShrink: 0
                    }}>
                      {i + 1}
                    </div>
                    <span style={{ fontWeight: 700, color: '#2c3e50', flex: 1, fontSize: '14px' }}>Plato #{i + 1}</span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => cambiarTipoPlato(i, 'pecho')} style={{
                        padding: '7px 14px', borderRadius: '8px', border: '2px solid',
                        borderColor: plato.tipo_pieza === 'pecho' ? '#e74c3c' : '#f0d9c8',
                        background: plato.tipo_pieza === 'pecho' ? '#ffeaea' : '#fff',
                        color: plato.tipo_pieza === 'pecho' ? '#c0392b' : '#bdc3c7',
                        fontWeight: 800, fontSize: '12px', cursor: 'pointer', transition: 'all 0.15s',
                        fontFamily: 'Nunito, sans-serif',
                      }}>
                        🍗 Pecho
                      </button>
                      <button onClick={() => cambiarTipoPlato(i, 'pierna')} style={{
                        padding: '7px 14px', borderRadius: '8px', border: '2px solid',
                        borderColor: plato.tipo_pieza === 'pierna' ? '#f39c12' : '#f0d9c8',
                        background: plato.tipo_pieza === 'pierna' ? '#fff8e1' : '#fff',
                        color: plato.tipo_pieza === 'pierna' ? '#e67e22' : '#bdc3c7',
                        fontWeight: 800, fontSize: '12px', cursor: 'pointer', transition: 'all 0.15s',
                        fontFamily: 'Nunito, sans-serif',
                      }}>
                        🍗 Pierna
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {msg && <div className="alert-error">{msg}</div>}

              {/* Nota QR único */}
              <div style={{ background: '#e8f4fd', border: '1px solid #aed6f1', borderRadius: '10px', padding: '10px 14px', marginBottom: '14px', fontSize: '12px', color: '#2980b9', fontWeight: 600 }}>
                ℹ️ Los {cantidad} platos tendrán <strong>UN SOLO código QR y UNA SOLA clave</strong> de confirmación.
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => setPaso(1)} style={{ flex: '0 0 100px', padding: '13px', background: 'transparent', border: '2px solid #f0d9c8', borderRadius: '12px', cursor: 'pointer', fontWeight: 700, color: '#95a5a6', fontFamily: 'Nunito, sans-serif' }}>
                  ← Volver
                </button>
                <button className="btn-primary" onClick={confirmarVenta} disabled={loading} style={{ flex: 1 }}>
                  {loading ? '⏳ Generando...' : '✅ Confirmar Compra'}
                </button>
              </div>
            </div>
          )}

          {/* PASO 3: Ticket generado */}
          {paso === 3 && ticketGenerado && (
            <div style={{ textAlign: 'center' }}>
              <div style={{ background: 'linear-gradient(135deg, #d4edda, #c3e6cb)', borderRadius: '14px', padding: '16px', marginBottom: '20px' }}>
                <div style={{ fontSize: '28px', marginBottom: '4px' }}>🎉</div>
                <div style={{ fontWeight: 800, fontSize: '18px', color: '#155724' }}>¡Venta Confirmada!</div>
                <div style={{ fontSize: '13px', color: '#1e7e34' }}>{form.nombre_cliente} — {cantidad} platos</div>
              </div>

              {/* QR único */}
              <div style={{ background: '#fff', border: '3px solid #e74c3c', borderRadius: '16px', padding: '20px', display: 'inline-block', marginBottom: '16px' }}>
                <QRCodeSVG value={ticketGenerado.codigo_qr} size={180} fgColor="#c0392b" />
                <div style={{ fontSize: '11px', color: '#95a5a6', marginTop: '8px', fontWeight: 600 }}>CÓDIGO QR ÚNICO</div>
              </div>

              {/* Resumen piezas */}
              <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
                {ticketGenerado.pechos > 0 && (
                  <div style={{ flex: 1, background: '#ffeaea', border: '1px solid #e74c3c', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                    <div style={{ fontWeight: 900, fontSize: '24px', color: '#c0392b' }}>{ticketGenerado.pechos}</div>
                    <div style={{ fontSize: '11px', color: '#7f8c8d', fontWeight: 700 }}>🍗 PECHOS</div>
                  </div>
                )}
                {ticketGenerado.piernas > 0 && (
                  <div style={{ flex: 1, background: '#fff8e1', border: '1px solid #f39c12', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                    <div style={{ fontWeight: 900, fontSize: '24px', color: '#e67e22' }}>{ticketGenerado.piernas}</div>
                    <div style={{ fontSize: '11px', color: '#7f8c8d', fontWeight: 700 }}>🍗 PIERNAS</div>
                  </div>
                )}
              </div>

              {/* Clave */}
              <div style={{ background: 'linear-gradient(135deg, #fff3cd, #ffeeba)', border: '2px solid #f39c12', borderRadius: '14px', padding: '18px', marginBottom: '16px' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#7f4f2e', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>🔑 Clave de Confirmación</div>
                <div style={{ fontFamily: '"Playfair Display", serif', fontSize: '44px', fontWeight: 900, color: '#c0392b', letterSpacing: '10px', lineHeight: 1 }}>
                  {ticketGenerado.clave_confirmacion}
                </div>
                <div style={{ fontSize: '12px', color: '#856404', marginTop: '6px' }}>📱 Enviar por SMS al cliente</div>
              </div>

              <button className="btn-primary" onClick={nuevoCliente}>
                🔄 Nuevo Cliente
              </button>
            </div>
          )}
        </div>

        {/* ===== DERECHA: LISTA DE TICKETS ===== */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div style={{ fontWeight: 800, fontSize: '16px', color: '#2c3e50' }}>🎫 Tickets Generados</div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {ticketsLista.length > 0 && (
                <>
                  <span style={{ background: '#ffeaea', color: '#c0392b', borderRadius: '20px', padding: '3px 12px', fontSize: '13px', fontWeight: 800 }}>
                    {ticketsLista.reduce((s, t) => s + t.cantidad, 0)} platos
                  </span>
                  <span style={{ background: '#e74c3c', color: '#fff', borderRadius: '20px', padding: '3px 12px', fontSize: '13px', fontWeight: 800 }}>
                    {ticketsLista.length} clientes
                  </span>
                </>
              )}
            </div>
          </div>

          {ticketsLista.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: '#bdc3c7' }}>
              <div style={{ fontSize: '52px', marginBottom: '12px' }}>🎫</div>
              <div style={{ fontWeight: 700, marginBottom: '6px' }}>Aún no hay tickets</div>
              <div style={{ fontSize: '13px' }}>Los tickets generados aparecerán aquí</div>
            </div>
          ) : (
            <div style={{ maxHeight: '620px', overflowY: 'auto' }}>
              {ticketsLista.map((t, i) => (
                <div key={i} className="item-card">
                  {/* Cabecera */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '15px', color: '#2c3e50' }}>👤 {t.nombre}</div>
                      <div style={{ fontSize: '12px', color: '#7f8c8d' }}>📱 {t.celular}</div>
                    </div>
                    <div style={{ fontWeight: 900, fontSize: '20px', color: '#c0392b', fontFamily: '"Playfair Display", serif' }}>
                      {t.cantidad} 🍗
                    </div>
                  </div>

                  {/* Detalle piezas */}
                  <div style={{ display: 'flex', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
                    {t.platos.map((p, j) => (
                      <span key={j} style={{
                        padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 700,
                        background: p.tipo_pieza === 'pecho' ? '#ffeaea' : '#fff8e1',
                        color: p.tipo_pieza === 'pecho' ? '#c0392b' : '#e67e22',
                        border: `1px solid ${p.tipo_pieza === 'pecho' ? '#e74c3c' : '#f39c12'}`,
                      }}>
                        #{j + 1} {p.tipo_pieza}
                      </span>
                    ))}
                  </div>

                  {/* QR + Clave */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', background: '#fffaf6', borderRadius: '10px', padding: '10px' }}>
                    <QRCodeSVG value={t.qr} size={65} fgColor="#c0392b" />
                    <div>
                      <div style={{ fontSize: '10px', color: '#95a5a6', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Clave única</div>
                      <div style={{ fontFamily: '"Playfair Display", serif', fontSize: '26px', fontWeight: 900, color: '#c0392b', letterSpacing: '5px' }}>{t.clave}</div>
                      <div style={{ fontSize: '10px', color: '#95a5a6', marginTop: '2px' }}>
                        {t.pechos > 0 && `${t.pechos} pecho`}{t.pechos > 0 && t.piernas > 0 && ' + '}{t.piernas > 0 && `${t.piernas} pierna`}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}