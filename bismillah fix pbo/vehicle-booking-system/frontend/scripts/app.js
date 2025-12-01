// Standalone frontend logic (non-module) for Vehicle Booking
// Uses OOP domain models and services from models.js

const API_BASE = 'http://localhost:8000';

// Initialize OOP Services
const authService = new AuthService(API_BASE);
const vehicleService = new VehicleService(API_BASE);
const bookingService = new BookingService(API_BASE);

const vehiclesEl = document.getElementById('vehicles');
const form = document.getElementById('booking-form');
const userNameEl = document.getElementById('user-name');
const vehicleIdEl = document.getElementById('vehicle-id');
const dateEl = document.getElementById('date');
const timeEl = document.getElementById('time');
const msgEl = document.getElementById('booking-msg');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modal-body');
const modalClose = document.getElementById('modal-close');
const modalOk = document.getElementById('modal-ok');
const bookedEl = document.getElementById('booked-vehicles');
const mapContainer = document.getElementById('pickup-map');
const useLocationBtn = document.getElementById('use-location');
const coordsEl = document.getElementById('coords');
const latInput = document.getElementById('lat');
const lngInput = document.getElementById('lng');
const loginForm = document.getElementById('login-form');
const loginUsername = document.getElementById('login-username');
const loginPassword = document.getElementById('login-password');
const roleBadge = document.getElementById('role-badge');
const logoutBtn = document.getElementById('logout-btn');
const adminDashboard = document.getElementById('admin-dashboard');

let vehicles = [];  // Array of Vehicle objects
let selectedId = null;
let bookingsList = [];  // Array of Booking objects
let currentUser = null;  // User object (Customer or Admin)
let adminPollId = null;

// Get remaining elements only after DOM is ready
let adminTableBody, adminFilter, adminWelcome, bookingSection, adminMiniBody;
window.addEventListener('DOMContentLoaded', () => {
  adminTableBody = document.getElementById('admin-bookings-body');
  adminFilter = document.getElementById('admin-filter');
  adminWelcome = document.getElementById('admin-welcome');
  bookingSection = document.getElementById('booking-section');
  adminMiniBody = document.getElementById('admin-mini-body');
  
  // NEW: Add payment method selector handler
  const paymentMethodEl = document.getElementById('payment-method');
  const walletProviderField = document.getElementById('wallet-provider-field');
  if (paymentMethodEl && walletProviderField) {
    paymentMethodEl.addEventListener('change', (e) => {
      if (e.target.value === 'wallet') {
        walletProviderField.style.display = 'block';
      } else {
        walletProviderField.style.display = 'none';
      }
    });
  }
});

function formatPrice(v){ return 'Rp ' + (v||0).toLocaleString('id-ID'); }

// Leaflet map setup (if available)
let map, marker;
function initMap(){
  if (!mapContainer) return;
  // load leaflet script dynamically if not present
  if (typeof L === 'undefined') {
    const s = document.createElement('script');
    s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    s.onload = () => setupLeaflet();
    document.body.appendChild(s);
  } else setupLeaflet();
}
function setupLeaflet(){
  try{
    map = L.map(mapContainer).setView([-6.200000,106.816666], 11); // default Jakarta coords
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
    map.on('click', (e)=>{
      setMarker(e.latlng.lat, e.latlng.lng);
    });
  }catch(err){ console.warn('Leaflet init failed', err); }
}
function setMarker(lat, lng){
  if (!map) return;
  if (marker) marker.setLatLng([lat,lng]);
  else marker = L.marker([lat,lng]).addTo(map);
  map.panTo([lat,lng]);
  latInput.value = String(lat);
  lngInput.value = String(lng);
  coordsEl.textContent = `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`;
}
if (useLocationBtn){
  useLocationBtn.addEventListener('click', ()=>{
    if (!navigator.geolocation) { alert('Geolocation not supported'); return; }
    navigator.geolocation.getCurrentPosition(pos=>{
      setMarker(pos.coords.latitude, pos.coords.longitude);
    }, err=>{ alert('Cannot get location: ' + err.message); });
  });
}

