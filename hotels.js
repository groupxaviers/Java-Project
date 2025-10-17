const API_URL = 'http://localhost:5000/api';
let allHotels = [];
let allDestinations = [];

// Load hotels on page load
async function loadHotels() {
    try {
        const response = await fetch(`${API_URL}/hotels`);
        allHotels = await response.json();
        displayHotels(allHotels);
        loadDestinationsFilter();
    } catch (err) {
        document.getElementById('hotelsContainer').innerHTML = 
            '<div class="error">Failed to load hotels. Make sure backend is running.</div>';
    }
}

// Display hotels
function displayHotels(hotels) {
    const container = document.getElementById('hotelsContainer');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const isAdmin = user && user.email === 'admin@tripmate.com'; // Change this logic as needed
    
    if (hotels.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No hotels found</p></div>';
        return;
    }

    container.innerHTML = hotels.map(hotel => `
        <div class="card hotel-card">
            ${isAdmin ? `
                <div class="hotel-actions">
                    <button class="btn-icon btn-edit" onclick="editHotel(${hotel.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteHotel(${hotel.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            ` : ''}
            
            <img src="${hotel.image_url}" alt="${hotel.name}" class="card-img">
            <div class="card-content">
                <h3 class="card-title">${hotel.name}</h3>
                <p>${hotel.description}</p>
                
                <div class="card-rating">
                    ${'⭐'.repeat(Math.floor(hotel.rating))} ${hotel.rating}/5
                </div>
                
                <div class="amenities-list">
                    ${hotel.amenities.split(',').map(a => 
                        `<span class="amenity-tag"><i class="fas fa-check"></i> ${a.trim()}</span>`
                    ).join('')}
                </div>
                
                <div class="card-price">₹${hotel.price_per_night} per night</div>
                
                <button class="btn btn-primary" onclick="bookHotel(${hotel.id})">
                    <i class="fas fa-calendar-check"></i> Book Now
                </button>
            </div>
        </div>
    `).join('');
}

// Load destinations for filter
async function loadDestinationsFilter() {
    try {
        const response = await fetch(`${API_URL}/destinations`);
        allDestinations = await response.json();
        
        const filter = document.getElementById('destinationFilter');
        const modalSelect = document.getElementById('hotelDestination');
        
        const options = allDestinations.map(d => 
            `<option value="${d.id}">${d.name}</option>`
        ).join('');
        
        filter.innerHTML += options;
        modalSelect.innerHTML += options;
    } catch (err) {
        console.error('Failed to load destinations:', err);
    }
}

// Filter hotels
function filterHotels() {
    const destFilter = document.getElementById('destinationFilter').value;
    const priceFilter = document.getElementById('priceFilter').value;
    const ratingFilter = document.getElementById('ratingFilter').value;

    function filterHotels() {
    // ... existing code ...
    
    const amenitiesFilter = document.getElementById('amenitiesFilter').value;
    if (amenitiesFilter) {
        filtered = filtered.filter(h => h.amenities.includes(amenitiesFilter));
    }
    
    displayHotels(filtered);
}
    
    let filtered = allHotels;
    
    // Filter by destination
    if (destFilter) {
        filtered = filtered.filter(h => h.destination_id == destFilter);
    }
    
    // Filter by price
    if (priceFilter === 'low') {
        filtered = filtered.filter(h => h.price_per_night < 3000);
    } else if (priceFilter === 'mid') {
        filtered = filtered.filter(h => h.price_per_night >= 3000 && h.price_per_night <= 6000);
    } else if (priceFilter === 'high') {
        filtered = filtered.filter(h => h.price_per_night > 6000);
    }
    
    // Filter by rating
    if (ratingFilter) {
        filtered = filtered.filter(h => h.rating >= parseFloat(ratingFilter));
    }
    
    displayHotels(filtered);
}

// Show add hotel form
function showAddHotelForm() {
    document.getElementById('modalTitle').textContent = 'Add New Hotel';
    document.getElementById('hotelForm').reset();
    document.getElementById('hotelId').value = '';
    document.getElementById('hotelModal').classList.add('active');
}

// Edit hotel
async function editHotel(id) {
    const hotel = allHotels.find(h => h.id === id);
    if (!hotel) return;
    
    document.getElementById('modalTitle').textContent = 'Edit Hotel';
    document.getElementById('hotelId').value = hotel.id;
    document.getElementById('hotelName').value = hotel.name;
    document.getElementById('hotelDestination').value = hotel.destination_id;
    document.getElementById('hotelDescription').value = hotel.description;
    document.getElementById('hotelImage').value = hotel.image_url;
    document.getElementById('hotelPrice').value = hotel.price_per_night;
    document.getElementById('hotelRating').value = hotel.rating;
    document.getElementById('hotelAmenities').value = hotel.amenities;
    
    document.getElementById('hotelModal').classList.add('active');
}

// Save hotel (Add or Update)
async function saveHotel(event) {
    event.preventDefault();
    
    const id = document.getElementById('hotelId').value;
    const hotelData = {
        name: document.getElementById('hotelName').value,
        destination_id: document.getElementById('hotelDestination').value,
        description: document.getElementById('hotelDescription').value,
        image_url: document.getElementById('hotelImage').value,
        price_per_night: document.getElementById('hotelPrice').value,
        rating: document.getElementById('hotelRating').value,
        amenities: document.getElementById('hotelAmenities').value
    };
    
    try {
        const url = id ? `${API_URL}/hotels/${id}` : `${API_URL}/hotels`;
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(hotelData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification(id ? 'Hotel updated successfully!' : 'Hotel added successfully!');
            closeHotelModal();
            loadHotels(); // Reload hotels
        } else {
            showNotification(result.error || 'Failed to save hotel', 'error');
        }
    } catch (err) {
        showNotification('Error saving hotel: ' + err.message, 'error');
    }
}

// Delete hotel
async function deleteHotel(id) {
    if (!confirm('Are you sure you want to delete this hotel?')) return;
    
    try {
        const response = await fetch(`${API_URL}/hotels/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Hotel deleted successfully!');
            loadHotels(); // Reload hotels
        } else {
            showNotification(result.error || 'Failed to delete hotel', 'error');
        }
    } catch (err) {
        showNotification('Error deleting hotel: ' + err.message, 'error');
    }
}

