import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import simuladoRoutes from './routes/simulado.js';
import authRoutes from './routes/auth.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Registro das rotas
app.use('/api/simulado', simuladoRoutes);
app.use('/api/auth', authRoutes);

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});