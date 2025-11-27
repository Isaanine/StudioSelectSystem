// src/controllers/ServicoController.js

const { db, admin } = require('../config/firebase');

const SERVICOS_COLLECTION = 'servicos';

// ----------------------------------------------------
// 1. CRIAR SERVIÇO
// ----------------------------------------------------
exports.createService = async (req, res) => {
    const salao_uid = req.user.uid; 
    const { nome, descricao, preco, duracao_minutos } = req.body;

    if (!nome || !preco || !duracao_minutos) {
        return res.status(400).json({ message: 'Preencha todos os campos obrigatórios.' });
    }

    try {
        const novoServico = {
            nome,
            descricao: descricao || '',
            preco: parseFloat(preco),
            duracao_minutos: parseInt(duracao_minutos),
            salao_uid: salao_uid,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            ativo: true
        };

        const docRef = await db.collection(SERVICOS_COLLECTION).add(novoServico);

        return res.status(201).json({ 
            message: 'Serviço criado com sucesso!', 
            id: docRef.id,
            servico: novoServico
        });

    } catch (error) {
        console.error("Erro ao criar serviço:", error.message);
        return res.status(500).json({ message: 'Erro interno ao criar serviço.' });
    }
};

// ----------------------------------------------------
// 2. LISTAR MEUS SERVIÇOS (Salão Logado)
// ----------------------------------------------------
exports.listMyServices = async (req, res) => {
    const salao_uid = req.user.uid;

    try {
        const snapshot = await db.collection(SERVICOS_COLLECTION)
            .where('salao_uid', '==', salao_uid)
            .get();

        const servicos = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        return res.status(200).json(servicos);

    } catch (error) {
        console.error("Erro ao listar serviços:", error.message);
        return res.status(500).json({ message: 'Erro interno ao listar serviços.' });
    }
};

// ----------------------------------------------------
// 3. LISTAR TODOS (Público/Cliente)
// ----------------------------------------------------
exports.listAllServices = async (req, res) => {
    try {
        const snapshot = await db.collection(SERVICOS_COLLECTION)
            .where('ativo', '==', true)
            .get();

        const servicos = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        return res.status(200).json(servicos);
    } catch (error) {
        return res.status(500).json({ message: 'Erro ao listar.' });
    }
};

// ----------------------------------------------------
// 4. ATUALIZAR SERVIÇO (NOVO)
// ----------------------------------------------------
exports.updateService = async (req, res) => {
    const { id } = req.params;
    const salao_uid = req.user.uid; // Quem está tentando editar?
    const { nome, descricao, preco, duracao_minutos } = req.body;

    try {
        const servicoRef = db.collection(SERVICOS_COLLECTION).doc(id);
        const doc = await servicoRef.get();

        if (!doc.exists) {
            return res.status(404).json({ message: 'Serviço não encontrado.' });
        }

        // Segurança: Só o dono pode editar
        if (doc.data().salao_uid !== salao_uid) {
            return res.status(403).json({ message: 'Sem permissão para editar este serviço.' });
        }

        await servicoRef.update({
            nome,
            descricao,
            preco: parseFloat(preco),
            duracao_minutos: parseInt(duracao_minutos),
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });

        return res.status(200).json({ message: 'Serviço atualizado com sucesso!' });

    } catch (error) {
        console.error("Erro ao atualizar:", error);
        return res.status(500).json({ message: 'Erro ao atualizar serviço.' });
    }
};

// ----------------------------------------------------
// 5. EXCLUIR SERVIÇO (NOVO)
// ----------------------------------------------------
exports.deleteService = async (req, res) => {
    const { id } = req.params;
    const salao_uid = req.user.uid;

    try {
        const servicoRef = db.collection(SERVICOS_COLLECTION).doc(id);
        const doc = await servicoRef.get();

        if (!doc.exists) return res.status(404).json({ message: 'Serviço não encontrado.' });

        // Segurança: Só o dono pode excluir
        if (doc.data().salao_uid !== salao_uid) {
            return res.status(403).json({ message: 'Sem permissão para excluir este serviço.' });
        }

        await servicoRef.delete(); // Deleta do banco

        return res.status(200).json({ message: 'Serviço excluído com sucesso.' });

    } catch (error) {
        console.error("Erro ao excluir:", error);
        return res.status(500).json({ message: 'Erro ao excluir serviço.' });
    }
};