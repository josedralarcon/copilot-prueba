const CUPONES = Object.freeze({
  SALUD10: Object.freeze({ porcentaje: 10, venceHasta: '2026-12-31' }),
  ADULTOMAYOR15: Object.freeze({ porcentaje: 15, venceHasta: '2027-12-31' }),
});

class ErrorCuponInvalido extends Error {}

function calcularPorcentajeVolumen(cantidadPiezas) {
  if (cantidadPiezas >= 10) {
    return 10;
  }
  if (cantidadPiezas >= 5) {
    return 5;
  }
  return 0;
}

function redondearMoneda(cantidad) {
  return Math.round((cantidad + Number.EPSILON) * 100) / 100;
}

function obtenerPorcentajeCupon(cupon, fechaActual) {
  if (cupon === undefined) {
    return 0;
  }
  if (typeof cupon !== 'string') {
    throw new ErrorCuponInvalido('Cupón inexistente');
  }

  const codigo = cupon.trim().toUpperCase();
  const configuracion = CUPONES[codigo];
  if (!configuracion) {
    throw new ErrorCuponInvalido('Cupón inexistente');
  }
  if (!(fechaActual instanceof Date) || !Number.isFinite(fechaActual.getTime())) {
    throw new TypeError('La fecha actual debe ser válida');
  }
  if (fechaActual.toISOString().slice(0, 10) > configuracion.venceHasta) {
    throw new ErrorCuponInvalido('Cupón vencido');
  }

  return configuracion.porcentaje;
}

function calcularTotalesPedido({ subtotal, cantidadPiezas, cupon, fechaActual = new Date() }) {
  const porcentajeCupon = obtenerPorcentajeCupon(cupon, fechaActual);
  const porcentajeDescuento = Math.min(
    20,
    calcularPorcentajeVolumen(cantidadPiezas) + porcentajeCupon,
  );
  const subtotalRedondeado = redondearMoneda(subtotal);
  const descuento = redondearMoneda(subtotalRedondeado * porcentajeDescuento / 100);

  return {
    subtotal: subtotalRedondeado,
    descuento,
    porcentaje_descuento: porcentajeDescuento,
    total: redondearMoneda(subtotalRedondeado - descuento),
  };
}

module.exports = {
  ErrorCuponInvalido,
  calcularPorcentajeVolumen,
  calcularTotalesPedido,
};
