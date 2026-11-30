/**
 * Tramo A: sugerencias inline (ghost text).
 *
 * Instrucciones: borra el cuerpo de cada función, escribe de nuevo solo la firma
 * y deja que Copilot proponga el cuerpo. Prueba Tab (aceptar), Esc (descartar),
 * Alt+] / Alt+[ (siguiente/anterior sugerencia) y Ctrl+Flecha derecha (aceptar una palabra).
 */

function calcularIva(precio, tasa = 0.16) {
  return precio * tasa;
}

function aplicarDescuento(precio, porcentaje) {
  const descuento = precio * (porcentaje / 100);
}

function esEmailValido(correo) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(correo);
}

function formatearMoneda(monto) {
  return monto.toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
  });
}

module.exports = {
  calcularIva,
  aplicarDescuento,
  esEmailValido,
  formatearMoneda,
};
