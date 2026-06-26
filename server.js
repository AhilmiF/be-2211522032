require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { checkConnection } = require('./config/db');
const coffeesRouter = require('./routes/coffees');

const app = express();
app.use(cors());
app.use(express.json());

const STUDENT = {
  name: 'Ahmad Hilmi Fahrezi',
  nim: '2211522032',
};
// Root endpoint - Wajib ada biar frontend asisten ngasih izin masuk
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Backend is running'
  });
});
// ===================== GET /health =====================
app.get('/health', async (req, res) => {
  const isConnected = await checkConnection();

  if (isConnected) {
    return res.json({
      status: 'success',
      message: 'Backend is running',
      database: 'connected',
      student: STUDENT,
    });
  }

  return res.status(500).json({
    status: 'error',
    message: 'Backend is running, but database is not connected',
    database: 'disconnected',
    student: STUDENT,
  });
});

// ===================== GET /schema =====================
app.get('/schema', (req, res) => {
  res.json({
    student: STUDENT,
    resource: {
      name: 'coffees',
      label: 'Data Kopi & Roasting',
      description:
        'Aplikasi untuk mengelola data biji kopi dan riwayat proses roasting-nya',
    },
    fields: [
      {
        name: 'name',
        label: 'Nama Kopi',
        type: 'text',
        required: true,
        showInTable: true,
      },
      {
        name: 'origin',
        label: 'Asal Biji Kopi',
        type: 'text',
        required: true,
        showInTable: true,
      },
      {
        name: 'roast_level',
        label: 'Tingkat Roasting',
        type: 'text',
        required: true,
        showInTable: true,
      },
      {
        name: 'roast_date',
        label: 'Tanggal Roasting',
        type: 'date',
        required: false,
        showInTable: true,
      },
      {
        name: 'weight_kg',
        label: 'Berat Hasil (kg)',
        type: 'number',
        required: false,
        showInTable: true,
      },
      {
        name: 'notes',
        label: 'Catatan Rasa / Aroma',
        type: 'text',
        required: false,
        showInTable: false,
      },
    ],
    endpoints: {
      list: '/coffees',
      detail: '/coffees/{id}',
      create: '/coffees',
      update: '/coffees/{id}',
      delete: '/coffees/{id}',
    },
  });
});

// ===================== CRUD Resource =====================
app.use('/coffees', coffeesRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Endpoint not found',
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Backend be-2211522032 berjalan di port ${PORT}`);
});
