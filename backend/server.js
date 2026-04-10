import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// Basic endpoint just to show backend is alive
app.get('/api/status', (req, res) => {
  res.json({ status: 'Online', service: 'Blockchain Voting' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
