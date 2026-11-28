# ⚡ Ráfaga en vivo

**Un equipo de agentes Gemini trabajando en paralelo dentro de Google Workspace, construido paso a paso.**
Workshop del DevFest Bogotá 2026 · Ana Milena Alonso Cantor

Sin servidores y sin instalar nada: solo una hoja de cálculo de Google.

👉 **Empieza aquí:** https://anami283.github.io/Rafaga-envivo-devfest/

## Los 5 pasos

| Paso | Qué construyes | Qué aprendes |
| --- | --- | --- |
| [1](paso-1-un-agente/Codigo.gs) | Un agente clasifica una PQRS | Un agente = instrucción + texto |
| [2](paso-2-cuatro-en-fila/Codigo.gs) | Cuatro agentes, uno tras otro | El costo de esperar |
| [3](paso-3-en-paralelo/Codigo.gs) | Los cuatro al mismo tiempo | Fan-out con `fetchAll` |
| [4](paso-4-redactor/Codigo.gs) | Un quinto agente redacta | Fan-in, plazo legal y defensa contra ataques |
| [5](paso-5-completo/Codigo.gs) | Formulario, tablero y carrera | El sistema completo |

Cada archivo está **completo**. Si te atrasas, copia el paso en el que va la sala y sigues.

✏️ **Ejercicios:** [guía del participante](docs/GUIA-PARTICIPANTE.md)

## Cómo hacer cada paso

1. Crea una hoja nueva en [sheets.new](https://sheets.new) (solo la primera vez).
2. **Extensiones → Apps Script**.
3. Borra todo, pega el `Codigo.gs` del paso y guarda con **Ctrl + S**.
4. Recarga la hoja. Aparece el menú **🚀 Ráfaga**.
5. Solo la primera vez: **Guardar mi API key** y **Probar conexión**.

Google puede pedir permiso otra vez en el paso 5, porque el código usa formularios y disparadores. Si dice *"Google no verificó esta app"*: **Configuración avanzada → Ir a (nombre del proyecto) → Permitir**.

## Qué necesitas

- Un portátil con Chrome.
- Una cuenta de Google. Si es del trabajo o la universidad, el administrador puede tener bloqueado Apps Script o AI Studio.
- Una API key de [aistudio.google.com](https://aistudio.google.com) (**Get API key**). No la pegues en el código ni la muestres.

## Límites de la clave gratuita

Google limita las llamadas por minuto y por día, y cambia esos límites. Mira los tuyos en AI Studio.

- Por eso `PLAN: 'gratis'` procesa **2 PQRS** por carrera (10 llamadas).
- Espera **un minuto** entre la carrera secuencial y la paralela.
- Con facturación activa, cambia a `PLAN: 'facturacion'` en `CONFIG`: 8 PQRS por lote.

## Cómo funciona

```mermaid
flowchart LR
    P[PQRS] --> A1[Clasificador]
    P --> A2[Plazo legal]
    P --> A3[Extractor]
    P --> A4[Auditor]
    A1 --> R[Redactor]
    A2 --> R
    A3 --> R
    A4 --> R
    R --> H[Revisión humana]
```

## Si algo falla

| Lo que ves | Qué haces |
| --- | --- |
| No aparece el menú | Guarda en Apps Script y recarga la hoja. |
| Falta la API key | Menú → Guardar mi API key. |
| HTTP 400, 401 o 403 | Guarda de nuevo la clave completa. |
| HTTP 400 que menciona "thinking" | En `CONFIG`, `NIVEL_RAZONAMIENTO: ''`. |
| HTTP 404 | Menú → Ver modelos disponibles y cambia el nombre en `CONFIG`. |
| HTTP 429 | Límite de la clave. Espera un minuto. Si sigue, agotaste el cupo del día. |
| "Sin respuesta de Gemini" o 503 | El servicio está demorado. Espera y repite. |
| "(con errores)" en Carrera | Ese tiempo no cuenta. Repite la carrera. |
| Quedó "EN PROCESO" | A los 7 minutos vuelve a ser pendiente. |

## Antes de usarlo en serio

- Usa solo **datos ficticios**. Con datos reales aplica la Ley 1581 de 2012.
- Los borradores no se envían solos: una persona decide.
- La defensa contra *prompt injection* reduce el riesgo, no lo elimina.
- Plazos según el art. 14 de la Ley 1755 de 2015. Es una demo educativa, no asesoría jurídica.

## Autora

**Ana Milena Alonso Cantor** · Consultora empresarial | Facilitadora de Adopción de IA
[AMAC Consultoría Integral](https://amacconsultoria.com) · [LinkedIn](https://www.linkedin.com/in/ana-milena-alonso-cantor-iafacil/) · [YouTube](https://www.youtube.com/@anamilenaalonsocantor)

Licencia [MIT](LICENSE).
