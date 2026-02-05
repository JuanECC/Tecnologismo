import { db } from "./firebase.js";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// Referencia fija al documento del sistema
const sistemaRef = doc(db, "config", "sistema");

// Obtener fecha actual en formato YYYY-MM-DD
function obtenerFechaHoy() {
  const hoy = new Date();
  return hoy.toISOString().split("T")[0];
}

// Obtener el día actual del sistema
export async function obtenerDiaActual() {
  const snap = await getDoc(sistemaRef);

  if (!snap.exists()) {
    const hoy = obtenerFechaHoy();
    await setDoc(sistemaRef, { diaActual: hoy });
    return hoy;
  }

  return snap.data().diaActual;
}

// Cambiar el día del sistema (cuando se cierre corte)
export async function actualizarDiaActual(nuevaFecha) {
  await updateDoc(sistemaRef, {
    diaActual: nuevaFecha
  });
}
