/**
 * Calcula el valor total del inventario agrupado por categoría.
 *
 * @param {Array<{categoria: string, precio: number, stock: number}>} productos
 * Productos cuyo valor se va a agrupar.
 * @returns {Object<string, number>} Total del inventario por categoría.
 * @example
 * calcularValorPorCategoria([
 *   { categoria: 'Vitaminas', precio: 20, stock: 3 }
 * ]);
 * // { Vitaminas: 60 }
 */
function calcularValorPorCategoria(productos) {
  const totalesPorCategoria = {};

  for (const producto of productos) {
    const { categoria, precio, stock } = producto;
    totalesPorCategoria[categoria] =
      (totalesPorCategoria[categoria] || 0) + precio * stock;
  }

  return totalesPorCategoria;
}

/**
 * Convierte un texto a un slug apto para una URL.
 *
 * @param {string} texto Texto que se convertirá.
 * @returns {string} Texto normalizado como slug.
 * @example
 * convertirTextoASlug('  Vitamina C 1000 mg! ');
 * // 'vitamina-c-1000-mg'
 */
function convertirTextoASlug(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Calcula el promedio móvil completo para una ventana determinada.
 *
 * @param {number[]} valores Valores numéricos.
 * @param {number} tamanioVentana Cantidad de valores incluida en cada promedio.
 * @returns {number[]} Promedios móviles completos.
 * @throws {RangeError} Si el tamaño de ventana no es un entero positivo.
 * @example
 * calcularPromedioMovil([10, 20, 30, 40], 2);
 * // [15, 25, 35]
 */
function calcularPromedioMovil(valores, tamanioVentana) {
  if (!Number.isInteger(tamanioVentana) || tamanioVentana <= 0) {
    throw new RangeError("El tamaño de ventana debe ser un entero positivo");
  }

  const promedios = [];
  for (let indice = 0; indice <= valores.length - tamanioVentana; indice += 1) {
    const ventana = valores.slice(indice, indice + tamanioVentana);
    const suma = ventana.reduce((total, valor) => total + valor, 0);
    promedios.push(suma / tamanioVentana);
  }

  return promedios;
}

/**
 * Aplica un porcentaje de descuento a un precio.
 *
 * @param {number} precio Precio original.
 * @param {number} porcentaje Porcentaje de descuento.
 * @returns {number} Precio después de aplicar el descuento.
 * @example
 * calcularPrecioConDescuento(100, 15);
 * // 85
 */
function calcularPrecioConDescuento(precio, porcentaje) {
  return precio - (precio * porcentaje) / 100;
}

module.exports = {
  calcularValorPorCategoria,
  convertirTextoASlug,
  calcularPromedioMovil,
  calcularPrecioConDescuento,
  // Compatibilidad con el ejercicio base.
  f1: calcularValorPorCategoria,
  f2: convertirTextoASlug,
  f3: calcularPromedioMovil,
  f4: calcularPrecioConDescuento,
};
