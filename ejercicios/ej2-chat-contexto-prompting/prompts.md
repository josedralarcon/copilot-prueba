# Prompts del ejercicio

## Prompt vago

```text
hazme validaciones
```

## Prompt mejorado

```text
Revisa el endpoint POST /products de src/app.js.
En el cuerpo JSON se reciben nombre, descripcion, precio, categoria, stock y requiere_receta.
Agrega validaciones para campos obligatorios, tipos y rangos: nombre debe ser texto no vacío,
precio debe ser un número mayor o igual a cero, stock debe ser un entero mayor o igual a cero,
categoria debe existir en CATEGORIAS y requiere_receta debe ser booleano.
Devuelve HTTP 400 con un objeto { error: 'mensaje claro' } cuando una validación falle.
Mantén CommonJS y Express, escribe JSDoc en español en las funciones nuevas y conserva el formato
de las respuestas existentes.
Ejemplo: una petición con nombre vacío y precio negativo debe devolver 400 y un mensaje específico.
```

## Iteración

```text
La solución casi sirve, pero conserva el parámetro descripcion como valor válido
solo si es texto; si falta, debe continuar como cadena vacía.
Además, añade pruebas Jest/Supertest para nombre vacío, precio negativo y stock fraccionario.
No cambies los endpoints GET, PUT, DELETE ni /orders.
```
