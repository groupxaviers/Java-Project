const API_URL = 'http://localhost:5000/api';
let currentUser = null;
let currentDestinationId = null;
let currentGroupId = null;
let currentHotelId = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadStoredUser();
    updateAuthUI();
    loadDestinations();
    setupEventListeners();
});

// EVENT LISTENERS
function setupEventListeners() {
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('createGroupForm').addEventListener('submit', handleCreateGroup);
    document.getElementById('bookingForm').addEventListener('submit', handleBooking);
    document.querySelector('.mobile-toggle').addEventListener('click', toggleSidebar);
    document.querySelector('.sidebar-close').addEventListener('click', toggleSidebar);
    document.getElementById('userBtn').addEventListener('click', (e) => {
        e.preventDefault();
        checkAuth('profile');
    });
}

// NAVIGATION
function navigateTo(page) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(p => p.classList.remove('active'));
    document.getElementById(page).classList.add('active');
    window.scrollTo(0, 0);
}

function checkAuth(page) {
    if (!currentUser) {
        showAuthModal('login');
        return;
    }
    if (page === 'createGroup') {
        showCreateGroupModal();
    } else {
        navigateTo(page);
        if (page === 'bookings') loadBookings();
        if (page === 'profile') loadProfile();
    }
}

// SIDEBAR
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('active');
}

// MODALS
function showAuthModal(tab = 'login') {
    switchAuthTab(tab);
    document.getElementById('authModal').classList.add('active');
}

function showCreateGroupModal() {
    document.getElementById('createGroupModal').classList.add('active');
    loadDestinationsForSelect();
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    event.target.classList.add('active');
    document.getElementById(tab + 'Form').classList.add('active');
}

// AUTH FUNCTIONS
async function handleLogin(e) {
    e.preventDefault();
    const form = e.target;
    const email = form.querySelector('input[type="email"]').value;
    const password = form.querySelector('input[type="password"]').value;

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();
        if (data.success) {
            currentUser = data.user;
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            showNotification('Login successful!');
            closeModal('authModal');
            updateAuthUI();
            navigateTo('home');
        } else {
            showNotification(data.error, 'error');
        }
    } catch (err) {
        showNotification('Login failed: ' + err.message, 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const form = e.target;
    const name = form.querySelector('input[type="text"]').value;
    const email = form.querySelector('input[type="email"]').value;
    const phone = form.querySelector('input[type="tel"]').value;
    const password = form.querySelector('input[type="password"]').value;

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, phone })
        });

        const data = await response.json();
        if (data.success) {
            currentUser = { email };
            localStorage.setItem('token', data.token);
            showNotification('Registration successful!');
            closeModal('authModal');
            updateAuthUI();
            navigateTo('home');
        } else {
            showNotification(data.error, 'error');
        }
    } catch (err) {
        showNotification('Registration failed: ' + err.message, 'error');
    }
}

// DESTINATIONS
async function loadDestinations() {
    try {
        const response = await fetch(`${API_URL}/destinations`);
        const destinations = await response.json();
        displayDestinations(destinations);
    } catch (err) {
        console.error('Error loading destinations:', err);
    }
}

function displayDestinations(destinations) {
    const container = document.getElementById('destinationsContainer');
    if (destinations.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No destinations available</p></div>';
        return;
    }

    container.innerHTML = destinations.map(dest => `
        <div class="card" onclick="viewDestination(${dest.id})">
            <img src="${dest.image_url}" alt="${dest.name}" class="card-img">
            <div class="card-content">
                <h3 class="card-title">${dest.name}</h3>
                <p>${dest.description}</p>
                <div class="card-price">₹${dest.price_per_person} per person</div>
                <div class="card-rating">⭐ ${dest.duration_days} Days</div>
                <button class="btn btn-primary" style="width: 100%;">View Details</button>
            </div>
        </div>
    `).join('');
}

