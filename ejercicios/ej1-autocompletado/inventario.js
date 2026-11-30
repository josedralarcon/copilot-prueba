/**
 * Inventario de una farmacia
 *
 * Cada producto es un objeto con:
 * - sku: texto unico que identifica al producto
 * - nombre: nombre del producto
 * - precio: precio del producto
 * - caducidad: fecha de caducidad del producto
 *
 * Reglas
 * - agregar(producto): agrega un producto al inventario. Si el sku ya existe, no lo agrega y devuelve false. Si se agrega correctamente, devuelve true.
 * - eliminar(sku): elimina un producto del inventario por su sku. Devuelve true si se eliminó correctamente, false si no se encontró el sku.
 * - buscarPorNombre(texto): devuelve un array con los productos cuyo nombre contiene el texto (case insensitive).
 * - stockBajo(): devuelve un array con los productos cuyo precio es menor a 10.
 * - proximosCaducar(): devuelve un array con los productos cuya fecha de caducidad es menor a 30 días a partir de hoy.
 * - reporte(): devuelve un string con el inventario completo, ordenado por nombre, en el formato "nombre - $precio - caducidad".
 * - actualizarStock(sku, cantidad): actualiza la cantidad de un producto. Si el sku no existe, devuelve false. Si se actualiza correctamente, devuelve true., no se permite stock negativo.
 */

class Inventario {
  constructor() {
    this.productos = [];
  }

  agregar(producto) {
    if (this.productos.some((p) => p.sku === producto.sku)) {
      return false;
    }
    this.productos.push(producto);
    return true;
  }

  eliminar(sku) {
    const index = this.productos.findIndex((p) => p.sku === sku);
    if (index === -1) {
      return false;
    }
    this.productos.splice(index, 1);
    return true;
  }

  buscarPorNombre(texto) {
    return this.productos.filter((p) =>
      p.nombre.toLowerCase().includes(texto.toLowerCase()),
    );
  }

  stockBajo() {
    return this.productos.filter((p) => p.precio < 10);
  }

  proximosCaducar() {
    const hoy = new Date();
    const treintaDias = new Date(hoy);
    treintaDias.setDate(hoy.getDate() + 30);
    return this.productos.filter((p) => new Date(p.caducidad) < treintaDias);
  }

  reporte() {
    return this.productos
      .slice()
      .sort((a, b) => a.nombre.localeCompare(b.nombre))
      .map(
        (p) =>
          `${p.nombre} - $${p.precio.toFixed(2)} - ${new Date(
            p.caducidad,
          ).toLocaleDateString()}`,
      )
      .join("\n");
  }

  actualizarStock(sku, cantidad) {
    const producto = this.productos.find((p) => p.sku === sku);
    if (!producto || producto.stock + cantidad < 0) {
      return false;
    }
    producto.stock += cantidad;
    return true;
  }
}

module.exports = { Inventario };
