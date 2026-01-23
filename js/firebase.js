// firebase.js
// Configuración de Firebase (SDK v9 - Modular)

// Importaciones
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

// Configuración de tu proyecto Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCcn7CxFVdcdobprTAH_MDdPJ7qp2uAZfc",
  authDomain: "service-manager-77683.firebaseapp.com",
  projectId: "service-manager-77683",
  storageBucket: "service-manager-77683.firebasestorage.app",
  messagingSenderId: "474253519460",
  appId: "1:474253519460:web:5e354b3ee7d8a05db7cd71"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Servicios
const db = getFirestore(app);
const auth = getAuth(app);

// 🔴 ESTO ES CLAVE
export { db, auth };