// Ensure the Leaflet map is initialized once 'L' becomes available.
function ensureMapReady(){
  if (typeof L !== 'undefined') {
    if (!map) setupLeaflet();
    return;
  }
  // if L not yet present, poll for a short while
  let checks = 0;
  const iv = setInterval(()=>{
    checks++;
    if (typeof L !== 'undefined') { clearInterval(iv); setupLeaflet(); }
    if (checks > 50) clearInterval(iv); // stop after ~10s
  }, 200);
}

window.fetchVehicles = async function(){
  try {
    // Use VehicleService (OOP approach)
    vehicles = await vehicleService.getVehicles();
  } catch(e){
    console.warn('Vehicle fetch failed, using localStorage/sample', e);
    // Fallback with sample data
    vehicles = [
      new Vehicle('V001', 'Toyota Avanza', 'MPV', 7, 350000),
      new Vehicle('V002', 'Honda Brio', 'Hatchback', 5, 250000),
      new Vehicle('V003', 'Suzuki APV', 'Van', 8, 300000),
      new Vehicle('V004', 'Daihatsu Ayla', 'Compact', 4, 200000)
    ];
  }
  renderVehicles();
}

window.fetchBookings = async function(){
  try {
    // Use BookingService (OOP approach)
    bookingsList = await bookingService.getBookings();
  } catch(e){
    console.warn('Bookings fetch failed, using localStorage fallback', e);
    bookingsList = JSON.parse(localStorage.getItem('bookings') || '[]')
      .map(b => Mapper.toBooking(b))
      .filter(b => b !== null);
  }
  renderBookings();
  // Only show admin bookings list if role is admin
  const adminBookingsList = document.getElementById('admin-bookings-list');
  if (currentUser && currentUser.isAdmin()) {
    renderAdminMini();
    if (adminBookingsList) adminBookingsList.setAttribute('aria-hidden', 'false');
    if (adminBookingsList) adminBookingsList.style.display = '';
  } else {
    if (adminBookingsList) adminBookingsList.setAttribute('aria-hidden', 'true');
    if (adminBookingsList) adminBookingsList.style.display = 'none';
  }
}

