const pool = require('../config/database');

const authMiddleware = (req, res, next) => {
    if (!req.session.adminId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    next();
};

const isAuthenticated = (req) => {
    return req.session.adminId !== undefined;
};

module.exports = { authMiddleware, isAuthenticated };
