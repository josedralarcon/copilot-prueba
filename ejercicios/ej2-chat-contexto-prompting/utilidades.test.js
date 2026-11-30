const {
  calcularValorPorCategoria,
  convertirTextoASlug,
  calcularPromedioMovil,
  calcularPrecioConDescuento,
} = require("./utilidades");

describe("utilidades del Ejercicio 2", () => {
  test("calcula el valor del inventario por categoría", () => {
    const productos = [
      { categoria: "Vitaminas", precio: 20, stock: 3 },
      { categoria: "Vitaminas", precio: 10, stock: 2 },
      { categoria: "Higiene", precio: 5, stock: 4 },
    ];

    expect(calcularValorPorCategoria(productos)).toEqual({
      Vitaminas: 80,
      Higiene: 20,
    });
  });

  test("convierte texto a un slug", () => {
    expect(convertirTextoASlug("  Vitamina C 1000 mg! ")).toBe(
      "vitamina-c-1000-mg",
    );
  });

  test("calcula promedios móviles completos", () => {
    expect(calcularPromedioMovil([10, 20, 30, 40], 2)).toEqual([15, 25, 35]);
  });

  test("rechaza una ventana de promedio inválida", () => {
    expect(() => calcularPromedioMovil([10, 20], 0)).toThrow(RangeError);
  });

  test("calcula el precio con descuento", () => {
    expect(calcularPrecioConDescuento(100, 15)).toBe(85);
  });
});