function renderBookings(){
  if(!bookedEl) return;
  bookedEl.innerHTML = '';
  
  // Filter bookings based on role using OOP polymorphism
  let displayBookings = [];
  
  if (currentUser && currentUser.isAdmin()) {
    // Admin sees all bookings
    displayBookings = bookingsList;
  } else if (currentUser && currentUser.isCustomer()) {
    // Customer only sees approved bookings
    displayBookings = bookingsList.filter(b => b.isApproved());
  }
  
  if(!displayBookings || displayBookings.length === 0){
    bookedEl.innerHTML = '<p style="color:var(--muted);padding:20px 0">No bookings yet.</p>';
    return;
  }
  
  displayBookings.forEach(b => {
    const item = document.createElement('div');
    item.className = 'vehicle-card';
    
    // Use Booking object methods (Encapsulation)
    const locHtml = (b.getLat() && b.getLng() && b.getLat().trim() && b.getLng().trim())
      ? `Pickup: ${Number(b.getLat()).toFixed(5)}, ${Number(b.getLng()).toFixed(5)}`
      : '-';

    let actionHtml = '';
    if (currentUser && currentUser.isAdmin()) {
      if (b.isPending()) {
        actionHtml = `<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-primary admin-approve" data-id="${b.getId()}" style="flex:1;min-width:80px">Approve</button> <button class="btn btn-danger admin-reject" data-id="${b.getId()}" style="flex:1;min-width:80px">Reject</button></div>`;
      } else if (b.isApproved()) {
        actionHtml = `<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-ghost admin-return" data-id="${b.getId()}" style="flex:1;min-width:100px">Return Vehicle</button></div>`;
      } else {
        actionHtml = `<div style="margin-top:10px;font-weight:600;color:${b.isApproved() ? 'green' : 'crimson'}">${b.getStatus().toUpperCase()}</div>`;
      }
    }

    // NEW: Payment info section
    let paymentHtml = '';
    if (b.getPayment()) {
      const payment = b.getPayment();
      const paymentStatusColor = payment.isCompleted() ? 'green' : (payment.isFailed() ? 'crimson' : '#f97316');
      paymentHtml = `<div style="margin-top:8px;font-size:13px;color:${paymentStatusColor};font-weight:600">💳 ${payment.getPaymentMethod()}</div>`;
    }

    item.innerHTML = `
      <div class="vehicle-media">${(b.getVehicleTitle()||'').split(' ')[0]}</div>
      <div class="vehicle-info">
        <h3>Booking ${b.getId()}</h3>
        <div class="vehicle-meta">${b.getCustomerName()} · ${b.getVehicleTitle()}</div>
        <div style="margin-top:6px; font-size:13px;color:var(--muted)">${b.getVehicleType()} ${b.getVehicleSeats()? '· ' + b.getVehicleSeats() + ' seats' : ''}</div>
        <div style="margin-top:8px; font-size:0.95rem; color:var(--muted)">Date: ${b.getDate()} ${b.getTime()}</div>
        <div style="margin-top:6px; font-size:13px;color:var(--muted)">Pickup: ${locHtml}</div>
        ${b.getVehiclePrice() ? `<div style="margin-top:8px;font-weight:700">${formatPrice(b.getVehiclePrice())}</div>` : ''}
        ${paymentHtml}
        ${actionHtml}
      </div>`;
    bookedEl.appendChild(item);
  });

  // attach admin button handlers
  if (currentUser && currentUser.isAdmin()) {
    document.querySelectorAll('.admin-approve').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = btn.dataset.id;
        await adminDecision(id, 'approve');
      });
    });
    document.querySelectorAll('.admin-reject').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = btn.dataset.id;
        if (!confirm('Reject booking ' + id + '? This will free the vehicle.')) return;
        await adminDecision(id, 'reject');
      });
    });
    document.querySelectorAll('.admin-return').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = btn.dataset.id;
        if (!confirm('Return vehicle from booking ' + id + '? It will move back to available vehicles.')) return;
        await adminReturnVehicle(id);
      });
    });
  }
}

async function adminDecision(bookingId, action) {
  try {
    // Use BookingService method (OOP approach)
    let booking;
    if (action === 'approve') {
      booking = await bookingService.approveBooking(bookingId);
    } else {
      booking = await bookingService.rejectBooking(bookingId);
    }
    
    // Refresh bookings and vehicles
    await window.fetchBookings();
    await window.fetchVehicles();
  } catch (err) {
    alert('Action failed: ' + err.message);
  }
}

async function adminReturnVehicle(bookingId) {
  try {
    // Find the booking
    const booking = bookingsList.find(b => b.getId() === bookingId);
    if (!booking) {
      return;
    }
    
    // Call the return endpoint
    const result = await bookingService.returnVehicle(bookingId);
    
    // Refresh bookings and vehicles silently
    await window.fetchBookings();
    await window.fetchVehicles();
  } catch (err) {
    // Silently fail or just refresh anyway
    await window.fetchBookings();
    await window.fetchVehicles();
  }
}

function showRoleModal(){
  // kept for compatibility; now redirects to login.html if not authenticated
  if (!currentUser) window.location.href = '/login.html'; else window.location.href = '/index.html';
}

function clearSession() {
  currentUser = null;
  roleBadge.textContent = 'Not logged';
}

