// src/components/ClientDashboard.jsx (VISUAL FINAL CORRIGIDO)

import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api'; 
import { useNavigate } from 'react-router-dom';

function ClientDashboard() {
    const [agendamentos, setAgendamentos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const fetchAppointments = useCallback(async () => {
        const authToken = localStorage.getItem('authToken');
        if (!authToken) { navigate('/login'); return; }
        
        try {
            setLoading(true);
            const response = await api.get('/agendamentos/my');
            setAgendamentos(response.data);
            setError(null);
        } catch (err) {
            if (err.response && err.response.status === 401) navigate('/login');
            setError("Não foi possível carregar seus agendamentos.");
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        fetchAppointments();
    }, [fetchAppointments]);

    const handleCancel = async (id) => {
        if (!window.confirm("Tem certeza que deseja CANCELAR este agendamento?")) return;

        try {
            await api.patch(`/agendamentos/status/${id}`, { status: 'cancelado' });
            alert("Agendamento cancelado com sucesso!");
            fetchAppointments(); 
        } catch (error) {
            alert(`Erro: ${error.response?.data?.message || 'Falha ao cancelar'}`);
        }
    };

    // Tema de Cores
    const colors = {
        bg: '#fdfaf6',
        text: '#4a403d',
        secondary: '#8c7068',
        success: '#78a87b',
        danger: '#cf6666',
        warning: '#e0ac69',
        gray: '#9e9e9e'
    };

    if (loading) return <div style={{padding:'40px', textAlign:'center', color: colors.secondary}}>Carregando suas reservas...</div>;

    return (
        <div className="main-content" style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
            
            <div style={{ textAlign: 'center', marginBottom: '40px', borderBottom: '1px solid #eee', paddingBottom: '20px' }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '2.5rem', color: colors.text, margin: 0 }}>
                    Minhas Reservas
                </h2>
                <p style={{ color: colors.secondary, marginTop: '10px' }}>Acompanhe seus horários marcados.</p>
            </div>

            {agendamentos.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '50px', backgroundColor: '#fff', borderRadius: '16px', color: '#999', boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
                    <h3>Você não tem agendamentos futuros.</h3>
                    <p>Que tal marcar um momento para você?</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '25px', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
                    {agendamentos.map(app => {
                        const dateObj = new Date(app.data_hora_inicio);
                        const dataStr = dateObj.toLocaleDateString('pt-BR');
                        const horaStr = dateObj.toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'});

                        // Cores dinâmicas
                        let statusColor = colors.gray;
                        let statusBg = '#f5f5f5';
                        if (app.status === 'confirmado') { statusColor = colors.success; statusBg = '#e8f5e9'; }
                        if (app.status === 'cancelado') { statusColor = colors.danger; statusBg = '#ffebee'; }
                        if (app.status === 'realizado') { statusColor = colors.warning; statusBg = '#fff8e1'; }

                        return (
                            <div key={app.id} style={{ 
                                backgroundColor: '#fff', borderRadius: '16px', padding: '25px', 
                                boxShadow: '0 4px 15px rgba(0,0,0,0.04)', borderLeft: `6px solid ${statusColor}`,
                                transition: 'transform 0.2s', position: 'relative'
                            }}>
                                
                                {/* Cabeçalho: Data e Badge */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', borderBottom: '1px dashed #eee', paddingBottom: '10px' }}>
                                    <div style={{ fontSize: '1.1rem', fontWeight: '600', color: colors.text }}>
                                        {dataStr} <span style={{ color: colors.secondary, fontWeight: '400', fontSize: '0.9rem', marginLeft: '5px' }}>{horaStr}</span>
                                    </div>
                                    <span style={{ 
                                        backgroundColor: statusBg, color: statusColor, padding: '4px 12px', 
                                        borderRadius: '12px', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px'
                                    }}>
                                        {app.status}
                                    </span>
                                </div>
                                
                                {/* Informações */}
                                <div style={{ marginBottom: '20px' }}>
                                    <p style={{ margin: '8px 0', color: '#666', fontSize: '0.95rem' }}>
                                        Serviço: <strong style={{ color: colors.text }}>{app.servico_nome || 'Carregando...'}</strong>
                                    </p>
                                    <p style={{ margin: '8px 0', color: '#666', fontSize: '0.95rem' }}>
                                        Local: <strong style={{ color: colors.text }}>{app.salao_nome || 'Carregando...'}</strong>
                                    </p>
                                </div>
                                
                                {/* Ações */}
                                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {app.status === 'confirmado' && (
                                        <button 
                                            onClick={() => handleCancel(app.id)} 
                                            style={{ 
                                                background: '#fff', border: `1px solid ${colors.danger}`, color: colors.danger, 
                                                padding: '8px 20px', borderRadius: '20px', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem',
                                                transition: 'background 0.2s'
                                            }}
                                            onMouseOver={(e) => e.target.style.backgroundColor = '#ffebee'}
                                            onMouseOut={(e) => e.target.style.backgroundColor = '#fff'}
                                        >
                                            Cancelar Agendamento
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default ClientDashboard;