// src/routes/publicRoutes.js

const express = require('express'); // <-- 1. Importa o módulo Express
const router = express.Router();    // <-- 2. Inicializa o objeto Router

const AuthController = require('../controllers/AuthController');
const ServicoController = require('../controllers/ServicoController');
const ProfissionalController = require('../controllers/ProfissionalController'); // <--- ADICIONE ESTA LINHA!
const SlotController = require('../controllers/SlotController'); // <-- NOVO IMPORT
// Rota para Cadastro e Login...
router.post('/auth/register', AuthController.registerProfile);
router.post('/auth/login', AuthController.login);

// ROTA PÚBLICA: Cliente lista todos os serviços disponíveis no sistema
router.get('/servicos/all', ServicoController.listAllServices); 

// ROTA PÚBLICA: Cliente lista todos os salões disponíveis
// GET /api/saloes
router.get('/saloes', ProfissionalController.listAllSalons); // <-- Nova rota de listagem

// ROTA PÚBLICA: Cliente obtém detalhes de um salão específico (e seus serviços)
// GET /api/saloes/:uid
router.get('/saloes/:uid', ProfissionalController.getSalonDetails); // <-- NOVA ROTA

// ROTA PÚBLICA: Calcula os horários disponíveis para um serviço e dia
// GET /api/slots/available?salaoId=X&servicoId=Y&date=Z
router.get('/slots/available', SlotController.getAvailableSlots); // <-- NOVA ROTA

module.exports = router;