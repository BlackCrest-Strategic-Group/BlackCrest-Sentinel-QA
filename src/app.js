require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const tenantMiddleware = require('./middleware/tenantMiddleware');
const { authenticate } = require('./middleware/authMiddleware');
const errorMiddleware = require('./middleware/errorMiddleware');

const app = express();

app.use(helmet());
app.use(morgan('combined'));
app.use(express.json());

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
}));

// Public routes
app.use('/api/auth', require('./routes/auth'));

app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// All routes below require auth + tenant context
app.use('/api', authenticate, tenantMiddleware);

app.use('/api/suppliers', require('./routes/suppliers'));
app.use('/api/rfq', require('./routes/rfq'));
app.use('/api/purchase-orders', require('./routes/purchaseOrders'));
app.use('/api/invoices', require('./routes/invoices'));
app.use('/api/compliance', require('./routes/compliance'));
app.use('/api/ai', require('./routes/ai'));

app.use(errorMiddleware);

module.exports = app;
