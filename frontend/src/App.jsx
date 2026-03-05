import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import Modulo1 from './pages/Modulo1_Actividad';
import Modulo2 from './pages/Modulo2_Distribuidores';
import Modulo3 from './pages/Modulo3_Ventas';
import Modulo4 from './pages/Modulo4_Confirmacion';
import Modulo5 from './pages/Modulo5_Despacho';

function Navbar({ menuOpen, setMenuOpen }) {
  const location = useLocation();
  const links = [
    { to: '/actividad', label: 'Actividad' },
    { to: '/distribuidores', label: 'Distribuidores' },
    { to: '/ventas', label: 'Ventas' },
    { to: '/confirmacion', label: 'Confirmación' },
    { to: '/despacho', label: 'Despacho' },
  ];
  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: 'rgba(26,26,26,0.97)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(255,255,255,0.08)',
      height: '64px', display: 'flex', alignItems: 'center',
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 32px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button onClick={() => setMenuOpen(!menuOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '5px', padding: '4px' }}>
            <span style={{ display: 'block', width: '22px', height: '2px', background: '#fff', borderRadius: '2px', transition: 'all 0.3s', transform: menuOpen ? 'rotate(45deg) translate(5px, 5px)' : 'none' }} />
            <span style={{ display: 'block', width: '22px', height: '2px', background: '#fff', borderRadius: '2px', opacity: menuOpen ? 0 : 1, transition: 'all 0.3s' }} />
            <span style={{ display: 'block', width: '22px', height: '2px', background: '#fff', borderRadius: '2px', transition: 'all 0.3s', transform: menuOpen ? 'rotate(-45deg) translate(5px, -5px)' : 'none' }} />
          </button>
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '28px' }}>🐔</span>
            <span style={{ fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 900, fontSize: '18px', color: '#FFC72C', letterSpacing: '1px' }}>POLLADA QR</span>
          </Link>
        </div>

        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
          {links.map(l => (
            <Link key={l.to} to={l.to} style={{
              textDecoration: 'none', padding: '8px 14px', borderRadius: '6px',
              fontSize: '13px', fontWeight: 700, transition: 'all 0.2s',
              color: location.pathname === l.to ? '#1a1a1a' : 'rgba(255,255,255,0.75)',
              background: location.pathname === l.to ? '#FFC72C' : 'transparent',
            }}>{l.label}</Link>
          ))}
        </div>

        <button style={{ padding: '10px 24px', background: '#FFC72C', border: 'none', borderRadius: '6px', fontWeight: 800, fontSize: '14px', cursor: 'pointer', fontFamily: 'Nunito, sans-serif', color: '#1a1a1a' }}>
          Entrar
        </button>
      </div>

      {menuOpen && (
        <div style={{ position: 'fixed', top: '64px', left: 0, bottom: 0, width: '280px', background: '#1a1a1a', zIndex: 999, padding: '24px', boxShadow: '4px 0 20px rgba(0,0,0,0.5)' }}>
          {links.map((l, i) => (
            <Link key={l.to} to={l.to} onClick={() => setMenuOpen(false)} style={{
              display: 'block', padding: '14px 16px', textDecoration: 'none',
              color: location.pathname === l.to ? '#FFC72C' : '#fff',
              fontWeight: 700, fontSize: '15px', borderBottom: '1px solid rgba(255,255,255,0.08)',
              borderLeft: location.pathname === l.to ? '3px solid #FFC72C' : '3px solid transparent',
            }}>
              {['📋', '👥', '🎫', '📱', '📦'][i]} {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}

function Home() {
  return (
    <div>
      {/* HERO con fondo1.jpg */}
      <div style={{
        height: 'calc(100vh - 64px)',
        minHeight: '500px',
        backgroundImage: 'url("/fondo1.jpg")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Overlay oscuro para que el texto sea legible */}
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)', pointerEvents: 'none' }} />

        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 32px', width: '100%', position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: '600px' }}>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '3px', marginBottom: '16px' }}>Sistema de Gestión</p>
            <h1 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: 'clamp(32px, 4.5vw, 58px)', fontWeight: 900, color: '#fff', lineHeight: 1.1, marginBottom: '36px' }}>
              ¿Cómo quieres<br />
              <span style={{ color: '#FFC72C' }}>tu pollada hoy?</span>
            </h1>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
              <Link to="/ventas" style={{ textDecoration: 'none' }}>
                <button style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 28px', background: '#fff', border: '2px solid #fff', borderRadius: '8px', fontWeight: 800, fontSize: '15px', cursor: 'pointer', fontFamily: 'Nunito, sans-serif', color: '#1a1a1a' }}>
                  <span>🎫</span> Vender Tickets
                </button>
              </Link>
              <Link to="/despacho" style={{ textDecoration: 'none' }}>
                <button style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 28px', background: 'transparent', border: '2px solid rgba(255,255,255,0.6)', borderRadius: '8px', fontWeight: 800, fontSize: '15px', cursor: 'pointer', fontFamily: 'Nunito, sans-serif', color: '#fff' }}>
                  <span>📦</span> Despacho
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Category bar */}
      <div style={{ background: '#fff', borderBottom: '2px solid #f0f0f0' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            {[
              { icon: '📋', label: 'Actividad', to: '/actividad' },
              { icon: '👥', label: 'Distribuidores', to: '/distribuidores' },
              { icon: '🎫', label: 'Ventas', to: '/ventas' },
              { icon: '📱', label: 'Confirmación', to: '/confirmacion' },
              { icon: '📦', label: 'Despacho', to: '/despacho' },
            ].map((item, i, arr) => (
              <Link key={i} to={item.to} style={{
                textDecoration: 'none', flex: '0 0 180px', display: 'flex', flexDirection: 'column',
                alignItems: 'center', gap: '10px', padding: '28px 16px',
                borderRight: i < arr.length - 1 ? '1px solid #f0f0f0' : 'none',
                transition: 'background 0.2s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = '#fffbf0'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <span style={{ fontSize: '40px' }}>{item.icon}</span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#1a1a1a', textAlign: 'center' }}>{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <div style={{ background: '#f5f5f5', padding: '60px 32px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: '28px', fontWeight: 900, color: '#1a1a1a', marginBottom: '28px', textAlign: 'center' }}>
            Sistema completo para tu pollada 🐔
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            {[
              { icon: '📋', title: 'Crear Actividad', desc: 'Registra tu pollada con nombre, fecha y total de platos.', color: '#e74c3c', to: '/actividad' },
              { icon: '👥', title: 'Distribuidores', desc: 'Asigna cupos y controla ventas en tiempo real.', color: '#e67e22', to: '/distribuidores' },
              { icon: '🎫', title: 'Venta con QR', desc: 'Genera tickets con código QR y clave de confirmación.', color: '#f39c12', to: '/ventas' },
              { icon: '📱', title: 'Confirmación', desc: 'Valida pedidos con clave de 6 dígitos.', color: '#27ae60', to: '/confirmacion' },
              { icon: '📦', title: 'Despacho Ágil', desc: 'Llama al cliente y marca el pedido como entregado.', color: '#2980b9', to: '/despacho' },
            ].map((item, i) => (
              <Link key={i} to={item.to} style={{ textDecoration: 'none' }}>
                <div style={{ background: '#fff', borderRadius: '10px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', borderTop: `4px solid ${item.color}`, cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s', height: '100%' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }}
                >
                  <div style={{ fontSize: '32px', marginBottom: '10px' }}>{item.icon}</div>
                  <div style={{ fontWeight: 800, fontSize: '15px', color: '#1a1a1a', marginBottom: '6px' }}>{item.title}</div>
                  <div style={{ fontSize: '13px', color: '#888', lineHeight: 1.6 }}>{item.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PageWrapper({ title, subtitle, children }) {
  return (
    <div>
      <div style={{ background: 'linear-gradient(135deg, #1a1a1a, #2d1810)', padding: '36px 32px 60px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <h1 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '34px', fontWeight: 900, color: '#fff', marginBottom: '8px' }}>{title}</h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>{subtitle}</p>
        </div>
      </div>
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 32px 60px', marginTop: '-32px', position: 'relative', zIndex: 1 }}>
        {children}
      </div>
    </div>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <BrowserRouter>
      <div style={{ fontFamily: '"Nunito", "Segoe UI", sans-serif', minHeight: '100vh', background: '#f5f5f5', display: 'flex', flexDirection: 'column' }}>
        <Navbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
        <div style={{ paddingTop: '64px', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/actividad" element={<PageWrapper title="📋 Actividad" subtitle="Crea y gestiona tus actividades de pollada"><Modulo1 /></PageWrapper>} />
              <Route path="/distribuidores" element={<PageWrapper title="👥 Distribuidores" subtitle="Asigna y controla tus distribuidores"><Modulo2 /></PageWrapper>} />
              <Route path="/ventas" element={<PageWrapper title="🎫 Ventas" subtitle="Vende tickets y genera códigos QR"><Modulo3 /></PageWrapper>} />
              <Route path="/confirmacion" element={<PageWrapper title="📱 Confirmación" subtitle="Valida pedidos con clave de confirmación"><Modulo4 /></PageWrapper>} />
              <Route path="/despacho" element={<PageWrapper title="📦 Despacho" subtitle="Gestiona la entrega de pedidos"><Modulo5 /></PageWrapper>} />
            </Routes>
          </div>
        </div>
        <footer style={{ background: '#1a1a1a', color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '24px', fontSize: '13px', flexShrink: 0 }}>
          🐔 POLLADA QR — Sistema de Gestión © 2025
        </footer>
      </div>
    </BrowserRouter>
  );
}