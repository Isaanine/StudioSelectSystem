// src/components/SalonHoursForm.jsx

import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

function SalonHoursForm() {
    const [horarios, setHorarios] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    // Carrega horários existentes ao montar
    useEffect(() => {
        const loadHours = async () => {
            try {
                const response = await api.get('/horarios/my');
                // Inicializa o estado para todos os 7 dias com base no que a API retorna
                const initialHours = DIAS.map((_, index) => {
                    const existing = response.data.find(h => h.dia_semana === index);
                    return existing || { dia_semana: index, hora_inicio: '00:00', hora_fim: '00:00', isClosed: true };
                });
                setHorarios(initialHours);
            } catch (error) {
                console.error("Falha ao carregar horários:", error);
            }
        };
        loadHours();
    }, []);

    const handleInputChange = (index, field, value) => {
        const newHorarios = [...horarios];
        newHorarios[index][field] = value;
        
        // Se o horário for alterado para algo diferente de 00:00-00:00, abre o dia
        if (field !== 'isClosed') {
             newHorarios[index].isClosed = (newHorarios[index].hora_inicio === '00:00' && newHorarios[index].hora_fim === '00:00');
        }
        setHorarios(newHorarios);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            // Filtra apenas os dias que estão abertos para enviar à API
            const horariosParaAPI = horarios
                .filter(h => !h.isClosed && h.hora_inicio < h.hora_fim)
                .map(h => ({
                    dia_semana: h.dia_semana,
                    hora_inicio: h.hora_inicio,
                    hora_fim: h.hora_fim,
                }));
                
            await api.post('/horarios/set', { horarios: horariosParaAPI });

            setMessage('✅ Horários de operação salvos com sucesso!');
        } catch (error) {
            setMessage(`❌ Falha ao salvar: ${error.response?.data?.message || 'Erro de conexão.'}`);
        } finally {
            setLoading(false);
        }
    };

    if (horarios.length === 0 && !loading) return <div className="info-message">Carregando formulário...</div>;

    return (
        <form onSubmit={handleSubmit} className="auth-form" style={{ maxWidth: '600px' }}>
            <h3>Gerenciar Horários de Atendimento</h3>
            <p>Defina a faixa de abertura e fechamento para cada dia.</p>
            
            {DIAS.map((dia, index) => (
                <div key={index} style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px' }}>
                    
                    <span style={{ flex: 1, fontWeight: 'bold' }}>{dia}:</span>
                    
                    <input
                        type="time"
                        value={horarios[index]?.hora_inicio || '00:00'}
                        onChange={(e) => handleInputChange(index, 'hora_inicio', e.target.value)}
                        style={{ flex: 2 }}
                    />
                    
                    <span style={{ flex: 0, padding: '0 5px' }}>até</span>

                    <input
                        type="time"
                        value={horarios[index]?.hora_fim || '00:00'}
                        onChange={(e) => handleInputChange(index, 'hora_fim', e.target.value)}
                        style={{ flex: 2 }}
                    />
                    
                    {/* Botão simples para fechar/abrir o dia inteiro */}
                    <button 
                        type="button" 
                        onClick={() => handleInputChange(index, 'isClosed', !horarios[index]?.isClosed)}
                        style={{ flex: 2, background: horarios[index]?.isClosed ? '#f0ad4e' : '#d9534f' }}>
                        {horarios[index]?.isClosed ? 'Dia Fechado' : 'Dia Aberto'}
                    </button>
                </div>
            ))}
            
            <button type="submit" disabled={loading} className="btn-details" style={{ width: '100%', marginTop: '20px' }}>
                {loading ? 'Salvando...' : 'Salvar Horários'}
            </button>
            {message && <p style={{ marginTop: '10px', color: message.startsWith('✅') ? 'green' : 'red' }}>{message}</p>}
        </form>
    );
}

export default SalonHoursForm;