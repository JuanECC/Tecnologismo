import { db } from "../../../js/firebase.js";
import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// Obtener ID desde la URL
const params = new URLSearchParams(window.location.search);
const id = params.get("id");

if (!id) {
  alert("Ticket inválido");
  throw new Error("ID no encontrado");
}

// Referencia al documento
const ref = doc(db, "reparaciones", id);

// Cargar datos
async function cargarTicket() {
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    alert("Reparación no encontrada");
    return;
  }

  const r = snap.data();

  document.getElementById("cliente").textContent = r.nombre_cliente;
  document.getElementById("telefono").textContent = r.telefono;
  document.getElementById("equipo").textContent = `${r.marca} ${r.modelo}`;
  document.getElementById("imei").textContent = r.imei || "N/A";
  document.getElementById("falla").textContent = r.falla_reportada;
  document.getElementById("costo").textContent = r.costo_final ?? r.costo_estimado;

  const fecha = r.fecha_salida?.toDate() || new Date();
  document.getElementById("fecha").textContent =
    fecha.toLocaleString();

  // Imprimir automáticamente
  setTimeout(() => window.print(), 500);
}

cargarTicket();
