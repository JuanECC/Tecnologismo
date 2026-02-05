import { db } from "../js/firebase.js";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  Timestamp
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// Referencias DOM
const form = document.getElementById("formInventario");
const lista = document.getElementById("listaInventario");

// Referencia Firestore
const inventarioRef = collection(db, "inventario");

// =======================
// AGREGAR PRODUCTO
// =======================
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    nombre: nombre.value,
    categoria: categoria.value,
    precio_compra: Number(precioCompra.value),
    precio_venta: Number(precioVenta.value),
    stock: Number(stock.value),
    activo: true,
    fecha_creacion: Timestamp.now()
  };

  await addDoc(inventarioRef, data);
  form.reset();
  cargarInventario();
});

// =======================
// CARGAR INVENTARIO
// =======================
async function cargarInventario() {
  lista.innerHTML = "";
  const snapshot = await getDocs(inventarioRef);

  snapshot.forEach((docu) => {
    const p = docu.data();

    lista.innerHTML += `
      <tr class="${p.activo ? "" : "inactivo"}">
        <td>${p.nombre}</td>
        <td>${p.categoria}</td>
        <td>$${p.precio_compra}</td>
        <td>$${p.precio_venta}</td>
        <td>${p.stock}</td>
        <td>${p.activo ? "Activo" : "Inactivo"}</td>
        <td>
          <button class="${p.activo ? "desactivar" : "activar"}"
            onclick="toggleProducto('${docu.id}', ${p.activo})">
            ${p.activo ? "Desactivar" : "Activar"}
          </button>
        </td>
      </tr>
    `;
  });
}

// =======================
// ACTIVAR / DESACTIVAR
// =======================
window.toggleProducto = async (id, estadoActual) => {
  const ref = doc(db, "inventario", id);
  await updateDoc(ref, {
    activo: !estadoActual
  });
  cargarInventario();
};

// Inicial
cargarInventario();
