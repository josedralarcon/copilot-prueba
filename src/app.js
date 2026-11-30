/**
 * Farmacia Demo: API REST en Express (proyecto base del curso).
 * Los datos son ficticios y viven en memoria: se reinician al arrancar la aplicación.
 */
const { randomUUID } = require("node:crypto");
const express = require("express");
const { ErrorCuponInvalido, calcularTotalesPedido } = require("./descuentos");

const STOCK_MINIMO_POR_DEFECTO = 10;

const CATEGORIAS = [
  "Analgésicos y antiinflamatorios",
  "Antibióticos",
  "Alergias y respiratorio",
  "Aparato digestivo",
  "Vitaminas y suplementos",
  "Cuidado personal e higiene",
  "Material de curación",
  "Bebé y maternidad",
  "Dispositivos médicos",
];

function productosIniciales() {
  // [id, nombre, descripción, precio, categoría, stock, requiereReceta]
  const semilla = [
    [
      "p-001",
      "Paracetamol 500 mg",
      "Caja con 20 tabletas",
      45.0,
      "Analgésicos y antiinflamatorios",
      120,
      false,
    ],
    [
      "p-002",
      "Amoxicilina 500 mg",
      "Caja con 12 cápsulas",
      129.5,
      "Antibióticos",
      30,
      true,
    ],
    [
      "p-003",
      "Vitamina C 1 g",
      "Tubo con 10 tabletas efervescentes",
      89.0,
      "Vitaminas y suplementos",
      60,
      false,
    ],
    [
      "p-004",
      "Gel antibacterial 500 ml",
      "Frasco con dosificador",
      62.0,
      "Cuidado personal e higiene",
      80,
      false,
    ],
    [
      "p-005",
      "Termómetro digital",
      "Lectura en 10 segundos",
      149.0,
      "Dispositivos médicos",
      25,
      false,
    ],
    [
      "p-006",
      "Loratadina 10 mg",
      "Caja con 10 tabletas",
      58.0,
      "Alergias y respiratorio",
      40,
      false,
    ],
  ];
  return new Map(
    semilla.map(
      ([
        id,
        nombre,
        descripcion,
        precio,
        categoria,
        stock,
        requiere_receta,
      ]) => [
        id,
        {
          id,
          nombre,
          descripcion,
          precio,
          categoria,
          stock,
          stock_minimo: STOCK_MINIMO_POR_DEFECTO,
          requiere_receta,
        },
      ],
    ),
  );
}

function createApp({ now = () => new Date() } = {}) {
  const app = express();
  app.use(express.json());
  const productos = productosIniciales();

  app.get("/products", (req, res) => {
    const { categoria } = req.query;
    let resultado = [...productos.values()];
    if (categoria) {
      resultado = resultado.filter((p) => p.categoria === categoria);
    }
    res.json(resultado);
  });

  app.get("/productos/bajo-stock", (req, res) => {
    const resultado = [...productos.values()].filter(
      (producto) => producto.stock <= producto.stock_minimo,
    );
    return res.json(resultado);
  });

  app.get("/products/:id", (req, res) => {
    const producto = productos.get(req.params.id);
    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }
    return res.json(producto);
  });

  app.post("/products", (req, res) => {
    const datos = req.body ?? {};
    if (typeof datos.nombre !== "string" || datos.nombre.trim() === "") {
      return res
        .status(400)
        .json({ error: "El campo 'nombre' debe ser texto no vacío" });
    }
    if (
      typeof datos.precio !== "number" ||
      !Number.isFinite(datos.precio) ||
      datos.precio <= 0
    ) {
      return res
        .status(400)
        .json({ error: "El campo 'precio' debe ser un número mayor que 0" });
    }
    if (
      typeof datos.categoria !== "string" ||
      !CATEGORIAS.includes(datos.categoria)
    ) {
      return res
        .status(400)
        .json({
          error: "El campo 'categoria' debe ser una categoría existente",
        });
    }
    if (
      datos.stock_minimo !== undefined &&
      (!Number.isInteger(datos.stock_minimo) || datos.stock_minimo < 0)
    ) {
      return res.status(400).json({
        error: "El campo 'stock_minimo' debe ser un entero mayor o igual que cero",
      });
    }
    const id = randomUUID();
    const producto = {
      id,
      nombre: datos.nombre,
      descripcion: datos.descripcion ?? "",
      precio: datos.precio,
      categoria: datos.categoria,
      stock: datos.stock ?? 0,
      stock_minimo:
        datos.stock_minimo === undefined
          ? STOCK_MINIMO_POR_DEFECTO
          : datos.stock_minimo,
      requiere_receta: datos.requiere_receta ?? false,
    };
    productos.set(id, producto);
    return res.status(201).json(producto);
  });

  app.put("/products/:id", (req, res) => {
    const producto = productos.get(req.params.id);
    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }
    const datos = req.body ?? {};
    if (
      "stock_minimo" in datos &&
      (!Number.isInteger(datos.stock_minimo) || datos.stock_minimo < 0)
    ) {
      return res.status(400).json({
        error: "El campo 'stock_minimo' debe ser un entero mayor o igual que cero",
      });
    }
    for (const campo of [
      "nombre",
      "descripcion",
      "precio",
      "categoria",
      "stock",
      "stock_minimo",
      "requiere_receta",
    ]) {
      if (campo in datos) {
        producto[campo] = datos[campo];
      }
    }
    return res.json(producto);
  });

  app.delete("/products/:id", (req, res) => {
    if (!productos.delete(req.params.id)) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }
    return res.status(204).send();
  });

  // Calcula el total de un pedido: { items: [{ product_id, cantidad }], cupon?, receta? }
  app.post("/orders", (req, res) => {
    const items = req.body?.items;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "El pedido no tiene items" });
    }
    const detalle = [];
    let subtotal = 0;
    let cantidadPiezas = 0;
    let requiereReceta = false;
    for (const item of items) {
      if (!item || typeof item !== "object") {
        return res
          .status(400)
          .json({ error: "Cada item del pedido debe ser válido" });
      }
      const producto = productos.get(item.product_id);
      if (!producto) {
        return res
          .status(404)
          .json({ error: `Producto no encontrado: ${item.product_id}` });
      }
      const { cantidad } = item;
      if (!Number.isInteger(cantidad) || cantidad <= 0) {
        return res
          .status(400)
          .json({
            error: "El campo 'cantidad' debe ser un entero mayor que cero",
          });
      }
      const subtotalItem = producto.precio * cantidad;
      subtotal += subtotalItem;
      cantidadPiezas += cantidad;
      requiereReceta = requiereReceta || Boolean(producto.requiere_receta);
      detalle.push({
        product_id: producto.id,
        cantidad,
        subtotal: subtotalItem,
      });
    }
    if (
      requiereReceta &&
      (typeof req.body.receta !== "string" || req.body.receta.trim() === "")
    ) {
      return res
        .status(400)
        .json({ error: "El campo 'receta' debe contener un folio no vacío" });
    }

    let totales;
    try {
      totales = calcularTotalesPedido({
        subtotal,
        cantidadPiezas,
        cupon: req.body.cupon,
        fechaActual: now(),
      });
    } catch (error) {
      if (error instanceof ErrorCuponInvalido) {
        return res.status(400).json({ error: error.message });
      }
      throw error;
    }

    return res.status(201).json({ items: detalle, ...totales });
  });

  return app;
}

module.exports = { createApp, CATEGORIAS };
