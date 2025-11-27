const { db, admin } = require('../config/firebase');
const moment = require('moment-timezone'); 

// CONSTANTES DE COLEÇÃO
const AGENDAMENTOS_COLLECTION = 'agendamentos';
const SERVICOS_COLLECTION = 'servicos';
const USERS_COLLECTION = 'usuarios';
const HORARIOS_COLLECTION = 'horarios_operacao'; 

// ----------------------------------------------------
// Função Auxiliar: VERIFICA DISPONIBILIDADE
// ----------------------------------------------------
const checkAvailability = async (salao_uid, startTime, endTime) => {
    const startTimestamp = admin.firestore.Timestamp.fromDate(startTime.toDate());
    const endTimestamp = admin.firestore.Timestamp.fromDate(endTime.toDate());
    
    const conflictingAppointments = await db.collection(AGENDAMENTOS_COLLECTION)
        .where('salao_uid', '==', salao_uid)
        .where('status', '==', 'confirmado') 
        .where('data_hora_fim', '>', startTimestamp) 
        .where('data_hora_inicio', '<', endTimestamp) 
        .get();

    return conflictingAppointments.size > 0;
};

// ----------------------------------------------------
// Função 1: CRIAR AGENDAMENTO
// ----------------------------------------------------
exports.createAppointment = async (req, res) => {
    // (Lógica mantida conforme versão anterior, focando na correção do update/list abaixo)
    // ...
    const cliente_uid = req.user.uid; 
    const { servico_id, salao_uid, data_inicio } = req.body;

    if (!servico_id || !salao_uid || !data_inicio) return res.status(400).json({ message: 'Campos obrigatórios ausentes.' });

    try {
        const servicoDoc = await db.collection(SERVICOS_COLLECTION).doc(servico_id).get();
        if (!servicoDoc.exists) return res.status(404).json({ message: 'Serviço não encontrado.' });
        
        const duracao_minutos = servicoDoc.data().duracao_minutos;
        const startTime = moment.tz(data_inicio, 'America/Sao_Paulo'); 
        const endTime = startTime.clone().add(duracao_minutos, 'minutes');

        // Aqui você deve adicionar a lógica de checkAvailability de horário de operação se já a implementou
        // ...

        const novoAgendamento = {
            cliente_uid, salao_uid, servico_id,
            data_hora_inicio: admin.firestore.Timestamp.fromDate(startTime.toDate()),
            data_hora_fim: admin.firestore.Timestamp.fromDate(endTime.toDate()),
            status: 'confirmado',
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        };
        const docRef = await db.collection(AGENDAMENTOS_COLLECTION).add(novoAgendamento);
        return res.status(201).json({ message: 'Agendamento criado!', id: docRef.id, agendamento: novoAgendamento });
    } catch (error) {
        console.error("Erro ao criar:", error.message);
        return res.status(500).json({ message: 'Erro interno.' });
    }
};

// ----------------------------------------------------
// Função 2: LISTAR AGENDAMENTOS DO CLIENTE
// ----------------------------------------------------
exports.listClientAppointments = async (req, res) => {
    const cliente_uid = req.user.uid;

    try {
        const snapshot = await db.collection(AGENDAMENTOS_COLLECTION)
            .where('cliente_uid', '==', cliente_uid)
            .orderBy('data_hora_inicio', 'desc') 
            .get();

        if (snapshot.empty) return res.status(200).json([]);

        const salaoUids = new Set();
        const servicoIds = new Set();
        
        snapshot.docs.forEach(doc => {
            const data = doc.data();
            if (data.salao_uid) salaoUids.add(data.salao_uid);
            if (data.servico_id) servicoIds.add(data.servico_id);
        });

        const salaoDocs = await db.collection(USERS_COLLECTION).where(admin.firestore.FieldPath.documentId(), 'in', Array.from(salaoUids)).get();
        const saloesMap = {};
        salaoDocs.forEach(doc => saloesMap[doc.id] = doc.data().nome);

        const servicoDocs = await db.collection(SERVICOS_COLLECTION).where(admin.firestore.FieldPath.documentId(), 'in', Array.from(servicoIds)).get();
        const servicosMap = {};
        servicoDocs.forEach(doc => servicosMap[doc.id] = doc.data().nome);

        const agendamentos = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id, ...data,
                salao_nome: saloesMap[data.salao_uid] || 'Salão Desconhecido',
                servico_nome: servicosMap[data.servico_id] || 'Serviço Removido',
                data_hora_inicio: data.data_hora_inicio.toDate().toISOString(),
                data_hora_fim: data.data_hora_fim.toDate().toISOString(),
            };
        });

        return res.status(200).json(agendamentos);
    } catch (error) {
        console.error("Erro ao listar cliente:", error.message);
        return res.status(500).json({ message: 'Erro interno.' });
    }
};

