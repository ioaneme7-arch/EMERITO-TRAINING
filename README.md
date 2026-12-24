# EMERITO TRAINING V5.0 — rama de desarrollo

Aplicación web progresiva de entrenamiento para escritorio y iPhone. Esta rama desarrolla V5.0 sobre la aplicación existente: registro de fuerza con RIR, análisis nutricional semanal, copias locales antes de restaurar desde la nube, protección adicional de las API y sincronización Supabase.

## Ejecutar en Windows

1. Descomprime el ZIP.
2. Ejecuta `INICIAR_EN_WINDOWS.bat`.
3. Se abrirá `http://127.0.0.1:8765/`.
4. El servidor simple de Python sirve la interfaz, pero no ejecuta las funciones serverless `/api`. Para probar IA y vídeos localmente, usa Vercel CLI (`npm i -g vercel`, después `vercel dev`) o publica el proyecto en Vercel.

## Publicar para iPhone

Esta entrega es una PWA instalable (no una app nativa distribuida por App Store). Requiere HTTPS para instalarse correctamente desde Safari.

1. Sube el contenido completo de esta carpeta a un repositorio Git.
2. Importa el repositorio en Vercel, sin comando de build.
3. Configura las variables de entorno indicadas más abajo.
4. Despliega y abre la URL HTTPS desde Safari en el iPhone.
5. Safari → Compartir → Añadir a pantalla de inicio.
6. Configura Supabase e inicia sesión con la misma cuenta en PC y móvil.

## Integración 1 — Coach con IA generativa

El endpoint activo `api/coach.js` utiliza Gemini API. La clave privada permanece en Vercel y nunca se introduce en el navegador. El archivo `coach.js` de la raíz conserva una implementación anterior con OpenAI y no es el endpoint desplegado por la ruta `/api/coach`.

Variables de entorno en Vercel:

- `GEMINI_API_KEY`: clave de Gemini API.
- `SUPABASE_URL`: URL del proyecto Supabase (la misma que utiliza `cloud.js`).
- `SUPABASE_ANON_KEY`: clave pública/publishable del proyecto Supabase. Se usa solo para validar la sesión del usuario en Supabase Auth.
- `COACH_ACCESS_TOKEN`: opcional, token heredado de compatibilidad para instalaciones que no usan una sesión Supabase.
- `GEMINI_MODEL`: opcional; modelo Gemini disponible en tu proyecto. El endpoint utiliza `gemini-3.8-flash` como valor predeterminado.

En la aplicación: inicia sesión con tu cuenta Supabase y pulsa **Probar conexión IA**. Si no utilizas una sesión Supabase, puedes introducir el `COACH_ACCESS_TOKEN` heredado en Ajustes como alternativa.

**Autenticación:** cuando hay una sesión iniciada, la aplicación envía el JWT de Supabase y el servidor lo valida contra Supabase Auth; aplica límites por IP y por usuario. `COACH_ACCESS_TOKEN` queda como alternativa heredada. No uses un token compartido como único control de acceso en una instalación pública.

Si la API no está configurada o falla, el entrenador lo indica y usa las reglas locales; no simula que la respuesta procede de IA generativa. La API puede tener límites y costes según el proyecto y el modelo configurado; comprueba las condiciones vigentes del proveedor.

## Integración 2 — Vídeos reales de ejercicios

El endpoint `api/videos.js` busca vídeos públicos embebibles mediante YouTube Data API v3. La ficha de cada ejercicio muestra un reproductor y hasta cinco resultados.

1. Abre Google Cloud Console y crea/selecciona un proyecto.
2. Activa YouTube Data API v3.
3. Crea una API key y, si es posible, restringe su uso a YouTube Data API.
4. Añade `YOUTUBE_API_KEY` como variable de entorno de Vercel.
5. Despliega de nuevo.

La búsqueda usa `search.list`, que tiene una cuota limitada (consulta la cuota vigente del proyecto). EMERITO cachea los resultados durante seis horas. Si no se configura la API, la ficha conserva un enlace de búsqueda directa en YouTube.

Los vídeos los publican terceros. La aplicación no garantiza que todos sean una instrucción técnica correcta: revisa el canal, la variante y la ejecución antes de imitarla.

## Integración 3 — Cuentas y sincronización PC/iPhone

Se utiliza el proyecto Supabase EMERITO existente y una tabla Postgres `emerito_user_data` protegida mediante Row Level Security. La tabla ya está creada y verificada. La URL y la clave pública publicable del proyecto ya vienen configuradas en esta entrega.

1. El proyecto Supabase EMERITO ya está conectado y la tabla `emerito_user_data` ya está creada con RLS.
2. Abre Ajustes y datos y crea una cuenta con correo y contraseña. Si Supabase tiene confirmación por correo activada, confirma el mensaje recibido antes de iniciar sesión.
3. En tu primer dispositivo pulsa **Subir datos de este dispositivo**.
4. En el segundo dispositivo inicia sesión y pulsa **Descargar datos de la nube**. La descarga sustituye los datos locales de entrenamiento; las fotos locales se conservan.

