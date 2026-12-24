# EMERITO TRAINING V5.0 — Auditoría inicial y hoja de ruta

Fecha: 24-12-2026
Rama de trabajo: `codex/emerito-training-v5`
Base: `main`

## Estado observado

La aplicación actual es una PWA construida con HTML, CSS y JavaScript sin framework de compilación. El punto de entrada carga `cloud.js`, `app.js` e `integrations.js`. La interfaz usa almacenamiento local/IndexedDB y dispone de sincronización opcional con Supabase. Las funciones serverless están en `api/coach.js` y `api/videos.js`.

Módulos visibles en la navegación: resumen, entrenamiento, biblioteca de ejercicios, rutinas, progreso físico, preparación física, recuperación, nutrición, Coach Emerito y ajustes.

## Hallazgos iniciales

1. **Arquitectura heredada sin suite de pruebas identificada.** La lógica de interfaz, estado, renderizado y eventos está concentrada en un archivo `app.js` grande. Antes de refactorizar hay que caracterizar el comportamiento existente y añadir pruebas de regresión.
2. **Documentación de IA inconsistente.** El README describe OpenAI y `OPENAI_API_KEY`, pero el endpoint activo `api/coach.js` utiliza Gemini y espera `GEMINI_API_KEY` / `GEMINI_MODEL`. Existe además un `coach.js` en la raíz con integración OpenAI que no aparece cargado en `index.html`. Debe elegirse una integración canónica y documentarse sin exponer claves.
3. **Vídeos de ejercicios dependen de YouTube Data API.** La clave está diseñada para permanecer en servidor; hay que probar cuota, errores, caché y alternativas cuando no hay resultados.
4. **Sincronización Supabase basada en reemplazo de un único payload por usuario.** El propio código advierte que el último registro prevalece si se edita simultáneamente en dos dispositivos. V5 debe incorporar control de versiones/conflictos y mejores copias de seguridad antes de cambiar el modelo.
5. **Diseño móvil con múltiples parches CSS acumulados.** Hay reglas específicas para safe areas, modales, navegación y formularios de iPhone. Conviene consolidarlas después de pruebas visuales, no eliminarlas de golpe.
6. **Nutrición actualmente centrada en registro manual.** Se deben validar cálculos, edición/borrado de entradas, objetivos, hidratación y vistas semanales antes de ampliar funcionalidades.
7. **Biblioteca combina catálogo RepDB e ilustraciones/vídeos externos.** Hay que verificar atribuciones, fallbacks, accesibilidad y correspondencia real entre vídeo y ejercicio.

## Principios de V5

- No borrar ni sobrescribir datos de usuarios.
- Mantener la rama `main` y producción intactas durante el desarrollo.
- Mantener secretos únicamente en variables de entorno de Vercel.
- Mantener RLS y validar permisos de Supabase.
- No presentar recomendaciones de IA como diagnósticos médicos ni inventar datos.
- Mantener compatibilidad con iPhone Safari y escritorio.
- Cada fase debe terminar con pruebas, revisión del diff y despliegue Preview.

## Plan de implementación

### Fase 0 — Auditoría y seguridad
- Inventariar todos los flujos y formatos de datos.
- Verificar rutas API, variables de entorno y límites.
- Revisar XSS en renderizados dinámicos, validación de formularios y tratamiento de errores.
- Crear pruebas de caracterización para almacenamiento, rutinas, sesiones y sincronización.
- Corregir README para reflejar el proveedor de IA realmente activo.

### Fase 1 — Base técnica
- Añadir pruebas automatizadas y comprobaciones estáticas.
- Separar progresivamente estado, persistencia, dominio y vistas sin cambiar el comportamiento.
- Definir migraciones de datos versionadas y exportación/restauración.
- Mejorar observabilidad y mensajes de error.

### Fase 2 — Entrenamiento
- Flujo de sesión rápido y usable con una mano.
- Registro de series, repeticiones, peso, RIR/RPE y descanso.
- Progresión basada en historial y rangos configurables.
- Historial, edición segura y estadísticas de volumen/fuerza.
- Temporizador fiable y recuperación de sesiones interrumpidas.

### Fase 3 — Coach IA
- Unificar proveedor y contrato API.
- Enviar contexto mínimo, validado y resumido.
- Respuestas fundamentadas en historial real y diferenciación entre datos y estimaciones.
- Límites de uso, errores claros y protección del endpoint.
- No sustituir asesoramiento médico ni prescribir ante dolor/lesión.

### Fase 4 — Nutrición
- Registro editable de comidas y alimentos.
- Totales diarios y semanales de kcal y macros.
- Objetivos configurables y validación de unidades.
- Hidratación sin duplicar registros.
- Importación/búsqueda de alimentos solo si existe fuente fiable.

### Fase 5 — Progreso y recuperación
- Gráficas de peso, medidas, volumen y marcas.
- Comparativas por periodos.
- Tendencias y alertas descriptivas, no diagnósticas.
- Relacionar sueño/fatiga con la carga registrada.

### Fase 6 — UX/UI y iPhone
- Consolidar tokens visuales y componentes.
- Corregir modales, formularios, safe areas, teclado y scroll.
- Mejorar navegación y accesibilidad táctil.
- Optimizar imágenes, vídeos, carga diferida y PWA/offline.
- Verificar tamaños compactos y orientación horizontal.

