import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  // Si la app consulta la API, evita llamadas reales durante la prueba.
  global.fetch = jest.fn(() => new Promise(() => {}));
});

test('muestra el nombre de la farmacia', () => {
  render(<App />);
  expect(screen.getByText(/Farmacia Demo/)).toBeInTheDocument();
});

test('muestra productos y permite buscar por nombre', async () => {
  global.fetch.mockResolvedValue({
    ok: true,
    json: async () => [
      {
        id: 'p-001',
        nombre: 'Paracetamol 500 mg',
        categoria: 'Analgésicos',
        precio: 45,
        requiere_receta: false,
      },
      {
        id: 'p-002',
        nombre: 'Amoxicilina 500 mg',
        categoria: 'Antibióticos',
        precio: 129.5,
        requiere_receta: true,
      },
    ],
  });

  render(<App />);

  expect(await screen.findByText('Amoxicilina 500 mg')).toBeInTheDocument();
  expect(screen.getByText('Requiere receta')).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith('/products', expect.any(Object));

  fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar producto por nombre' }), {
    target: { value: 'para' },
  });

  expect(screen.getByText('Paracetamol 500 mg')).toBeInTheDocument();
  expect(screen.queryByText('Amoxicilina 500 mg')).not.toBeInTheDocument();
});

test('envía la categoría seleccionada como parámetro de la API', async () => {
  const products = [
    {
      id: 'p-001',
      nombre: 'Paracetamol 500 mg',
      categoria: 'Analgésicos',
      precio: 45,
      requiere_receta: false,
    },
    {
      id: 'p-002',
      nombre: 'Amoxicilina 500 mg',
      categoria: 'Antibióticos',
      precio: 129.5,
      requiere_receta: true,
    },
  ];
  global.fetch
    .mockResolvedValueOnce({ ok: true, json: async () => products })
    .mockResolvedValueOnce({ ok: true, json: async () => [products[1]] });

  render(<App />);
  await screen.findByText('Paracetamol 500 mg');

  fireEvent.change(screen.getByRole('combobox', { name: 'Filtrar por categoría' }), {
    target: { value: 'Antibióticos' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Filtrar' }));

  await waitFor(() => {
    expect(global.fetch).toHaveBeenLastCalledWith(
      '/products?categoria=Antibi%C3%B3ticos',
      expect.any(Object),
    );
  });
  expect(await screen.findByText('Amoxicilina 500 mg')).toBeInTheDocument();
  expect(screen.queryByText('Paracetamol 500 mg')).not.toBeInTheDocument();
});

test('muestra el estado vacío si la API no devuelve productos', async () => {
  global.fetch.mockResolvedValue({
    ok: true,
    json: async () => [],
  });

  render(<App />);

  expect(await screen.findByText('No se encontraron productos.')).toBeInTheDocument();
  expect(screen.queryByText('Cargando productos...')).not.toBeInTheDocument();
});

test('muestra un error claro y permite reintentar la carga', async () => {
  global.fetch
    .mockRejectedValueOnce(new Error('Network error'))
    .mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          id: 'p-001',
          nombre: 'Paracetamol 500 mg',
          categoria: 'Analgésicos',
          precio: 45,
          requiere_receta: false,
        },
      ],
    });

  render(<App />);

  expect(
    await screen.findByText(
      'No se pudieron cargar los productos. Verifica que la API esté disponible e inténtalo de nuevo.',
    ),
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

  expect(await screen.findByText('Paracetamol 500 mg')).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledTimes(2);
});
