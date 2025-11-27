// src/components/RegisterSalon.jsx (COMPLETO E CORRIGIDO)

import React, { useState } from 'react';
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from '../firebase';
import api from '../utils/api'; 
import { useNavigate, Link } from 'react-router-dom'; 

function RegisterSalon() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [telefone, setTelefone] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // 1. Cria o usuário no Firebase Authentication (CORREÇÃO AQUI)
      // userCredential é definido pelo retorno da função assíncrona.
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // 2. Define a variável 'user'
      const user = userCredential.user;
      
      // 3. Obtém o Token Válido (necessário para autenticar a chamada no Node.js)
      const idToken = await user.getIdToken(); 

      // 4. Chama a API Node.js para salvar o perfil no Firestore
      await api.post('/auth/register', {
        uid: user.uid, // O UID do usuário criado é enviado para o Back-End
        nome,
        email,
        telefone,
        tipo: 'profissional' // Tipo para Salão
      }, {
        headers: {
          Authorization: `Bearer ${idToken}` 
        }
      });
      
      alert('✅ Cadastro de Salão realizado com sucesso! Você pode fazer login e configurar seus serviços.');
      navigate('/login'); 

    } catch (error) { 
      console.error('Erro de Cadastro de Salão:', error);
      
      if (error.code && error.code.startsWith('auth/')) {
        setError(`Erro no Firebase: ${error.message}`);
      } else if (error.response && error.response.data) {
        setError(`Erro na API: ${error.response.data.message || 'Erro ao salvar perfil.'}`);
      } else {
        setError('Ocorreu um erro desconhecido. Verifique a conexão ou os logs do console.');
      }
      
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <h2>Cadastro de Salão Parceiro</h2>
      <p style={{textAlign: 'center', color: 'var(--color-secondary)'}}>
          Crie sua conta para gerenciar serviços e agenda.
      </p>
      {error && <p className="error-message">{error}</p>}
      
      <input type="text" placeholder="Nome do Salão/Proprietário" value={nome} onChange={(e) => setNome(e.target.value)} required />
      <input type="email" placeholder="E-mail de Acesso (Login)" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Senha (mínimo 6 caracteres)" value={password} onChange={(e) => setPassword(e.target.value)} required />
      <input type="tel" placeholder="Telefone de Contato" value={telefone} onChange={(e) => setTelefone(e.target.value)} required />
      
      <button type="submit" disabled={loading} className="btn-details" style={{ width: '100%', marginTop: '20px' }}>
        {loading ? 'Cadastrando Salão...' : 'Criar Conta do Salão'}
      </button>

      <div style={{ marginTop: '20px', fontSize: '0.9rem', textAlign: 'center' }}>
          Você é um cliente procurando agendar? 
          <Link to="/register" style={{ color: 'var(--color-secondary)', fontWeight: 'bold' }}>
              Cadastre-se como Cliente aqui.
          </Link>
      </div>
    </form>
  );
}
export default RegisterSalon;