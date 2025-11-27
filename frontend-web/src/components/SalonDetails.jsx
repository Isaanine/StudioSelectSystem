// src/components/SalonDetails.jsx

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api'; 
import AppointmentForm from './AppointmentForm'; 

function SalonDetails() {
  const { uid } = useParams(); 
  const [salao, setSalao] = useState(null);
  const [servicos, setServicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        // Chama a rota: GET /api/saloes/:uid
        const response = await api.get(`/saloes/${uid}`); 
        
        setSalao(response.data.salao);
        setServicos(response.data.servicos);
        setError(null);
      } catch (err) {
        console.error("Erro ao carregar detalhes do salão:", err);
        setError("Não foi possível carregar os detalhes deste salão.");
      } finally {
        setLoading(false);
      }
    };
    
    if (uid) {
        fetchDetails();
    }
  }, [uid]); 

  // Função para abrir o Instagram
  const openInstagram = (insta) => {
      if (!insta) return;
      // Se vier com @ ou apenas usuário, adiciona a URL. Se já for URL, usa direto.
      const url = insta.startsWith('http') ? insta : `https://www.instagram.com/${insta.replace('@', '')}`;
      window.open(url, '_blank');
  };

  // --- Renderização de Status ---
  if (loading) return <div className="loading-message main-content">Carregando detalhes...</div>;
  if (error) return <div className="error-message main-content">Erro: {error}</div>;
  if (!salao) return <div className="info-message main-content">Salão não encontrado.</div>;

 return (

    <div className="salon-details-container">

      

      <h2>{salao.nome}</h2>

      

      {/* Novos Detalhes */}

      <div style={{textAlign: 'center', color: '#555', marginBottom: '20px'}}>

          <p style={{fontSize: '1.1rem', fontStyle: 'italic'}}>"{salao.bio}"</p>

          <p>📍 {salao.endereco} - {salao.bairro}</p>

          {salao.telefone && <p>📞 {salao.telefone}</p>}

      </div>



      {/* Botão do Instagram */}

      {salao.instagram && (

          <button 

            onClick={() => openInstagram(salao.instagram)}

             style={{ 

                display: 'block', margin: '0 auto 30px', 

                padding: '10px 20px', backgroundColor: '#E1306C', color: 'white', 

                border: 'none', borderRadius: '25px', cursor: 'pointer', fontWeight: 'bold',

                boxShadow: '0 4px 6px rgba(0,0,0,0.1)'}}>

            📸 Ver no Instagram

          </button>

      )}
      
      {/* Título da Seção de Serviços */}
      <div style={{ textAlign: 'center' }}>
        <h3>Serviços Disponíveis</h3>
      </div>
      
      {/* Lista de Serviços e Formulário de Agendamento */}
      <div className="service-list">
        {servicos.length > 0 ? (
          servicos.map(servico => (
            <div key={servico.id} className="service-card">
              
              {/* Informações do Serviço */}
              <h4>{servico.nome} - R$ {parseFloat(servico.preco).toFixed(2)}</h4>
              <p>Descrição: {servico.descricao}</p>
              <p style={{ color: 'var(--color-secondary)' }}>Duração: {servico.duracao_minutos} minutos</p>
              
              <hr style={{ borderTop: '1px solid rgba(0, 0, 0, 0.08)', margin: '20px 0' }} />

              {/* INTEGRAÇÃO DO FORMULÁRIO */}
              <AppointmentForm 
                  salaoId={salao.uid}
                  servicoId={servico.id}
                  preco={servico.preco}
                  duracaoMinutos={servico.duracao_minutos}
                  servicoNome={servico.nome}
              />
            </div>
          ))
        ) : (
          <p style={{ textAlign: 'center', marginTop: '30px' }}>Este salão não tem serviços ativos no momento.</p>
        )}
      </div>
    </div>
  );
}

export default SalonDetails;