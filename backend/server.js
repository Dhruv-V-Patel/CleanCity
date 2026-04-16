const express = require('express');
require('dotenv').config();
const cors = require('cors');
const app = express();

// Import database configuration (initializes connection)
require('./config/database');

// Import routes
const signupRoutes = require('./routes/signup');
const loginRoutes = require('./routes/login');
const userRoutes = require('./routes/users');
const complaintRoutes = require('./routes/complaints');
const adminRoutes = require('./routes/admin');
const staffRoutes = require('./routes/staff');
const forgotPasswordRoutes = require('./routes/forgotpass');
const resetPasswordRoutes = require('./routes/resetpass');

const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use(express.static('public'));
app.use(cors());

// Routes
app.use('/api/signup', signupRoutes);
app.use('/api/login', loginRoutes);
app.use('/api/users', userRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/forgot-password', forgotPasswordRoutes);
app.use('/api/reset-password', resetPasswordRoutes);

app.get('/', (req, res) => res.status(200).send('Hello World!'));

app.listen(PORT, () => {
  console.log('Server is running on http://localhost:3000');
});