async function viewDestination(id) {
    currentDestinationId = id;
    try {
        const response = await fetch(`${API_URL}/destinations/${id}`);
        const destination = await response.json();
        
        const detailHtml = `
            <div class="destination-detail">
                <div class="detail-header">
                    <img src="${destination.image_url}" alt="${destination.name}">
                </div>
                <div class="detail-content">
                    <h1 class="detail-title">${destination.name}</h1>
                    <div class="detail-meta">
                        <div class="meta-item">
                            <i class="fas fa-calendar"></i>
                            <span>${destination.duration_days} Days</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-rupee-sign"></i>
                            <span>₹${destination.price_per_person} per person</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-sun"></i>
                            <span>Best: ${destination.best_season}</span>
                        </div>
                    </div>
                    <h3>Description</h3>
                    <p>${destination.description}</p>
                    <h3 style="margin-top: 2rem;">Highlights</h3>
                    <p>${destination.highlights}</p>
                    <div style="margin-top: 2rem; display: flex; gap: 1rem;">
                        <button class="btn btn-primary" onclick="navigateTo('groups')">Join Group</button>
                        <button class="btn btn-secondary" onclick="navigateTo('hotels')">Book Hotel</button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('destDetailContainer').innerHTML = detailHtml;
        navigateTo('destination-detail');
    } catch (err) {
        showNotification('Error loading destination', 'error');
    }
}

// GROUPS
async function loadGroups() {
    try {
        const response = await fetch(`${API_URL}/groups`);
        const groups = await response.json();
        displayGroups(groups);
    } catch (err) {
        console.error('Error loading groups:', err);
    }
}

function displayGroups(groups) {
    const container = document.getElementById('groupsContainer');
    if (groups.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><p>No groups available. Create one!</p></div>';
        return;
    }

    container.innerHTML = groups.map(group => `
        <div class="card" onclick="viewGroup(${group.id})">
            <img src="${group.image_url}" alt="${group.destination_name}" class="card-img">
            <div class="card-content">
                <h3 class="card-title">${group.group_name}</h3>
                <p><strong>${group.destination_name}</strong></p>
                <div class="card-price" style="color: var(--dark);">
                    <i class="fas fa-users"></i> ${group.member_count} members
                </div>
                <div style="display: flex; gap: 0.5rem; margin: 1rem 0;">
                    <span class="status-badge status-${group.status}">${group.status}</span>
                </div>
                <button class="btn btn-primary" style="width: 100%;">View Details</button>
            </div>
        </div>
    `).join('');
}

async function viewGroup(id) {
    currentGroupId = id;
    try {
        const response = await fetch(`${API_URL}/groups/${id}`);
        const group = await response.json();

        const membersHtml = group.members.map(m => `
            <div class="info-item">
                <span><i class="fas fa-user-circle"></i> ${m.name}</span>
                <span style="color: #999;">${m.email}</span>
            </div>
        `).join('');

        const detailHtml = `
            <div class="group-detail">
                <div class="detail-content">
                    <h1 class="detail-title">${group.group_name}</h1>
                    <div class="detail-meta">
                        <div class="meta-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${group.destination_name}</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-users"></i>
                            <span>${group.member_count} Members</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-calendar"></i>
                            <span>${group.start_date} to ${group.end_date}</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-rupee-sign"></i>
                            <span>₹${group.budget} Budget</span>
                        </div>
                    </div>
                    <h3>About Group</h3>
                    <p>${group.description}</p>
                    <h3 style="margin-top: 2rem;">Members (${group.member_count})</h3>
                    ${membersHtml}
                    <div style="margin-top: 2rem;">
                        <button class="btn btn-primary" onclick="joinGroup(${group.id})">
                            <i class="fas fa-sign-in-alt"></i> Join Group
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('groupDetailContainer').innerHTML = detailHtml;
        navigateTo('group-detail');
    } catch (err) {
        showNotification('Error loading group', 'error');
    }
}

async function handleCreateGroup(e) {
    e.preventDefault();
    if (!currentUser) {
        showAuthModal('login');
        return;
    }

    const form = e.target;
    const inputs = form.querySelectorAll('input, select, textarea');
    const data = {
        group_name: inputs[0].value,
        destination_id: inputs[1].value,
        group_size: inputs[2].value,
        start_date: inputs[3].value,
        end_date: inputs[4].value,
        description: inputs[5].value,
        budget: 0
    };

    try {
        const response = await fetch(`${API_URL}/groups`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (result.success) {
            showNotification('Group created successfully!');
            closeModal('createGroupModal');
            form.reset();
            loadGroups();
            navigateTo('groups');
        } else {
            showNotification(result.error, 'error');
        }
    } catch (err) {
        showNotification('Error creating group: ' + err.message, 'error');
    }
}

async function joinGroup(groupId) {
    if (!currentUser) {
        showAuthModal('login');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/groups/${groupId}/join`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });

        const result = await response.json();
        if (result.success) {
            showNotification('Joined group successfully!');
            viewGroup(groupId);
            loadGroups();
        } else {
            showNotification(result.error, 'error');
        }
    } catch (err) {
        showNotification('Error joining group: ' + err.message, 'error');
    }
}

// HOTELS
async function loadHotels() {
    try {
        const response = await fetch(`${API_URL}/hotels`);
        const hotels = await response.json();
        displayHotels(hotels);
    } catch (err) {
        console.error('Error loading hotels:', err);
    }
}

function displayHotels(hotels) {
    const container = document.getElementById('hotelsContainer');
    if (hotels.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No hotels available</p></div>';
        return;
    }

    container.innerHTML = hotels.map(hotel => `
        <div class="card">
            <img src="${hotel.image_url}" alt="${hotel.name}" class="card-img">
            <div class="card-content">
                <h3 class="card-title">${hotel.name}</h3>
                <p>${hotel.description}</p>
                <div class="card-rating">⭐ ${hotel.rating} / 5</div>
                <div class="card-price">₹${hotel.price_per_night} per night</div>
                <p style="font-size: 0.9rem; color: #666;">Amenities: ${hotel.amenities}</p>
                <button class="btn btn-primary" style="width: 100%; margin-top: 1rem;" onclick="bookHotel(${hotel.id})">
                    Book Now
                </button>
            </div>
        </div>
    `).join('');
}

function bookHotel(hotelId) {
    if (!currentUser) {
        showAuthModal('login');
        return;
    }
    currentHotelId = hotelId;
    document.getElementById('bookingModal').classList.add('active');
}

async function handleBooking(e) {
    e.preventDefault();
    const form = e.target;
    const checkIn = form.querySelector('#checkInDate').value;
    const checkOut = form.querySelector('#checkOutDate').value;

    try {
        const response = await fetch(`${API_URL}/bookings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                hotel_id: currentHotelId,
                check_in: checkIn,
                check_out: checkOut,
                total_price: 5000
            })
        });

        const result = await response.json();
        if (result.success) {
            showNotification('Booking confirmed!');
            closeModal('bookingModal');
            form.reset();
        } else {
            showNotification(result.error, 'error');
        }
    } catch (err) {
        showNotification('Error booking: ' + err.message, 'error');
    }
}

