import { db } from "../../js/firebase.js";
import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

/* =========================
   OBTENER ID
========================= */
const params = new URLSearchParams(window.location.search);
const id = params.get("id");

/* =========================
   REFERENCIAS
========================= */
const fechaP = document.getElementById("fecha");
const productosDiv = document.getElementById("productos");
const totalSpan = document.getElementById("total");

/* =========================
   CARGAR TICKET
========================= */
async function cargarTicket() {
  const ref = doc(db, "ventas", id);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    alert("Venta no encontrada");
    return;
  }

  const venta = snap.data();

  const fecha = venta.fecha.toDate().toLocaleString();
  fechaP.textContent = fecha;

  venta.productos.forEach(p => {
    productosDiv.innerHTML += `
      <div class="producto">
        <span>${p.nombre} x${p.cantidad}</span>
        <span>$${p.subtotal}</span>
      </div>
    `;
  });

  totalSpan.textContent = venta.total;

  setTimeout(() => window.print(), 500);
}

cargarTicket();
