// Express server: API + serves the front-end from one address (http://localhost:3000).
// Shared file: frozen after kickoff (each member edits only their own router file).
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Middleware: logger prints the method and URL of every request
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()}  ${req.method} ${req.url}`);
  next();
});

// Serve the whole front-end (user pages, and admin pages under /admin/)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// One router per member
app.use('/packages', require('./routes/packages'));           // Member 1
app.use('/bookings', require('./routes/bookings'));           // Member 2
app.use('/photographers', require('./routes/photographers')); // Member 3
app.use('/messages', require('./routes/messages'));           // Member 4
app.use('/stats', require('./routes/stats'));                 // Member 5
app.use('/portfolio', require('./routes/portfolio'));         // Member 5

// 404 handler (must stay after all routers)
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler (Express 4 does not catch async errors: use try/catch + next(err) in routes)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
