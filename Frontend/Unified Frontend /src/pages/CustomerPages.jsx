import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CalendarDays, MapPin, Star, Search, ArrowRight } from 'lucide-react';
import { getServices,getService,getServiceProviders,createBooking,getMyBookings,cancelBooking,submitReview,getProviderReviews } from '../services/api';
import { PageHeading,Panel,PrimaryButton,SearchBox,StatusBadge,TableShell,EmptyState } from '../components/UI';
import { LoadingState,ErrorMessage,SuccessMessage } from '../components/Feedback';

const dateText=value=>value?new Date(value).toLocaleDateString():'—';
function useLoad(loader,deps=[]) {
 const [data,setData]=useState(null);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 const run=async()=>{setLoading(true);setError('');try{setData(await loader());}catch(e){setError(e.message);}finally{setLoading(false);}};
 useEffect(()=>{run();},deps);
 return {data,loading,error,reload:run,setData};
}

export function CustomerServices() {
 const state=useLoad(async()=> (await getServices()).services||[]);
 const [query,setQuery]=useState('');const navigate=useNavigate();
 const services=(state.data||[]).filter(s=>`${s.name} ${s.category} ${s.description}`.toLowerCase().includes(query.toLowerCase()));
 return <><PageHeading eyebrow="DISCOVER LOCAL PROFESSIONALS" title="Find a service" description="Choose a service to see verified professionals near you."/><ErrorMessage message={state.error} onRetry={state.reload}/><div className="customer-search"><SearchBox value={query} onChange={setQuery} placeholder="Search plumbing, electrical, cleaning..."/></div>{state.loading?<LoadingState/>:services.length?<div className="service-card-grid">{services.map(s=><button className="service-card" key={s._id} onClick={()=>navigate(`/customer/services/${s._id}`)}><div className="service-card-icon"><Search size={20}/></div><span className="service-category">{s.category}</span><h3>{s.name}</h3><p>{s.description}</p><span className="service-card-link">View providers <ArrowRight size={15}/></span></button>)}</div>:<EmptyState title="No services available" description="Services will appear here when the administrator adds them."/>}</>;
}

export function CustomerServiceProviders() {
 const {id}=useParams();const navigate=useNavigate();
 const service=useLoad(async()=> (await getService(id)).service,[id]);
 const providers=useLoad(async()=> (await getServiceProviders(id)).providers||[],[id]);
 return <><PageHeading eyebrow="SERVICE DETAILS" title={service.data?.name||'Available providers'} description={service.data?.description||'Choose a verified provider for this service.'}/><ErrorMessage message={service.error||providers.error} onRetry={()=>{service.reload();providers.reload();}}/>
 {providers.loading?<LoadingState/>:providers.data?.length?<div className="provider-card-grid">{providers.data.map(p=><ProviderCard key={p._id} provider={p} serviceId={id} onBook={()=>navigate(`/customer/book/${p._id}/${id}`)}/>)}</div>:!providers.error&&<EmptyState title="No verified providers yet" description="There are currently no verified providers offering this service."/>}
 </>;
}
function ProviderCard({provider,serviceId,onBook}) {
 const [rating,setRating]=useState(null);
 useEffect(()=>{getProviderReviews(provider._id).then(setRating).catch(()=>{});},[provider._id]);
 return <article className="panel provider-card"><div className="provider-card-top"><div className="profile-avatar">{(provider.userId?.name||'P').split(' ').map(x=>x[0]).slice(0,2).join('')}</div><div><h3>{provider.userId?.name||'Local provider'}</h3><p>{provider.experience} years experience</p></div><StatusBadge status={provider.verified?'Verified':'Pending'}/></div><p>{provider.description}</p><div className="provider-meta"><span><MapPin size={14}/>{provider.location}</span><span><Star size={14}/>{rating?.averageRating??'—'} ({rating?.totalReviews??0})</span><strong>₹{provider.price}</strong></div>{rating?.reviews?.length>0&&<div className="provider-reviews"><strong>Recent customer reviews</strong>{rating.reviews.slice(0,2).map(review=><div className="provider-review" key={review._id}><span>{review.customerId?.name||'Customer'} · {review.rating}/5</span><p>{review.comment||'No written comment.'}</p></div>)}</div>}<PrimaryButton onClick={onBook}>Book this provider</PrimaryButton></article>;
}

