// src/config/firebase.js

const admin = require('firebase-admin');
const path = require('path'); 
require('dotenv').config();

const serviceAccountPathRelative = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

if (!serviceAccountPathRelative) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_PATH não está definido no .env");
}

// ----------------------------------------------------------------------
// MUDANÇA CRÍTICA: Resolução a partir da pasta de execução (backend-nodejs)
// ----------------------------------------------------------------------
// Usa o diretório onde você rodou o comando (process.cwd()) 
// e junta com o caminho relativo do .env
const serviceAccountPath = path.join(process.cwd(), serviceAccountPathRelative);


// Inicializa o Firebase Admin SDK
try {
    // Tenta carregar o arquivo de serviço usando o caminho ABSOLUTO correto
    const serviceAccount = require(serviceAccountPath); 
    
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });

    console.log("Firebase inicializado com sucesso.");
} catch (error) {
    console.error(`Erro ao inicializar o Firebase. Tentando carregar o arquivo em: ${serviceAccountPath}`);
    console.error("Mensagem de erro:", error.message);
    process.exit(1);
}

const db = admin.firestore();

module.exports = { db, admin };