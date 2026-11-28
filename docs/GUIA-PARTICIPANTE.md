# Guía del participante: no solo copies, cambia

En cada paso: **predice → cambia → ejecuta → explica**.
Después de cada cambio guarda con **Ctrl + S** y recarga la hoja.

> Al pegar el paso siguiente se borran tus cambios. Si quieres conservar algo, cópialo aparte.

## Paso 1 · La instrucción crea al agente

**Predice:** ¿qué pasa si le pides un dato nuevo?
**Cambia:** en `AGENTES`, dentro de la `instruccion` del Clasificador, busca `"area":"área responsable en pocas palabras",` y agrega justo después:

```
"emocion":"Enojo|Neutral|Gratitud",
```

**Ejecuta:** menú → Paso 1. Debe aparecer `emocion` en la respuesta.

## Paso 2 · Agrega tu propio agente

**Predice:** con un agente más, ¿cuánto crece el tiempo?
**Cambia:** al final de la lista `AGENTES`, antes del `];`, escribe una coma después del último `}` y pega:

```javascript
  {
    clave: 'sentimiento',
    nombre: 'Sentimiento',
    instruccion:
      'Evalúa el tono de la PQRS. Devuelve exactamente: ' +
      '{"emocion":"Enojo|Neutral|Gratitud"}. ' + REGLA_SEGURIDAD
  }
```

**Ejecuta:** menú → Paso 2. Anota los segundos.

## Paso 3 · La línea que lo cambia todo

Antes (en fila), dentro de `ejecutarSecuencial_`:

```javascript
return peticiones.map(function (p) { return llamarUno_(p); });
```

Ahora (juntas), dentro de `fetchAllSeguro_`:

```javascript
return UrlFetchApp.fetchAll(peticiones).map(function (r) { return leerRespuesta_(r); });
```

**Cambia:** borra esa línea de `fetchAllSeguro_` y escríbela tú.
**Ejecuta:** menú → Paso 3.
**Explica:** ¿por qué ya no se suman las esperas?

## Paso 4 · Unir y defender

**Predice:** ¿puede tu ataque engañar al redactor?
**Cambia:** en `paso4Ataque`, reemplaza el texto del ataque por uno tuyo (sin datos reales).
**Ejecuta:** menú → Paso 4: probar un ataque.
**Explica:** busca `orquestar_`. ¿Por qué el redactor va después de los otros?

## Paso 5 · Hazlo tuyo

**Cambia:** antes de usar "Configurar todo" por primera vez, edita `TEXTO` y `OPCIONES` en `PREGUNTA`, y la letra en `RESPUESTA`.
**Explica:** ¿qué tarea de tu trabajo tiene partes que podrían hacerse al mismo tiempo?
