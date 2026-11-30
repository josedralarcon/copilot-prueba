const request = require('supertest');
const { createApp } = require('../app');

describe('POST /orders', () => {
  test.each([
    [4, 180, 0, 0, 180],
    [5, 225, 11.25, 5, 213.75],
    [9, 405, 20.25, 5, 384.75],
    [10, 450, 45, 10, 405],
  ])(
    'aplica el límite de volumen para %i piezas',
    async (cantidad, subtotal, descuento, porcentaje, total) => {
      const respuesta = await request(createApp())
        .post('/orders')
        .send({ items: [{ product_id: 'p-001', cantidad }] });

      expect(respuesta.status).toBe(201);
      expect(respuesta.body).toMatchObject({
        subtotal,
        descuento,
        porcentaje_descuento: porcentaje,
        total,
      });
    },
  );

  test('incluye subtotal, descuento, porcentaje y total', async () => {
    const respuesta = await request(createApp())
      .post('/orders')
      .send({ items: [{ product_id: 'p-001', cantidad: 10 }] });

    expect(respuesta.status).toBe(201);
    expect(respuesta.body).toEqual({
      items: [{ product_id: 'p-001', cantidad: 10, subtotal: 450 }],
      subtotal: 450,
      descuento: 45,
      porcentaje_descuento: 10,
      total: 405,
    });
  });

  test.each([0, -1, 1.5, '2', null, undefined])(
    'rechaza cantidad inválida: %s',
    async (cantidad) => {
      const item = { product_id: 'p-001' };
      if (cantidad !== undefined) {
        item.cantidad = cantidad;
      }
      const respuesta = await request(createApp())
        .post('/orders')
        .send({ items: [item] });

      expect(respuesta.status).toBe(400);
    },
  );

  test.each([undefined, '', '   ', 123])(
    'requiere un folio de receta no vacío (receta=%s)',
    async (receta) => {
      const pedido = { items: [{ product_id: 'p-002', cantidad: 1 }] };
      if (receta !== undefined) {
        pedido.receta = receta;
      }
      const respuesta = await request(createApp())
        .post('/orders')
        .send(pedido);

      expect(respuesta.status).toBe(400);
    },
  );

  test('acepta un folio de receta para un producto que la requiere', async () => {
    const respuesta = await request(createApp())
      .post('/orders')
      .send({
        items: [{ product_id: 'p-002', cantidad: 1 }],
        receta: 'FOLIO-123',
      });

    expect(respuesta.status).toBe(201);
  });

  test('rechaza un cupón inexistente con 400', async () => {
    const respuesta = await request(createApp())
      .post('/orders')
      .send({
        items: [{ product_id: 'p-001', cantidad: 1 }],
        cupon: 'NOEXISTE',
      });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toBe('Cupón inexistente');
  });

  test('acepta un cupón vigente hasta su fecha límite', async () => {
    const app = createApp({ now: () => new Date('2026-12-31T12:00:00.000Z') });
    const respuesta = await request(app)
      .post('/orders')
      .send({
        items: [{ product_id: 'p-001', cantidad: 1 }],
        cupon: 'SALUD10',
      });

    expect(respuesta.status).toBe(201);
    expect(respuesta.body).toMatchObject({
      subtotal: 45,
      descuento: 4.5,
      porcentaje_descuento: 10,
      total: 40.5,
    });
  });

  test('rechaza un cupón vencido con 400', async () => {
    const app = createApp({ now: () => new Date('2027-01-01T00:00:00.000Z') });
    const respuesta = await request(app)
      .post('/orders')
      .send({
        items: [{ product_id: 'p-001', cantidad: 1 }],
        cupon: 'SALUD10',
      });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toBe('Cupón vencido');
  });

  test.each([
    ['salud10', '2026-12-31T12:00:00.000Z', 10, 4.5, 40.5],
    ['adultomayor15', '2027-12-31T12:00:00.000Z', 15, 6.75, 38.25],
  ])(
    'acepta el cupón %s en minúsculas',
    async (cupon, fecha, porcentaje, descuento, total) => {
      const app = createApp({ now: () => new Date(fecha) });
      const respuesta = await request(app)
        .post('/orders')
        .send({
          items: [{ product_id: 'p-001', cantidad: 1 }],
          cupon,
        });

      expect(respuesta.status).toBe(201);
      expect(respuesta.body).toMatchObject({
        subtotal: 45,
        descuento,
        porcentaje_descuento: porcentaje,
        total,
      });
    },
  );

  test('suma el cupón y el volumen sin superar el tope de 20%', async () => {
    const app = createApp({ now: () => new Date('2027-12-31T12:00:00.000Z') });
    const respuesta = await request(app)
      .post('/orders')
      .send({
        items: [{ product_id: 'p-001', cantidad: 10 }],
        cupon: 'ADULTOMAYOR15',
      });

    expect(respuesta.status).toBe(201);
    expect(respuesta.body).toMatchObject({
      subtotal: 450,
      descuento: 90,
      porcentaje_descuento: 20,
      total: 360,
    });
  });

  test('conserva el 404 para productos inexistentes', async () => {
    const respuesta = await request(createApp())
      .post('/orders')
      .send({ items: [{ product_id: 'no-existe', cantidad: 1 }] });

    expect(respuesta.status).toBe(404);
  });
});
