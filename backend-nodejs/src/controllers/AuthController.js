// src/controllers/AuthController.js (COMPLETO)

const { admin, db } = require('../config/firebase');

// Coleções do Firestore
const USERS_COLLECTION = 'usuarios';

// ----------------------------------------------------
// Função 1: REGISTRO DE PERFIL (PÓS-AUTENTICAÇÃO)
// ----------------------------------------------------
exports.registerProfile = async (req, res) => {
    // Busca o 'uid' diretamente do corpo da requisição (req.body)
    const { uid, email, nome, telefone, tipo = 'cliente' } = req.body; 
    
    const userId = uid; 

    // 1. Verificação Mínima
    if (!userId || !email || !nome) { 
        return res.status(400).json({ message: 'Campos obrigatórios ausentes: UID, email e nome.' });
    }

    try {
        // 2. Salvar dados adicionais no Firestore
        await db.collection(USERS_COLLECTION).doc(userId).set({
            uid: userId,
            nome: nome,
            email: email,
            telefone: telefone || null, 
            tipo: tipo, 
            ativo: true, 
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
        
        return res.status(201).json({ 
            message: 'Perfil de usuário salvo com sucesso no Firestore!', 
            uid: userId,
            tipo: tipo
        });

    } catch (error) {
        console.error("Erro ao salvar perfil no Firestore:", error.message);
        
        if (error.code && error.code === 'auth/email-already-in-use') {
             return res.status(409).json({ message: 'Este e-mail já está em uso.' });
        }
        
        return res.status(500).json({ message: 'Erro interno ao salvar perfil. Consulte os logs do servidor.' });
    }
};

// ----------------------------------------------------
// Função 2: LOGIN DE USUÁRIO (Placeholder)
// ----------------------------------------------------
exports.login = async (req, res) => {
    return res.status(200).json({ 
        message: 'Endpoint de login configurado. O cliente deve autenticar via Firebase Client SDK.'
    });
};


// OBTER PERFIL (GET)
exports.getProfile = async (req, res) => {
    const userId = req.user.uid; 

    try {
        const userDoc = await db.collection(USERS_COLLECTION).doc(userId).get();

        if (!userDoc.exists) {
            return res.status(404).json({ message: 'Perfil não encontrado.' });
        }

       const data = userDoc.data();
        return res.status(200).json({
            uid: data.uid,
            nome: data.nome,
            email: data.email,
            tipo: data.tipo,
            telefone: data.telefone || '',
            instagram: data.instagram || '',
            bio: data.bio || '',
            endereco: data.endereco || '',
            bairro: data.bairro || ''
        });
    } catch (error) {
        console.error("Erro ao buscar perfil:", error.message);
        return res.status(500).json({ message: 'Erro interno.' });
    }
};
// ATUALIZAR PERFIL (PUT)
exports.updateProfile = async (req, res) => {
    const userId = req.user.uid;
    // Novos campos: bio, endereco, bairro
    const { nome, telefone, instagram, bio, endereco, bairro } = req.body; 

    try {
        const updateData = {};
        if (nome) updateData.nome = nome;
        if (telefone) updateData.telefone = telefone;
        if (instagram !== undefined) updateData.instagram = instagram;
        if (bio !== undefined) updateData.bio = bio;           // Bio/Detalhes
        if (endereco !== undefined) updateData.endereco = endereco; // Endereço completo
        if (bairro !== undefined) updateData.bairro = bairro;       // Região para filtro

        await db.collection(USERS_COLLECTION).doc(userId).update(updateData);

        return res.status(200).json({ message: 'Perfil atualizado com sucesso!' });
    } catch (error) {
        console.error("Erro ao atualizar:", error.message);
        return res.status(500).json({ message: 'Erro interno.' });
    }
};