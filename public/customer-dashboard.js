// Check authentication
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

if (!token || !user || user.role !== 'customer') {
    window.location.href = 'customer-login.html';
}

// Display user name
document.getElementById('userName').textContent = `Welcome, ${user.name}`;

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'customer-login.html';
});

// Tab switching
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        
        btn.classList.add('active');
        document.getElementById(`${tab}Tab`).classList.add('active');
        
        if (tab === 'hotels') {
            loadHotels();
        } else if (tab === 'reservations') {
            loadUserReservations();
        }
    });
});

// Load hotels
async function loadHotels() {
    try {
        const response = await fetch('/api/hotels');
        const hotels = await response.json();

        const hotelsGrid = document.getElementById('hotelsGrid');
        hotelsGrid.innerHTML = '';

        for (const hotel of hotels) {
            // Get rooms for this hotel
            const roomsResponse = await fetch(`/api/hotels/${hotel.hotel_id}/rooms`);
            const rooms = await roomsResponse.json();

            const hotelCard = document.createElement('div');
            hotelCard.className = 'hotel-card';
            hotelCard.innerHTML = `
                <img src="${hotel.image_url || 'https://via.placeholder.com/400x200'}" alt="${hotel.hotel_name}" onerror="this.src='https://via.placeholder.com/400x200'">
                <div class="hotel-card-content">
                    <h3>${hotel.hotel_name}</h3>
                    <p class="location">📍 ${hotel.location}</p>
                    <p class="description">${hotel.description}</p>
                    <div class="rooms-list">
                        ${rooms.length > 0 ? rooms.map(room => `
                            <div class="room-item">
                                <div class="room-info">
                                    <div class="room-type">${room.room_type}</div>
                                    <div class="room-price">$${parseFloat(room.price).toFixed(2)}/night</div>
                                </div>
                                <button class="btn btn-primary" onclick="openBookingModal(${hotel.hotel_id}, ${room.room_id}, '${hotel.hotel_name}', '${room.room_type}', ${room.price})">
                                    Book Now
                                </button>
                            </div>
                        `).join('') : '<p>No rooms available</p>'}
                    </div>
                </div>
            `;
            hotelsGrid.appendChild(hotelCard);
        }
    } catch (error) {
        console.error('Error loading hotels:', error);
        document.getElementById('hotelsGrid').innerHTML = '<div class="error">Error loading hotels. Please try again.</div>';
    }
}

// Booking Modal
function openBookingModal(hotelId, roomId, hotelName, roomType, price) {
    document.getElementById('bookingHotel').value = hotelName;
    document.getElementById('bookingRoomType').value = roomType;
    document.getElementById('bookingPrice').value = `$${parseFloat(price).toFixed(2)}/night`;
    document.getElementById('bookingRoomId').value = roomId;
    document.getElementById('bookingModal').style.display = 'block';

    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('checkIn').setAttribute('min', today);
    document.getElementById('checkOut').setAttribute('min', today);

    // Calculate total on date change
    document.getElementById('checkIn').addEventListener('change', calculateTotal);
    document.getElementById('checkOut').addEventListener('change', calculateTotal);
}

function calculateTotal() {
    const checkIn = document.getElementById('checkIn').value;
    const checkOut = document.getElementById('checkOut').value;
    const priceText = document.getElementById('bookingPrice').value;
    const price = parseFloat(priceText.replace(/[^0-9.]/g, ''));

    if (checkIn && checkOut) {
        const checkInDate = new Date(checkIn);
        const checkOutDate = new Date(checkOut);
        const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
        
        if (nights > 0) {
            const total = price * nights;
            document.getElementById('totalAmount').value = `$${total.toFixed(2)}`;
        } else {
            document.getElementById('totalAmount').value = 'Invalid dates';
        }
    }
}

// Close modals
document.querySelectorAll('.close').forEach(closeBtn => {
    closeBtn.addEventListener('click', () => {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
    });
});

window.onclick = (event) => {
    document.querySelectorAll('.modal').forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
};

// Booking Form
document.getElementById('bookingForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = {
        room_id: parseInt(document.getElementById('bookingRoomId').value),
        check_in: document.getElementById('checkIn').value,
        check_out: document.getElementById('checkOut').value
    };

    try {
        const response = await fetch('/api/reservations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (response.ok) {
            // Open payment modal
            document.getElementById('bookingModal').style.display = 'none';
            document.getElementById('paymentAmount').value = data.total_amount;
            document.getElementById('paymentReservationId').value = data.reservation_id;
            document.getElementById('paymentModal').style.display = 'block';
        } else {
            alert(data.error || 'Booking failed');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred. Please try again.');
    }
});

// Payment Form
document.getElementById('paymentForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = {
        reservation_id: parseInt(document.getElementById('paymentReservationId').value),
        payment_method: document.getElementById('paymentMethod').value,
        amount: parseFloat(document.getElementById('paymentAmount').value.replace(/[^0-9.]/g, ''))
    };

    try {
        const response = await fetch('/api/payments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (response.ok) {
            alert('Payment completed successfully!');
            document.getElementById('paymentModal').style.display = 'none';
            loadUserReservations();
            // Switch to reservations tab
            document.querySelector('[data-tab="reservations"]').click();
        } else {
            alert(data.error || 'Payment failed');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred. Please try again.');
    }
});

// Load user reservations
async function loadUserReservations() {
    try {
        const response = await fetch('/api/reservations/customer', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        const container = document.getElementById('userReservations');
        if (!response.ok || data.length === 0) {
            container.innerHTML = '<div class="loading">No reservations found</div>';
            return;
        }

        container.innerHTML = data.map(reservation => `
            <div class="reservation-card">
                <h3>${reservation.hotel_name}</h3>
                <p>📍 ${reservation.location}</p>
                <div class="reservation-details">
                    <div class="reservation-detail">
                        <label>Room Type</label>
                        <span>${reservation.room_type} - Room ${reservation.room_number}</span>
                    </div>
                    <div class="reservation-detail">
                        <label>Check-in</label>
                        <span>${new Date(reservation.check_in).toLocaleDateString()}</span>
                    </div>
                    <div class="reservation-detail">
                        <label>Check-out</label>
                        <span>${new Date(reservation.check_out).toLocaleDateString()}</span>
                    </div>
                    <div class="reservation-detail">
                        <label>Total Amount</label>
                        <span>$${parseFloat(reservation.total_amount).toFixed(2)}</span>
                    </div>
                    <div class="reservation-detail">
                        <label>Status</label>
                        <span class="status-badge status-${reservation.reservation_status}">${reservation.reservation_status}</span>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading reservations:', error);
        document.getElementById('userReservations').innerHTML = '<div class="error">Error loading reservations. Please try again.</div>';
    }
}

// Make openBookingModal global
window.openBookingModal = openBookingModal;

// Load initial data
loadHotels();




