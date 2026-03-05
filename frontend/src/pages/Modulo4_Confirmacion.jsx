import { useState } from 'react';
import { confirmacionAPI } from '../services/api';
import { QRCodeSVG } from 'qrcode.react';

export default function Modulo4() {
  const [clave, setClave] = useState('');
  const [ticket, setTicket] = useState(null);
  const [confirmado, setConfirmado] = useState(false);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('');
  const [loading, setLoading] = useState(false);
  const [mostrarQR, setMostrarQR] = useState(false);
  const [codigoQR, setCodigoQR] = useState('');

  const validarPorClave = async () => {
    if (!clave.trim() || clave.length < 6) {
      setMsg('⚠️ Ingresa la clave de 6 dígitos'); setMsgType('error'); return;
    }
    setLoading(true);
    try {
      // Primero buscar el ticket por clave
      const { data: ticketData } = await confirmacionAPI.buscarPorClave(clave);
      setTicket(ticketData);

      // Luego validar
      await confirmacionAPI.validar({ codigo_qr: ticketData.codigo_qr, clave });
      setCodigoQR(ticketData.codigo_qr);
      setConfirmado(true);
      setMsg('');
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.error || 'Clave incorrecta o ya utilizada'));
      setMsgType('error');
    }
    setLoading(false);
  };

  const reset = () => {
    setClave('');
    setTicket(null);
    setConfirmado(false);
    setMsg('');
    setMostrarQR(false);
    setCodigoQR('');
  };

  return (
    <div>

      <div style={{ display: 'grid', gridTemplateColumns: '460px 1fr', gap: '28px', alignItems: 'start' }}>

        {/* FORMULARIO */}
        <div className="card">

          {!confirmado ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px' }}>
                <div style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg, #2980b9, #3498db)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>🔑</div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '18px', color: '#2c3e50' }}>Validar Clave</div>
                  <div style={{ fontSize: '13px', color: '#95a5a6' }}>Módulo 4 — Recepción y Confirmación</div>
                </div>
              </div>

              {msg && <div className={msgType === 'success' ? 'alert-success' : 'alert-error'}>{msg}</div>}

              <div style={{ background: 'linear-gradient(135deg, #e8f4fd, #d6eaf8)', border: '1px solid #aed6f1', borderRadius: '14px', padding: '20px', marginBottom: '28px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', color: '#2980b9', fontWeight: 700, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>¿Cómo funciona?</div>
                <div style={{ fontSize: '13px', color: '#5d6d7e', lineHeight: '1.8' }}>
                  1️⃣ El cliente llega con su <strong>código QR</strong><br/>
                  2️⃣ Ingresas la <strong>clave de 6 dígitos</strong> que le llegó al celular<br/>
                  3️⃣ El sistema valida y confirma el pedido ✅
                </div>
              </div>

              <label className="label-food">🔑 Clave de Confirmación</label>
              <input
                className="input-food"
                placeholder="Ingresa los 6 dígitos"
                maxLength={6}
                value={clave}
                onChange={e => setClave(e.target.value.replace(/\D/g, ''))}
                onKeyDown={e => e.key === 'Enter' && validarPorClave()}
                style={{
                  fontSize: '36px',
                  letterSpacing: '10px',
                  textAlign: 'center',
                  fontWeight: 900,
                  fontFamily: '"Playfair Display", serif',
                  marginBottom: '8px',
                  color: '#c0392b',
                }}
              />

              {/* Indicador de dígitos */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '24px' }}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} style={{
                    width: '10px', height: '10px', borderRadius: '50%',
                    background: i < clave.length ? '#c0392b' : '#f0d9c8',
                    transition: 'background 0.2s'
                  }} />
                ))}
              </div>

              <button className="btn-primary" onClick={validarPorClave} disabled={loading || clave.length < 6}>
                {loading ? '⏳ Validando...' : '✅ Validar y Confirmar Pedido'}
              </button>

              {/* Opción QR como referencia visual */}
              <div style={{ marginTop: '20px', borderTop: '1px solid #f0d9c8', paddingTop: '16px' }}>
                <button onClick={() => setMostrarQR(!mostrarQR)} style={{
                  width: '100%', padding: '10px', background: 'transparent',
                  border: '2px dashed #f0d9c8', borderRadius: '12px',
                  cursor: 'pointer', fontWeight: 700, color: '#bdc3c7',
                  fontFamily: 'Nunito, sans-serif', fontSize: '13px'
                }}>
                  📷 {mostrarQR ? 'Ocultar' : 'Mostrar'} escáner QR (solo referencia visual)
                </button>

                {mostrarQR && (
                  <div style={{ marginTop: '12px', background: '#f8f9fa', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '48px', marginBottom: '8px' }}>📷</div>
                    <div style={{ fontWeight: 700, color: '#95a5a6', marginBottom: '4px' }}>Vista previa del QR</div>
                    <div style={{ fontSize: '12px', color: '#bdc3c7', marginBottom: '12px' }}>El escáner QR es solo referencia visual.<br/>La validación real se hace con la clave de arriba.</div>
                    <div style={{ background: '#e9ecef', borderRadius: '8px', padding: '40px', color: '#adb5bd', fontSize: '13px' }}>
                      📷 Área de escaneo QR<br/>(Referencia visual)
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* CONFIRMADO */
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '64px', marginBottom: '12px' }}>🎉</div>
              <div style={{ fontFamily: '"Playfair Display", serif', fontSize: '28px', fontWeight: 900, color: '#27ae60', marginBottom: '8px' }}>
                ¡CONFIRMADO!
              </div>
              <div style={{ color: '#7f8c8d', marginBottom: '24px', fontSize: '14px' }}>
                El pedido ha sido validado exitosamente
              </div>

              {ticket && (
                <div style={{ background: '#f0fff4', border: '2px solid #27ae60', borderRadius: '14px', padding: '20px', marginBottom: '20px', textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, color: '#155724', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>✅ Datos del Pedido Confirmado</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <div style={{ fontSize: '11px', color: '#95a5a6' }}>Cliente</div>
                      <div style={{ fontWeight: 800, color: '#2c3e50', fontSize: '16px' }}>{ticket.nombre_cliente}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#95a5a6' }}>Celular</div>
                      <div style={{ fontWeight: 700, color: '#2c3e50' }}>{ticket.celular_cliente}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#95a5a6' }}>Cantidad</div>
                      <div style={{ fontWeight: 900, color: '#c0392b', fontSize: '22px' }}>{ticket.cantidad} platos</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#95a5a6' }}>Tipo</div>
                      <div style={{ fontWeight: 700, color: '#e67e22', textTransform: 'capitalize', fontSize: '16px' }}>🍗 {ticket.tipo_pieza}</div>
                    </div>
                  </div>
                </div>
              )}

              <button className="btn-primary" onClick={reset}>
                🔄 Nueva Confirmación
              </button>
            </div>
          )}
        </div>

        {/* PANEL DERECHO - QR VISUAL */}
        <div>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 800, fontSize: '16px', color: '#2c3e50', marginBottom: '20px' }}>
              📱 Vista del Ticket
            </div>

            {confirmado && ticket ? (
              <div>
                <div style={{ background: '#fff', border: '3px solid #27ae60', borderRadius: '16px', padding: '24px', display: 'inline-block', marginBottom: '16px' }}>
                  <QRCodeSVG value={codigoQR} size={180} fgColor="#27ae60" />
                </div>
                <div style={{ fontWeight: 800, fontSize: '20px', color: '#2c3e50', marginBottom: '4px' }}>{ticket.nombre_cliente}</div>
                <div style={{ color: '#7f8c8d', marginBottom: '12px' }}>{ticket.celular_cliente}</div>
                <div style={{ display: 'inline-flex', gap: '12px', background: '#f0fff4', borderRadius: '12px', padding: '12px 20px', border: '2px solid #27ae60' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: 900, fontSize: '24px', color: '#27ae60' }}>{ticket.cantidad}</div>
                    <div style={{ fontSize: '11px', color: '#95a5a6' }}>PLATOS</div>
                  </div>
                  <div style={{ width: '1px', background: '#c3e6cb' }} />
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: 800, fontSize: '18px', color: '#27ae60', textTransform: 'capitalize' }}>🍗 {ticket.tipo_pieza}</div>
                    <div style={{ fontSize: '11px', color: '#95a5a6' }}>TIPO</div>
                  </div>
                </div>
                <div style={{ marginTop: '16px', background: '#d4edda', borderRadius: '12px', padding: '12px', color: '#155724', fontWeight: 700 }}>
                  ✅ VALIDADO — Listo para despachar
                </div>
              </div>
            ) : (
              <div style={{ padding: '40px 20px' }}>
                <div style={{ fontSize: '80px', marginBottom: '16px' }}>🔑</div>
                <div style={{ fontWeight: 800, fontSize: '16px', color: '#bdc3c7', marginBottom: '8px' }}>
                  Ingresa la clave
                </div>
                <div style={{ color: '#bdc3c7', fontSize: '13px', lineHeight: '1.6' }}>
                  Cuando el cliente llegue, pídele la clave de 6 dígitos que recibió en su celular e ingrésala en el formulario de la izquierda.
                </div>

                {/* Ejemplo visual */}
                <div style={{ marginTop: '24px', background: '#fffaf6', border: '2px dashed #f0d9c8', borderRadius: '14px', padding: '20px' }}>
                  <div style={{ fontSize: '12px', color: '#95a5a6', marginBottom: '10px', fontWeight: 700, textTransform: 'uppercase' }}>Ejemplo de clave</div>
                  <div style={{ fontFamily: '"Playfair Display", serif', fontSize: '36px', fontWeight: 900, color: '#f0d9c8', letterSpacing: '8px' }}>
                    ••••••
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Info card */}
          <div className="card" style={{ marginTop: '16px' }}>
            <div style={{ fontWeight: 800, fontSize: '14px', color: '#2c3e50', marginBottom: '12px' }}>ℹ️ Proceso de Confirmación</div>
            {[
              { icon: '🎫', text: 'Cliente llega con su QR impreso o en el celular' },
              { icon: '🔑', text: 'Ingresas la clave de 6 dígitos que le llegó por SMS' },
              { icon: '✅', text: 'Sistema valida y marca el pedido como CONFIRMADO' },
              { icon: '📦', text: 'Pedido pasa al módulo de Despacho automáticamente' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '10px' }}>
                <span style={{ fontSize: '18px' }}>{item.icon}</span>
                <span style={{ fontSize: '13px', color: '#7f8c8d', lineHeight: '1.5' }}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}