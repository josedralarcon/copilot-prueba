const {
  ErrorCuponInvalido,
  calcularPorcentajeVolumen,
  calcularTotalesPedido,
} = require('../descuentos');

describe('descuentos por volumen', () => {
  test.each([
    [4, 0],
    [5, 5],
    [9, 5],
    [10, 10],
  ])('%i piezas aplica %i%%', (cantidadPiezas, esperado) => {
    expect(calcularPorcentajeVolumen(cantidadPiezas)).toBe(esperado);
  });
});

describe('totales con descuentos', () => {
  test.each([
    ['salud10', 10, new Date('2026-12-31T12:00:00.000Z')],
    ['adultomayor15', 15, new Date('2027-12-31T12:00:00.000Z')],
  ])('acepta el cupón %s en minúsculas', (cupon, porcentaje, fechaActual) => {
    expect(calcularTotalesPedido({
      subtotal: 100,
      cantidadPiezas: 1,
      cupon,
      fechaActual,
    })).toMatchObject({
      descuento: porcentaje,
      porcentaje_descuento: porcentaje,
      total: 100 - porcentaje,
    });
  });

  test('normaliza el cupón y suma el descuento por volumen', () => {
    const totales = calcularTotalesPedido({
      subtotal: 450,
      cantidadPiezas: 5,
      cupon: 'sAlUd10',
      fechaActual: new Date('2026-12-31T12:00:00.000Z'),
    });

    expect(totales).toEqual({
      subtotal: 450,
      descuento: 67.5,
      porcentaje_descuento: 15,
      total: 382.5,
    });
  });

  test('aplica el cupón de adulto mayor sin descuento por volumen', () => {
    const totales = calcularTotalesPedido({
      subtotal: 100,
      cantidadPiezas: 1,
      cupon: 'ADULTOMAYOR15',
      fechaActual: new Date('2027-12-31T12:00:00.000Z'),
    });

    expect(totales).toEqual({
      subtotal: 100,
      descuento: 15,
      porcentaje_descuento: 15,
      total: 85,
    });
  });

  test('limita la suma de volumen y cupón al 20 por ciento', () => {
    const totales = calcularTotalesPedido({
      subtotal: 100,
      cantidadPiezas: 10,
      cupon: 'ADULTOMAYOR15',
      fechaActual: new Date('2027-12-31T12:00:00.000Z'),
    });

    expect(totales).toEqual({
      subtotal: 100,
      descuento: 20,
      porcentaje_descuento: 20,
      total: 80,
    });
  });

  test.each([
    ['NOEXISTE', new Date('2026-01-01T00:00:00.000Z'), 'Cupón inexistente'],
    ['SALUD10', new Date('2027-01-01T00:00:00.000Z'), 'Cupón vencido'],
  ])('rechaza %s cuando corresponde', (cupon, fechaActual, mensaje) => {
    expect(() => calcularTotalesPedido({
      subtotal: 50,
      cantidadPiezas: 1,
      cupon,
      fechaActual,
    })).toThrow(new ErrorCuponInvalido(mensaje));
  });

  test('calcula un subtotal cero sin producir importes distintos de cero', () => {
    expect(calcularTotalesPedido({
      subtotal: 0,
      cantidadPiezas: 10,
    })).toEqual({
      subtotal: 0,
      descuento: 0,
      porcentaje_descuento: 10,
      total: 0,
    });
  });
});
