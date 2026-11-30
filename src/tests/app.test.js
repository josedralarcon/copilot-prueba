/** Pruebas mínimas de la base. En el Ejercicio 4 el alumno las amplía con /tests. */
const request = require('supertest');
const { createApp } = require('../app');

describe('API de productos', () => {
  test('lista los productos', async () => {
    const respuesta = await request(createApp()).get('/products');
    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toHaveLength(6);
    expect(respuesta.body.every((producto) => producto.stock_minimo === 10)).toBe(true);
  });

  test('aplica el valor predeterminado al crear un producto y acepta uno explícito', async () => {
    const app = createApp();
    const datosProducto = {
      nombre: 'Producto de prueba',
      precio: 25,
      categoria: 'Vitaminas y suplementos',
      stock: 8,
    };

    const predeterminado = await request(app).post('/products').send(datosProducto);
    const explicito = await request(app)
      .post('/products')
      .send({ ...datosProducto, stock_minimo: 3 });

    expect(predeterminado.status).toBe(201);
    expect(predeterminado.body.stock_minimo).toBe(10);
    expect(explicito.status).toBe(201);
    expect(explicito.body.stock_minimo).toBe(3);
  });

  test.each([-1, 1.5, '5', null])(
    'rechaza stock_minimo inválido al crear: %s',
    async (stock_minimo) => {
      const respuesta = await request(createApp())
        .post('/products')
        .send({
          nombre: 'Producto de prueba',
          precio: 25,
          categoria: 'Vitaminas y suplementos',
          stock_minimo,
        });

      expect(respuesta.status).toBe(400);
    },
  );

  test('permite actualizar stock_minimo y filtra productos en el límite o por debajo', async () => {
    const app = createApp();
    await request(app).put('/products/p-001').send({ stock: 10, stock_minimo: 10 });
    await request(app).put('/products/p-002').send({ stock: 9, stock_minimo: 10 });
    await request(app).put('/products/p-003').send({ stock: 11, stock_minimo: 10 });

    const respuesta = await request(app).get('/productos/bajo-stock');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.map((producto) => producto.id)).toEqual(['p-001', 'p-002']);
  });

  test.each([-1, 1.5, '5', null])(
    'rechaza stock_minimo inválido al actualizar: %s',
    async (stock_minimo) => {
      const respuesta = await request(createApp())
        .put('/products/p-001')
        .send({ stock_minimo });

      expect(respuesta.status).toBe(400);
    },
  );

  test('producto inexistente devuelve 404', async () => {
    const respuesta = await request(createApp()).get('/products/no-existe');
    expect(respuesta.status).toBe(404);
  });
});
