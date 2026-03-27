const API_BASE = '/api';

async function checkAuth() {
    try {
        const response = await fetch(`${API_BASE}/admin/check`);
        const data = await response.json();
        
        if (!data.authenticated) {
            window.location.href = '/admin/login';
            return false;
        }
        
        if (document.getElementById('adminName')) {
            document.getElementById('adminName').textContent = `Welcome, ${data.username}`;
        }
        
        return true;
    } catch (error) {
        window.location.href = '/admin/login';
        return false;
    }
}

async function loadStats() {
    try {
        const response = await fetch(`${API_BASE}/admin/stats`);
        const stats = await response.json();
        
        document.getElementById('totalCars').textContent = stats.totalCars;
        document.getElementById('availableCars').textContent = stats.availableCars;
        document.getElementById('unreadMessages').textContent = stats.unreadMessages;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

async function loadInventory() {
    try {
        const response = await fetch(`${API_BASE}/cars`);
        const cars = await response.json();
        
        document.getElementById('inventoryTable').innerHTML = cars.map(car => {
            const imageCount = car.images?.length || 0;
            const primaryImage = car.images?.find(i => i.is_primary) || car.images?.[0];
            
            return `
            <tr>
                <td style="position: relative; width: 120px;">
                    <img src="${primaryImage?.image_url || 'https://via.placeholder.com/120x80?text=No+Image'}" 
                         alt="${car.make} ${car.model}"
                         class="car-thumb"
                         onerror="this.src='https://via.placeholder.com/120x80?text=No+Image'">
                    ${imageCount > 1 ? `<span style="position: absolute; bottom: 5px; right: 15px; background: rgba(0,0,0,0.7); color: white; padding: 2px 6px; font-size: 10px; border-radius: 3px;">+${imageCount - 1}</span>` : ''}
                </td>
                <td>
                    <strong>${car.year} ${car.make} ${car.model}</strong>
                    <br><small style="color: #666;">${car.color} | ${car.fuel_type}</small>
                </td>
                <td style="font-weight: 600; color: var(--accent); white-space: nowrap;">HK$ ${Number(car.price_hkd).toLocaleString()}</td>
                <td style="white-space: nowrap;">${car.mileage.toLocaleString()} km</td>
                <td>
                    <span class="status-badge status-${car.status}">${car.status.charAt(0).toUpperCase() + car.status.slice(1)}</span>
                </td>
                <td class="actions">
                    <button class="btn btn-sm btn-secondary" onclick="editCar(${car.id})">Edit</button>
                    <button class="btn btn-sm" onclick="deleteCar(${car.id})">Delete</button>
                </td>
            </tr>
        `}).join('');
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('inventoryTable').innerHTML = '<tr><td colspan="6">Error loading inventory</td></tr>';
    }
}

async function editCar(id) {
    try {
        const response = await fetch(`${API_BASE}/cars/${id}`);
        const car = await response.json();
        
        document.getElementById('modalTitle').textContent = 'Edit Car';
        document.getElementById('carId').value = car.id;
        document.getElementById('make').value = car.make;
        document.getElementById('model').value = car.model;
        document.getElementById('year').value = car.year;
        document.getElementById('price_hkd').value = car.price_hkd;
        document.getElementById('mileage').value = car.mileage;
        document.getElementById('color').value = car.color;
        document.getElementById('fuel_type').value = car.fuel_type;
        document.getElementById('transmission').value = car.transmission;
        document.getElementById('engine').value = car.engine || '';
        document.getElementById('horsepower').value = car.horsepower || '';
        document.getElementById('description').value = car.description || '';
        document.getElementById('featuresInput').value = (car.features || []).join(', ');
        document.getElementById('status').value = car.status;
        
        if (typeof carImages !== 'undefined') {
            carImages = (car.images || []).map(img => ({ url: img.image_url, is_primary: img.is_primary }));
            renderImagesPreview();
        }
        
        openModal();
    } catch (error) {
        alert('Error loading car data');
    }
}

async function deleteCar(id) {
    if (confirm('Are you sure you want to delete this car? This action cannot be undone.')) {
        try {
            const response = await fetch(`${API_BASE}/cars/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                loadInventory();
                alert('Car deleted successfully!');
            }
        } catch (error) {
            alert('Error deleting car');
        }
    }
}

function openModal() {
    document.getElementById('carModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    document.getElementById('carModal').classList.remove('active');
    document.body.style.overflow = '';
    document.getElementById('carForm').reset();
    document.getElementById('carId').value = '';
    document.getElementById('modalTitle').textContent = 'Add New Car';
    
    if (typeof carImages !== 'undefined') {
        carImages = [];
        renderImagesPreview();
    }
}

window.onclick = function(event) {
    const modal = document.getElementById('carModal');
    if (event.target === modal) {
        closeModal();
    }
};
