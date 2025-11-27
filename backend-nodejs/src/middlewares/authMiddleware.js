const { admin } = require('../config/firebase');

exports.protect = async (req, res, next) => {
    // 1. Verificar se o token está presente no cabeçalho
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        // --- MELHORIA: Log explícito para debugging ---
        console.error("ERRO 401: Tentativa de acesso sem token.");
        return res.status(401).json({ message: 'Acesso negado. Token não fornecido ou formato inválido.' });
    }

    // 2. Extrair o Token (removendo "Bearer ")
    const idToken = authHeader.split(' ')[1];

    try {
        // 3. Validar o token com o Firebase Admin SDK
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        
        // 4. Anexar dados do usuário decodificado à requisição
        req.user = decodedToken; 
        
        // 5. Passar para a próxima função (o controlador)
        next(); 

    } catch (error) {
        // --- MELHORIA: Log explícito para saber o motivo da falha ---
        console.error("ERRO 401: Falha na verificação do token Firebase:", error.message);
        return res.status(401).json({ message: 'Token inválido ou expirado. Faça login novamente.' });
    }
};

// Middleware para verificar se o usuário é Administrador ou Profissional
// A função 'adminAndProfessionalOnly' é um placeholder e deve permanecer simples
exports.adminAndProfessionalOnly = (req, res, next) => {
    // Esta função seria implementada para verificar o tipo de usuário (req.user.tipo)
    // Se o tipo estivesse dentro do token ou fosse buscado no Firestore.
    next();
};