import { db } from "../js/firebase.js";
import { obtenerDiaActual } from "../js/sistema.js";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  Timestamp,
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

/* =========================
   REFERENCIAS DOM
========================= */
const productoSelect = document.getElementById("productoSelect");
const cantidadInput = document.getElementById("cantidad");
const carritoTabla = document.getElementById("carrito");
const totalSpan = document.getElementById("total");
const btnAgregar = document.getElementById("btnAgregar");
const btnFinalizar = document.getElementById("btnFinalizar");

/* =========================
   ESTADO
========================= */
let inventario = [];
let carrito = [];

/* =========================
   CARGAR INVENTARIO
========================= */
async function cargarProductos() {
  const querySnapshot = await getDocs(collection(db, "inventario"));

  inventario = [];
  productoSelect.innerHTML = `<option value="">Selecciona producto</option>`;

  querySnapshot.forEach((docu) => {
    const p = docu.data();

    if (p.activo && p.stock > 0) {
      inventario.push({
        id: docu.id,
        ...p,
      });

      productoSelect.innerHTML += `
        <option value="${docu.id}">
          ${p.nombre} - $${p.precio_venta} (${p.stock})
        </option>
      `;
    }
  });
}

/* =========================
   AGREGAR AL CARRITO
========================= */
btnAgregar.addEventListener("click", () => {
  const productoId = productoSelect.value;
  const cantidad = Number(cantidadInput.value);

  if (!productoId || cantidad <= 0) {
    alert("Selecciona producto y cantidad válida");
    return;
  }

  const producto = inventario.find((p) => p.id === productoId);
  if (!producto) return;

  const enCarrito = carrito.find((p) => p.id === productoId);
  const cantidadTotal = (enCarrito?.cantidad || 0) + cantidad;

  if (cantidadTotal > producto.stock) {
    alert("No hay suficiente stock");
    return;
  }

  if (enCarrito) {
    enCarrito.cantidad += cantidad;
    enCarrito.subtotal = enCarrito.cantidad * enCarrito.precio_venta;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio_venta: producto.precio_venta,
      cantidad,
      subtotal: cantidad * producto.precio_venta,
    });
  }

  cantidadInput.value = "";
  renderCarrito();
});

/* =========================
   RENDER CARRITO
========================= */
function renderCarrito() {
  carritoTabla.innerHTML = "";
  let total = 0;

  carrito.forEach((item, index) => {
    total += item.subtotal;

    carritoTabla.innerHTML += `
      <tr>
        <td>${item.nombre}</td>
        <td>$${item.precio_venta}</td>
        <td>${item.cantidad}</td>
        <td>$${item.subtotal}</td>
        <td>
          <button onclick="quitarProducto(${index})">❌</button>
        </td>
      </tr>
    `;
  });

  totalSpan.textContent = total;
}

/* =========================
   QUITAR PRODUCTO
========================= */
window.quitarProducto = (index) => {
  carrito.splice(index, 1);
  renderCarrito();
};

/* =========================
   FINALIZAR VENTA
========================= */
btnFinalizar.addEventListener("click", async () => {
  if (carrito.length === 0) {
    alert("No hay productos en la venta");
    return;
  }

  if (!confirm("¿Finalizar venta?")) return;

  try {
    /* =========================
       GUARDAR VENTA
    ========================= */
    const diaActual = await obtenerDiaActual();

    const ventaRef = await addDoc(collection(db, "ventas"), {
      dia: diaActual, // 🔴 CLAVE
      fecha: Timestamp.now(), // hora exacta
      total: Number(totalSpan.textContent),
      productos: carrito,
    });

    /* =========================
       ACTUALIZAR INVENTARIO
    ========================= */
    for (const item of carrito) {
      const ref = doc(db, "inventario", item.id);
      const producto = inventario.find((p) => p.id === item.id);

      await updateDoc(ref, {
        stock: producto.stock - item.cantidad,
      });
    }

    /* =========================
       LIMPIAR UI
    ========================= */
    carrito = [];
    renderCarrito();
    totalSpan.textContent = "0";
    await cargarProductos();

    /* =========================
       ABRIR TICKET
    ========================= */
    window.open(`/tickets/ventas/ticket.html?id=${ventaRef.id}`, "_blank");

    alert("✅ Venta realizada correctamente");
  } catch (error) {
    console.error(error);
    alert("❌ Error al finalizar venta");
  }
});
cargarProductos();
