import { db } from "../js/firebase.js";
import {
  collection,
  getDocs,
  orderBy,
  query
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

const lista = document.getElementById("listaVentas");

/* =========================
   CARGAR HISTORIAL
========================= */
async function cargarVentas() {
  const q = query(
    collection(db, "ventas"),
    orderBy("fecha", "desc")
  );

  const snapshot = await getDocs(q);
  lista.innerHTML = "";

  snapshot.forEach(docu => {
    const v = docu.data();

    const fecha = v.fecha.toDate().toLocaleString();
    const productos = v.productos
      .map(p => `${p.nombre} (${p.cantidad})`)
      .join("<br>");

    lista.innerHTML += `
      <tr>
        <td>${fecha}</td>
        <td>$${v.total}</td>
        <td>${productos}</td>
        <td>
          <button onclick="reimprimir('${docu.id}')">
            🧾 Ticket
          </button>
        </td>
      </tr>
    `;
  });
}

/* =========================
   REIMPRIMIR
========================= */
window.reimprimir = (id) => {
  window.open(
    `/tickets/ventas/ticket.html?id=${id}`,
    "_blank"
  );
};

cargarVentas();
