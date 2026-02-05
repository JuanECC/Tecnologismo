import { db } from "../js/firebase.js";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  Timestamp
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

const form = document.getElementById("formReparacion");
const lista = document.getElementById("listaReparaciones");

const reparacionesRef = collection(db, "reparaciones");

// Registrar equipo
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    nombre_cliente: cliente.value,
    telefono: telefono.value,
    marca: marca.value,
    modelo: modelo.value,
    imei: imei.value,
    falla_reportada: falla.value,
    estado: "recibido",
    costo_estimado: Number(costo.value),
    costo_final: null,
    fecha_entrada: Timestamp.now(),
    fecha_salida: null
  };

  await addDoc(reparacionesRef, data);
  form.reset();
  cargarReparaciones();
});

// Cargar reparaciones
async function cargarReparaciones() {
  lista.innerHTML = "";
  const querySnapshot = await getDocs(reparacionesRef);

  querySnapshot.forEach((docu) => {
    const r = docu.data();

    let acciones = "";

    if (r.estado === "recibido") {
      acciones = `<button onclick="cambiarEstado('${docu.id}','en_reparacion')">En reparación</button>`;
    } 
    else if (r.estado === "en_reparacion") {
      acciones = `<button onclick="cambiarEstado('${docu.id}','reparado')">Reparado</button>`;
    } 
    else if (r.estado === "reparado") {
  acciones = `
    <button onclick="entregarEquipo('${docu.id}')">
      Entregar
    </button>
    <button onclick="abrirTicket('${docu.id}')">
      🧾 Ticket
    </button>
  `;
}

    else {
      acciones = "✔ Entregado";
    }

    lista.innerHTML += `
      <tr>
        <td>${r.nombre_cliente}</td>
        <td>${r.marca} ${r.modelo}</td>
        <td>${r.falla_reportada}</td>
        <td>${r.estado}</td>
        <td>${acciones}</td>
      </tr>
    `;
  });
}

// Cambiar estado simple
window.cambiarEstado = async (id, estado) => {
  const ref = doc(db, "reparaciones", id);
  await updateDoc(ref, { estado });
  cargarReparaciones();
};

// Entregar equipo
window.entregarEquipo = async (id) => {
  const costoFinal = prompt("Costo final de la reparación:");

  if (costoFinal === null || costoFinal === "") return;

  const ref = doc(db, "reparaciones", id);
  await updateDoc(ref, {
    estado: "entregado",
    costo_final: Number(costoFinal),
    fecha_salida: Timestamp.now()
  });

  cargarReparaciones();
};

cargarReparaciones();

window.abrirTicket = (id) => {
  window.open(
    `../tickets/reparaciones/ticket.html?id=${id}`,
    "_blank"
  );
};
