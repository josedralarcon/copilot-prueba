/**
 * Tramo B: desarrollo guiado por comentarios.
 *
 * Instrucciones: debajo de cada comentario escribe la firma y deja que Copilot complete.
 * Si la sugerencia no es lo que querías, mejora el comentario (más preciso) en vez de editar el código.
 */

const PRODUCTOS = [
  {
    nombre: "Paracetamol 500 mg",
    categoria: "Analgésicos y antiinflamatorios",
    precio: 45.0,
    stock: 120,
  },
  {
    nombre: "Amoxicilina 500 mg",
    categoria: "Antibióticos",
    precio: 129.5,
    stock: 30,
  },
  {
    nombre: "Vitamina C 1 g",
    categoria: "Vitaminas y suplementos",
    precio: 89.0,
    stock: 0,
  },
  {
    nombre: "Gel antibacterial 500 ml",
    categoria: "Cuidado personal e higiene",
    precio: 62.0,
    stock: 80,
  },
];

// Devuelve los productos de una categoría, ignorando mayúsculas y minúsculas
const obtenerProductosPorCategoria = (categoria) => {
  return PRODUCTOS.filter(
    (producto) => producto.categoria.toLowerCase() === categoria.toLowerCase(),
  );
};

// Ordena una lista de productos por precio; el parámetro `descendente` invierte el orden
const ordenarProductosPorPrecio = (descendente = false) => {
  return PRODUCTOS.sort((a, b) => {
    if (descendente) {
      return b.precio - a.precio;
    }
    return a.precio - b.precio;
  });
};

// Devuelve los productos con stock mayor a cero y precio menor o igual a un máximo dado
const obtenerProductosDisponibles = (maxPrice) => {
  return PRODUCTOS.filter(
    (producto) => producto.stock > 0 && producto.precio <= maxPrice,
  );
};

// Agrupa los productos por categoría y devuelve un objeto { categoria: [nombres] }
const agruparProductosPorCategoria = () => {
  const grupos = {};
  PRODUCTOS.forEach((producto) => {
    const categoria = producto.categoria;
    if (!grupos[categoria]) {
      grupos[categoria] = [];
    }
    grupos[categoria].push(producto.nombre);
  });
  return grupos;
};

module.exports = {
  PRODUCTOS,
  obtenerProductosPorCategoria,
  ordenarProductosPorPrecio,
  obtenerProductosDisponibles,
  agruparProductosPorCategoria,
};