// BOOKINGS
async function loadBookings() {
    if (!currentUser) return;
    try {
        const response = await fetch(`${API_URL}/bookings`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });

        const bookings = await response.json();
        displayBookings(bookings);
    } catch (err) {
        console.error('Error loading bookings:', err);
    }
}


function displayBookings(bookings) {
    const container = document.getElementById('bookingsContainer');
    if (bookings.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-suitcase-rolling"></i><p>No bookings yet. Book a hotel now!</p></div>';
        return;
    }

    container.innerHTML = bookings.map(b => `
        <div class="booking-card">
            <h3>${b.hotel_name}</h3>
            <div class="booking-info">
                <div><strong>Destination:</strong> ${b.destination_name}</div>
                <div><strong>Check-in:</strong> ${b.check_in}</div>
                <div><strong>Check-out:</strong> ${b.check_out}</div>
                <div><strong>Total Price:</strong> ₹${b.total_price}</div>
            </div>
            <span class="status-badge status-${b.status}">${b.status.toUpperCase()}</span>
        </div>
    `).join('');
}

// PROFILE
async function loadProfile() {
    if (!currentUser) return;
    const profileHtml = `
        <div class="profile-container">
            <div class="profile-header">
                <div class="profile-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <h2>${currentUser.name || currentUser.email}</h2>
                <p>${currentUser.email}</p>
            </div>
            <div class="profile-content">
                <h3>Profile Information</h3>
                <div class="profile-info">
                    <div class="info-item">
                        <strong>Name:</strong>
                        <span>${currentUser.name || 'Not set'}</span>
                    </div>
                    <div class="info-item">
                        <strong>Email:</strong>
                        <span>${currentUser.email}</span>
                    </div>
                    <div class="info-item">
                        <strong>Member Since:</strong>
                        <span>2024</span>
                    </div>
                </div>
                <button class="btn btn-secondary" onclick="logout()" style="margin-top: 2rem; width: 100%;">
                    <i class="fas fa-sign-out-alt"></i> Logout
                </button>
            </div>
        </div>
    `;
    document.getElementById('profileContainer').innerHTML = profileHtml;
}

async function loadDestinationsForSelect() {
    try {
        const response = await fetch(`${API_URL}/destinations`);
        const destinations = await response.json();
        const select = document.getElementById('destSelect');
        select.innerHTML = '<option value="">Select Destination</option>' + 
            destinations.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
    } catch (err) {
        console.error('Error loading destinations:', err);
    }
}

// UTILS
function logout() {
    currentUser = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    updateAuthUI();
    showNotification('Logged out successfully');
    navigateTo('home');
}

function loadStoredUser() {
    const stored = localStorage.getItem('user');
    if (stored) {
        currentUser = JSON.parse(stored);
    }
}

function updateAuthUI() {
    const userBtn = document.getElementById('userBtn');
    if (currentUser) {
        userBtn.textContent = `${currentUser.name || 'Profile'}`;
        userBtn.style.cursor = 'pointer';
    } else {
        userBtn.textContent = 'Login';
        userBtn.onclick = (e) => { e.preventDefault(); showAuthModal('login'); };
    }
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    if (type === 'error') {
        notification.style.background = 'var(--danger)';
    }
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// PAGE LOADS
document.addEventListener('click', (e) => {
    if (e.target.closest('#destinations')) {
        setTimeout(loadDestinations, 100);
        setTimeout(loadHotels, 100);
    }
});

const observer = new MutationObserver((mutations) => {
    mutations.forEach(m => {
        if (m.target.id === 'groups' && m.target.classList.contains('active')) {
            loadGroups();
        }
        if (m.target.id === 'destinations' && m.target.classList.contains('active')) {
            loadDestinations();
        }
        if (m.target.id === 'hotels' && m.target.classList.contains('active')) {
            loadHotels();
        }
    });
});

observer.observe(document.querySelector('.main-content'), {
    attributes: true,
    subtree: true,
    attributeFilter: ['class']
});
