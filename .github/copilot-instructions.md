# Instrucciones del proyecto

## Contexto

-API de farmacias ficticia con Express (CommonJS, require y module.exports) y pruebas con Jest/Supertest.

## Estilo de codigo

-Usa conts y lets, no vars.
-Usa funciones flecha y expresiones de función, no declaraciones de función.
-Escribe los nombres de funciones y variables en español y camelCase.
-Usa JSDoc en español para funciones nuevas.

## Validaciones

-Valida siempre la entrada de los endpoints antes de usar los datos.
-Si la validacion falla, responde con codigo 400 y un objeto {error: 'mensaje claro'}.

## Restricciones

-No agregues dependencias nuevas sin preguntar.
-Empieza cada respuesta con "Hola equipo"
