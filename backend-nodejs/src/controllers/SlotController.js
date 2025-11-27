// src/controllers/SlotController.js

const { db } = require('../config/firebase');
const moment = require('moment-timezone'); 

const AGENDAMENTOS_COLLECTION = 'agendamentos';
const SERVICOS_COLLECTION = 'servicos';
const HORARIOS_COLLECTION = 'horarios_operacao';

// ----------------------------------------------------
// Função Auxiliar: Obter Horários Ocupados (Agendamentos)
// ----------------------------------------------------
const getOccupiedSlots = async (salao_uid, dateMoment) => {
    // 1. Define o início e fim do dia
    const startOfDay = dateMoment.clone().startOf('day').toDate();
    const endOfDay = dateMoment.clone().endOf('day').toDate();
    
    // 2. Busca agendamentos confirmados para aquele dia
    const snapshot = await db.collection(AGENDAMENTOS_COLLECTION)
        .where('salao_uid', '==', salao_uid)
        .where('status', '==', 'confirmado')
        .where('data_hora_inicio', '>=', startOfDay)
        .where('data_hora_inicio', '<=', endOfDay)
        .get();

    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            start: moment(data.data_hora_inicio.toDate()),
            end: moment(data.data_hora_fim.toDate())
        };
    });
};

// ----------------------------------------------------
// Função Principal: CALCULAR SLOTS DISPONÍVEIS
// ----------------------------------------------------
exports.getAvailableSlots = async (req, res) => {
    const { salaoId, servicoId, date } = req.query; // Recebe ID e Data da URL

    if (!salaoId || !servicoId || !date) {
        return res.status(400).json({ message: 'Parâmetros salaoId, servicoId e date são obrigatórios.' });
    }

    try {
        // 1. Obter Duração do Serviço
        const servicoDoc = await db.collection(SERVICOS_COLLECTION).doc(servicoId).get();
        if (!servicoDoc.exists) {
            return res.status(404).json({ message: 'Serviço não encontrado.' });
        }
        const duracao = servicoDoc.data().duracao_minutos;

        // 2. Obter Horário de Operação do Salão para o dia específico
        const dateMoment = moment.tz(date, 'YYYY-MM-DD', 'America/Sao_Paulo');
        const dia_semana = dateMoment.day();

        const horarioSnap = await db.collection(HORARIOS_COLLECTION)
            .where('salao_uid', '==', salaoId)
            .where('dia_semana', '==', dia_semana)
            .get();

        if (horarioSnap.empty) {
            return res.status(200).json({ slots: [], message: 'Salão fechado ou sem horário definido.' });
        }
        const { hora_inicio, hora_fim } = horarioSnap.docs[0].data();

        // 3. Obter Horários Já Ocupados
        const occupiedSlots = await getOccupiedSlots(salaoId, dateMoment);
        
        // --- Geração dos Slots ---
        const slots = [];
        let currentTime = dateMoment.clone().set({ 
            hour: parseInt(hora_inicio.split(':')[0]), 
            minute: parseInt(hora_inicio.split(':')[1]) 
        });
        
        const closingTime = dateMoment.clone().set({ 
            hour: parseInt(hora_fim.split(':')[0]), 
            minute: parseInt(hora_fim.split(':')[1]) 
        });

        while (currentTime.clone().add(duracao, 'minutes').isSameOrBefore(closingTime)) {
            const slotEndTime = currentTime.clone().add(duracao, 'minutes');
            let isAvailable = true;

            // 4. Checar Conflito (sobreposição) com slots ocupados
            for (const occupied of occupiedSlots) {
                // Conflito: Ocupado termina DEPOIS do slot start E Ocupado começa ANTES do slot end
                if (occupied.end.isAfter(currentTime) && occupied.start.isBefore(slotEndTime)) {
                    isAvailable = false;
                    break;
                }
            }

            if (isAvailable) {
                slots.push({
                    time: currentTime.format('HH:mm'),
                    dateTime: currentTime.toISOString() // O formato completo para enviar no agendamento
                });
            }
            
            // Avança para o próximo slot (Ex: avança de 30 em 30 minutos)
            currentTime.add(30, 'minutes'); 
        }

        return res.status(200).json({ slots, message: 'Slots calculados com sucesso.' });

    } catch (error) {
        console.error("Erro ao calcular slots:", error.message);
        return res.status(500).json({ message: 'Erro interno ao calcular slots.' });
    }
};