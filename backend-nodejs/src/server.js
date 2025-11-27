// src/server.js

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { db } = require('./config/firebase'); 
const publicRoutes = require('./routes/publicRoutes');
const protectedRoutes = require('./routes/protectedRoutes'); // <-- Importar rotas protegidas

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para JSON e CORS
app.use(express.json());
app.use(cors());

// Conexão das Rotas
app.use('/api', publicRoutes);
app.use('/api', protectedRoutes); // <-- Conecta as rotas protegidas
// Rota de Teste Simples
app.get('/', (req, res) => {
    res.json({ message: "API do Salão de Beleza está online!", status: "OK" });
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});