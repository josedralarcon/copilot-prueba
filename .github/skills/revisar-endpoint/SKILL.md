---
name: revisar-endpoint
description: Revisa un endpoint de Express y devuelve una tabla de problemas, ademas de validacines de seguridad y pruebas faltantes.
---

# Revisar endpoint

Revisa el endpoint seleccionado siguiendo estas reglas:

- Identifica el método HTTP, la ruta y el archivo donde se implementa.
- Comprueba entradas obligatorias, tipos, rangos, valores vacíos y datos desconocidos.
- Comprueba respuestas 400, 404 y 201/200 según corresponda.
- Comprueba que el endpoint no persista ni exponga datos inválidos.
- Propón una corrección concreta y verificable.

Devuelve una tabla con estas columnas: `Problema`, `Gravedad(alta, media, baja)`, `Como reproducirlo`, `Corrección`.
Revisa como minimo:
-Validar entrada del endpoint
-Codigos de estado y formato de error
-Validaciones de seguridad (inyección de SQL, XSS, etc)
-Pruebas faltantes

No modifiques ningun archivo

Ordena los problemas por gravedad y finaliza con una conclusión breve.
