// src/controllers/HorarioController.js

const { db, admin } = require('../config/firebase');

const HORARIOS_COLLECTION = 'horarios_operacao';

// ----------------------------------------------------
// Função 1: CRUD: Definir/Atualizar Horários de Operação
// ----------------------------------------------------
exports.setOperatingHours = async (req, res) => {
    const salao_uid = req.user.uid;
    // O corpo da requisição deve ser um array de objetos, um para cada dia da semana.
    const { horarios } = req.body; 

    if (!Array.isArray(horarios)) {
        return res.status(400).json({ message: 'O corpo da requisição deve ser um array de horários.' });
    }

    try {
        // Deleta os horários antigos do salão para simplificar a atualização
        const oldDocs = await db.collection(HORARIOS_COLLECTION)
            .where('salao_uid', '==', salao_uid)
            .get();
        oldDocs.forEach(doc => doc.ref.delete());

        const batch = db.batch();
        const diasSalvos = [];

        for (const horario of horarios) {
            // Validação básica
            if (horario.dia_semana === undefined || !horario.hora_inicio || !horario.hora_fim) continue;
            
            // Cria um novo documento de horário
            const newDocRef = db.collection(HORARIOS_COLLECTION).doc();
            batch.set(newDocRef, {
                salao_uid,
                dia_semana: parseInt(horario.dia_semana),
                hora_inicio: horario.hora_inicio, // Ex: "09:00"
                hora_fim: horario.hora_fim,       // Ex: "18:00"
                createdAt: admin.firestore.FieldValue.serverTimestamp()
            });
            diasSalvos.push(horario.dia_semana);
        }

        await batch.commit();
        
        return res.status(200).json({ 
            message: `Horários de operação atualizados para ${diasSalvos.length} dias.`,
            dias: diasSalvos
        });

    } catch (error) {
        console.error("Erro ao definir horários:", error.message);
        return res.status(500).json({ message: 'Erro interno ao definir horários.' });
    }
};

// ----------------------------------------------------
// Função 2: Obter Horários de Operação
// ----------------------------------------------------
exports.getOperatingHours = async (req, res) => {
    const { salaoId } = req.params; // Usado para rotas públicas (GET /api/horarios/:salaoId)
    const targetUid = salaoId || req.user.uid; // Se salaoId for passado, usa ele. Se não, usa o UID logado.

    try {
        const snapshot = await db.collection(HORARIOS_COLLECTION)
            .where('salao_uid', '==', targetUid)
            .orderBy('dia_semana', 'asc')
            .get();

        const horarios = snapshot.docs.map(doc => doc.data());
        
        return res.status(200).json(horarios);

    } catch (error) {
        console.error("Erro ao obter horários:", error.message);
        return res.status(500).json({ message: 'Erro interno ao obter horários.' });
    }
};