Tras la primera subida/descarga, se activa la sincronización automática con un pequeño retardo después de guardar cambios. Usa el mismo usuario en ambos dispositivos. La sincronización automática compara la fecha remota con la última copia conocida y se detiene si detecta cambios más recientes en otro dispositivo. La descarga crea antes una copia local recuperable. La subida manual permite reemplazar la copia cloud tras confirmación. Este control reduce sobrescrituras accidentales, pero no es todavía una resolución atómica de conflictos ante dos escrituras simultáneas.

### Datos que se sincronizan

Rutinas, entrenamientos, pesos, medidas, recuperación, nutrición, pruebas físicas, favoritos, ejercicios personalizados y perfil.

### Datos que no se sincronizan

Las fotografías de progreso (se quedan en cada dispositivo), las claves/tokens de acceso del coach y las credenciales de Supabase. Exporta una copia JSON periódicamente como respaldo independiente. Antes de descargar datos desde la nube, EMERITO conserva hasta cinco copias locales en IndexedDB; puedes restaurar la última desde Ajustes. Al restaurar una copia antigua, la sincronización automática se pausa y debes revisar los datos antes de volver a subirlos.

La clave `anon`/`publishable` está diseñada para estar en el cliente, pero la seguridad depende de que el script SQL se haya ejecutado y RLS permanezca activado. Nunca pegues la clave `service_role` en la aplicación.

## Variables de entorno resumidas

Consulta `.env.example`. Configúralas en Vercel → Project → Settings → Environment Variables. No las subas al repositorio.


## Mejoras V5

- Cada serie del entrenamiento en directo permite registrar peso, repeticiones y RIR (repeticiones en reserva).
- Nutrición muestra los totales diarios y el resumen de los últimos siete días. Los cálculos usan únicamente alimentos y cantidades introducidos.
- El Coach IA valida y limita el contexto que recibe, protege el token y aplica un límite de consultas por instancia.
- La API de vídeos valida la consulta, limita búsquedas y mantiene una caché acotada.
- La PWA incrementa la versión de caché al publicar cambios para actualizar instalaciones existentes.

Los límites de consultas en memoria son una protección básica por instancia, no un sistema global de cuotas. Para producción con más usuarios se recomienda un almacén compartido de rate limiting y control de versión atómico en Supabase.

## Comprobaciones automáticas

Con Node.js 20 o superior:

```bash
npm test
```

El comando comprueba la sintaxis de los archivos JavaScript principales y ejecuta pruebas de regresión de las rutas API. No sustituye las pruebas manuales en Safari de iPhone, la comprobación de las credenciales de Vercel ni la revisión del despliegue Preview.

## Archivos

- `index.html`, `styles.css`, `app.js`: interfaz y lógica de entrenamiento.
- `cloud.js`: autenticación y sincronización Supabase.
- `integrations.js`: interacción de ajustes, diagnóstico IA y reproductor de vídeos.
- `api/coach.js`: endpoint protegido de IA.
- `api/videos.js`: búsqueda de vídeos YouTube.
- `supabase-setup.sql`: tabla y políticas RLS.
- `vercel.json`: configuración de funciones serverless.
- `sw.js`: caché PWA.

## Privacidad y límites

- El coach online recibe la pregunta y un resumen limitado del historial de entrenamiento, recuperación y peso. No recibe el nombre ni las notas del perfil.
- Supabase almacena una copia de los datos sincronizables en tu proyecto. Las políticas RLS limitan las filas a su propietario.
- YouTube recibe búsquedas de nombres de ejercicios.
- Las fotos no se suben.
- Los consejos son orientativos, no observan tu técnica en directo y no sustituyen a un profesional sanitario o entrenador presencial.


## Biblioteca ampliada de ejercicios

La aplicación combina dos bibliotecas gratuitas:
- **RepDB Exercise Dataset:** 708 ejercicios, ilustraciones de inicio/pico e instrucciones en español. Uso dentro de la app permitido con el crédito visible "Exercise data by RepDB (repdb.co)". Las imágenes de su versión gratuita son ilustraciones fijas, no vídeos.
- **Workout Free Videos:** 57 demostraciones MP4 en bucle (4–8 segundos), formato 1280×720 y licencia CC0 1.0. Se cargan solo al acercarse a la pantalla para reducir consumo de datos.

Las demostraciones MP4 disponibles se muestran como vídeo en bucle. En el resto se muestran las dos poses disponibles de RepDB. Las rutinas guardan el nombre, músculo, series, repeticiones y descanso con independencia de la fuente visual.
