// src/components/CreateService.jsx

import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';

function CreateService() {
    const [nome, setNome] = useState('');
    const [descricao, setDescricao] = useState('');
    const [preco, setPreco] = useState('');
    const [duracao, setDuracao] = useState('');
    const [loading, setLoading] = useState(false);
    
    // Estados para Lista e Edição
    const [meusServicos, setMeusServicos] = useState([]);
    const [editingId, setEditingId] = useState(null);

    const navigate = useNavigate();

    // Carregar serviços existentes ao abrir a página
    const fetchServices = async () => {
        try {
            const response = await api.get('/servicos/my');
            setMeusServicos(response.data);
        } catch (error) {
            console.error("Erro ao listar serviços:", error);
        }
    };

    useEffect(() => {
        fetchServices();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const payload = {
                nome,
                descricao,
                preco: parseFloat(preco),
                duracao_minutos: parseInt(duracao)
            };

            if (editingId) {
                // Atualizar
                await api.put(`/servicos/${editingId}`, payload);
                alert('Serviço atualizado com sucesso!');
            } else {
                // Criar
                await api.post('/servicos/create', payload);
                alert('Serviço criado com sucesso!');
            }

            // Limpar form e recarregar lista
            resetForm();
            fetchServices();

        } catch (error) {
            alert(`Erro: ${error.response?.data?.message || 'Falha ao salvar'}`);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (servico) => {
        setEditingId(servico.id);
        setNome(servico.nome);
        setDescricao(servico.descricao);
        setPreco(servico.preco);
        setDuracao(servico.duracao_minutos);
        window.scrollTo(0, 0); // Rola para o topo
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Tem certeza que deseja excluir este serviço?")) return;
        try {
            await api.delete(`/servicos/${id}`);
            fetchServices();
        } catch (error) {
            alert("Erro ao excluir.");
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setNome('');
        setDescricao('');
        setPreco('');
        setDuracao('');
    };

    return (
        <div className="main-content">
            <div className="auth-form" style={{ maxWidth: '800px' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>
                    {editingId ? 'Editar Serviço' : 'Cadastrar Novo Serviço'}
                </h2>

                <form onSubmit={handleSubmit}>
                    <input type="text" placeholder="Nome do Serviço" value={nome} onChange={e => setNome(e.target.value)} required />
                    <input type="text" placeholder="Descrição" value={descricao} onChange={e => setDescricao(e.target.value)} />
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <input type="number" step="0.01" placeholder="Preço (R$)" value={preco} onChange={e => setPreco(e.target.value)} required />
                        <input type="number" placeholder="Duração (minutos)" value={duracao} onChange={e => setDuracao(e.target.value)} required />
                    </div>

                    <button type="submit" disabled={loading} style={{ width: '100%', marginTop: '10px' }}>
                        {loading ? 'Salvando...' : (editingId ? 'Atualizar' : 'Cadastrar')}
                    </button>
                    
                    {editingId && (
                        <button type="button" onClick={resetForm} style={{ width: '100%', marginTop: '10px', backgroundColor: '#999' }}>
                            Cancelar Edição
                        </button>
                    )}
                </form>

                <hr style={{ margin: '40px 0' }} />

                <h3 style={{ textAlign: 'center', marginBottom: '20px' }}>Serviços Ativos</h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {meusServicos.map(servico => (
                        <div key={servico.id} style={{ 
                            padding: '15px', 
                            border: '1px solid #eee', 
                            borderRadius: '8px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div>
                                <h4 style={{ margin: 0 }}>{servico.nome}</h4>
                                <p style={{ margin: '5px 0', fontSize: '0.9rem', color: '#666' }}>
                                    R$ {parseFloat(servico.preco).toFixed(2)} | {servico.duracao_minutos} min
                                </p>
                            </div>
                            <div>
                                <button onClick={() => handleEdit(servico)} style={{ marginRight: '10px', padding: '5px 10px', fontSize: '0.8rem' }}>✏️</button>
                                <button onClick={() => handleDelete(servico.id)} style={{ backgroundColor: '#ffcccc', color: 'red', padding: '5px 10px', fontSize: '0.8rem', border: 'none' }}>🗑️</button>
                            </div>
                        </div>
                    ))}
                    {meusServicos.length === 0 && <p style={{textAlign: 'center'}}>Nenhum serviço cadastrado.</p>}
                </div>
            </div>
        </div>
    );
}

export default CreateService;