function updateUIForUser() {
  const roleIcon = document.getElementById('role-icon');
  const roleText = document.getElementById('role-text');
  if (!currentUser) {
    if (roleIcon) roleIcon.textContent = '👤';
    if (roleText) roleText.textContent = 'Not logged';
    document.body.classList.remove('role-admin', 'role-customer');
    if (bookingSection) bookingSection.classList.remove('hidden');
    if (adminDashboard) adminDashboard.classList.add('hidden');
    stopAdminPolling();
    if (logoutBtn) logoutBtn.style.display = 'none';
  } else {
    // Use OOP polymorphism - User object has isAdmin(), isCustomer() methods
    if (currentUser.isAdmin()) {
      if (roleIcon) roleIcon.textContent = '👨‍💼';
      document.body.classList.remove('role-customer');
      document.body.classList.add('role-admin');
    } else if (currentUser.isCustomer()) {
      if (roleIcon) roleIcon.textContent = '👤';
      document.body.classList.remove('role-admin');
      document.body.classList.add('role-customer');
    }
    if (roleText) roleText.textContent = `${currentUser.getName()} (${currentUser.role().toUpperCase()})`;
    if (currentUser.isAdmin()) {
      if (adminDashboard) adminDashboard.classList.remove('hidden');
      if (bookingSection) bookingSection.classList.add('hidden');
      startAdminPolling();
      if (logoutBtn) logoutBtn.style.display = '';
    } else if (currentUser.isCustomer()) {
      if (adminDashboard) adminDashboard.classList.add('hidden');
      if (bookingSection) bookingSection.classList.remove('hidden');
      stopAdminPolling();
      if (logoutBtn) logoutBtn.style.display = '';
    }
  }
  renderBookings();
}

function startAdminPolling(){
  if (adminPollId) return;
  // poll every 2s for new bookings
  adminPollId = setInterval(()=>{ window.fetchBookings().catch(()=>{}); }, 2000);
}

function stopAdminPolling(){
  if (!adminPollId) return; clearInterval(adminPollId); adminPollId = null;
}

function renderVehicles(){
  vehiclesEl.innerHTML = '';
  if(!vehicles || vehicles.length === 0){
    vehiclesEl.innerHTML = '<p style="color:var(--muted);padding:30px 0;text-align:center">No vehicles available currently.</p>';
    return;
  }
  vehicles.forEach(v=>{
    const card = document.createElement('div');
    card.className = 'vehicle-card';
    card.dataset.id = v.getId();
    
    // Hide Select/Book buttons if admin viewing
    const buttonsHtml = (currentUser && currentUser.isAdmin()) 
      ? '' 
      : `<div>
          <button class="btn btn-ghost" data-id="${v.getId()}">Select</button>
          <button class="btn btn-primary" data-id="${v.getId()}">Book</button>
         </div>`;
    
    card.innerHTML = `
      <div class="vehicle-media">${(v.getTitle()||'').split(' ')[0]}</div>
      <div class="vehicle-info">
        <h3>${v.getTitle()}</h3>
        <div class="vehicle-meta">${v.getType()} · ${v.getSeats()} seats</div>
        <div class="card-row" style="margin-top:8px;">
          <div class="vehicle-price" style="font-weight:700">${formatPrice(v.getPrice())}</div>
          ${buttonsHtml}
        </div>
      </div>`;
    
    // Only attach button handlers if they exist
    const selectBtn = card.querySelector('.btn-ghost');
    const bookBtn = card.querySelector('.btn-primary');
    if (selectBtn) selectBtn.addEventListener('click', ()=> window.selectVehicle(v.getId()));
    if (bookBtn) bookBtn.addEventListener('click', ()=> window.quickBook(v.getId()));
    
    vehiclesEl.appendChild(card);
  });
}

window.selectVehicle = function(id){
  selectedId = id;
  vehicleIdEl.value = id;
  msgEl.textContent = `Selected ${id}`;
  msgEl.style.color = '#111';
  document.querySelectorAll('.vehicle-card').forEach(c=>{
    c.style.border = (c.dataset.id === id) ? '2px solid var(--accent)' : '1px solid rgba(15,23,42,0.04)';
  });
}

window.quickBook = function(id){
  selectVehicle(id);
  const today = new Date();
  dateEl.value = today.toISOString().slice(0,10);
  timeEl.value = today.toTimeString().slice(0,5);
  userNameEl.focus();
}

