/**
 * Tramo C: Next Edit Suggestions (NES).
 *
 * Instrucciones: activa NES (`github.copilot.nextEditSuggestions.enabled`).
 * Renombra la propiedad "nombre" a "nombreComercial" SOLO en la función `crearProducto`
 * y observa cómo Copilot sugiere el resto de las ediciones relacionadas.
 * Navega entre ellas con Tab y acéptalas una por una, revisando cada una.
 */

function crearProducto(nombreComercial, precio) {
  return { nombreComercial, precio };
}

function mostrarProducto(producto) {
  return `${producto.nombreComercial} - $${producto.precio.toFixed(2)}`;
}

function buscarPorNombre(productos, texto) {
  return productos.filter((p) =>
    p.nombreComercial.toLowerCase().includes(texto.toLowerCase()),
  );
}

function exportarNombres(productos) {
  return productos.map(({ nombreComercial }) => nombreComercial);
}

function ordenarAlfabeticamente(productos) {
  return [...productos].sort((a, b) =>
    a.nombreComercial.localeCompare(b.nombreComercial),
  );
}

module.exports = {
  crearProducto,
  mostrarProducto,
  buscarPorNombre,
  exportarNombres,
  ordenarAlfabeticamente,
};
