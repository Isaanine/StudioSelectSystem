const { admin, db } = require('../config/firebase');

const USERS_COLLECTION = 'usuarios';
const SERVICOS_COLLECTION = 'servicos';

// ----------------------------------------------------
// Função 1: CADASTRO DE NOVO PROFISSIONAL (Ação do Salão/Admin)
// ----------------------------------------------------
exports.createProfessional = async (req, res) => {
    const salao_principal_uid = req.user.uid; 
    const { email, password, nome, funcao } = req.body;

    if (!email || !password || !nome || !funcao) {
        return res.status(400).json({ message: 'Preencha todos os campos: email, password, nome e função.' });
    }

    try {
        const userRecord = await admin.auth().createUser({
            email,
            password,
            displayName: nome,
        });

        const userId = userRecord.uid;

        await db.collection(USERS_COLLECTION).doc(userId).set({
            uid: userId,
            nome: nome,
            email: email,
            tipo: 'profissional', 
            funcao: funcao,
            salao_principal_uid: salao_principal_uid, 
            ativo: true,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
        
        return res.status(201).json({ 
            message: 'Profissional cadastrado com sucesso!', 
            uid: userId,
            nome: nome
        });

    } catch (error) {
        console.error("Erro no cadastro de profissional:", error.code, error.message);
        let status = 500;
        let message = 'Erro interno do servidor.';

        if (error.code === 'auth/email-already-in-use') {
            status = 409;
            message = 'Este e-mail já está em uso por outro usuário.';
        }
        return res.status(status).json({ message: message });
    }
};

// ----------------------------------------------------
// Função 2: LISTAR PROFISSIONAIS DO SEU SALÃO
// ----------------------------------------------------
exports.listMyProfessionals = async (req, res) => {
    const salao_principal_uid = req.user.uid;

    try {
        const snapshot = await db.collection(USERS_COLLECTION)
            .where('salao_principal_uid', '==', salao_principal_uid)
            .get();

        const profissionais = snapshot.docs.map(doc => ({
            id: doc.id,
            nome: doc.data().nome,
            email: doc.data().email,
            funcao: doc.data().funcao,
            ativo: doc.data().ativo
        }));

        return res.status(200).json(profissionais);

    } catch (error) {
        console.error("Erro ao listar profissionais:", error.message);
        return res.status(500).json({ message: 'Erro interno ao listar profissionais.' });
    }
};

// ----------------------------------------------------
// Função 3: LISTAR TODOS OS SALÕES DISPONÍVEIS (Para Clientes)
// ATUALIZADO: Inclui Bairro e Instagram, remove Funcao
// ----------------------------------------------------
exports.listAllSalons = async (req, res) => {
    try {
        const snapshot = await db.collection(USERS_COLLECTION)
            .where('tipo', '==', 'profissional')
            .where('ativo', '==', true) 
            .get();

        if (snapshot.empty) {
            return res.status(200).json({ message: 'Nenhum salão cadastrado ou ativo no momento.', saloes: [] });
        }

        const saloes = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                uid: data.uid,
                nome: data.nome,
                // ATUALIZADO: Campos relevantes para a lista
                bairro: data.bairro || 'Região não informada',
                instagram: data.instagram || '',
                funcao_principal: data.funcao // Mantido por compatibilidade se necessário, mas pode ser removido
            };
        });

        return res.status(200).json(saloes);

    } catch (error) {
        console.error("Erro ao listar todos os salões:", error.message);
        return res.status(500).json({ message: 'Erro interno ao listar salões.' });
    }
};

// ----------------------------------------------------
// Função 4: OBTER DETALHES DE UM SALÃO E SEUS SERVIÇOS
// ATUALIZADO: Inclui Bio, Endereço e Instagram
// ----------------------------------------------------
exports.getSalonDetails = async (req, res) => {
    const { uid } = req.params;

    try {
        const salaoDoc = await db.collection(USERS_COLLECTION).doc(uid).get();
        
        if (!salaoDoc.exists) {
            return res.status(404).json({ message: 'Salão não encontrado.' });
        }
        
        const salaoData = salaoDoc.data();
        
        if (salaoData.tipo !== 'profissional' || salaoData.ativo !== true) {
            return res.status(404).json({ message: 'Salão não encontrado ou inativo.' });
        }

        const servicosSnapshot = await db.collection(SERVICOS_COLLECTION)
            .where('salao_uid', '==', uid)
            .where('ativo', '==', true)
            .get();

        const servicos = servicosSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        return res.status(200).json({
            salao: {
                uid: salaoData.uid,
                nome: salaoData.nome,
                // ATUALIZADO: Campos completos de perfil
                bio: salaoData.bio || 'Bem-vindo ao nosso salão.',
                endereco: salaoData.endereco || '',
                bairro: salaoData.bairro || '',
                instagram: salaoData.instagram || '',
                telefone: salaoData.telefone || '',
                funcao_principal: salaoData.funcao // Mantido por segurança
            },
            servicos: servicos
        });

    } catch (error) {
        console.error("Erro ao obter detalhes do salão:", error.message);
        return res.status(500).json({ message: 'Erro interno ao carregar detalhes. Consulte o console do servidor.' });
    }
};