form.addEventListener('submit', async function(e){
  e.preventDefault();
  const name = userNameEl.value.trim();
  const vid = vehicleIdEl.value.trim();
  const date = dateEl.value;
  const time = timeEl.value;
  const paymentMethod = document.getElementById('payment-method')?.value || 'cash'; // NEW
  const walletProvider = document.getElementById('wallet-provider')?.value || 'gopay'; // NEW
  
  if(!name || !vid || !date || !time){
    msgEl.textContent = 'Isi semua field dulu ya.'; msgEl.style.color = 'crimson'; return;
  }
  try {
    // include pickup coordinates if available
    const lat = latInput?.value || '';
    const lng = lngInput?.value || '';
    
    // Use BookingService with payment method (OOP approach)
    const booking = await bookingService.createBooking(name, vid, date, time, lat, lng, paymentMethod, walletProvider);
    
    // Remove vehicle from client-side list after booking
    vehicles = vehicles.filter(v => v.getId() !== vid);
    renderVehicles();
    
    // Show booking confirmation with payment info
    let confirmMsg = `Terima kasih, <b>${name}</b>.<br/>Booking kendaraan <b>${booking.getVehicleTitle()}</b> pada ${date} ${time} tercatat. ID: <b>${booking.getId()}</b>.`;
    if (booking.getPayment()) {
      confirmMsg += `<br><br>💳 Payment: <b>${booking.getPayment().getPaymentMethod()}</b> - Rp ${booking.getPayment().getAmount().toLocaleString('id-ID')}<br>Status: <b>${booking.getPayment().getStatus().toUpperCase()}</b>`;
    }
    modalBody.innerHTML = confirmMsg;
    modal.classList.remove('hidden');
    form.reset(); selectedId = null; vehicleIdEl.value=''; msgEl.textContent='';
    
    // refresh bookings list from server
    try { await window.fetchBookings(); } catch(_) {}
  } catch(err){
    msgEl.textContent = 'Booking gagal: ' + err.message; msgEl.style.color = 'crimson';
  }
});

modalClose.addEventListener('click', ()=> modal.classList.add('hidden'));
modalOk.addEventListener('click', ()=> modal.classList.add('hidden'));
window.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') modal.classList.add('hidden'); });

// role modal button handlers
// login form handlers (for backward compatibility; actual login is in login.html)
if (loginForm) {
  loginForm.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const username = loginUsername.value.trim();
    const password = loginPassword.value;
    if (!username) return;
    try {
      const res = await fetch(API_BASE + '/api/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.reason || 'Login failed');
      currentUser = data.user;
      updateUIForUser();
    } catch (err) {
      alert('Login failed: ' + err.message);
    }
  });
}

// logout button handler
if (logoutBtn) {
  logoutBtn.addEventListener('click', async ()=>{
    try {
      await authService.logout();
    } catch (e) { console.warn('Logout request failed', e); }
    currentUser = null;
    window.location.href = '/login.html';
  });
}

window.addEventListener('load', ()=> {
  window.fetchVehicles();
  // Check authentication and show UI
  (async ()=>{
    try {
      // Use AuthService (OOP approach)
      currentUser = await authService.getCurrentUser();
    } catch(e){ console.warn('Auth check failed', e); }
    // If not authenticated, redirect to login
    if (!currentUser) { window.location.href = '/login.html'; return; }
    window.fetchBookings();
    ensureMapReady();
    updateUIForUser();
  })();
});

