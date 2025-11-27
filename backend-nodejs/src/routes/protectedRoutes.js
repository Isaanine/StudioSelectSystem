// src/routes/protectedRoutes.js (COMPLETO E CORRIGIDO)

const express = require('express');
const router = express.Router();

// Importa o Middleware de Proteção
const { protect } = require('../middlewares/authMiddleware');

// Importa os Controladores
const ServicoController = require('../controllers/ServicoController');
const AgendamentoController = require('../controllers/AgendamentoController');
const ProfissionalController = require('../controllers/ProfissionalController'); 
const AuthController = require('../controllers/AuthController'); // <-- CORREÇÃO CRÍTICA AQUI!
const HorarioController = require('../controllers/HorarioController'); // <-- NOVO IMPORT

// -----------------------------------------------------------
// 1. ROTAS DE GESTÃO DE SERVIÇOS (Geralmente para Salões/Administradores)
// -----------------------------------------------------------

// Criar
router.post('/servicos/create', protect, ServicoController.createService);

// Listar Meus
router.get('/servicos/my', protect, ServicoController.listMyServices);

// ATUALIZAR (NOVO)
router.put('/servicos/:id', protect, ServicoController.updateService);

// EXCLUIR (NOVO)
router.delete('/servicos/:id', protect, ServicoController.deleteService);
// ... (Rotas de Agendamento existentes)

// -----------------------------------------------------------
// 2. ROTAS DE AGENDAMENTO (Geralmente para Clientes)
// -----------------------------------------------------------
// ROTA PROTEGIDA: Cliente cria um novo agendamento
router.post('/agendamentos/create', protect, AgendamentoController.createAppointment);

// ROTA PROTEGIDA: Cliente lista seus agendamentos
router.get('/agendamentos/my', protect, AgendamentoController.listClientAppointments);

// ROTA PROTEGIDA: Salão lista sua agenda completa
router.get('/agendamentos/salon-agenda', protect, AgendamentoController.listSalonAgenda);

// ROTA PROTEGIDA: Atualiza o status de um agendamento (Cancelamento/Realização)
router.patch('/agendamentos/status/:id', protect, AgendamentoController.updateAppointmentStatus);


// -----------------------------------------------------------
// 3. ROTAS DE PERFIL E AUTENTICAÇÃO (PROTEGIDAS)
// -----------------------------------------------------------

// ROTA CRÍTICA: Retorna as informações do perfil (incluindo o 'tipo' de usuário)
router.get('/user/profile', protect, AuthController.getProfile);

// NOVA ROTA: Atualizar dados do perfil (incluindo Instagram)
router.put('/user/profile', protect, AuthController.updateProfile);
// ...
// ROTA PROTEGIDA: Teste de Token
router.get('/test-token', protect, (req, res) => {
    res.status(200).json({ 
        message: "Token validado com sucesso!",
        user_info: { uid: req.user.uid, email: req.user.email, exp: req.user.exp } 
    });
});




// -----------------------------------------------------------
// ROTAS DE GESTÃO DE HORÁRIOS (APENAS PARA SALÃO)
// -----------------------------------------------------------

// POST /api/horarios/set: Salão define seus horários de atendimento
router.post('/horarios/set', protect, HorarioController.setOperatingHours);

// ROTA CRÍTICA FALTANTE: Salão vê seus horários definidos
// GET /api/horarios/my
router.get('/horarios/my', protect, HorarioController.getOperatingHours); // <-- ESTA ROTA DEVE ESTAR PRESENTE!

module.exports = router;