// src/components/AppointmentForm.jsx (REFATORADO)

import React, { useState, useEffect } from 'react';
import api from '../utils/api'; 
import { useNavigate } from 'react-router-dom';
import moment from 'moment'; // Instale: npm install moment

function AppointmentForm({ salaoId, servicoId, preco, duracaoMinutos, servicoNome }) {
  const [selectedDate, setSelectedDate] = useState(moment().format('YYYY-MM-DD'));
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null); // Slot selecionado pelo usuário
  const [loading, setLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  // Função para buscar slots disponíveis
  const fetchAvailableSlots = async (date) => {
    setSlotsLoading(true);
    setAvailableSlots([]);
    setSelectedSlot(null);
    setMessage('');

    try {
        // Monta a query string: ?salaoId=...&servicoId=...&date=...
        const response = await api.get('/slots/available', {
            params: {
                salaoId: salaoId,
                servicoId: servicoId,
                date: date
            }
        });
        
        setAvailableSlots(response.data.slots || []);
        
        if (response.data.slots.length === 0) {
            setMessage(response.data.message || 'Nenhum horário disponível encontrado.');
        }

    } catch (error) {
        console.error('Erro ao buscar slots:', error);
        setMessage(error.response?.data?.message || 'Erro ao carregar horários. Verifique a data e a agenda do salão.');
    } finally {
        setSlotsLoading(false);
    }
  };

  // Efeito para carregar slots sempre que a data mudar
  useEffect(() => {
    if (selectedDate && salaoId && servicoId) {
        fetchAvailableSlots(selectedDate);
    }
  }, [selectedDate, salaoId, servicoId]);

  // Função de Agendamento
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    const authToken = localStorage.getItem('authToken');
    if (!authToken) {
      setMessage("❌ Por favor, faça login para agendar.");
      navigate('/login'); 
      return;
    }

    if (!selectedSlot) {
        setMessage("❌ Selecione um horário antes de confirmar.");
        setLoading(false);
        return;
    }

    try {
      const payload = {
        servico_id: servicoId,
        salao_uid: salaoId,
        data_inicio: selectedSlot.dateTime // O formato completo ISO é enviado
      };

      await api.post('/agendamentos/create', payload);

      setMessage(`✅ Agendamento criado com sucesso!`);
      setSelectedSlot(null); // Limpa a seleção
      fetchAvailableSlots(selectedDate); // Recarrega os slots para remover o agendado

    } catch (error) {
      console.error('Erro ao agendar:', error.response || error);
      const errorMessage = error.response?.data?.message || "Erro desconhecido. Não foi possível agendar.";
      setMessage(`❌ Falha: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="appointment-form-container">
      <h4>Agendar {servicoNome}</h4>
      <p style={{ margin: '0', fontSize: '1.1rem' }}>
        Duração: {duracaoMinutos} min | Valor: R$ {preco.toFixed(2)}
      </p>
      
      <form onSubmit={handleSubmit}>
        
        {/* SELEÇÃO DE DATA */}
        <label htmlFor="date-picker" style={{ display: 'block', margin: '15px 0 5px', fontWeight: '500' }}>
            Selecione a Data:
        </label>
        <input
          type="date"
          id="date-picker"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          required
          // Garante que não é possível agendar no passado
          min={moment().format('YYYY-MM-DD')} 
          style={{ width: '85%', padding: '12px', borderRadius: '8px', border: '2px solid var(--color-secondary)' }}
        />
        
        {/* LISTAGEM DE SLOTS */}
        <label style={{ display: 'block', margin: '20px 0 10px', fontWeight: '500' }}>
            Horários Disponíveis ({duracaoMinutos} min)
        </label>
        
        {slotsLoading ? (
            <p>Calculando horários...</p>
        ) : (
            <div className="slot-grid" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
                {availableSlots.length > 0 ? (
                    availableSlots.map((slot, index) => (
                        <button
                            key={index}
                            type="button" // Essencial para não submeter o formulário
                            onClick={() => setSelectedSlot(slot)}
                            className={selectedSlot && selectedSlot.time === slot.time ? 'slot-btn selected' : 'slot-btn'}
                            style={{
                                padding: '10px 15px',
                                border: '1px solid var(--color-secondary)',
                                borderRadius: '5px',
                                background: selectedSlot && selectedSlot.time === slot.time ? 'var(--color-primary)' : 'white',
                                color: selectedSlot && selectedSlot.time === slot.time ? 'white' : 'var(--color-text)',
                                cursor: 'pointer',
                                transition: 'background 0.2s',
                                fontWeight: 500
                            }}
                        >
                            {slot.time}
                        </button>
                    ))
                ) : (
                    <p style={{ color: 'red' }}>{message || 'Nenhum slot disponível neste dia.'}</p>
                )}
            </div>
        )}

        {/* BOTÃO DE CONFIRMAÇÃO */}
        <button 
          type="submit" 
          disabled={loading || !selectedSlot || slotsLoading}
          className="btn-confirm-agendamento"
          style={{ width: '85%', marginTop: '30px' }}
        >
          {loading ? 'Finalizando...' : `Confirmar Agendamento às ${selectedSlot ? selectedSlot.time : '...'}`}
        </button>
      </form>

      {message && (
        <p style={{ marginTop: '15px', fontWeight: '600' }} className={message.startsWith('✅') ? 'text-success' : 'text-error'}>
            {message}
        </p>
      )}
    </div>
  );
}

export default AppointmentForm;