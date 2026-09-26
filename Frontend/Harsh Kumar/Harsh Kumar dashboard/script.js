
const initialBookings=[
{id:1,customer:"Amit Sharma",service:"Plumbing",date:"28 Sep 2026",time:"10:00 AM",address:"Civil Lines",status:"pending"},
{id:2,customer:"Neha Verma",service:"Electrical Repair",date:"29 Sep 2026",time:"2:00 PM",address:"Shankar Nagar",status:"accepted"},
{id:3,customer:"Ravi Singh",service:"Painting",date:"30 Sep 2026",time:"11:30 AM",address:"Telibandha",status:"completed"},
{id:4,customer:"Priya Jain",service:"Plumbing",date:"01 Oct 2026",time:"4:00 PM",address:"Devendra Nagar",status:"pending"}];
const initialUsers=[
{id:1,name:"Rahul",role:"Customer",status:"Active"},{id:2,name:"Amit",role:"Provider",status:"Active"},
{id:3,name:"Raj",role:"Provider",status:"Blocked"},{id:4,name:"Priya",role:"Customer",status:"Active"}];
const initialProviders=[
{id:1,name:"Amit Kumar",service:"Plumbing",verified:true},{id:2,name:"Raj Verma",service:"Electrical",verified:false},{id:3,name:"Suresh Yadav",service:"Painting",verified:true}];
let bookings=JSON.parse(localStorage.getItem("ls_bookings")||"null")||initialBookings;
let users=JSON.parse(localStorage.getItem("ls_users")||"null")||initialUsers;
let providers=JSON.parse(localStorage.getItem("ls_providers")||"null")||initialProviders;
let services=JSON.parse(localStorage.getItem("ls_services")||"null")||["Plumbing","Electrical Repair","Painting","Cleaning","AC Repair"];
let role="provider", page="dashboard";