// Close modal
function closeHotelModal() {
    document.getElementById('hotelModal').classList.remove('active');
}

// Book hotel
// Replace the bookHotel function in hotels.js with this:

function bookHotel(hotelId) {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user) {
        showNotification('Please login to book a hotel', 'error');
        return;
    }
    
    // Find the hotel data
    const hotel = allHotels.find(h => h.id === hotelId);
    if (!hotel) {
        showNotification('Hotel not found', 'error');
        return;
    }
    
    // Call the openBookingModal function from booking-modal.js
    openBookingModal(hotel);
}

// Also update the displayHotels function to pass the complete hotel object:

function displayHotels(hotels) {
    const container = document.getElementById('hotelsContainer');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const isAdmin = user && user.email === 'admin@tripmate.com';
    
    if (hotels.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No hotels found</p></div>';
        return;
    }

    container.innerHTML = hotels.map(hotel => `
        <div class="card hotel-card">
            ${isAdmin ? `
                <div class="hotel-actions">
                    <button class="btn-icon btn-edit" onclick="editHotel(${hotel.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteHotel(${hotel.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            ` : ''}
            
            <img src="${hotel.image_url}" alt="${hotel.name}" class="card-img">
            <div class="card-content">
                <h3 class="card-title">${hotel.name}</h3>
                <p>${hotel.description}</p>
                
                <div class="card-rating">
                    ${'⭐'.repeat(Math.floor(hotel.rating))} ${hotel.rating}/5
                </div>
                
                <div class="amenities-list">
                    ${hotel.amenities.split(',').map(a => 
                        `<span class="amenity-tag"><i class="fas fa-check"></i> ${a.trim()}</span>`
                    ).join('')}
                </div>
                
                <div class="card-price">₹${hotel.price_per_night} per night</div>
                
                <button class="btn btn-primary" onclick='openBookingModal(${JSON.stringify(hotel).replace(/'/g, "&apos;")})'>
                    <i class="fas fa-calendar-check"></i> Book Now
                </button>
            </div>
        </div>
    `).join('');
}

// Check if user is admin
function checkAdmin() {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (user && user.email === 'admin@tripmate.com') {
        document.getElementById('addHotelBtn').style.display = 'block';
    }
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    if (type === 'error') {
        notification.style.background = '#ef4444';
    }
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// function displayHotels(hotels) {
//     container.innerHTML = hotels.map(hotel => `
//         <div class="card hotel-card">
//             ${hotel.rating >= 4.5 ? '<div class="featured-badge">⭐ FEATURED</div>' : ''}
            
//             <!-- rest of the code -->
//         </div>
//     `).join('');
// }

// Initialize
loadHotels();
checkAdmin();