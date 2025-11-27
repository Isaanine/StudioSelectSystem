// src/components/SalonHours.jsx

import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';

const DIAS_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

function SalonHours() {
    // Inicializa array com 7 dias vazios
    const [horarios, setHorarios] = useState(
        DIAS_SEMANA.map((dia, index) => ({
            dia_semana: index,
            hora_inicio: '09:00',
            hora_fim: '18:00',
            fechado: false // Campo auxiliar visual
        }))
    );
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchHours = async () => {
            try {
                const response = await api.get('/horarios/my');
                if (response.data.length > 0) {
                    // Mescla os dados vindos do banco com a estrutura de 7 dias
                    const merged = horarios.map(h => {
                        const saved = response.data.find(s => s.dia_semana === h.dia_semana);
                        return saved ? { ...saved, fechado: false } : { ...h, fechado: true };
                    });
                    setHorarios(merged);
                }
            } catch (error) {
                console.error("Erro ao buscar horários", error);
            }
        };
        fetchHours();
    }, []);

    const handleChange = (index, field, value) => {
        const newHorarios = [...horarios];
        newHorarios[index][field] = value;
        setHorarios(newHorarios);
    };

    const handleToggleClosed = (index) => {
        const newHorarios = [...horarios];
        newHorarios[index].fechado = !newHorarios[index].fechado;
        setHorarios(newHorarios);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Filtra apenas os dias ABERTOS para enviar ao banco
            const payload = horarios
                .filter(h => !h.fechado)
                .map(h => ({
                    dia_semana: h.dia_semana,
                    hora_inicio: h.hora_inicio,
                    hora_fim: h.hora_fim
                }));

            await api.post('/horarios/set', { horarios: payload });
            alert('Horários atualizados com sucesso!');
            navigate('/salon/dashboard');

        } catch (error) {
            alert('Erro ao salvar horários.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="main-content">
            <div className="auth-form" style={{ maxWidth: '600px' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>Horários de Atendimento</h2>
                
                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {horarios.map((dia, index) => (
                            <div key={index} style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '10px',
                                opacity: dia.fechado ? 0.5 : 1 
                            }}>
                                <div style={{ width: '80px', fontWeight: 'bold' }}>{DIAS_SEMANA[index]}</div>
                                
                                <input 
                                    type="time" 
                                    value={dia.hora_inicio} 
                                    onChange={(e) => handleChange(index, 'hora_inicio', e.target.value)}
                                    disabled={dia.fechado}
                                    style={{ margin: 0 }}
                                />
                                <span>até</span>
                                <input 
                                    type="time" 
                                    value={dia.hora_fim} 
                                    onChange={(e) => handleChange(index, 'hora_fim', e.target.value)}
                                    disabled={dia.fechado}
                                    style={{ margin: 0 }}
                                />
                                
                                <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem', cursor: 'pointer' }}>
                                    <input 
                                        type="checkbox" 
                                        checked={dia.fechado} 
                                        onChange={() => handleToggleClosed(index)}
                                        style={{ width: 'auto' }}
                                    />
                                    Fechado
                                </label>
                            </div>
                        ))}
                    </div>

                    <button type="submit" disabled={loading} style={{ width: '100%', marginTop: '30px' }}>
                        {loading ? 'Salvando...' : 'Salvar Horários'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default SalonHours;