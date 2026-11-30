# Ejercicio 4: Agent mode, descuentos y pruebas en verde (JavaScript)

**Módulos:** 7. Agent mode y 8. Pruebas unitarias · **Tiempo:** 55 min
**Proyecto:** `src/` (farmacia: API Express)

## Escenario

El endpoint `POST /orders` calcula el total del pedido sin descuentos. Negocio pide:

### Reglas de negocio

| Regla | Detalle |
|---|---|
| **Descuento por volumen** | 5 a 9 piezas totales: 5 %. 10 o más: 10 % |
| **Cupones** | `SALUD10` (10 %) y `ADULTOMAYOR15` (15 %). Se envían en el campo `cupon` (sin distinguir mayúsculas) |
| **Cupón vencido o inexistente** | El pedido se rechaza con `400` y un mensaje claro |
| **Acumulación** | Volumen y cupón se suman, con un **tope total del 20 %** |
| **Receta** | Si algún producto tiene `requiere_receta` verdadero, el pedido debe traer `receta` (un folio de texto no vacío). Si falta o no es válido, `400` |
| **Validación** | `cantidad` debe ser un entero mayor que cero; si no, `400` |
| **Respuesta** | Incluye `subtotal`, `descuento`, `porcentaje_descuento` y `total` |

> **Datos ficticios**
>
> Productos, precios, cupones y reglas son inventados con fines didácticos. No representan precios ni requisitos regulatorios reales.

### Restricciones

- La lógica de descuentos va en un módulo nuevo `src/descuentos.js`.
- Solo se modifica `src/app.js` y se crean `src/descuentos.js` y archivos de pruebas.
- **No** se modifican los endpoints de `/products` ni se agregan dependencias.

## Parte 1: planear (10 min)

1. Haz `git commit` (o crea una rama) para tener un punto de retorno.
2. Con el agente **Plan**, pega las reglas y las restricciones.
3. Lee el plan. Ajusta al menos una cosa (por ejemplo, la estructura de datos de los cupones).
4. **No ejecutes todavía.**

## Parte 2: ejecutar con control (20 min)

1. Pasa al agente **Agent** y ejecuta el plan. No actives la aprobación automática.
2. Lee **cada comando de terminal** antes de aprobarlo.
3. Revisa los diffs por archivo. Practica **Undo** en al menos un cambio que no te guste.
4. Prueba un **checkpoint**: restaura uno y vuelve a avanzar. Si la sesión se alarga, usa `/compact`.
5. Verifica con `git status` que **solo** se tocaron los archivos permitidos.

Prueba manual (en una terminal `npm start`, en otra):

```bash
curl -X POST localhost:5000/orders -H "Content-Type: application/json" \
  -d '{"items":[{"product_id":"p-001","cantidad":5}],"cupon":"SALUD10"}'
```

## Parte 3: pruebas en verde (25 min)

1. Adjunta `src/descuentos.js` y pide pruebas con Jest, y con supertest para `POST /orders` (en `src/tests/`). Indica el estilo en el prompt (`test.each`, un caso borde por función).
2. Pide al agente que las ejecute **y que explique si el fallo está en la prueba o en el código antes de corregir**.
3. Pide explícitamente casos borde: 4 vs. 5 y 9 vs. 10 piezas, el tope del 20 %, receta faltante o inválida, cantidad negativa, cupón vencido, subtotal cero.
4. Mide cobertura:

```bash
npx jest --selectProjects server --coverage --collectCoverageFrom=src/descuentos.js
```

5. **Mutación manual:** cambia un `>=` por `>` en `descuentos.js`. ¿Falla alguna prueba? Si no, tus pruebas son débiles. Revierte el cambio.

## Criterios de aceptación

- [ ] Todas las pruebas pasan (`npm test`).
- [ ] Cobertura de `descuentos.js` **mayor o igual al 85 %**.
- [ ] `git status` muestra solo los archivos permitidos.
- [ ] La prueba de mutación manual hizo fallar al menos una prueba.
- [ ] Un cupón vencido, una cantidad negativa y un medicamento con receta sin folio devuelven `400`.
- [ ] Puedes explicar el diff completo.

## Reflexión final (3 líneas)

¿Qué hizo el agente que **no** pediste? ¿Qué corregiste? ¿Qué harías distinto en el prompt?
