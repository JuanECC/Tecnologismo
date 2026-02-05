import { db } from "../js/firebase.js";
import { obtenerDiaActual } from "../js/sistema.js";
import {
  collection,
  getDocs,
  query,
  where,
  Timestamp,
  addDoc,
  doc,
  updateDoc,
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

/* =========================
   REFERENCIAS
========================= */
const fechaH2 = document.getElementById("fecha");
const totalSpan = document.getElementById("totalDia");
const numVentasSpan = document.getElementById("numVentas");
const lista = document.getElementById("listaCorte");
const btnCerrarCorte = document.getElementById("btnCerrarCorte");

/* =========================
   FECHA HOY
========================= */
let diaActual = "";

async function cargarFecha() {
  diaActual = await obtenerDiaActual();
  fechaH2.textContent = "Fecha: " + diaActual;
}

/* =========================
   CARGAR CORTE
========================= */
async function cargarCorte() {
  const q = query(collection(db, "ventas"), where("dia", "==", diaActual));

  const snapshot = await getDocs(q);

  let totalDia = 0;
  let ventas = 0;
  lista.innerHTML = "";

  snapshot.forEach((docu) => {
    const v = docu.data();
    ventas++;
    totalDia += v.total;

    const hora = v.fecha.toDate().toLocaleTimeString();

    const productos = v.productos
      .map((p) => `${p.nombre} (${p.cantidad})`)
      .join("<br>");

    lista.innerHTML += `
      <tr>
        <td>${hora}</td>
        <td>${productos}</td>
        <td>$${v.total}</td>
        <td>
          <button onclick="reimprimir('${docu.id}')">🧾</button>
        </td>
      </tr>
    `;
  });

  totalSpan.textContent = totalDia;
  numVentasSpan.textContent = ventas;
}
async function cerrarCorte() {
  if (!confirm("¿Cerrar el corte del día?")) return;

  const totalDia = Number(totalSpan.textContent);
  const numeroVentas = Number(numVentasSpan.textContent);

  if (numeroVentas === 0) {
    alert("No hay ventas para cerrar el corte");
    return;
  }

  try {
    // 1️⃣ Guardar corte
    await addDoc(collection(db, "cortes"), {
      dia: diaActual,
      totalDia,
      numeroVentas,
      cerradoEn: Timestamp.now(),
      cerradoPor: "admin" // o auth.currentUser.uid
    });

    // 2️⃣ Calcular nuevo día
    const fecha = new Date(diaActual);
    fecha.setDate(fecha.getDate() + 1);
    const nuevoDia = fecha.toISOString().split("T")[0];

    // 3️⃣ Actualizar config
    const configRef = doc(db, "config", "negocio");
    await updateDoc(configRef, {
      diaActual: nuevoDia
    });

    alert("✅ Corte cerrado correctamente");
    location.reload();

  } catch (error) {
    console.error(error);
    alert("❌ Error al cerrar el corte");
  }
}


/* =========================
   REIMPRIMIR
========================= */
window.reimprimir = (id) => {
  window.open(`/tickets/ventas/ticket.html?id=${id}`, "_blank");
};
async function init() {
  await cargarFecha();
  await cargarCorte();
}
btnCerrarCorte.addEventListener("click", cerrarCorte);

init();
