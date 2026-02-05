import { db } from "../js/firebase.js";
import {
  collection,
  getDocs,
  query,
  where,
  Timestamp
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

/* =========================
   REFERENCIAS
========================= */
const fechaH2 = document.getElementById("fecha");
const totalSpan = document.getElementById("totalDia");
const numVentasSpan = document.getElementById("numVentas");
const lista = document.getElementById("listaCorte");

/* =========================
   FECHA HOY
========================= */
const hoy = new Date();
hoy.setHours(0,0,0,0);

const manana = new Date(hoy);
manana.setDate(hoy.getDate() + 1);

fechaH2.textContent =
  "Fecha: " + hoy.toLocaleDateString();

/* =========================
   CARGAR CORTE
========================= */
async function cargarCorte() {

  const q = query(
    collection(db, "ventas"),
    where("fecha", ">=", Timestamp.fromDate(hoy)),
    where("fecha", "<", Timestamp.fromDate(manana))
  );

  const snapshot = await getDocs(q);

  let totalDia = 0;
  let ventas = 0;

  lista.innerHTML = "";

  snapshot.forEach(docu => {
    const v = docu.data();
    ventas++;
    totalDia += v.total;

    const hora = v.fecha.toDate().toLocaleTimeString();

    const productos = v.productos
      .map(p => `${p.nombre} (${p.cantidad})`)
      .join("<br>");

    lista.innerHTML += `
      <tr>
        <td>${hora}</td>
        <td>${productos}</td>
        <td>$${v.total}</td>
        <td>
          <button onclick="reimprimir('${docu.id}')">
            🧾
          </button>
        </td>
      </tr>
    `;
  });

  totalSpan.textContent = totalDia;
  numVentasSpan.textContent = ventas;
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

cargarCorte();
