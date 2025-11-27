// src/firebase.js

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Cole sua configuração do Firebase aqui:
const firebaseConfig = {
  apiKey: "AIzaSyDpWQo_hFbo0cB4Qe8yvNs4rzXW6EPj3BI",
  authDomain: "salaobeleza-b6418.firebaseapp.com",
  projectId: "salaobeleza-b6418",
  storageBucket: "salaobeleza-b6418.firebasestorage.app",
  messagingSenderId: "940355021610",
  appId: "1:940355021610:web:7d3b14e91e43a667de8c53"
};
// Inicializar o Firebase
const app = initializeApp(firebaseConfig);

// Exportar o Auth para uso em Login/Cadastro
export const auth = getAuth(app); 
// Este é o objeto que lidará com signInWithEmailAndPassword, etc.