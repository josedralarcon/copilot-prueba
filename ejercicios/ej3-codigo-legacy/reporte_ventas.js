const fs = require('fs');

const SUCURSALES = ['Norte', 'Sur', 'Centro', 'Occidente'];

function generarReporteVentas(rutaArchivo) {
  const lineas = fs.readFileSync(rutaArchivo, 'utf8').split('\n');
  const ventas = [];

  for (const linea of lineas.slice(1)) {
    if (linea === '') continue;
    ventas.push(linea.split(','));
  }

  const ventasPorVendedor = {};
  const ventasPorSucursal = {};

  SUCURSALES.forEach(function (sucursal) {
    ventasPorSucursal[sucursal] = [0, 0];
  });

  for (let indiceVenta = 0; indiceVenta < ventas.length; indiceVenta++) {
    const vendedor = ventas[indiceVenta][1];
    if (!(vendedor in ventasPorVendedor)) ventasPorVendedor[vendedor] = [0, 0];

    const monto = parseFloat(ventas[indiceVenta][5]);
    ventasPorVendedor[vendedor][0] += monto;
    ventasPorVendedor[vendedor][1] += 1;

    ventasPorSucursal[ventas[indiceVenta][2]][0] += monto;
    ventasPorSucursal[ventas[indiceVenta][2]][1] += 1;
  }

  const vendedoresOrdenados = Object.entries(ventasPorVendedor).sort(function (entradaA, entradaB) {
    return entradaB[1][0] - entradaA[1][0];
  });

  console.log('TOP VENDEDORES');
  let puesto = 1;
  vendedoresOrdenados.slice(0, 3).forEach(function (entradaVendedor) {
    console.log(puesto, entradaVendedor[0], entradaVendedor[1][0], entradaVendedor[1][1]);
    puesto++;
  });

  console.log('TICKET PROMEDIO POR SUCURSAL');
  SUCURSALES.forEach(function (sucursal) {
    const datosSucursal = ventasPorSucursal[sucursal];
    const ticketPromedio = datosSucursal[1] === 0 ? 0 : datosSucursal[0] / datosSucursal[1];
    console.log(sucursal, ticketPromedio);
  });

  console.log(
    'TOTAL',
    Object.values(ventasPorVendedor).reduce(function (totalAcumulado, datosVendedor) {
      return totalAcumulado + datosVendedor[0];
    }, 0)
  );
}

generarReporteVentas(process.argv[2]);