// Admin dashboard rendering
function renderAdminDashboard() {
  if (!adminTableBody) return;
  const filter = adminFilter ? adminFilter.value : 'all';
  adminTableBody.innerHTML = '';
  // Filter using Booking object methods (Encapsulation)
  let rows = bookingsList;
  if (filter !== 'all') {
    rows = bookingsList.filter(b => b.getStatus() === filter);
  }
  rows.forEach(b => {
    const tr = document.createElement('tr');
    const locStr = (b.getLat() && b.getLng()) ? (Number(b.getLat()).toFixed(5) + ', ' + Number(b.getLng()).toFixed(5)) : '-';
    
    // NEW: Payment info
    let paymentStr = '—';
    if (b.getPayment()) {
      const payment = b.getPayment();
      const statusColor = payment.isCompleted() ? 'green' : (payment.isFailed() ? 'crimson' : '#f97316');
      paymentStr = `<span style="color:${statusColor}"><b>${payment.getPaymentMethod()}</b> (${payment.getStatus()})</span>`;
    }
    
    tr.innerHTML = `
      <td style="padding:8px;border-bottom:1px solid #f1f5f9">${b.getId()}</td>
      <td style="padding:8px;border-bottom:1px solid #f1f5f9">${b.getCustomerName()}</td>
      <td style="padding:8px;border-bottom:1px solid #f1f5f9">${b.getVehicleTitle()}</td>
      <td style="padding:8px;border-bottom:1px solid #f1f5f9">${b.getDate()} ${b.getTime()}</td>
      <td style="padding:8px;border-bottom:1px solid #f1f5f9">${locStr}</td>
      <td style="padding:8px;border-bottom:1px solid #f1f5f9">${paymentStr}</td>
      <td style="padding:8px;border-bottom:1px solid #f1f5f9">${b.getStatus().toUpperCase()}</td>
      <td style="padding:8px;border-bottom:1px solid #f1f5f9">${b.isPending() ? `<button class="btn btn-primary admin-approve" data-id="${b.getId()}">Approve</button> <button class="btn btn-danger admin-reject" data-id="${b.getId()}">Reject</button>` : ''}</td>
    `;
    adminTableBody.appendChild(tr);
  });

  // attach handlers
  adminTableBody.querySelectorAll('.admin-approve').forEach(btn => btn.addEventListener('click', async (e)=>{ await adminDecision(btn.dataset.id, 'approve'); }));
  adminTableBody.querySelectorAll('.admin-reject').forEach(btn => btn.addEventListener('click', async (e)=>{ if (!confirm('Reject booking ' + btn.dataset.id + '?')) return; await adminDecision(btn.dataset.id, 'reject'); }));
}

// compact admin mini list (right-side panel) — with payment and action columns
function renderAdminMini(){
  if (!adminMiniBody) return;
  adminMiniBody.innerHTML = '';
  // show recent bookings (all statuses) - using Booking OOP methods
  const rows = bookingsList.slice().reverse(); // newest first
  rows.forEach(b => {
    const tr = document.createElement('tr');
    const pickup = (b.getLat() && b.getLng()) ? (Number(b.getLat()).toFixed(5) + ', ' + Number(b.getLng()).toFixed(5)) : '-';
    const name = b.getCustomerName();
    const vehicle = b.getVehicleTitle();
    const date = b.getDate() || '-';
    const status = b.getStatus().toUpperCase();
    const statusColor = status === 'APPROVED' ? 'green' : (status === 'REJECTED' ? 'crimson' : '#444');
    
    // NEW: Payment info - just method name without status
    let paymentStr = '—';
    if (b.getPayment()) {
      const payment = b.getPayment();
      const paymentColor = payment.isCompleted() ? 'green' : (payment.isFailed() ? 'crimson' : '#f97316');
      paymentStr = `<span style="color:${paymentColor};font-weight:600">${payment.getPaymentMethod()}</span>`;
    }
    
    tr.innerHTML = `
      <td style="padding:8px;border-bottom:1px solid #f1f5f9">${b.getId()}</td>
      <td style="padding:8px;border-bottom:1px solid #f1f5f9">${escapeHtml(name)}</td>
      <td style="padding:8px;border-bottom:1px solid #f1f5f9">${escapeHtml(vehicle)}</td>
      <td style="padding:8px;border-bottom:1px solid #f1f5f9">${date}</td>
      <td style="padding:8px;border-bottom:1px solid #f1f5f9">${pickup}</td>
      <td style="padding:8px;border-bottom:1px solid #f1f5f9">${paymentStr}</td>
      <td style="padding:8px;border-bottom:1px solid #f1f5f9;color:${statusColor};font-weight:600">${status}</td>
    `;
    adminMiniBody.appendChild(tr);
  });
}

function escapeHtml(s){ return (''+s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

if (adminFilter) adminFilter.addEventListener('change', ()=> renderAdminDashboard());

// after fetching bookings we render them; admin dashboard will be rendered too when appropriate
// ensure admin dashboard updates after bookings load