// ----------------------------------------------------
// Função 3: LISTAR AGENDA DO SALÃO (CORRIGIDA COM JOIN E ISO DATE)
// ----------------------------------------------------
exports.listSalonAgenda = async (req, res) => {
    const salao_uid = req.user.uid; 

    try {
        const snapshot = await db.collection(AGENDAMENTOS_COLLECTION)
            .where('salao_uid', '==', salao_uid)
            .orderBy('data_hora_inicio', 'asc') 
            .get();

        if (snapshot.empty) return res.status(200).json([]);
        
        const clienteUids = new Set();
        const servicoIds = new Set();
        
        snapshot.docs.forEach(doc => {
            const data = doc.data();
            if (data.cliente_uid) clienteUids.add(data.cliente_uid);
            if (data.servico_id) servicoIds.add(data.servico_id);
        });

        // 3. Busca Nomes dos Clientes
        const clientesMap = {};
        if (clienteUids.size > 0) {
            const clienteDocs = await db.collection(USERS_COLLECTION)
                .where(admin.firestore.FieldPath.documentId(), 'in', Array.from(clienteUids))
                .get();
            clienteDocs.forEach(doc => {
                clientesMap[doc.id] = doc.data().nome;
            });
        }

        // 4. Busca Nomes dos Serviços
        const servicosMap = {};
        if (servicoIds.size > 0) {
            const servicoDocs = await db.collection(SERVICOS_COLLECTION)
                .where(admin.firestore.FieldPath.documentId(), 'in', Array.from(servicoIds))
                .get();
            servicoDocs.forEach(doc => {
                servicosMap[doc.id] = doc.data().nome;
            });
        }
        
        // 5. Monta a resposta
        const agendamentos = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                // Garante que os nomes sejam enviados
                cliente_nome: clientesMap[data.cliente_uid] || 'Cliente Desconhecido',
                servico_nome: servicosMap[data.servico_id] || 'Serviço Removido',
                // IMPORTANTE: Envia como ISO String para evitar erro de parse no Kotlin/React
                data_hora_inicio: data.data_hora_inicio.toDate().toISOString(),
                data_hora_fim: data.data_hora_fim.toDate().toISOString(),
            };
        });

        return res.status(200).json(agendamentos);

    } catch (error) {
        console.error("Erro ao listar agenda do salão:", error.message);
        return res.status(500).json({ message: 'Erro interno ao listar agenda.' });
    }
};

// ----------------------------------------------------
// Função 4: ATUALIZAR STATUS DO AGENDAMENTO (CORRIGIDA PARA ARQUIVAR)
// ----------------------------------------------------
exports.updateAppointmentStatus = async (req, res) => {
    const { id } = req.params; 
    const { status } = req.body; 
    const user_uid = req.user.uid; 

    // CORREÇÃO 1: Permitir o status 'arquivado'
    if (!status || !['cancelado', 'realizado', 'confirmado', 'arquivado'].includes(status)) {
        return res.status(400).json({ message: 'Status inválido.' });
    }

    try {
        const appointmentRef = db.collection(AGENDAMENTOS_COLLECTION).doc(id);
        const appointmentDoc = await appointmentRef.get();

        if (!appointmentDoc.exists) {
            return res.status(404).json({ message: 'Agendamento não encontrado.' });
        }

        const appointmentData = appointmentDoc.data();
        
        // Verificação de Permissão
        if (appointmentData.cliente_uid !== user_uid && appointmentData.salao_uid !== user_uid) {
            return res.status(403).json({ message: 'Sem permissão.' });
        }

        // Restrição: Apenas Salão pode marcar como realizado
        if (status === 'realizado' && appointmentData.salao_uid !== user_uid) {
            return res.status(403).json({ message: 'Apenas o Salão pode marcar como realizado.' });
        }
        
        // CORREÇÃO 2: Permitir mudança se for para 'arquivado', mesmo que já finalizado.
        // Se NÃO for arquivar, e JÁ estiver finalizado, bloqueia.
        if (status !== 'arquivado' && (appointmentData.status === 'cancelado' || appointmentData.status === 'realizado')) {
            return res.status(400).json({ message: `Agendamento já finalizado (${appointmentData.status}).` });
        }

        await appointmentRef.update({
            status: status,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });

        return res.status(200).json({ 
            message: `Status atualizado para ${status}.`,
            novo_status: status
        });

    } catch (error) {
        console.error("Erro ao atualizar status:", error.message);
        return res.status(500).json({ message: 'Erro interno ao atualizar.' });
    }
};