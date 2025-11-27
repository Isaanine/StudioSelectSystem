// src/components/SalonList.jsx

import React, { useState, useEffect } from 'react';
import api from '../utils/api'; 
import { Link } from 'react-router-dom';

function SalonList() {
  const [saloes, setSaloes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroRegiao, setFiltroRegiao] = useState('');

  // Cores do Tema
  const colors = {
      bg: '#fdfaf6',
      white: '#ffffff',
      primary: '#eecbc4',   // Rosé
      secondary: '#8c7068', // Taupe
      text: '#4a403d',
      gray: '#666666',
      shadow: '0 10px 30px rgba(140, 112, 104, 0.08)',
      gradient: 'linear-gradient(135deg, #fdfbf9 0%, #f7ece9 100%)'
  };

  useEffect(() => {
    const fetchSaloes = async () => {
      try {
        setLoading(true);
        const response = await api.get('/saloes'); 
        const realSaloes = response.data.saloes || response.data || [];
        setSaloes(realSaloes);
      } catch (err) {
        console.error("Erro ao buscar salões:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSaloes();
  }, []); 

  // Filtragem
  const saloesFiltrados = saloes.filter(salao => {
     const termo = filtroRegiao.toLowerCase();
     const bairro = salao.bairro ? salao.bairro.toLowerCase() : '';
     const nome = salao.nome ? salao.nome.toLowerCase() : '';
     return bairro.includes(termo) || nome.includes(termo);
  });
  
  return (
    <div style={{ minHeight: '100vh', backgroundColor: colors.bg, fontFamily: "'Poppins', sans-serif" }}>
      
      {/* 1. HERO SECTION */}
      <div style={{
          background: colors.gradient,
          padding: '100px 20px 140px', // Extra padding bottom para a busca flutuar
          textAlign: 'center',
          borderRadius: '0 0 50% 50% / 40px',
          position: 'relative',
          marginBottom: '0'
      }}>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <h2 style={{ 
              fontFamily: "'Playfair Display', serif", 
              fontSize: '3.5rem', 
              color: colors.text, 
              margin: '0 0 20px 0' 
          }}>
            Descubra sua melhor versão
          </h2>
          <p style={{ 
              fontSize: '1.2rem', 
              color: colors.secondary, 
              maxWidth: '600px', 
              margin: '0 auto',
              fontWeight: 300 
          }}>
            Agende serviços de beleza e bem-estar com os melhores profissionais da sua região.
          </p>
        </div>
      </div>
      
      {/* 2. BARRA DE BUSCA FLUTUANTE */}
      <div style={{ 
          marginTop: '-40px', 
          marginBottom: '60px', 
          display: 'flex', 
          justifyContent: 'center', 
          padding: '0 20px', 
          position: 'relative', 
          zIndex: 10 
      }}>
        <div style={{
            backgroundColor: colors.white,
            padding: '8px 25px',
            borderRadius: '50px',
            boxShadow: '0 15px 35px rgba(140, 112, 104, 0.15)',
            display: 'flex',
            alignItems: 'center',
            width: '100%',
            maxWidth: '600px',
            border: '1px solid rgba(0,0,0,0.02)'
        }}>
            <span style={{ fontSize: '1.5rem', marginRight: '15px', color: colors.secondary }}>🔍</span>
            <input 
                type="text" 
                placeholder="Buscar por nome do salão ou bairro..." 
                value={filtroRegiao}
                onChange={(e) => setFiltroRegiao(e.target.value)}
                style={{
                    border: 'none',
                    padding: '12px 0',
                    fontSize: '1.1rem',
                    flex: 1,
                    outline: 'none',
                    color: colors.text
                }}
            />
        </div>
      </div>
      
      <div className="main-content" style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 20px 60px' }}>
        
        {/* 3. SEÇÃO DE BENEFÍCIOS (Só aparece se não estiver buscando) */}
        {!filtroRegiao && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '40px', marginBottom: '80px', flexWrap: 'wrap', textAlign: 'center' }}>
                {[
                    { icon: '📅', title: 'Agendamento 24/7', desc: 'Reserve seu horário a qualquer momento.' },
                    { icon: '✨', title: 'Profissionais Top', desc: 'Encontre especialistas bem avaliados.' },
                    { icon: '📱', title: 'Gestão Fácil', desc: 'Controle seus horários pelo app.' }
                ].map((item, index) => (
                    <div key={index} style={{ maxWidth: '250px' }}>
                        <div style={{
                            fontSize: '2.5rem', marginBottom: '15px', backgroundColor: colors.white,
                            width: '70px', height: '70px', lineHeight: '70px', borderRadius: '50%',
                            boxShadow: colors.shadow, margin: '0 auto 15px'
                        }}>{item.icon}</div>
                        <h4 style={{ fontSize: '1.1rem', color: colors.text, margin: '0 0 8px 0', fontWeight: 600 }}>{item.title}</h4>
                        <p style={{ fontSize: '0.9rem', color: '#888', margin: 0 }}>{item.desc}</p>
                    </div>
                ))}
            </div>
        )}

        {/* 4. LISTA DE SALÕES */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '2.2rem', color: colors.text, margin: 0 }}>
                {filtroRegiao ? 'Resultados da Busca' : 'Salões em Destaque'}
            </h3>
        </div>

        {loading ? (
            <div style={{ textAlign: 'center', color: '#888', padding: '40px' }}>Carregando parceiros...</div>
        ) : saloesFiltrados.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', backgroundColor: colors.white, borderRadius: '15px', boxShadow: colors.shadow }}>
              <p style={{ color: '#888', fontSize: '1.1rem' }}>Nenhum salão encontrado. Tente buscar por outro bairro.</p>
          </div>
        ) : (
          <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
              gap: '30px' 
          }}>
            {saloesFiltrados.map(salao => (
              <div key={salao.uid} style={{
                  backgroundColor: colors.white,
                  padding: '35px',
                  borderRadius: '20px',
                  textAlign: 'center',
                  boxShadow: colors.shadow,
                  transition: 'transform 0.3s',
                  border: '1px solid transparent',
                  cursor: 'default'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.borderColor = colors.primary; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'transparent'; }}
              >
                <h3 style={{ fontSize: '1.6rem', color: colors.text, marginBottom: '10px', fontFamily: "'Playfair Display', serif" }}>
                    {salao.nome}
                </h3>
                
                <p style={{ color: colors.gray, margin: '10px 0 25px', fontSize: '0.95rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                    <span>📍</span> {salao.bairro || 'Localização não informada'}
                </p> 
                
                <Link to={`/salao/${salao.uid}`} style={{ textDecoration: 'none' }}>
                    <button style={{
                        width: '100%', 
                        padding: '12px 0', 
                        borderRadius: '30px',
                        border: 'none',
                        backgroundColor: colors.secondary,
                        color: colors.white,
                        fontWeight: '600',
                        letterSpacing: '0.5px',
                        cursor: 'pointer',
                        transition: 'background 0.3s'
                    }}
                    onMouseOver={(e) => e.target.style.backgroundColor = colors.text}
                    onMouseOut={(e) => e.target.style.backgroundColor = colors.secondary}
                    >
                        Agendar Horário
                    </button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SalonList;