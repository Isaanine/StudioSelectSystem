// src/App.jsx (COMPLETO E CORRIGIDO)

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// IMPORTAÇÕES CRUCIAIS PARA CONTEXTO E CABEÇALHO
import { AuthProvider } from './AuthContext'; 
import Header from './components/Header'; 
import Profile from './components/Profile'; 

// Componentes
import SalonList from './components/SalonList';
import SalonDetails from './components/SalonDetails'; 
import Login from './components/Login'; 		 
import Register from './components/Register'; 	 
import RegisterSalon from './components/RegisterSalon'; // Necessário para a rota de Salão
import ClientDashboard from './components/ClientDashboard';
import SalonDashboard from './components/SalonDashboard';
import CreateService from './components/CreateService'; // <-- IMPORTAR
import SalonHours from './components/SalonHours';       // <-- IMPORTAR

function App() {
  return (
    <Router>
      <AuthProvider> {/* ENVOLVE TUDO PARA GERENCIAR O ESTADO DE LOGIN */}
        <div className="app-container">
          
          {/* CABEÇALHO DINÂMICO STUDIOJOY */}
          <Header /> 
          
          {/* CONTEÚDO PRINCIPAL E ROTAS */}
          <main className="main-content">
            <Routes>
              {/* Rotas Públicas */}
              <Route path="/" element={<SalonList />} />
              <Route path="/salao/:uid" element={<SalonDetails />} /> 
              
              {/* Rotas de Autenticação */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/register-salon" element={<RegisterSalon />} />
              
              {/* Rotas Protegidas (Dashboards e Perfil) */}
              <Route path="/dashboard" element={<ClientDashboard />} />
              <Route path="/salon/dashboard" element={<SalonDashboard />} /> 
              <Route path="/profile" element={<Profile />} /> 
            <Route path="/register-service" element={<CreateService />} />
              <Route path="/salon-hours" element={<SalonHours />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;