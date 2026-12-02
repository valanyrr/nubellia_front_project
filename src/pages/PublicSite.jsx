import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, CalendarDays, Check, Clock3, Instagram, Menu, Minus, Package, Plus, Search, ShoppingBag, Sparkles, Truck, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { getError } from '../api';
import Brand from '../components/Brand';
import Notice from '../components/Notice';

const money = (value) => `L. ${Number(value || 0).toLocaleString('es-HN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const localDate = () => { const now = new Date(); const offset = now.getTimezoneOffset(); return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10); };
// const productIcon = (category = '') => /maquillaje/i.test(category) ? '💄' : /tratamiento/i.test(category) ? '🧴' : /cabello/i.test(category) ? '🫧' : '✨';
const productIcon = (category = '') => '✨';
const appointmentStatusLabels = { pending: 'Pendiente de confirmación', confirmed: 'Confirmada', completed: 'Atendida', cancelled: 'Cancelada' };
const appointmentStatusDescriptions = {
  pending: 'Tu solicitud fue recibida. El salón todavía debe confirmar la disponibilidad del horario.',
  confirmed: '¡Tu cita está confirmada! El salón te espera en la fecha y hora indicadas.',
  completed: 'Esta cita ya fue atendida. ¡Gracias por visitar el salón!',
  cancelled: 'Esta cita fue cancelada. Comunícate con el salón si necesitas coordinar otra fecha.',
};
const formatAppointmentDate = (value) => {
  if (!value) return '';
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  return new Intl.DateTimeFormat('es-HN', { dateStyle: 'long' }).format(new Date(year, month - 1, day));
};

export default function PublicSite() {
  const [catalog, setCatalog] = useState({ products: [], services: [] });
  const [settings, setSettings] = useState({ salon_name: 'Nubellia Studio', delivery_fee: '80', delivery_coverage: 'Consulta cobertura de entrega.' });
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [notice, setNotice] = useState(null);
  const [orderResult, setOrderResult] = useState(null);
  const [appointmentResult, setAppointmentResult] = useState(null);
  const [trackingReference, setTrackingReference] = useState('');
  const [trackingResult, setTrackingResult] = useState(null);
  const [trackingError, setTrackingError] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [orderForm, setOrderForm] = useState({ name: '', phone: '', email: '', address: '', city: '', note: '' });
  const [appointmentForm, setAppointmentForm] = useState({ name: '', phone: '', email: '', serviceId: '', date: '', time: '', notes: '' });

  useEffect(() => {
    Promise.all([api.get('/public/catalog'), api.get('/public/settings')])
      .then(([catalogResponse, settingsResponse]) => {
        setCatalog(catalogResponse.data);
        setSettings((current) => ({ ...current, ...settingsResponse.data }));
      })
      .catch((error) => setNotice({ type: 'error', message: getError(error, 'No se pudo cargar el catálogo.') }))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => ['Todos', ...new Set(catalog.products.map((p) => p.category).filter(Boolean))], [catalog.products]);
  const filteredProducts = selectedCategory === 'Todos' ? catalog.products : catalog.products.filter((p) => p.category === selectedCategory);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const deliveryFee = Number(settings.delivery_fee || 0);

  const addToCart = (product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) return current.map((item) => item.id === product.id ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) } : item);
      return [...current, { ...product, quantity: 1 }];
    });
    setShowCart(true);
  };
  const changeQuantity = (id, change) => setCart((current) => current.map((item) => item.id === id ? { ...item, quantity: Math.max(1, Math.min(item.quantity + change, item.stock)) } : item));
  const removeItem = (id) => setCart((current) => current.filter((item) => item.id !== id));
  const updateOrder = (event) => setOrderForm({ ...orderForm, [event.target.name]: event.target.value });
  const updateAppointment = (event) => setAppointmentForm({ ...appointmentForm, [event.target.name]: event.target.value });

  const submitOrder = async (event) => {
    event.preventDefault(); setSaving(true); setNotice(null);
    try {
      const response = await api.post('/public/orders', { ...orderForm, items: cart.map((item) => ({ productId: item.id, quantity: item.quantity })) });
      setOrderResult(response.data.order); setCart([]); setCheckout(false); setShowCart(false);
      setOrderForm({ name: '', phone: '', email: '', address: '', city: '', note: '' });
    } catch (error) { setNotice({ type: 'error', message: getError(error) }); }
    finally { setSaving(false); }
  };

  const submitAppointment = async (event) => {
    event.preventDefault(); setSaving(true); setNotice(null);
    try {
      const response = await api.post('/public/appointments', appointmentForm);
      setAppointmentResult(response.data.appointment);
      setAppointmentForm({ name: '', phone: '', email: '', serviceId: '', date: '', time: '', notes: '' });
    } catch (error) { setNotice({ type: 'error', message: getError(error) }); }
    finally { setSaving(false); }
  };

  const lookupAppointment = async (event) => {
    event.preventDefault();
    const reference = trackingReference.trim().toUpperCase();
    if (!reference) return;
    setTrackingLoading(true);
    setTrackingError('');
    setTrackingResult(null);
    try {
      const response = await api.get(`/public/appointments/${encodeURIComponent(reference)}`);
      setTrackingResult(response.data.appointment);
    } catch (error) {
      setTrackingError(getError(error, 'No se pudo consultar la cita. Intenta nuevamente.'));
    } finally {
      setTrackingLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      <div className="bg-[#3e302d] px-4 py-2 text-center text-[10px] font-semibold tracking-[.13em] text-white/90 sm:text-xs">TU MOMENTO DE BELLEZA COMIENZA AQUÍ · ATENCIÓN PERSONALIZADA</div>
      <header className="sticky top-0 z-30 border-b border-line/70 bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#inicio"><Brand name={settings.salon_name} /></a>
          <nav className="hidden items-center gap-8 text-xs font-semibold text-muted md:flex">
            <a className="hover:text-rose" href="#catalogo">Productos</a><a className="hover:text-rose" href="#servicios">Servicios</a><a className="hover:text-rose" href="#citas">Reservar cita</a><a className="hover:text-rose" href="#consultar-cita">Consultar cita</a><a className="hover:text-rose" href="#contacto">Contacto</a>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowCart(true)} className="relative flex h-10 items-center gap-2 rounded-full border border-line bg-white px-3 text-xs font-bold"><ShoppingBag size={16}/><span className="hidden sm:inline">Mi pedido</span>{cartCount > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-rose px-1 text-[10px] text-white">{cartCount}</span>}</button>
            <button className="rounded-full border border-line p-2 md:hidden" onClick={() => document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' })} aria-label="Ir al catálogo"><Menu size={18}/></button>
          </div>
        </div>
      </header>

      <main>
        <section id="inicio" className="relative overflow-hidden">
          <div className="absolute -right-24 -top-32 h-[480px] w-[480px] rounded-full bg-[#f1dfdb] blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:py-24 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-28">
            <div className="max-w-2xl">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#e7d3cd] bg-white/70 px-4 py-2 text-[10px] font-bold uppercase tracking-[.18em] text-rose"><Sparkles size={13}/> Belleza que se siente</div>
              <h1 className="font-display text-5xl font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">Un espacio para <span className="italic text-rose">consentirte</span> como mereces.</h1>
              <p className="mt-6 max-w-lg text-sm leading-7 text-muted sm:text-base">Descubre productos, encuentra tu próximo servicio favorito y reserva tu momento especial. Todo desde un solo lugar.</p>
              <div className="mt-9 flex flex-wrap gap-3"><a className="btn-primary" href="#catalogo">Explorar catálogo <ArrowRight size={15}/></a><a className="btn-outline" href="#citas">Reservar una cita <CalendarDays size={15}/></a><a className="btn-outline" href="#consultar-cita">Consultar mi cita <Search size={15}/></a></div>
              <div className="mt-12 flex items-center gap-7 border-t border-line pt-6">
                <div><div className="font-display text-2xl">24/7</div><div className="mt-1 text-[10px] text-muted">Solicitudes en línea</div></div><div className="h-9 w-px bg-line"/><div><div className="font-display text-2xl">100%</div><div className="mt-1 text-[10px] text-muted">Atención personalizada</div></div><div className="h-9 w-px bg-line"/><div><div className="font-display text-2xl">L.</div><div className="mt-1 text-[10px] text-muted">Precios claros</div></div>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[520px]">
              <div className="absolute -left-5 top-12 h-32 w-32 rounded-full border border-[#dcbdb7]"/><div className="absolute -bottom-4 -right-4 h-40 w-40 rounded-full bg-[#e8d0ca]"/>
              <div className="relative overflow-hidden rounded-[46%_46%_22px_22px] bg-[#e9d7d0] p-5 shadow-soft">
                <div className="flex aspect-[4/4.5] flex-col items-center justify-center rounded-[46%_46%_14px_14px] border border-white/60 bg-gradient-to-br from-[#f7e9e3] via-[#e8cec6] to-[#c59c91] text-center">
                  <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full border border-white/70 bg-white/45 text-5xl shadow-soft">🌸</div>
                  <div className="font-display text-4xl text-[#654b45]">Feel beautiful.</div><div className="mt-2 text-[10px] font-bold uppercase tracking-[.28em] text-[#765b54]">Every single day</div>
                  <div className="mt-8 flex items-center gap-2 rounded-full bg-white/55 px-5 py-2 text-[10px] font-bold text-[#654b45]"><Sparkles size={13}/> Tu belleza, tu esencia</div>
                </div>
              </div>
              <div className="absolute -bottom-5 -left-6 rounded-2xl border border-line bg-white px-4 py-3 shadow-soft"><div className="flex items-center gap-2 text-xs font-bold"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-blush text-rose"><Truck size={16}/></span> Envíos disponibles</div><div className="mt-1 pl-10 text-[10px] text-muted">Consulta nuestra cobertura</div></div>
            </div>
          </div>
        </section>

        <section className="border-y border-line bg-white/70"><div className="mx-auto grid max-w-7xl gap-5 px-5 py-7 sm:grid-cols-3 lg:px-8">
          <div className="flex items-center justify-center gap-3"><Package className="text-rose" size={20}/><div><div className="text-xs font-bold">Catálogo actualizado</div><div className="text-[10px] text-muted">Productos y precios disponibles</div></div></div>
          <div className="flex items-center justify-center gap-3"><CalendarDays className="text-rose" size={20}/><div><div className="text-xs font-bold">Reservas sencillas</div><div className="text-[10px] text-muted">Solicita tu cita en minutos</div></div></div>
          <div className="flex items-center justify-center gap-3"><Truck className="text-rose" size={20}/><div><div className="text-xs font-bold">Envíos transparentes</div><div className="text-[10px] text-muted">Costo indicado antes de confirmar</div></div></div>
        </div></section>

        <section id="catalogo" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 lg:px-8">
          <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><div className="text-[10px] font-bold uppercase tracking-[.22em] text-rose">Nuestra selección</div><h2 className="mt-2 font-display text-4xl">Encuentra tus favoritos</h2><p className="mt-2 text-sm text-muted">Productos seleccionados para acompañar tu rutina.</p></div><div className="flex flex-wrap gap-2">{categories.map((category) => <button key={category} onClick={() => setSelectedCategory(category)} className={`rounded-full px-4 py-2 text-[11px] font-bold transition ${selectedCategory === category ? 'bg-ink text-white' : 'border border-line bg-white text-muted hover:border-rose'}`}>{category}</button>)}</div></div>
          {notice && <div className="mb-5"><Notice notice={notice} onClose={() => setNotice(null)}/></div>}
          {loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[1,2,3,4].map((n) => <div key={n} className="h-72 animate-pulse rounded-3xl bg-blush"/>)}</div> : filteredProducts.length === 0 ? <div className="card py-14 text-center text-sm text-muted">Aún no hay productos publicados en esta categoría.</div> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{filteredProducts.map((product, index) => <article className="group overflow-hidden rounded-3xl border border-line bg-white transition hover:-translate-y-1 hover:shadow-soft" key={product.id}>
            <div className={`relative flex h-52 items-center justify-center overflow-hidden ${['bg-[#f4e8e3]','bg-[#eee9e2]','bg-[#e9e9e2]','bg-[#f1e4e5]'][index % 4]}`}>
              {product.image_url ? <img src={product.image_url} alt={product.name} className="h-full w-full object-cover"/> : <div className="flex h-32 w-32 items-center justify-center rounded-full border border-white/80 bg-white/55 text-6xl shadow-soft transition group-hover:scale-105">{productIcon(product.category)}</div>}
              <span className="absolute left-4 top-4 rounded-full bg-white/80 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-muted">{product.category}</span>
            </div>
            <div className="p-5"><div className="min-h-[44px]"><h3 className="font-display text-lg font-semibold">{product.name}</h3><p className="mt-1 line-clamp-2 text-[11px] leading-5 text-muted">{product.description}</p></div><div className="mt-4 flex items-end justify-between"><div><div className="font-display text-xl font-semibold">{money(product.price)}</div><div className="mt-1 text-[10px] text-muted">{product.tone_model || `${product.stock} disponibles`}</div></div><button onClick={() => addToCart(product)} className="flex h-10 w-10 items-center justify-center rounded-full bg-blush text-rose transition hover:bg-rose hover:text-white" aria-label={`Agregar ${product.name}`}><Plus size={18}/></button></div></div>
          </article>)}</div>}
        </section>

        <section id="servicios" className="scroll-mt-24 bg-[#f1e7e2] py-20"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="mx-auto mb-10 max-w-xl text-center"><div className="text-[10px] font-bold uppercase tracking-[.22em] text-rose">Experiencias para ti</div><h2 className="mt-2 font-display text-4xl">Nuestros servicios</h2><p className="mt-3 text-sm leading-6 text-muted">Regálate un espacio para renovar tu estilo y cuidar de ti.</p></div>
          {catalog.services.length === 0 ? <p className="text-center text-sm text-muted">Pronto publicaremos nuestros servicios.</p> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{catalog.services.map((service, index) => <div key={service.id} className="rounded-3xl border border-white/80 bg-white/75 p-6"><div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blush text-rose">{[<Sparkles size={21}/>,<Package size={21}/>,<Clock3 size={21}/>,<CalendarDays size={21}/>][index % 4]}</div><h3 className="font-display text-xl font-semibold">{service.name}</h3><p className="mt-2 min-h-[48px] text-xs leading-5 text-muted">{service.description}</p><div className="mt-5 flex items-center justify-between border-t border-line pt-4"><span className="font-display text-lg font-semibold">{money(service.price)}</span><span className="text-[10px] text-muted">{service.duration_minutes} min</span></div><a href="#citas" onClick={() => setAppointmentForm((f) => ({ ...f, serviceId: String(service.id) }))} className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-rose">Solicitar cita <ArrowRight size={14}/></a></div>)}</div>}
        </div></section>

        <section id="citas" className="mx-auto grid max-w-7xl scroll-mt-24 gap-12 px-5 py-20 lg:grid-cols-[.8fr_1.2fr] lg:px-8">
          <div className="pt-3"><div className="text-[10px] font-bold uppercase tracking-[.22em] text-rose">Agenda tu momento</div><h2 className="mt-2 font-display text-4xl leading-tight">Tu próxima cita está a unos clics.</h2><p className="mt-4 text-sm leading-7 text-muted">Cuéntanos qué servicio deseas y cuándo te gustaría visitarnos. Recibiremos tu solicitud y confirmaremos la disponibilidad del horario.</p><div className="mt-8 space-y-4"><div className="flex items-center gap-3 text-xs text-muted"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blush text-rose"><Check size={17}/></span> Selecciona el servicio que deseas</div><div className="flex items-center gap-3 text-xs text-muted"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blush text-rose"><Check size={17}/></span> Elige fecha y hora de preferencia</div><div className="flex items-center gap-3 text-xs text-muted"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blush text-rose"><Check size={17}/></span> Recibe tu número de solicitud</div></div>
            {appointmentResult && <div className="mt-8 rounded-2xl border border-green-200 bg-green-50 p-5 text-sm text-green-800"><div className="font-bold">¡Solicitud recibida!</div><div className="mt-1">Tu referencia es <strong>{appointmentResult.reference}</strong>.</div><div className="mt-1 text-xs">La cita queda pendiente de confirmación por parte del salón.</div><button type="button" className="mt-3 block text-xs font-bold underline" onClick={() => { setTrackingReference(appointmentResult.reference); setTrackingResult(null); setTrackingError(''); document.getElementById('consultar-cita')?.scrollIntoView({ behavior: 'smooth' }); }}>Consultar estado de mi cita</button><button className="mt-2 text-xs font-bold underline" onClick={() => setAppointmentResult(null)}>Cerrar</button></div>}
          </div>
          <form onSubmit={submitAppointment} className="card p-6 sm:p-8"><div className="mb-6 flex items-center justify-between"><div><h3 className="font-display text-2xl font-semibold">Solicitar reservación</h3><p className="mt-1 text-xs text-muted">Los campos marcados son obligatorios.</p></div><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blush text-rose"><CalendarDays/></div></div>
            <div className="grid gap-4 sm:grid-cols-2"><label><span className="field-label">Nombre completo *</span><input className="field" name="name" value={appointmentForm.name} onChange={updateAppointment} required maxLength="160" placeholder="Tu nombre"/></label><label><span className="field-label">Teléfono *</span><input className="field" name="phone" value={appointmentForm.phone} onChange={updateAppointment} required maxLength="30" placeholder="9999-9999"/></label><label className="sm:col-span-2"><span className="field-label">Correo electrónico</span><input className="field" type="email" name="email" value={appointmentForm.email} onChange={updateAppointment} placeholder="correo@ejemplo.com"/></label><label className="sm:col-span-2"><span className="field-label">Servicio *</span><select className="field" name="serviceId" value={appointmentForm.serviceId} onChange={updateAppointment} required><option value="">Selecciona un servicio</option>{catalog.services.map((service) => <option key={service.id} value={service.id}>{service.name} · {money(service.price)}</option>)}</select></label><label><span className="field-label">Fecha preferida *</span><input className="field" type="date" name="date" min={localDate()} value={appointmentForm.date} onChange={updateAppointment} required/></label><label><span className="field-label">Hora preferida *</span><input className="field" type="time" name="time" value={appointmentForm.time} onChange={updateAppointment} required/></label><label className="sm:col-span-2"><span className="field-label">Notas adicionales</span><textarea className="field min-h-20 resize-y" name="notes" value={appointmentForm.notes} onChange={updateAppointment} placeholder="Cuéntanos algún detalle que debamos saber..."/></label></div>
            <button disabled={saving || !catalog.services.length} className="btn-primary mt-6 w-full">{saving ? 'Enviando solicitud...' : 'Solicitar mi cita'} <ArrowRight size={15}/></button><p className="mt-3 text-center text-[10px] text-muted">La reservación se confirma cuando el salón verifica la disponibilidad.</p>
          </form>
        </section>

        <section id="consultar-cita" className="scroll-mt-24 border-y border-line bg-white py-20">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:px-8">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[.22em] text-rose">Seguimiento de reservaciones</div>
              <h2 className="mt-2 font-display text-4xl leading-tight">Consulta el estado de tu cita.</h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-muted">Ingresa el número de referencia que recibiste al solicitar tu reservación para conocer si está pendiente, confirmada, atendida o cancelada.</p>
              <form onSubmit={lookupAppointment} className="mt-7 max-w-lg">
                <label htmlFor="appointment-reference" className="field-label">Número de referencia</label>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                  <input id="appointment-reference" className="field uppercase tracking-wider" value={trackingReference} onChange={(event) => { setTrackingReference(event.target.value.toUpperCase()); setTrackingResult(null); setTrackingError(''); }} placeholder="CIT-261130-A1B2C3" maxLength={17} pattern="CIT-[0-9]{6}-[A-Fa-f0-9]{6}" title="Formato esperado: CIT-YYMMDD-ABC123" required />
                  <button type="submit" disabled={trackingLoading || !trackingReference.trim()} className="btn-primary shrink-0"><Search size={15}/>{trackingLoading ? 'Consultando...' : 'Consultar cita'}</button>
                </div>
                {trackingError && <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-700" role="alert">{trackingError}</p>}
              </form>
            </div>
            <div className="min-h-56">
              {trackingResult ? <div className="card p-6 sm:p-8" aria-live="polite">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-[10px] font-bold uppercase tracking-[.18em] text-muted">Estado de la reservación</div>
                  <span className={`status ${trackingResult.status === 'pending' ? 'status-pending' : trackingResult.status === 'confirmed' ? 'status-ok' : trackingResult.status === 'completed' ? 'status-info' : 'status-muted'}`}>{appointmentStatusLabels[trackingResult.status] || trackingResult.status}</span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-semibold">{appointmentStatusLabels[trackingResult.status] || 'Estado actualizado'}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{appointmentStatusDescriptions[trackingResult.status] || 'Consulta con el salón para obtener más información.'}</p>
                <div className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
                  <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">Referencia</div><div className="mt-1 text-sm font-bold">{trackingResult.reference}</div></div>
                  <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">Servicio</div><div className="mt-1 text-sm font-bold">{trackingResult.service_name}</div></div>
                  <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">Fecha</div><div className="mt-1 text-sm font-bold">{formatAppointmentDate(trackingResult.appointment_date)}</div></div>
                  <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">Hora</div><div className="mt-1 text-sm font-bold">{trackingResult.appointment_time}</div></div>
                </div>
              </div> : <div className="flex min-h-56 flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-cream/60 px-6 py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blush text-rose"><CalendarDays size={22}/></div>
                <div className="mt-4 font-display text-xl">Tu cita, siempre a la vista.</div>
                <p className="mt-2 max-w-sm text-xs leading-5 text-muted">Aquí aparecerán los detalles y el estado de tu reservación cuando ingreses tu referencia.</p>
              </div>}
            </div>
          </div>
        </section>

        <section id="contacto" className="bg-[#3e302d] px-5 py-14 text-white"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-center"><div><Brand name={settings.salon_name} inverse/><p className="mt-5 max-w-md text-xs leading-6 text-white/65">Un espacio dedicado a realzar tu belleza y hacerte sentir especial. Estamos aquí para ayudarte a elegir lo que necesitas.</p></div><div className="grid gap-5 text-xs sm:grid-cols-2"><div><div className="font-bold">Envíos</div><p className="mt-2 max-w-xs leading-5 text-white/65">{settings.delivery_coverage}</p><p className="mt-2 text-white/80">Costo base: {money(deliveryFee)}</p></div><div><div className="font-bold">Atención</div><p className="mt-2 leading-5 text-white/65">Puedes enviar solicitudes de compra y reservación en cualquier momento.</p><Link className="mt-2 inline-block text-white underline underline-offset-4" to="/admin/login">Acceso administrativo</Link><a className="mt-2 block text-white underline underline-offset-4" href="#consultar-cita">Consultar estado de una cita</a></div></div></div><div className="mx-auto mt-10 max-w-7xl border-t border-white/15 pt-5 text-[10px] text-white/45">© {new Date().getFullYear()} {settings.salon_name}. Proyecto académico MVP.</div></section>
      </main>

      {showCart && <div className="fixed inset-0 z-50 flex justify-end bg-black/35" onMouseDown={(e) => { if (e.target === e.currentTarget) { setShowCart(false); setCheckout(false); } }}><aside className="flex h-full w-full max-w-lg flex-col bg-cream shadow-2xl"><div className="flex items-center justify-between border-b border-line px-6 py-5"><div><div className="font-display text-2xl font-semibold">{checkout ? 'Finalizar pedido' : 'Tu pedido'}</div><div className="mt-1 text-[11px] text-muted">{checkout ? 'Datos para coordinar la entrega' : `${cartCount} artículo(s) seleccionados`}</div></div><button className="rounded-full p-2 hover:bg-blush" onClick={() => { setShowCart(false); setCheckout(false); }} aria-label="Cerrar"><X/></button></div>
          {orderResult ? <div className="flex flex-1 flex-col items-center justify-center px-8 text-center"><div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-700"><Check size={30}/></div><h3 className="mt-5 font-display text-3xl">¡Pedido recibido!</h3><p className="mt-2 text-sm text-muted">Tu solicitud quedó registrada correctamente.</p><div className="mt-6 w-full rounded-2xl border border-line bg-white p-5 text-left"><div className="text-[10px] font-bold uppercase tracking-wider text-muted">Número de referencia</div><div className="mt-1 text-xl font-bold">{orderResult.reference}</div><div className="mt-4 space-y-2 border-t border-line pt-3 text-xs"><div className="flex justify-between"><span className="text-muted">Productos</span><strong>{money(orderResult.subtotal)}</strong></div><div className="flex justify-between"><span className="text-muted">Envío</span><strong>{money(orderResult.delivery_fee)}</strong></div><div className="flex justify-between text-sm"><span className="font-bold">Total estimado</span><strong>{money(orderResult.total)}</strong></div></div></div><p className="mt-4 text-xs leading-5 text-muted">El salón se comunicará contigo para confirmar el pedido, disponibilidad y método de pago.</p><button className="btn-primary mt-6 w-full" onClick={() => { setOrderResult(null); setShowCart(false); }}>Continuar navegando</button></div> : checkout ? <form onSubmit={submitOrder} className="flex flex-1 flex-col overflow-y-auto p-6"><button type="button" onClick={() => setCheckout(false)} className="mb-5 self-start text-xs font-bold text-rose">← Volver al pedido</button><div className="grid gap-4"><label><span className="field-label">Nombre completo *</span><input className="field" name="name" value={orderForm.name} onChange={updateOrder} required maxLength="160"/></label><label><span className="field-label">Teléfono *</span><input className="field" name="phone" value={orderForm.phone} onChange={updateOrder} required maxLength="30"/></label><label><span className="field-label">Correo electrónico</span><input className="field" type="email" name="email" value={orderForm.email} onChange={updateOrder}/></label><label><span className="field-label">Dirección de entrega *</span><textarea className="field min-h-20" name="address" value={orderForm.address} onChange={updateOrder} required placeholder="Colonia, calle, punto de referencia..."/></label><label><span className="field-label">Ciudad / municipio *</span><input className="field" name="city" value={orderForm.city} onChange={updateOrder} required/></label><label><span className="field-label">Notas del pedido</span><textarea className="field min-h-16" name="note" value={orderForm.note} onChange={updateOrder} placeholder="Indicaciones adicionales (opcional)"/></label></div><div className="mt-6 rounded-2xl border border-line bg-white p-4"><div className="flex justify-between text-xs"><span className="text-muted">Subtotal</span><strong>{money(subtotal)}</strong></div><div className="mt-2 flex justify-between text-xs"><span className="text-muted">Costo de envío</span><strong>{money(deliveryFee)}</strong></div><div className="mt-3 flex justify-between border-t border-line pt-3"><span className="font-bold">Total estimado</span><strong className="font-display text-xl">{money(subtotal + deliveryFee)}</strong></div><p className="mt-2 text-[10px] leading-4 text-muted">{settings.delivery_coverage} El envío se muestra por separado.</p></div><button disabled={saving} className="btn-primary mt-5 w-full">{saving ? 'Registrando...' : 'Enviar solicitud de compra'} <ArrowRight size={15}/></button></form> : <><div className="flex-1 overflow-y-auto p-6">{cart.length === 0 ? <div className="flex h-full flex-col items-center justify-center text-center"><div className="flex h-16 w-16 items-center justify-center rounded-full bg-blush text-rose"><ShoppingBag size={26}/></div><p className="mt-4 font-display text-2xl">Tu pedido está vacío</p><p className="mt-2 text-xs text-muted">Agrega productos del catálogo para comenzar.</p><button className="btn-outline mt-5" onClick={() => setShowCart(false)}>Explorar productos</button></div> : <div className="space-y-4">{cart.map((item) => <div key={item.id} className="flex gap-4 rounded-2xl border border-line bg-white p-4"><div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-blush text-3xl">{productIcon(item.category)}</div><div className="min-w-0 flex-1"><div className="font-display text-base font-semibold">{item.name}</div><div className="mt-1 text-xs text-muted">{money(item.price)}</div><div className="mt-3 flex items-center gap-3"><button onClick={() => changeQuantity(item.id,-1)} className="rounded-full border border-line p-1" aria-label="Disminuir"><Minus size={12}/></button><span className="text-xs font-bold">{item.quantity}</span><button onClick={() => changeQuantity(item.id,1)} disabled={item.quantity >= item.stock} className="rounded-full border border-line p-1" aria-label="Aumentar"><Plus size={12}/></button><button onClick={() => removeItem(item.id)} className="ml-auto text-[10px] font-bold text-rose">Eliminar</button></div></div><div className="text-right text-xs font-bold">{money(item.price * item.quantity)}</div></div>)}</div>}</div>{cart.length > 0 && <div className="border-t border-line bg-white p-6"><div className="flex justify-between text-xs"><span className="text-muted">Subtotal</span><strong>{money(subtotal)}</strong></div><div className="mt-2 flex justify-between text-xs"><span className="text-muted">Envío</span><strong>{money(deliveryFee)}</strong></div><div className="mt-3 flex justify-between border-t border-line pt-3"><span className="font-bold">Total estimado</span><strong className="font-display text-2xl">{money(subtotal + deliveryFee)}</strong></div><button className="btn-primary mt-5 w-full" onClick={() => setCheckout(true)}>Continuar con la compra <ArrowRight size={15}/></button></div>}</>}
        </aside></div>}
    </div>
  );
}
