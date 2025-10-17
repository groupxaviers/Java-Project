// Booking Modal JavaScript
let currentHotelData = null;
let totalPrice = 0;

// Initialize date inputs with min date as today
function initializeDateInputs() {
    const today = new Date().toISOString().split('T')[0];
    const checkInInput = document.getElementById('checkInDate');
    const checkOutInput = document.getElementById('checkOutDate');
    
    if (checkInInput) {
        checkInInput.min = today;
        checkInInput.addEventListener('change', function() {
            const checkInDate = new Date(this.value);
            const nextDay = new Date(checkInDate);
            nextDay.setDate(nextDay.getDate() + 1);
            checkOutInput.min = nextDay.toISOString().split('T')[0];
        });
    }
}

// Open booking modal for a specific hotel
function openBookingModal(hotel) {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    
    if (!user) {
        alert('Please login to book a hotel');
        return;
    }

    currentHotelData = hotel;
    const modal = document.getElementById('bookingModal');
    const hotelInfoDisplay = document.getElementById('hotelInfoDisplay');

    // Display hotel information
    hotelInfoDisplay.innerHTML = `
        <img src="${hotel.image_url}" alt="${hotel.name}">
        <div class="hotel-info-text">
            <h3>${hotel.name}</h3>
            <p><i class="fas fa-map-marker-alt"></i> ${hotel.destination_name || 'Location'}</p>
            <p><i class="fas fa-star"></i> ${hotel.rating} Rating</p>
            <div class="hotel-price-tag">₹${hotel.price_per_night} <span style="font-size: 14px; font-weight: 400; color: #64748b;">/ night</span></div>
        </div>
    `;

    // Set price per night in summary
    document.getElementById('pricePerNight').textContent = `₹${hotel.price_per_night}`;

    // Reset form
    document.getElementById('bookingForm').reset();
    initializeDateInputs();
    calculateTotal();

    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close booking modal
function closeBookingModal() {
    const modal = document.getElementById('bookingModal');
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    currentHotelData = null;
}

// Calculate total price based on dates
function calculateTotal() {
    if (!currentHotelData) return;

    const checkInDate = document.getElementById('checkInDate').value;
    const checkOutDate = document.getElementById('checkOutDate').value;

    if (!checkInDate || !checkOutDate) {
        resetSummary();
        return;
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    if (checkOut <= checkIn) {
        alert('Check-out date must be after check-in date');
        document.getElementById('checkOutDate').value = '';
        resetSummary();
        return;
    }

    // Calculate number of nights
    const timeDiff = checkOut.getTime() - checkIn.getTime();
    const nights = Math.ceil(timeDiff / (1000 * 3600 * 24));

    // Calculate prices
    const pricePerNight = currentHotelData.price_per_night;
    const subtotal = pricePerNight * nights;
    const tax = subtotal * 0.18; // 18% tax
    const total = subtotal + tax;

    // Update summary display
    document.getElementById('numberOfNights').textContent = nights;
    document.getElementById('subtotal').textContent = `₹${subtotal.toFixed(2)}`;
    document.getElementById('taxAmount').textContent = `₹${tax.toFixed(2)}`;
    document.getElementById('totalAmount').textContent = `₹${total.toFixed(2)}`;

    totalPrice = total;
    updateAdvanceAmount();
}

// Reset summary display
function resetSummary() {
    document.getElementById('numberOfNights').textContent = '0';
    document.getElementById('subtotal').textContent = '₹0';
    document.getElementById('taxAmount').textContent = '₹0';
    document.getElementById('totalAmount').textContent = '₹0';
    totalPrice = 0;
    updateAdvanceAmount();
}

// Update advance payment amounts
function updateAdvanceAmount() {
    if (totalPrice > 0) {
        document.getElementById('advance25Amount').textContent = `₹${(totalPrice * 0.25).toFixed(2)}`;
        document.getElementById('advance50Amount').textContent = `₹${(totalPrice * 0.50).toFixed(2)}`;
        document.getElementById('advance100Amount').textContent = `₹${totalPrice.toFixed(2)}`;
    } else {
        document.getElementById('advance25Amount').textContent = '₹0';
        document.getElementById('advance50Amount').textContent = '₹0';
        document.getElementById('advance100Amount').textContent = '₹0';
    }
}

// Submit booking
async function submitBooking(event) {
    event.preventDefault();

    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user) {
        alert('Please login to continue');
        return;
    }

    const checkInDate = document.getElementById('checkInDate').value;
    const checkOutDate = document.getElementById('checkOutDate').value;
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked')?.value;
    const advancePayment = document.querySelector('input[name="advancePayment"]:checked')?.value;

    if (!paymentMethod) {
        alert('Please select a payment method');
        return;
    }

    if (!advancePayment) {
        alert('Please select an advance payment option');
        return;
    }

    const advanceAmount = (totalPrice * (parseFloat(advancePayment) / 100)).toFixed(2);

    // Prepare booking data
    const bookingData = {
        hotel_id: currentHotelData.id,
        check_in: checkInDate,
        check_out: checkOutDate,
        total_price: totalPrice.toFixed(2),
        payment_method: paymentMethod,
        advance_percentage: parseFloat(advancePayment),
        advance_amount: advanceAmount,
        status: 'confirmed'
    };

    // Disable submit button
    const submitBtn = event.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Processing...</span>';

    try {
        const response = await fetch('http://localhost:5000/api/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(bookingData)
        });

        const result = await response.json();

        if (response.ok && result.success) {
            // Show success message
            showBookingSuccess(result.booking_id, advanceAmount, paymentMethod);
            
            // Reset form and close modal after delay
            setTimeout(() => {
                closeBookingModal();
                // Redirect to bookings page
                window.location.href = 'bookings.html';
            }, 3000);
        } else {
            throw new Error(result.error || 'Booking failed');
        }
    } catch (error) {
        console.error('Booking error:', error);
        alert('Booking failed: ' + error.message);
        
        // Re-enable submit button
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-lock"></i> <span>Confirm & Pay</span>';
    }
}

