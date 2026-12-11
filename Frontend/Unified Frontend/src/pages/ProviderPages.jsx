import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CalendarCheck, Clock3, CheckCircle2, Wallet, ArrowUpRight, Eye, Check, X, MapPin, Phone, Mail, BriefcaseBusiness, Save, UserRound, RefreshCw } from 'lucide-react';
import {
  createProviderProfile, getProviderProfile, updateProviderProfile, getProviderBookings,
  updateBookingStatus, getServices
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageHeading, StatCard, StatusBadge, SearchBox, EmptyState, TableShell, Panel, PrimaryButton, SelectFilter } from '../components/UI';
import { LoadingState, ErrorMessage, SuccessMessage } from '../components/Feedback';

const displayDate = value => value ? new Date(value).toLocaleDateString() : '—';
const personName = value => value?.name || 'Customer';
const serviceName = value => value?.name || 'Service';
const idOf = value => value?._id || value?.id || value || '';
const lower = value => String(value || '').toLowerCase();

function useRemote(load, deps = []) {
  const [data,setData] = useState(null);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const reload = useCallback(async () => {
    setLoading(true); setError('');
    try { setData(await load()); }
    catch (e) { setError(e.message || 'Unable to load data'); }
    finally { setLoading(false); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(()=>{ reload(); },[reload]);
  return {data,loading,error,reload,setData};
}

export function ProviderDashboard() {
  const navigate=useNavigate();
  const bookingsState=useRemote(async()=> (await getProviderBookings()).bookings || []);
  const profileState=useRemote(async()=> (await getProviderProfile()).provider);
  const bookings=bookingsState.data || [];
  const counts={
    total:bookings.length,
    pending:bookings.filter(b=>lower(b.status)==='pending').length,
    accepted:bookings.filter(b=>lower(b.status)==='accepted').length,
    completed:bookings.filter(b=>lower(b.status)==='completed').length
  };
  const name=profileState.data?.userId?.name || 'Provider';
  return <>
    <div className="welcome-banner"><div><span className="welcome-tag">PROVIDER OVERVIEW</span><h2>Welcome back, {name.split(' ')[0]} 👋</h2><p>Here is your latest booking activity.</p></div><div className="welcome-art"><div className="art-circle"/><BriefcaseBusiness size={56}/></div></div>
    <ErrorMessage message={bookingsState.error || (profileState.error && profileState.error.includes('not found') ? 'Create your provider profile to start receiving bookings.' : profileState.error)} onRetry={()=>{bookingsState.reload();profileState.reload();}}/>
    <div className="stats-grid"><StatCard label="Total requests" value={bookingsState.loading?'—':counts.total} change="All received bookings" icon={CalendarCheck}/><StatCard label="Pending requests" value={bookingsState.loading?'—':counts.pending} change="Awaiting your response" icon={Clock3} tone="orange"/><StatCard label="Accepted bookings" value={bookingsState.loading?'—':counts.accepted} change="Work in progress" icon={CheckCircle2} tone="green"/><StatCard label="Completed bookings" value={bookingsState.loading?'—':counts.completed} change="Successfully delivered" icon={Wallet} tone="purple"/></div>
    <Panel title="Recent booking requests" subtitle="Latest bookings received" action={<button className="text-link" onClick={()=>navigate('/provider/requests')}>View all <ArrowUpRight size={15}/></button>}>
      {bookingsState.loading?<LoadingState label="Loading bookings..."/>:bookings.length?<TableShell><thead><tr><th>Customer</th><th>Service</th><th>Date & time</th><th>Status</th><th/></tr></thead><tbody>{bookings.slice(0,5).map(b=><tr key={b._id}><td><strong>{personName(b.customerId)}</strong><small>{b._id}</small></td><td>{serviceName(b.serviceId)}</td><td>{displayDate(b.date)}<small>{b.time}</small></td><td><StatusBadge status={b.status}/></td><td><button className="icon-btn" onClick={()=>navigate(`/provider/booking/${b._id}`)} aria-label="View booking"><Eye size={17}/></button></td></tr>)}</tbody></TableShell>:<EmptyState title="No bookings yet" description="New customer requests will appear here."/>}
    </Panel>
    <div className="quick-actions"><button onClick={()=>navigate('/provider/requests')}><span className="quick-icon"><CalendarCheck/></span><span><strong>Review requests</strong><small>Respond to customer bookings</small></span><ArrowUpRight/></button><button onClick={()=>navigate('/provider/services')}><span className="quick-icon"><BriefcaseBusiness/></span><span><strong>Manage services</strong><small>Update services on your profile</small></span><ArrowUpRight/></button><button onClick={()=>navigate('/provider/profile/edit')}><span className="quick-icon"><UserRound/></span><span><strong>Update profile</strong><small>Keep your business information current</small></span><ArrowUpRight/></button></div>
  </>;
}

export function ProviderProfile() {
  const state=useRemote(async()=> (await getProviderProfile()).provider);
  const p=state.data; const u=p?.userId || {};
  return <><PageHeading eyebrow="YOUR ACCOUNT" title="Provider profile" description="Your professional details and verification status." action={<PrimaryButton onClick={()=>location.href='/provider/profile/edit'}><Save size={16}/> Edit profile</PrimaryButton>}/>
    {state.loading?<LoadingState/>:<ErrorMessage message={state.error}/>}
    {p&&<div className="profile-layout"><section className="panel profile-main"><div className="profile-cover"/><div className="profile-identity"><div className="profile-avatar">{(u.name||'P').split(' ').map(x=>x[0]).slice(0,2).join('')}</div><div><h2>{u.name || 'Provider'}</h2><p>{(p.services||[]).map(s=>s.name).filter(Boolean).join(', ') || 'No services selected'} · {p.experience} years experience</p></div><StatusBadge status={p.verified?'Verified':'Pending verification'}/></div><div className="profile-section"><h3>About</h3><p>{p.description}</p></div><div className="profile-section"><h3>Service information</h3><div className="detail-grid"><Detail icon={BriefcaseBusiness} label="Services" value={(p.services||[]).map(s=>s.name).join(', ') || 'No services selected'}/><Detail icon={Clock3} label="Experience" value={`${p.experience} years`}/><Detail icon={MapPin} label="Service location" value={p.location}/><Detail icon={Wallet} label="Starting price" value={`₹${p.price}`}/></div></div></section><section className="panel contact-panel"><h3>Contact information</h3><Detail icon={Mail} label="Email address" value={u.email}/><Detail icon={Phone} label="Phone number" value={u.phone}/></section></div>}
  </>;
}
function Detail({icon:Icon,label,value}) {return <div className="detail-item"><span className="detail-icon"><Icon size={17}/></span><div><small>{label}</small><strong>{value || '—'}</strong></div></div>;}

export function EditProviderProfile() {
  const navigate=useNavigate();
  const profileState=useRemote(async()=>{try{return (await getProviderProfile()).provider;}catch(e){if(e.status===404)return null;throw e;}});
  const servicesState=useRemote(async()=> (await getServices()).services || []);
  const [form,setForm]=useState({experience:'',description:'',location:'',price:'',services:[]});
  const [saving,setSaving]=useState(false); const [error,setError]=useState(''); const [success,setSuccess]=useState('');
  useEffect(()=>{if(profileState.data){const p=profileState.data;setForm({experience:String(p.experience??''),description:p.description||'',location:p.location||'',price:String(p.price??''),services:(p.services||[]).map(idOf)});}},[profileState.data]);
  const change=e=>setForm(prev=>({...prev,[e.target.name]:e.target.value}));
  const toggleService=id=>setForm(prev=>({...prev,services:prev.services.includes(id)?prev.services.filter(x=>x!==id):[...prev.services,id]}));
  const submit=async e=>{e.preventDefault();setSaving(true);setError('');setSuccess('');try{
    const payload={experience:Number(form.experience),description:form.description.trim(),location:form.location.trim(),price:Number(form.price),services:form.services};
    if(!Number.isFinite(payload.experience)||!Number.isFinite(payload.price))throw new Error('Experience and price must be valid numbers.');
    if(profileState.data) await updateProviderProfile(payload); else await createProviderProfile(payload);
    setSuccess('Provider profile saved successfully.'); await profileState.reload();
  }catch(err){setError(err.message);}finally{setSaving(false);}};
  if(profileState.loading||servicesState.loading)return <LoadingState label="Loading profile form..."/>;
  return <><PageHeading eyebrow="ACCOUNT SETTINGS" title={profileState.data?'Edit provider profile':'Create provider profile'} description="Update your professional details and services."/>
    <ErrorMessage message={profileState.error || servicesState.error}/>
    <form className="panel form-panel" onSubmit={submit}><div className="form-section"><h3>Professional information</h3><p>All fields below match the backend provider profile schema.</p><div className="form-grid"><Field label="Experience (years)" name="experience" type="number" min="0" value={form.experience} onChange={change} required/><Field label="Service location" name="location" value={form.location} onChange={change} required/><Field label="Starting price (₹)" name="price" type="number" min="0" value={form.price} onChange={change} required/><div className="field full"><label>Description</label><textarea name="description" value={form.description} onChange={change} rows="4" required/></div><div className="field full"><label>Services offered</label><div className="service-check-grid">{(servicesState.data||[]).map(s=><label className="service-check" key={s._id}><input type="checkbox" checked={form.services.includes(s._id)} onChange={()=>toggleService(s._id)}/><span>{s.name} <small>{s.category}</small></span></label>)}</div></div></div></div><div className="info-note">Your name, email and phone are managed by your user account. The provider profile API does not accept contact-field updates.</div><ErrorMessage message={error}/><SuccessMessage message={success}/><div className="form-actions"><PrimaryButton variant="secondary" onClick={()=>navigate('/provider/profile')}>Cancel</PrimaryButton><PrimaryButton type="submit" disabled={saving}><Save size={16}/>{saving?'Saving...':'Save profile'}</PrimaryButton></div></form>
  </>;
}
function Field({label,name,value,onChange,type='text',min,required}) {return <div className="field"><label htmlFor={name}>{label}</label><input id={name} name={name} type={type} min={min} required={required} value={value} onChange={onChange}/></div>;}

export function MyServices() {
  const state=useRemote(async()=> (await getProviderProfile()).provider);
  const services=state.data?.services || [];
  return <><PageHeading eyebrow="YOUR BUSINESS" title="My services" description="Services linked to your provider profile." action={<PrimaryButton onClick={()=>location.href='/provider/profile/edit'}>Update services</PrimaryButton>}/>
    {state.loading?<LoadingState/>:<ErrorMessage message={state.error}/>}
    {!state.loading&&!state.error&&(services.length?<Panel title="Services offered" subtitle={`${services.length} linked services`}><TableShell><thead><tr><th>Service</th><th>Category</th><th>Description</th></tr></thead><tbody>{services.map(s=><tr key={s._id}><td><strong>{s.name}</strong></td><td>{s.category}</td><td>{s.description}</td></tr>)}</tbody></TableShell></Panel>:<EmptyState title="No services selected" description="Edit your provider profile and select the services you offer."/>)}
  </>;
}

export function BookingRequests() {
  const state=useRemote(async()=> (await getProviderBookings()).bookings || []);
  const [query,setQuery]=useState(''); const [filter,setFilter]=useState('All'); const [busy,setBusy]=useState('');
  const [error,setError]=useState(''); const [success,setSuccess]=useState('');
  const navigate=useNavigate();
  const rows=(state.data||[]).filter(b=>(filter==='All'||b.status===filter.toLowerCase())&&`${personName(b.customerId)} ${serviceName(b.serviceId)} ${b._id}`.toLowerCase().includes(query.toLowerCase()));
  const changeStatus=async(id,status)=>{setBusy(id);setError('');setSuccess('');try{await updateBookingStatus(id,status);setSuccess(`Booking ${status} successfully.`);await state.reload();}catch(e){setError(e.message);}finally{setBusy('');}};
  return <><PageHeading eyebrow="BOOKING MANAGEMENT" title="Booking requests" description="Review incoming requests and respond to customers."/>
    <ErrorMessage message={state.error || error} onRetry={state.reload}/><SuccessMessage message={success}/>
    <Panel title="Incoming bookings" subtitle="Booking information from the backend" action={<span className="count-chip">{rows.length} bookings</span>}>
      <div className="table-toolbar"><SearchBox value={query} onChange={setQuery} placeholder="Search customer or service"/><SelectFilter value={filter} onChange={setFilter} options={['All','pending','accepted','rejected','completed','cancelled']}/></div>
      {state.loading?<LoadingState/>:rows.length?<TableShell><thead><tr><th>Customer</th><th>Service & schedule</th><th>Address</th><th>Status</th><th>Actions</th></tr></thead><tbody>{rows.map(b=><tr key={b._id}><td><strong>{personName(b.customerId)}</strong><small>{b.customerId?.email}</small></td><td><strong>{serviceName(b.serviceId)}</strong><small>{displayDate(b.date)} · {b.time}</small></td><td>{b.address}</td><td><StatusBadge status={b.status}/></td><td><div className="row-actions"><button className="icon-btn" title="View details" onClick={()=>navigate(`/provider/booking/${b._id}`)}><Eye size={16}/></button>{b.status==='pending'&&<><button className="action-icon accept" disabled={busy===b._id} title="Accept booking" onClick={()=>changeStatus(b._id,'accepted')}><Check size={16}/></button><button className="action-icon reject" disabled={busy===b._id} title="Reject booking" onClick={()=>changeStatus(b._id,'rejected')}><X size={16}/></button></>}</div></td></tr>)}</tbody></TableShell>:<EmptyState title="No bookings found" description="New customer requests will appear here."/>}
    </Panel>
  </>;
}

export function BookingDetails() {
  const {id}=useParams(); const navigate=useNavigate();
  const state=useRemote(async()=>{const rows=(await getProviderBookings()).bookings||[];return rows.find(b=>b._id===id)||null;},[id]);
  const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const [success,setSuccess]=useState('');
  const booking=state.data;
  const changeStatus=async status=>{setBusy(true);setError('');setSuccess('');try{await updateBookingStatus(id,status);setSuccess(`Booking ${status} successfully.`);await state.reload();}catch(e){setError(e.message);}finally{setBusy(false);}};
  return <><PageHeading eyebrow="BOOKING INFORMATION" title="Booking details" description="Review the customer request and current status." action={<PrimaryButton variant="secondary" onClick={()=>navigate('/provider/requests')}>Back to requests</PrimaryButton>}/>
    {state.loading?<LoadingState/>:<ErrorMessage message={state.error || (!booking?'Booking not found.': '')} onRetry={state.reload}/>}
    {booking&&<><div className="detail-layout"><Panel title="Customer request" subtitle={booking._id}><div className="booking-detail-grid"><Detail icon={UserRound} label="Customer" value={personName(booking.customerId)}/><Detail icon={BriefcaseBusiness} label="Service" value={serviceName(booking.serviceId)}/><Detail icon={CalendarCheck} label="Date" value={displayDate(booking.date)}/><Detail icon={Clock3} label="Time" value={booking.time}/><Detail icon={MapPin} label="Address" value={booking.address}/><Detail icon={Mail} label="Customer email" value={booking.customerId?.email}/></div><div className="profile-section"><h3>Customer description</h3><p>{booking.description || 'No additional description provided.'}</p></div></Panel><Panel title="Booking status"><div className="status-large"><StatusBadge status={booking.status}/><span>Current backend status</span></div>{booking.status==='pending'&&<div className="stack-actions"><PrimaryButton disabled={busy} onClick={()=>changeStatus('accepted')}><Check size={16}/> Accept request</PrimaryButton><PrimaryButton disabled={busy} variant="danger" onClick={()=>changeStatus('rejected')}><X size={16}/> Reject request</PrimaryButton></div>}{booking.status==='accepted'&&<div className="stack-actions"><PrimaryButton disabled={busy} onClick={()=>changeStatus('completed')}><CheckCircle2 size={16}/> Mark as completed</PrimaryButton></div>}{error&&<ErrorMessage message={error}/>}<SuccessMessage message={success}/></Panel></div></>}
  </>;
}

export function BookingHistory() {
  const state=useRemote(async()=> (await getProviderBookings()).bookings || []);
  const [filter,setFilter]=useState('All'); const [query,setQuery]=useState('');
  const rows=(state.data||[]).filter(b=>b.status!=='pending'&&(filter==='All'||b.status===filter.toLowerCase())&&`${personName(b.customerId)} ${serviceName(b.serviceId)}`.toLowerCase().includes(query.toLowerCase()));
  return <><PageHeading eyebrow="PAST ACTIVITY" title="Booking history" description="Accepted, rejected, completed and cancelled bookings."/><ErrorMessage message={state.error} onRetry={state.reload}/><Panel title="Booking history" subtitle="Records returned by the provider bookings API"><div className="table-toolbar"><SearchBox value={query} onChange={setQuery} placeholder="Search booking history"/><SelectFilter value={filter} onChange={setFilter} options={['All','accepted','rejected','completed','cancelled']}/></div>{state.loading?<LoadingState/>:rows.length?<TableShell><thead><tr><th>Booking</th><th>Customer</th><th>Service</th><th>Date</th><th>Status</th></tr></thead><tbody>{rows.map(b=><tr key={b._id}><td><strong>{b._id}</strong></td><td>{personName(b.customerId)}</td><td>{serviceName(b.serviceId)}</td><td>{displayDate(b.date)}</td><td><StatusBadge status={b.status}/></td></tr>)}</tbody></TableShell>:<EmptyState/>}</Panel></>;
}
