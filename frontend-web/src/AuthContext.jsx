// src/AuthContext.jsx

import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from './firebase'; // Importa a instância do Firebase Auth

// 1. Cria o Contexto
const AuthContext = createContext();

// Hook customizado para usar o contexto
export const useAuth = () => useContext(AuthContext);

// 2. Provedor do Contexto
export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Função de Logout
    const logout = () => {
        auth.signOut(); // Faz logout no Firebase
        localStorage.removeItem('authToken'); // Limpa o token do storage
        localStorage.removeItem('userUid');
        // Adicione aqui a limpeza de qualquer dado específico do Salão, se necessário
    };

    // Observa o estado de autenticação do Firebase
    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(user => {
            setCurrentUser(user);
            setLoading(false);
        });

        return unsubscribe; // Limpeza do listener ao desmontar
    }, []);

    // Valor passado para todos os componentes
    const value = {
        currentUser,
        loading,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};