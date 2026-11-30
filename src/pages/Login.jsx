import { useState } from 'react';
import { ArrowLeft, LockKeyhole, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getError } from '../api';
import Brand from '../components/Brand';

export default function Login() {
  const [email, setEmail] = useState('admin@aura.hn');
  const [password, setPassword] = useState('Belleza2026!');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault(); setLoading(true); setError('');
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('salon_admin_token', data.token);
      localStorage.setItem('salon_admin_user', JSON.stringify(data.admin));
      navigate('/admin', { replace: true });
    } catch (err) { setError(getError(err, 'No fue posible iniciar sesión.')); }
    finally { setLoading(false); }
  };

  return <div className="flex min-h-screen items-center justify-center bg-[#f1e7e2] px-5 py-10">
    <div className="grid w-full max-w-4xl overflow-hidden rounded-[28px] bg-white shadow-soft md:grid-cols-2">
      <div className="relative hidden min-h-[560px] flex-col justify-between overflow-hidden bg-[#493531] p-10 text-white md:flex"><div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10"/><div className="absolute -bottom-16 -left-16 h-72 w-72 rounded-full bg-[#95656a]/30 blur-2xl"/><div className="relative"><Brand name="Aura Beauty Studio" inverse/></div><div className="relative"><Sparkles className="mb-5 text-[#e6b6b1]" size={30}/><h1 className="font-display text-4xl leading-tight">Tu negocio, organizado en un solo lugar.</h1><p className="mt-4 text-sm leading-6 text-white/60">Administra pedidos, citas, productos y servicios desde tu panel de control.</p></div><div className="relative text-[10px] text-white/40">PANEL ADMINISTRATIVO · MVP ACADÉMICO</div></div>
      <div className="flex flex-col justify-center p-7 sm:p-12"><Link to="/" className="mb-10 inline-flex items-center gap-2 self-start text-xs font-bold text-muted hover:text-rose"><ArrowLeft size={14}/> Volver al sitio</Link><div className="mb-8"><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blush text-rose"><LockKeyhole size={22}/></div><h2 className="font-display text-3xl font-semibold">Bienvenido</h2><p className="mt-2 text-sm text-muted">Ingresa tus credenciales para acceder al panel.</p></div>
        <form onSubmit={submit} className="space-y-5"><label className="block"><span className="field-label">Correo electrónico</span><input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username"/></label><label className="block"><span className="field-label">Contraseña</span><input className="field" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password"/></label>{error && <div className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</div>}<button disabled={loading} className="btn-primary w-full py-3">{loading ? 'Ingresando...' : 'Iniciar sesión'}</button></form>
        <div className="mt-8 rounded-2xl border border-line bg-cream p-4"><div className="text-[10px] font-bold uppercase tracking-wider text-muted">Credenciales de demostración</div><div className="mt-2 text-xs"><span className="text-muted">Usuario:</span> admin@aura.hn</div><div className="mt-1 text-xs"><span className="text-muted">Contraseña:</span> Belleza2026!</div><p className="mt-2 text-[10px] leading-4 text-muted">Cámbialas antes de utilizar el sistema fuera de un entorno académico.</p></div>
      </div>
    </div>
  </div>;
}
