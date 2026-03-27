require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const carsRoutes = require('./routes/cars');
const messagesRoutes = require('./routes/messages');
const contactRoutes = require('./routes/contact');
const adminRoutes = require('./routes/admin');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

app.use(session({
    secret: process.env.SESSION_SECRET || 'car-dealer-secret-key-2024',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        maxAge: 24 * 60 * 60 * 1000
    }
}));

app.use('/api/cars', carsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.get('/inventory', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/inventory.html'));
});

app.get('/car-details', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/car-details.html'));
});

app.get('/admin/login', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/admin/login.html'));
});

app.get('/admin/dashboard', (req, res) => {
    if (!req.session.adminId) {
        return res.redirect('/admin/login');
    }
    res.sendFile(path.join(__dirname, '../public/admin/dashboard.html'));
});

app.get('/admin/inventory', (req, res) => {
    if (!req.session.adminId) {
        return res.redirect('/admin/login');
    }
    res.sendFile(path.join(__dirname, '../public/admin/inventory.html'));
});

app.get('/admin/messages', (req, res) => {
    if (!req.session.adminId) {
        return res.redirect('/admin/login');
    }
    res.sendFile(path.join(__dirname, '../public/admin/messages.html'));
});

app.get('/admin/contact', (req, res) => {
    if (!req.session.adminId) {
        return res.redirect('/admin/login');
    }
    res.sendFile(path.join(__dirname, '../public/admin/contact.html'));
});

app.get('/admin/password', (req, res) => {
    if (!req.session.adminId) {
        return res.redirect('/admin/login');
    }
    res.sendFile(path.join(__dirname, '../public/admin/password.html'));
});

app.listen(PORT, () => {
    console.log(`Car Dealer Server running on http://localhost:${PORT}`);
});