### Fase 7 — Datos, sincronización y lanzamiento
- Resolver conflictos de sincronización y ofrecer recuperación.
- Verificar RLS con usuarios distintos.
- Ejecutar pruebas de regresión y pruebas manuales en iPhone.
- Desplegar Preview, revisar y solo entonces proponer merge a main.

## Criterios de aceptación

- No se pierden rutinas, sesiones, medidas ni registros nutricionales existentes.
- La app funciona en Safari iOS y navegadores de escritorio.
- Las sesiones se pueden iniciar, registrar, interrumpir y finalizar sin pérdida de datos.
- Las estadísticas se calculan desde registros reales.
- El Coach identifica cuando faltan datos y no simula conexiones.
- Los vídeos y las imágenes tienen fallback funcional.
- Las claves privadas no aparecen en cliente ni en Git.
- Supabase mantiene aislamiento de datos por usuario.
- La versión de producción no cambia hasta aprobar la Preview.


## Progreso de implementación V5 (24-12-2026)

### Cambios realizados en esta rama
- [x] API Coach: comparación de token en tiempo constante, validación de método/pregunta, límite de longitud, limpieza y límite de tamaño/profundidad del contexto, timeout del proveedor y respuestas de error más seguras.
- [x] API de vídeos: validación/normalización de consulta, límite de longitud, timeout, caché acotada y límites de búsqueda por IP.
- [x] Protección básica contra sobrescrituras automáticas: antes de sincronizar, el cliente compara la fecha de la copia remota con su última sincronización conocida y detiene la subida si detecta una copia más reciente.
- [x] La subida manual conserva su confirmación explícita y puede reemplazar la copia remota bajo decisión del usuario.
- [x] Copia local en IndexedDB antes de descargar una copia cloud; se conservan hasta cinco instantáneas locales.
- [x] Acción para restaurar la última copia local. Tras restaurar, la sincronización automática queda pausada para no subir una instantánea antigua por accidente.
- [x] Nutrición: vista de los últimos siete días, totales y barras de avance de objetivos de calorías/proteína basadas únicamente en registros introducidos.
- [x] Entrenamiento: campo RIR visible por serie en el registro en directo, adaptado a la cuadrícula móvil.
- [x] Coach local: se elimina la recomendación de horarios fijos; usa la disponibilidad y los días configurados en el perfil.
- [x] PWA: versión de caché incrementada para que dispositivos instalados reciban los archivos actualizados.
- [x] Primer conjunto de pruebas con Node.js y workflow de GitHub Actions.

### Limitaciones conocidas pendientes de resolver
- El límite de uso de las API es por instancia en memoria. Para un límite global y resistente a reinicios se necesita almacenamiento compartido o un proveedor de rate limiting.
- La detección de conflictos de sincronización reduce sobrescrituras accidentales, pero no es una operación atómica en base de datos. Para resolver carreras entre dos escrituras simultáneas se necesita control de versión/RPC en Supabase.
- La interfaz y las interacciones deben verificarse manualmente en Safari de iPhone y en escritorio; una comprobación de sintaxis no sustituye pruebas de uso real.
- La integración con Gemini y YouTube requiere credenciales válidas configuradas en Vercel. No se han probado llamadas reales sin esas credenciales.
- La publicación en producción queda bloqueada hasta completar pruebas, Preview y aprobación del usuario.

### Validación
- El workflow ejecuta comprobaciones de sintaxis de JavaScript y pruebas unitarias de las API.
- Los primeros intentos de CI detectaron un fallo en el test de configuración del Coach; se ha simplificado ese test para hacerlo determinista. El workflow del commit `eb12077d68cba6b6afa27ae45d9c9d01267fa8bf` terminó correctamente: comprobaciones de sintaxis y 6 pruebas de API aprobadas, incluida la autenticación Supabase y el aislamiento de la clave Gemini. El workflow comprueba `app.js`, `cloud.js`, `integrations.js`, `sw.js` y ambas API.


### Preview y revisión pendiente
- [x] Vercel Preview desplegada y en estado READY para el commit `1e7cb40e99ae1a3a48a2f62be8aa6c14e020bc41`.
- [x] Smoke check HTTP: la página principal y los archivos `app.js`, `cloud.js` y `sw.js` responden 200; `api/coach` rechaza GET con 405; `api/videos` devuelve resultados reales para una búsqueda de press banca.
- [ ] Prueba visual e interactiva en Safari iPhone (teclado, scroll de modales, navegación inferior, sesión con RIR, importación/restauración de copias).
- [ ] Prueba real de Coach con sesión/credenciales configuradas en Vercel.
- [ ] Revisión de conflicto con dos dispositivos editando a la vez.

### Nota de seguridad del Coach
- [x] El endpoint prefiere validar el JWT de Supabase Auth contra `/auth/v1/user`, identifica al usuario y aplica límites por IP y por cuenta.
- [x] Se conserva `COACH_ACCESS_TOKEN` como alternativa heredada; al estar en el navegador, puede extraerse y no debe considerarse autenticación individual.
- [x] `SUPABASE_URL` y `SUPABASE_ANON_KEY` se han configurado solo para el entorno Preview de Vercel. No se han modificado variables de producción.
- [ ] Antes de pasar V5 a producción, añadir esas dos variables al entorno Production y probar el flujo con una cuenta real.
