const API_BASE = '/api';
let allCars = [];

async function loadCars() {
    try {
        const response = await fetch(`${API_BASE}/cars`);
        allCars = await response.json();
        populateFilters();
        renderCars(allCars);
    } catch (error) {
        console.error('Error loading cars:', error);
        document.getElementById('carGrid').innerHTML = '<p>Error loading vehicles. Please try again.</p>';
    }
}

function populateFilters() {
    const makes = [...new Set(allCars.map(car => car.make))].sort();
    const years = [...new Set(allCars.map(car => car.year))].sort((a, b) => b - a);
    
    const makeSelect = document.getElementById('filterMake');
    makes.forEach(make => {
        makeSelect.innerHTML += `<option value="${make}">${make}</option>`;
    });
    
    const yearSelect = document.getElementById('filterYear');
    years.forEach(year => {
        yearSelect.innerHTML += `<option value="${year}">${year}</option>`;
    });
}

function renderCars(cars) {
    const container = document.getElementById('carGrid');
    
    if (cars.length === 0) {
        container.innerHTML = '<p>No vehicles match your criteria.</p>';
        return;
    }
    
    container.innerHTML = cars.map(car => `
        <div class="car-card">
            <img src="${car.image_url || 'https://via.placeholder.com/400x300?text=No+Image'}" 
                 alt="${car.make} ${car.model}"
                 onerror="this.src='https://via.placeholder.com/400x300?text=No+Image'">
            <div class="car-info">
                <h3>${car.year} ${car.make} ${car.model}</h3>
                <div class="price">HK$ ${Number(car.price_hkd).toLocaleString()}</div>
                <div class="car-specs">
                    <span class="spec-tag">${car.mileage.toLocaleString()} km</span>
                    <span class="spec-tag">${car.transmission}</span>
                    <span class="spec-tag">${car.fuel_type}</span>
                    <span class="spec-tag">${car.color}</span>
                </div>
                <a href="/car-details?id=${car.id}" class="btn">View Details</a>
            </div>
        </div>
    `).join('');
}

function applyFilters() {
    const make = document.getElementById('filterMake').value;
    const year = document.getElementById('filterYear').value;
    const price = document.getElementById('filterPrice').value;
    const fuel = document.getElementById('filterFuel').value;
    
    let filtered = allCars;
    
    if (make) {
        filtered = filtered.filter(car => car.make === make);
    }
    if (year) {
        filtered = filtered.filter(car => car.year.toString() === year);
    }
    if (price) {
        filtered = filtered.filter(car => parseFloat(car.price_hkd) <= parseFloat(price));
    }
    if (fuel) {
        filtered = filtered.filter(car => car.fuel_type === fuel);
    }
    
    renderCars(filtered);
}

document.getElementById('filterMake').addEventListener('change', applyFilters);
document.getElementById('filterYear').addEventListener('change', applyFilters);
document.getElementById('filterPrice').addEventListener('change', applyFilters);
document.getElementById('filterFuel').addEventListener('change', applyFilters);

loadCars();
