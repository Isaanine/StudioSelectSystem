import React, { useState } from 'react';
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from '../firebase';
import api from '../utils/api'; 
import { useNavigate } from 'react-router-dom'; 

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // 1. Autentica no Firebase
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Obtém e armazena o Token
      const idToken = await user.getIdToken(); 
      localStorage.setItem('authToken', idToken);
      localStorage.setItem('userUid', user.uid);
      
      // 3. BUSCA O PERFIL COMPLETO (Tipo de Usuário) na API Node.js
      // Esta chamada usa o token recém-salvo via interceptor do Axios.
      const profileResponse = await api.get('/user/profile');
      const userType = profileResponse.data.tipo;
      
      // 4. Armazena o tipo e define o nome no AuthContext (melhoria futura)
      localStorage.setItem('userType', userType); 

      alert(`Login efetuado com sucesso! Bem-vindo(a), ${userType.toUpperCase()}.`);

      // 5. REDIRECIONAMENTO DINÂMICO
      if (userType === 'profissional') {
          navigate('/salon/dashboard'); // Salão
      } else {
          navigate('/dashboard'); // Cliente
      }
      
    } catch (error) { // <-- ÚNICO BLOCO CATCH para capturar ambos os tipos de erro
      
      console.error('Erro de Login:', error);
      
      // Trata erros de autenticação (Firebase)
      if (error.code && error.code.startsWith('auth/')) {
        setError('Falha no login. Verifique e-mail e senha.');
      } 
      // Trata erros de API/Rede (Axios)
      else if (error.response || error.message.includes('Network Error')) {
          setError('Login OK, mas falha ao carregar perfil. Verifique a conexão com o servidor.');
      } else {
        // Erro genérico
        setError('Ocorreu um erro desconhecido durante o login.');
      }
      
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <h2>Acesso de Clientes</h2>
      {error && <p className="error-message">{error}</p>}

      <input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)} required />
      
      <button type="submit" disabled={loading}>
        {loading ? 'Entrando...' : 'Entrar'}
      </button>
    </form>
  );
}
export default Login;