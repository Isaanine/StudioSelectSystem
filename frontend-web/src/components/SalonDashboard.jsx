// src/components/SalonDashboard.jsx (DESIGN CORRIGIDO)

import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api'; 
import { useNavigate, Link } from 'react-router-dom';

function SalonDashboard() {
    const [agenda, setAgenda] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filtroData, setFiltroData] = useState('');
    const [filtroTexto, setFiltroTexto] = useState('');
    const navigate = useNavigate();

    const fetchAgenda = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.get('/agendamentos/salon-agenda');
            setAgenda(response.data);
        } catch (err) {
            if (err.response && err.response.status === 401) navigate('/login');
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        fetchAgenda();
    }, [fetchAgenda]);
    
    const handleStatusUpdate = async (id, status) => {
        if (!window.confirm(`Confirmar ação: ${status.toUpperCase()}?`)) return;
        try {
            await api.patch(`/agendamentos/status/${id}`, { status });
            fetchAgenda(); 
        } catch (error) {
            alert(`Erro: ${error.response?.data?.message}`);
        }
    };

    const agendamentosFiltrados = agenda.filter(app => {
        if (app.status === 'arquivado') return false;
        const termo = filtroTexto.toLowerCase();
        const matchTexto = (app.servico_nome?.toLowerCase().includes(termo)) ||
                           (app.cliente_nome?.toLowerCase().includes(termo));
        const dataApp = app.data_hora_inicio.split('T')[0];
        const matchData = filtroData ? dataApp === filtroData : true;
        return matchTexto && matchData;
    });

    // Cores do Tema StudioJoy
    const colors = {
        bg: '#fdfaf6',
        cardBg: '#ffffff',
        primary: '#eecbc4',
        text: '#4a403d',
        secondary: '#8c7068',
        success: '#78a87b',
        danger: '#cf6666',
        warning: '#e0ac69',
        gray: '#9e9e9e'
    };

    if (loading) return <div style={{padding:'40px', textAlign:'center', color: colors.secondary}}>Carregando agenda...</div>;

    return (
        <div className="main-content" style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
            
            {/* CABEÇALHO */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '2.2rem', color: colors.text, margin: 0 }}>
                    Gestão do Salão
                </h2>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <Link to="/register-service">
                        <button style={{
                            backgroundColor: colors.primary, color: '#fff', border: 'none', padding: '10px 20px', 
                            borderRadius: '25px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem',
                            boxShadow: '0 4px 10px rgba(238, 203, 196, 0.4)'
                        }}>+ Serviços</button>
                    </Link>
                    <Link to="/salon-hours">
                        <button style={{
                            backgroundColor: '#fff', color: colors.secondary, border: `1px solid ${colors.secondary}`, 
                            padding: '10px 20px', borderRadius: '25px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem'
                        }}>🕒 Horários</button>
                    </Link>
                </div>
            </div>

            {/* BARRA DE FILTROS */}
            <div style={{ 
                backgroundColor: '#fff', padding: '20px', borderRadius: '16px', marginBottom: '30px', 
                display: 'flex', gap: '15px', alignItems: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', flexWrap: 'wrap'
            }}>
                <input 
                    type="date" 
                    value={filtroData} 
                    onChange={(e) => setFiltroData(e.target.value)}
                    style={{ 
                        padding: '12px 20px', borderRadius: '25px', border: '1px solid #eee', 
                        backgroundColor: '#fdfdfd', color: colors.text, outline: 'none', fontSize: '0.95rem'
                    }}
                />
                <input 
                    type="text" 
                    placeholder="Buscar Cliente ou Serviço..." 
                    value={filtroTexto} 
                    onChange={(e) => setFiltroTexto(e.target.value)}
                    style={{ 
                        padding: '12px 20px', borderRadius: '25px', border: '1px solid #eee', 
                        backgroundColor: '#fdfdfd', color: colors.text, outline: 'none', fontSize: '0.95rem', flex: 1, minWidth: '200px'
                    }}
                />
                {(filtroData || filtroTexto) && (
                    <button onClick={() => {setFiltroData(''); setFiltroTexto('')}} style={{ background: 'none', border: 'none', color: colors.danger, cursor: 'pointer', textDecoration: 'underline' }}>
                        Limpar
                    </button>
                )}
            </div>
            
            {/* GRID DE CARDS */}
            {agendamentosFiltrados.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', backgroundColor: '#fff', borderRadius: '12px', color: '#999' }}>
                    Nenhum agendamento encontrado.
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '25px', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                    {agendamentosFiltrados.map(app => {
                        const dateObj = new Date(app.data_hora_inicio);
                        const dataStr = dateObj.toLocaleDateString('pt-BR');
                        const horaStr = dateObj.toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'});
                        
                        // Cores dinâmicas por status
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
                                {/* Cabeçalho do Card */}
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
                                        Cliente: <strong style={{ color: colors.text }}>{app.cliente_nome}</strong>
                                    </p>
                                    <p style={{ margin: '8px 0', color: '#666', fontSize: '0.95rem' }}>
                                        Serviço: <strong style={{ color: colors.text }}>{app.servico_nome}</strong>
                                    </p>
                                </div>
                                
                                {/* Botões de Ação */}
                                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                    {(app.status === 'confirmado' || app.status === 'pendente') && (
                                        <>
                                            <button onClick={() => handleStatusUpdate(app.id, 'cancelado')} 
                                                style={{ background: '#fff', border: `1px solid ${colors.danger}`, color: colors.danger, padding: '8px 15px', borderRadius: '20px', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem' }}>
                                                Cancelar
                                            </button>
                                            <button onClick={() => handleStatusUpdate(app.id, 'realizado')} 
                                                style={{ background: colors.success, border: 'none', color: '#fff', padding: '8px 15px', borderRadius: '20px', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem' }}>
                                                ✅ Concluir
                                            </button>
                                        </>
                                    )}

                                    {(app.status === 'realizado' || app.status === 'cancelado') && (
                                        <button onClick={() => handleStatusUpdate(app.id, 'arquivado')} 
                                            style={{ background: '#f0f0f0', border: 'none', color: '#888', padding: '8px 0', borderRadius: '20px', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem', width: '100%' }}>
                                            📁 Arquivar (Ocultar)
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

export default SalonDashboard;