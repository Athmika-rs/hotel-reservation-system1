// Check authentication
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

if (!token || !user || user.role !== 'admin') {
    window.location.href = 'admin-login.html';
}

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'admin-login.html';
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
        
        if (tab === 'customers') {
            loadCustomers();
        } else if (tab === 'reservations') {
            loadReservations();
        }
    });
});

// Load customers
async function loadCustomers() {
    try {
        const response = await fetch('/api/admin/customers', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            const tbody = document.getElementById('customersTableBody');
            if (data.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" class="loading">No customers found</td></tr>';
                return;
            }

            tbody.innerHTML = data.map(customer => `
                <tr>
                    <td>${customer.customer_id}</td>
                    <td>${customer.name}</td>
                    <td>${customer.email}</td>
                    <td>${customer.phone_number}</td>
                    <td>${new Date(customer.created_at).toLocaleDateString()}</td>
                </tr>
            `).join('');
        } else {
            console.error(data.error);
        }
    } catch (error) {
        console.error('Error loading customers:', error);
    }
}

// Load reservations
async function loadReservations() {
    try {
        const response = await fetch('/api/admin/reservations', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            const tbody = document.getElementById('reservationsTableBody');
            if (data.length === 0) {
                tbody.innerHTML = '<tr><td colspan="8" class="loading">No reservations found</td></tr>';
                return;
            }

            tbody.innerHTML = data.map(reservation => `
                <tr>
                    <td>${reservation.reservation_id}</td>
                    <td>${reservation.customer_name}<br><small>${reservation.email}</small></td>
                    <td>${reservation.hotel_name}<br><small>${reservation.location}</small></td>
                    <td>${reservation.room_type}<br><small>Room ${reservation.room_number}</small></td>
                    <td>${new Date(reservation.check_in).toLocaleDateString()}</td>
                    <td>${new Date(reservation.check_out).toLocaleDateString()}</td>
                    <td>$${parseFloat(reservation.total_amount).toFixed(2)}</td>
                    <td><span class="status-badge status-${reservation.reservation_status}">${reservation.reservation_status}</span></td>
                </tr>
            `).join('');
        } else {
            console.error(data.error);
        }
    } catch (error) {
        console.error('Error loading reservations:', error);
    }
}

// Load initial data
loadCustomers();




