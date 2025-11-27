import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext'; 

function Header() {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        alert("Sessão encerrada com sucesso!");
        navigate('/'); 
    };

    const navigateToDashboard = () => {
        const userType = localStorage.getItem('userType'); 
        if (userType === 'profissional') {
            navigate('/salon/dashboard');
        } else {
            navigate('/dashboard'); 
        }
    };
    
    const profileName = currentUser 
        ? currentUser.displayName || currentUser.email.split('@')[0].toUpperCase()
        : 'MINHA CONTA';

    return (
        <header className="app-header" style={{
            backgroundColor: '#fff',
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
            padding: '12px 0',
            position: 'sticky',
            top: 0,
            zIndex: 1000
        }}>
            <nav className="main-content header-nav" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                maxWidth: '1200px',
                margin: '0 auto',
                padding: '0 20px'
            }}>
                
                {/* LOGO E NOME DA MARCA */}
                <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
                    
                    {/* IMAGEM DA LOGO */}
                    <img 
                        src="/logosimb.png" 
                        alt="StudioSelect Logo" 
                        style={{
                            height: '50px',
                            width: 'auto',
                            objectFit: 'contain',
                            marginRight: '15px'
                        }}
                    />
                    
                    {/* TEXTO EMPILHADO (FORÇADO) */}
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column', // GARANTE QUE UM FIQUE EMBAIXO DO OUTRO
                        justifyContent: 'center',
                        alignItems: 'flex-start',
                        lineHeight: '1.2'
                    }}>
                        <span style={{
                            fontFamily: "'Playfair Display', serif",
                            fontSize: '1.6rem',
                            fontWeight: '500',
                            color: '#4a4a4a', // Cor do texto principal
                            letterSpacing: '0.5px',
                            marginBottom: '0'
                        }}>
                            StudioSelect
                        </span>
                        
                        <span style={{
                            fontFamily: "'Poppins', sans-serif",
                            fontSize: '0.75rem',
                            textTransform: 'uppercase',
                            letterSpacing: '2px',
                            color: '#F4C2C2', // Cor secundária (rosa suave)
                            fontWeight: '500',
                            marginTop: '-2px'
                        }}>
                            Agendamento Exclusivo
                        </span>
                    </div>
                </Link>
                
                {/* NAVEGAÇÃO */}
                <div className="nav-links" style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>
                    {currentUser ? (
                        <>
                            <div 
                                onClick={navigateToDashboard} 
                                style={{ 
                                    cursor: 'pointer', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '8px',
                                    color: '#FFDAB9', // Cor primária
                                    fontWeight: '500'
                                }}
                                title="Ir para o Dashboard"
                            >
                                <span style={{
                                    backgroundColor: '#FAF0E6',
                                    padding: '6px',
                                    borderRadius: '50%',
                                    fontSize: '1.1rem'
                                }}>👤</span>
                                <span>Olá, {profileName}!</span>
                            </div>
                            
                            <Link to="/profile" style={{ textDecoration: 'none', color: '#666', fontSize: '0.9rem' }}>
                                Perfil
                            </Link>
                            
                            <button onClick={handleLogout} style={{
                                background: 'none',
                                border: 'none',
                                color: '#666',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                fontFamily: 'inherit'
                            }}>
                                Sair
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/register" style={{ textDecoration: 'none', color: '#666', fontSize: '0.9rem', fontWeight: '500' }}>
                                CADASTRO
                            </Link>
                            <Link to="/login" style={{ 
                                textDecoration: 'none', 
                                border: '1px solid #FFDAB9',
                                padding: '8px 20px',
                                borderRadius: '20px',
                                color: '#FFDAB9',
                                fontWeight: '500',
                                transition: 'all 0.3s ease'
                            }}>
                                LOGIN
                            </Link>
                        </>
                    )}
                </div>
            </nav>
        </header>
    );
}

export default Header;