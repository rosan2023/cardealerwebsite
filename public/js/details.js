const API_BASE = '/api';

async function loadCarDetails() {
    const params = new URLSearchParams(window.location.search);
    const carId = params.get('id');
    
    if (!carId) {
        document.getElementById('carDetails').innerHTML = '<p>No car selected.</p>';
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/cars/${carId}`);
        if (!response.ok) {
            throw new Error('Car not found');
        }
        const car = await response.json();
        renderCarDetails(car);
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('carDetails').innerHTML = '<p>Error loading car details.</p>';
    }
}

function renderCarDetails(car) {
    const features = car.features || [];
    const images = car.images || [];
    const primaryImage = images.find(i => i.is_primary) || images[0];
    
    document.getElementById('carDetails').innerHTML = `
        <div class="car-details-grid">
            <div>
                <div style="position: relative; margin-bottom: 10px;">
                    <img id="mainImage" src="${primaryImage?.image_url || 'https://via.placeholder.com/800x600?text=No+Image'}" 
                         alt="${car.make} ${car.model}"
                         class="car-image-large"
                         style="cursor: pointer;"
                         onerror="this.src='https://via.placeholder.com/800x600?text=No+Image'">
                </div>
                ${images.length > 1 ? `
                <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                    ${images.map((img, index) => `
                        <img src="${img.image_url}" 
                             alt="Image ${index + 1}"
                             class="car-thumb-small"
                             style="cursor: pointer; border: 2px solid ${img.is_primary ? 'var(--accent)' : 'transparent'};"
                             onclick="changeMainImage('${img.image_url}', this)"
                             onerror="this.src='https://via.placeholder.com/100x70?text=Error'">
                    `).join('')}
                </div>
                ` : ''}
            </div>
            <div class="car-details-info">
                <h1>${car.year} ${car.make} ${car.model}</h1>
                <div class="price-large">HK$ ${Number(car.price_hkd).toLocaleString()}</div>
                
                <div class="specs-grid">
                    <div class="spec-item">
                        <span class="label">Mileage</span>
                        <span class="value">${car.mileage.toLocaleString()} km</span>
                    </div>
                    <div class="spec-item">
                        <span class="label">Color</span>
                        <span class="value">${car.color}</span>
                    </div>
                    <div class="spec-item">
                        <span class="label">Fuel Type</span>
                        <span class="value">${car.fuel_type}</span>
                    </div>
                    <div class="spec-item">
                        <span class="label">Transmission</span>
                        <span class="value">${car.transmission}</span>
                    </div>
                    ${car.engine ? `
                    <div class="spec-item">
                        <span class="label">Engine</span>
                        <span class="value">${car.engine}</span>
                    </div>
                    ` : ''}
                    ${car.horsepower ? `
                    <div class="spec-item">
                        <span class="label">Horsepower</span>
                        <span class="value">${car.horsepower} HP</span>
                    </div>
                    ` : ''}
                </div>
                
                ${car.description ? `
                <div class="features-list">
                    <h3>Description</h3>
                    <p>${car.description}</p>
                </div>
                ` : ''}
                
                ${features.length > 0 ? `
                <div class="features-list">
                    <h3>Features</h3>
                    <ul>
                        ${features.map(f => `<li>${f}</li>`).join('')}
                    </ul>
                </div>
                ` : ''}
                
                <div class="message-form">
                    <h3>Interested? Send us a message!</h3>
                    <form id="messageForm">
                        <input type="hidden" name="car_id" value="${car.id}">
                        <input type="hidden" name="car_name" value="${car.year} ${car.make} ${car.model}">
                        <div class="form-row">
                            <div class="form-group">
                                <label>Your Name *</label>
                                <input type="text" name="name" required>
                            </div>
                            <div class="form-group">
                                <label>Email *</label>
                                <input type="email" name="email" required>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Phone</label>
                            <input type="tel" name="phone">
                        </div>
                        <div class="form-group">
                            <label>Message *</label>
                            <textarea name="message" placeholder="I'm interested in this vehicle..." required></textarea>
                        </div>
                        <button type="submit" class="btn btn-gold">Send Message</button>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('messageForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        
        try {
            const response = await fetch(`${API_BASE}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            if (response.ok) {
                alert('Message sent successfully! We will contact you soon.');
                e.target.reset();
            } else {
                throw new Error('Failed to send message');
            }
        } catch (error) {
            alert('Error sending message. Please try again.');
        }
    });
}

function changeMainImage(url, thumbnail) {
    document.getElementById('mainImage').src = url;
    document.querySelectorAll('.car-details-grid img[style*="border: 2px"]').forEach(img => {
        img.style.border = '2px solid transparent';
    });
    thumbnail.style.border = '2px solid var(--accent)';
}

loadCarDetails();