export function CustomerBookService() {
 const {providerId,serviceId}=useParams();const navigate=useNavigate();
 const [provider,setProvider]=useState(null);const [service,setService]=useState(null);const [loading,setLoading]=useState(true);
 const [form,setForm]=useState({date:'',time:'',address:'',description:''});const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [success,setSuccess]=useState('');
 useEffect(()=>{let active=true;Promise.all([getService(serviceId),getServiceProviders(serviceId)]).then(([s,p])=>{if(active){setService(s.service);setProvider((p.providers||[]).find(x=>x._id===providerId)||null);}}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false};},[providerId,serviceId]);
 const submit=async e=>{e.preventDefault();setBusy(true);setError('');setSuccess('');try{await createBooking({providerId,serviceId,date:form.date,time:form.time,address:form.address,description:form.description});setSuccess('Booking request submitted.');setTimeout(()=>navigate('/customer/bookings'),700);}catch(e){setError(e.message);}finally{setBusy(false);}};
 if(loading)return <LoadingState/>;
 if(!provider)return <ErrorMessage message={error||'This provider is not available for the selected service.'}/>;
 return <><PageHeading eyebrow="BOOK A SERVICE" title={service?.name||'Booking details'} description={`Request a booking with ${provider.userId?.name||'your selected provider'}.`}/><div className="booking-form-layout"><form className="panel form-panel" onSubmit={submit}><div className="form-section"><h3>Appointment details</h3><div className="form-grid"><div className="field"><label>Date</label><input type="date" required min={new Date().toISOString().slice(0,10)} value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div><div className="field"><label>Preferred time</label><input type="time" required value={form.time} onChange={e=>setForm({...form,time:e.target.value})}/></div><div className="field full"><label>Service address</label><textarea required rows="2" value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/></div><div className="field full"><label>Description (optional)</label><textarea rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></div></div></div><ErrorMessage message={error}/><SuccessMessage message={success}/><div className="form-actions"><PrimaryButton variant="secondary" onClick={()=>navigate(-1)}>Back</PrimaryButton><PrimaryButton type="submit" disabled={busy}>{busy?'Submitting...':'Confirm booking'}</PrimaryButton></div></form><Panel title="Selected provider"><div className="provider-summary"><strong>{provider.userId?.name}</strong><p>{provider.description}</p><span>{provider.location}</span><b>₹{provider.price}</b></div></Panel></div></>;
}

export function CustomerBookings() {
 const state=useLoad(async()=> (await getMyBookings()).bookings||[]);
 const [busy,setBusy]=useState('');const [error,setError]=useState('');const [success,setSuccess]=useState('');
 const [review,setReview]=useState(null);const [rating,setRating]=useState(5);const [comment,setComment]=useState('');
 const cancel=async id=>{setBusy(id);setError('');setSuccess('');try{await cancelBooking(id);setSuccess('Booking cancelled.');await state.reload();}catch(e){setError(e.message);}finally{setBusy('');}};
 const sendReview=async e=>{e.preventDefault();setBusy(review._id);setError('');setSuccess('');try{await submitReview({bookingId:review._id,rating:Number(rating),comment});setSuccess('Review submitted successfully.');setReview(null);setComment('');}catch(e){setError(e.message);}finally{setBusy('');}};
 const rows=state.data||[];
 return <><PageHeading eyebrow="YOUR ACTIVITY" title="My bookings" description="Track your service requests and leave reviews after completed work."/><ErrorMessage message={state.error||error} onRetry={state.reload}/><SuccessMessage message={success}/><Panel title="Your bookings" subtitle="Bookings associated with your customer account">{state.loading?<LoadingState/>:rows.length?<TableShell><thead><tr><th>Service</th><th>Provider</th><th>Date & time</th><th>Address</th><th>Status</th><th>Actions</th></tr></thead><tbody>{rows.map(b=><tr key={b._id}><td><strong>{b.serviceId?.name||'Service'}</strong><small>{b._id}</small></td><td>{b.providerId?.userId?.name||'Provider'}</td><td>{dateText(b.date)}<small>{b.time}</small></td><td>{b.address}</td><td><StatusBadge status={b.status}/></td><td><div className="row-actions">{['pending','accepted'].includes(b.status)&&<button className="btn btn-small secondary" disabled={busy===b._id} onClick={()=>cancel(b._id)}>Cancel</button>}{b.status==='completed'&&<button className="btn btn-small" onClick={()=>setReview(b)}>Review</button>}</div></td></tr>)}</tbody></TableShell>:<EmptyState title="No bookings yet" description="Browse services to make your first booking."/>}</Panel>
 {review&&<div className="modal-backdrop"><form className="modal" onSubmit={sendReview}><div className="modal-head"><div><h3>Review your service</h3><p>Share feedback about your completed booking.</p></div><button type="button" className="icon-btn" onClick={()=>setReview(null)}>×</button></div><div className="field"><label>Rating (1–5)</label><select value={rating} onChange={e=>setRating(e.target.value)}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} star{n>1?'s':''}</option>)}</select></div><div className="field"><label>Comment</label><textarea rows="3" value={comment} onChange={e=>setComment(e.target.value)}/></div><ErrorMessage message={error}/><div className="form-actions"><PrimaryButton variant="secondary" onClick={()=>setReview(null)}>Cancel</PrimaryButton><PrimaryButton type="submit" disabled={busy===review._id}>Submit review</PrimaryButton></div></form></div>}
 </>;
}