function save(){localStorage.setItem("ls_bookings",JSON.stringify(bookings));localStorage.setItem("ls_users",JSON.stringify(users));localStorage.setItem("ls_providers",JSON.stringify(providers));localStorage.setItem("ls_services",JSON.stringify(services))}
function badge(s){return `<span class="badge ${s.toLowerCase()}">${s[0].toUpperCase()+s.slice(1)}</span>`}
function bookingCard(b,actions=true){return `<div class="booking"><div class="booking-top"><div class="service">W</div><div><h4>${b.service}</h4><div class="customer">${b.customer} · ${b.address}</div></div>${badge(b.status)}</div><div class="meta"><span>◷ ${b.date} · ${b.time}</span><span>⌂ ${b.address}</span></div>${actions&&b.status==="pending"?`<div class="actions"><button class="success" onclick="bookingAction(${b.id},'accepted')">✓ Accept</button><button class="danger" onclick="bookingAction(${b.id},'rejected')">✕ Reject</button></div>`:""}</div>`}
function bookingAction(id,status){bookings=bookings.map(b=>b.id===id?{...b,status}:b);save();render()}
function setRole(r){role=r;page=r==="provider"?"dashboard":"admin";document.getElementById("providerMode").className=r==="provider"?"on":"";document.getElementById("adminMode").className=r==="admin"?"on":"";renderNav();render()}
function go(p){page=p;renderNav();render();document.getElementById("sidebar").classList.remove("open")}
function renderNav(){const nav=document.getElementById("nav");document.getElementById("sideTitle").textContent=role.toUpperCase();let items=role==="provider"?[
["dashboard","▦","Dashboard"],["bookings","▣","My Bookings"]]:[
["admin","▣","Admin Dashboard"],["users","●","Users"],["providers","✓","Providers"],["services","W","Services"],["all","▣","All Bookings"]];
nav.innerHTML=items.map(x=>`<button class="${page===x[0]?"active":""}" onclick="go('${x[0]}')">${x[1]} ${x[2]}</button>`).join("")}
function stat(label,val){return `<div class="stat"><div class="stat-icon">●</div><div><small>${label}</small><strong>${val}</strong></div></div>`}
function render()
{
const titleMap={
    dashboard:"Provider Dashboard",bookings:"My Bookings",admin:"Admin Dashboard",users:"Users",providers:"Providers",services:"Services",all:"All Bookings"
};

document.getElementById("title").textContent=titleMap[page];
const a=document.getElementById("app");
if(page==="dashboard") renderProviderDashboard(a);
else if(page==="bookings") renderBookings(a);
else if(page==="admin") renderAdmin(a);
else if(page==="users") renderUsers(a);
else if(page==="providers") renderProviders(a);
else if(page==="services") renderServices(a);
else renderAll(a);

}
function renderProviderDashboard(a){
let p=bookings.filter(b=>b.status==="pending").length,ac=bookings.filter(b=>b.status==="accepted").length,c=bookings.filter(b=>b.status==="completed").length;
let recent=bookings.find(b=>b.status==="pending")||bookings[0];
a.innerHTML=`<div class="welcome"><div><span class="tag">PROVIDER PORTAL</span><h2>Welcome, Rahul 👋</h2><p>Here's what is happening with your service business today.</p></div><button class="btn primary" onclick="go('bookings')">View Bookings</button></div>
<div class="stats">${stat("Pending Requests",p)}${stat("Accepted Jobs",ac)}${stat("Completed Jobs",c)}${stat("Total Bookings",bookings.length)}</div>
<div class="grid"><div class="card"><div class="card-head"><div><h3>Recent Booking</h3><p class="muted">Latest customer request</p></div><button class="btn light" onclick="go('bookings')">View all</button></div>${bookingCard(recent,true)}</div>
<div class="card"><div class="card-head"><div><h3>Quick Overview</h3><p class="muted">Current service activity</p></div></div><div class="overview"><div><span>Pending requests</span><b>${p}</b></div><div><span>Accepted jobs</span><b>${ac}</b></div><div><span>Completed jobs</span><b>${c}</b></div></div></div></div>`}
function renderBookings(a){a.innerHTML=`<div class="intro"><span class="tag">BOOKING ACTIONS</span><h2>Manage Booking Requests</h2><p>Accept or reject new customer requests. Changes are saved in your browser.</p></div><div class="list">${bookings.map(b=>bookingCard(b,true)).join("")}</div>`}
function renderAdmin(a){a.innerHTML=`<div class="welcome"><div><span class="tag">ADMIN PORTAL</span><h2>Admin Dashboard</h2><p>Monitor users, providers, services and bookings.</p></div><span class="badge active">● System operational</span></div>
<div class="stats">${stat("Users",users.length)}${stat("Providers",providers.length)}${stat("Services",services.length)}${stat("Bookings",bookings.length)}</div>
<div class="grid"><div class="card"><div class="card-head"><div><h3>Recent Users</h3><p class="muted">Account status overview</p></div><button class="btn light" onclick="go('users')">Manage</button></div>${userTable(users)}</div>
<div class="card"><div class="card-head"><div><h3>Provider Verification</h3><p class="muted">Latest provider accounts</p></div><button class="btn light" onclick="go('providers')">Manage</button></div>${providers.map(p=>`<div class="overview"><div><span>${p.name} · ${p.service}</span>${badge(p.verified?"verified":"pending")}</div></div>`).join("")}</div></div>`}
function userTable(list){return `<table><thead><tr><th>User</th><th>Role</th><th>Status</th><th>Action</th></tr></thead><tbody>${list.map(u=>`<tr><td><div class="user"><div class="avatar">${u.name.slice(0,2).toUpperCase()}</div>${u.name}</div></td><td>${u.role}</td><td>${badge(u.status)}</td><td><button class="btn light" onclick="toggleUser(${u.id})">${u.status==="Blocked"?"Unblock":"Block"}</button></td></tr>`).join("")}</tbody></table>`}
function renderUsers(a){a.innerHTML=`<div class="intro"><span class="tag">ADMIN MANAGEMENT</span><h2>Users</h2><p>View, block and unblock accounts.</p></div><div class="card">${userTable(users)}</div>`}
function toggleUser(id){users=users.map(u=>u.id===id?{...u,status:u.status==="Blocked"?"Active":"Blocked"}:u);save();render()}
function renderProviders(a){a.innerHTML=`<div class="intro"><span class="tag">ADMIN MANAGEMENT</span><h2>Providers</h2><p>Verify service providers before they receive bookings.</p></div><div class="providers">${providers.map(p=>`<div class="provider"><div class="provider-top"><div class="avatar">${p.name.slice(0,2).toUpperCase()}</div>${badge(p.verified?"verified":"pending")}</div><h3>${p.name}</h3><p>${p.service} provider</p><button class="btn ${p.verified?"danger":"success"}" onclick="verify(${p.id})">${p.verified?"Remove Verification":"Verify Provider"}</button></div>`).join("")}</div>`}
function verify(id){providers=providers.map(p=>p.id===id?{...p,verified:!p.verified}:p);save();render()}
function renderServices(a){a.innerHTML=`<div class="intro"><span class="tag">ADMIN MANAGEMENT</span><h2>Services</h2><p>Add or delete categories customers can book.</p></div><div class="card"><div class="add"><input id="newService" placeholder="e.g. Appliance Repair" onkeydown="if(event.key==='Enter')addService()"><button class="btn primary" onclick="addService()">+ Add Service</button></div><div class="service-list">${services.map((s,i)=>`<div class="service-row"><b>${s}</b><button class="btn danger" onclick="deleteService(${i})">Delete</button></div>`).join("")}</div></div>`}
function addService(){let x=document.getElementById("newService").value.trim();if(x&&!services.includes(x)){services.push(x);save();render()}}
function deleteService(i){services.splice(i,1);save();render()}
function renderAll(a){a.innerHTML=`<div class="intro"><span class="tag">ADMIN MANAGEMENT</span><h2>All Bookings</h2><p>View every booking and its current status.</p></div><div class="list">${bookings.map(b=>bookingCard(b,false)).join("")}</div>`}
function toggleMenu()
{
    document.getElementById("sidebar").classList.toggle("open")
}

renderNav();
render();