// Show booking success message
function showBookingSuccess(bookingId, amount, method) {
    const modalBody = document.querySelector('.booking-modal-body');
    
    modalBody.innerHTML = 
        <div style="text-align: center; padding: 40px 20px;">
            <div style="width: 100px; height: 100px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 30px; animation: successPulse 0.6s ease;">
                <i class="fas fa-check" style="font-size: 50px; color: white;"></i>
            </div>
            <h2 style="color: #1e293b; margin-bottom: 15px; font-size: 28px;">Booking Confirmed!</h2>
            <p style="color: #64748b; font-size: 16px; margin-bottom: 25px;">Your booking has been successfully processed</p>
            
            <div style="background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); padding: 25px; border-radius: 16px; margin-bottom: 25px; border: 2px solid #10b981;">
                <div style="margin-bottom: 15px;">
                    <p style="color: #64748b; font-size: 14px; margin-bottom: 5px;">Booking ID</p>
                    <p style="color: #1e293b; font-size: 20px; font-weight: 700;">#${bookingId}</p>
                </div>
                <div style="margin-bottom: 15px;">
                    <p style="color: #64748b; font-size: 14px; margin-bottom: 5px;">Amount Paid</p>
                    <p style="color: #10b981; font-size: 24px; font-weight: 700;">₹${amount}</p>
                </div>
                <div>
                    <p style="color: #64748b; font-size: 14px; margin-bottom: 5px;">Payment Method</p>
                    <p style="color: #1e293b; font-size: 16px; font-weight: 600; text-transform: uppercase;">${method}</p>
                </div>
            </div>
            
            <p style="color: #64748b; font-size: 14px; margin-bottom: 20px;">
                <i class="fas fa-envelope"></i> A confirmation email has been sent to your registered email address
            </p>
            
            <div style="color: #10b981; font-size: 14px;">
                <i class="fas fa-sync fa-spin"></i> Redirecting to your bookings...
            </div>
        </div>
    ;
}

// Show notification helper
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        background: ${type === 'success' ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'};
        color: white;
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        font-weight: 600;
        animation: slideInRight 0.3s ease;
    `;
    notification.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i> ${message}`;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    const modal = document.getElementById('bookingModal');
    if (event.target === modal) {
        closeBookingModal();
    }
});

// Close modal on Escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        const modal = document.getElementById('bookingModal');
        if (modal && modal.classList.contains('active')) {
            closeBookingModal();
        }
    }
});

// Add animation keyframes dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeDateInputs();
});