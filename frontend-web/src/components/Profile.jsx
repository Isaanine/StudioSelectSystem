// src/components/Profile.jsx

import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext'; 
import { deleteUser } from "firebase/auth";
import api from '../utils/api'; 
import { useNavigate } from 'react-router-dom';

function Profile() {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        nome: '',
        email: '',
        telefone: '',
        instagram: '',
        bio: '', 
        endereco: '',
        bairro: '',
        tipo: '' 
    });
    const [loading, setLoading] = useState(false);

    // Carregar dados do perfil ao iniciar
    useEffect(() => {
        const loadProfileData = async () => {
            try {
                const response = await api.get('/user/profile');
                setFormData({
                    nome: response.data.nome || '',
                    email: response.data.email || currentUser?.email,
                    telefone: response.data.telefone || '',
                    instagram: response.data.instagram || '',
                    bio: response.data.bio || '',
                    endereco: response.data.endereco || '',
                    bairro: response.data.bairro || '',
                    tipo: response.data.tipo
                });
            } catch (error) {
                console.error("Erro ao carregar perfil", error);
            }
        };
        if (currentUser) loadProfileData();
    }, [currentUser]);

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            // Envia todos os dados para a API
            await api.put('/user/profile', {
                nome: formData.nome,
                telefone: formData.telefone,
                instagram: formData.instagram,
                bio: formData.bio,
                endereco: formData.endereco,
                bairro: formData.bairro
            });
            alert("Perfil atualizado com sucesso!");
            setIsEditing(false);
        } catch (error) {
            alert("Erro ao salvar perfil.");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (!window.confirm("ATENÇÃO: Tem certeza que deseja excluir sua conta?")) return;
        try {
            await deleteUser(currentUser);
            alert("Conta excluída.");
            logout();
            navigate('/');
        } catch (error) {
            alert("Erro ao excluir. Faça login novamente e tente de novo.");
        }
    };

    if (!currentUser) return <div className="main-content">Carregando...</div>;

    return (
        <div className="main-content" style={{ maxWidth: '700px' }}>
            <div className="auth-form" style={{ padding: '40px' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>Meu Perfil</h2>
                
                {!isEditing ? (
                    // --- MODO VISUALIZAÇÃO ---
                    <div className="profile-info" style={{ lineHeight: '1.8' }}>
                        <div style={{ marginBottom: '20px' }}>
                            <h4 style={{ color: 'var(--color-secondary)', borderBottom: '1px solid #eee', paddingBottom: '5px' }}>Informações Pessoais</h4>
                            <p><strong>Nome:</strong> {formData.nome}</p>
                            <p><strong>Email:</strong> {formData.email}</p>
                            <p><strong>Telefone:</strong> {formData.telefone || '-'}</p>
                            
                            {/* Endereço visível para todos */}
                            <p><strong>Endereço:</strong> {formData.endereco || '-'}</p>
                            <p><strong>Bairro:</strong> {formData.bairro || '-'}</p>
                        </div>

                        {/* Campos exclusivos para Profissionais (Salões) */}
                        {formData.tipo === 'profissional' && (
                            <div style={{ marginBottom: '20px' }}>
                                <h4 style={{ color: 'var(--color-secondary)', borderBottom: '1px solid #eee', paddingBottom: '5px' }}>Detalhes do Salão</h4>
                                <p><strong>Instagram:</strong> {formData.instagram || '-'}</p>
                                <p><strong>Bio:</strong> <br/><span style={{ fontStyle: 'italic', color: '#666' }}>{formData.bio || 'Sem descrição.'}</span></p>
                            </div>
                        )}

                        <button onClick={() => setIsEditing(true)} className="btn-details" style={{ width: '100%', marginTop: '20px' }}>
                            Editar Dados
                        </button>
                    </div>
                ) : (
                    // --- MODO EDIÇÃO ---
                    <form onSubmit={handleSave}>
                        <h4 style={{ color: 'var(--color-secondary)', marginBottom: '15px' }}>Editar Informações</h4>
                        
                        <label>Nome Completo</label>
                        <input type="text" value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} required />
                        
                        <label>Telefone</label>
                        <input type="tel" value={formData.telefone} onChange={e => setFormData({...formData, telefone: e.target.value})} />

                        {/* --- CORREÇÃO: Endereço AGORA FORA da condicional de profissional --- */}
                        <label>Endereço Completo</label>
                        <input type="text" value={formData.endereco} onChange={e => setFormData({...formData, endereco: e.target.value})} />
                        
                        <label>Bairro (Região)</label>
                        <input type="text" value={formData.bairro} onChange={e => setFormData({...formData, bairro: e.target.value})} />
                        {/* ------------------------------------------------------------------ */}

                        {/* Campos de Edição EXCLUSIVOS para Profissionais */}
                        {formData.tipo === 'profissional' && (
                            <>
                                <hr style={{margin: '20px 0', border: '0', borderTop: '1px dashed #ccc'}}/>
                                <h5 style={{color: 'var(--color-secondary)'}}>Dados do Salão</h5>
                                
                                <label>Instagram (ex: @salaobeauty)</label>
                                <input type="text" value={formData.instagram} onChange={e => setFormData({...formData, instagram: e.target.value})} />
                                
                                <label>Bio / Descrição</label>
                                <textarea 
                                    value={formData.bio} 
                                    onChange={e => setFormData({...formData, bio: e.target.value})}
                                    rows="3"
                                    style={{ width: '100%', padding: '10px', marginBottom: '10px', border: '1px solid #e6e1df', borderRadius: '12px', fontFamily: 'inherit' }}
                                />
                            </>
                        )}

                        <div style={{ display: 'flex', gap: '10px', marginTop: '25px' }}>
                            <button type="submit" disabled={loading} className="btn-details" style={{ flex: 1 }}>
                                {loading ? 'Salvando...' : 'Salvar Alterações'}
                            </button>
                            <button type="button" onClick={() => setIsEditing(false)} style={{ flex: 1, background: '#ccc', border:'none', borderRadius:'30px', cursor: 'pointer', fontWeight: '500', color: 'white' }}>
                                Cancelar
                            </button>
                        </div>
                    </form>
                )}

                <hr style={{ margin: '40px 0' }} />
                
                <div style={{ textAlign: 'center' }}>
                    <button onClick={handleDeleteAccount} style={{ color: '#d9534f', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem', textDecoration: 'underline' }}>
                        Excluir Conta Permanentemente
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Profile;