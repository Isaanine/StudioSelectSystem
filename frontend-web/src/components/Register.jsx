// src/components/Register.jsx (COMPLETO E CORRIGIDO)

import React, { useState } from 'react';
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from '../firebase';
import api from '../utils/api'; 
import { useNavigate, Link } from 'react-router-dom'; // Link é necessário para o link de salão

function Register() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [telefone, setTelefone] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate(); // Certifique-se de usar useNavigate

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // 1. Cria o usuário no Firebase Authentication (A VARIÁVEL É DEFINIDA AQUI)
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // 2. A variável userCredential está agora definida
      const user = userCredential.user; 
      
      // 3. Obtém o Token Válido 
      const idToken = await user.getIdToken(); 

      // 4. Chama a API Node.js para salvar o perfil no Firestore
      await api.post('/auth/register', {
        uid: user.uid, // <--- CAMPO CRÍTICO: Envia o UID do usuário recém-criado
        nome,
        email,
        telefone,
        tipo: 'cliente' // Tipo para Cliente
      }, {
        headers: {
          Authorization: `Bearer ${idToken}` 
        }
      });
      
      alert('✅ Cadastro de Cliente realizado com sucesso! Você pode fazer login agora.');
      navigate('/login'); 

    } catch (error) { 
      console.error('Erro de Cadastro:', error);
      
      // Lógica de tratamento de erro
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
      <h2>Cadastre-se como Cliente</h2>
      {error && <p className="error-message">{error}</p>}
      
      <input type="text" placeholder="Nome Completo" value={nome} onChange={(e) => setNome(e.target.value)} required />
      <input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)} required />
      <input type="tel" placeholder="Telefone" value={telefone} onChange={(e) => setTelefone(e.target.value)} required />
      
      <button type="submit" disabled={loading}>
        {loading ? 'Cadastrando...' : 'Criar Conta'}
      </button>

      {/* Link para cadastro de Salão */}
      <div style={{ marginTop: '20px', fontSize: '0.9rem', textAlign: 'center' }}>
          Você é um empreendedor de beleza? 
          <Link to="/register-salon" style={{ color: 'var(--color-secondary)', fontWeight: 'bold' }}>
              Cadastre seu Salão aqui.
          </Link>
      </div>
    </form>
  );
}
export default Register;