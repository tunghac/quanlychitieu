const express = require('express');
const cors = require('cors');
require('dotenv').config();

const quanLyThuChiRoutes = require('./routes/quanly_thuchi.route');
const authRoutes = require('./routes/auth.route');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api', quanLyThuChiRoutes);
app.use('/api', authRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API running on ${PORT}`);
});
