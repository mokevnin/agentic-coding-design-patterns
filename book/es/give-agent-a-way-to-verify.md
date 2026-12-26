---
group: verification
status: draft
related: [tdd-with-agent, quality-gates, writer-reviewer, reflection, explore-plan-code-commit, premature-success, one-shotting]
source_rev: 72373d8e1d00c87a40318652401db283567453d9
---

# Bucle de retroalimentación

## Propósito

Dar al agente una forma de comprobar el resultado, leer el fallo y repetir el trabajo hasta cumplir el criterio. El agente ejecuta la comprobación en una sesión o después del despliegue, y tú recibes el resultado junto con la evidencia.

## También conocido como

Give the agent a way to verify its work, verification loop, ciclo cerrado de verificación.

## Problema

Sin comprobación, el agente puede detenerse en un código verosímil. Por ejemplo, un validador acepta un código promocional válido pero se equivoca con uno caducado.

Si no hay test, el error tienes que notarlo tú. Hasta entonces, el agente da la tarea por terminada.

El criterio de terminado debe describir un comportamiento observable. Así el agente puede distinguir una implementación escrita de un resultado verificado.

## Solución

Antes de empezar, define una comprobación con un resultado claro. Puede ser un test, una compilación o la comparación de la salida con una referencia. Para una interfaz, aporta un diseño y los criterios de comparación visual. Pide al agente que ejecute la comprobación tras sus cambios, analice los fallos y repita el ciclo.

El agente hace una edición, ejecuta la comprobación y corrige el fallo encontrado. Tú eliges los criterios antes de empezar el trabajo y evalúas la evidencia al final.

El grado de automatización del bucle se puede elegir según la tarea.

1. **Una instrucción en el prompt** pide al agente ejecutar las comprobaciones y corregir los fallos encontrados.
2. **Un objetivo de sesión** fija una condición a la que el agente vuelve tras cada paso. Normalmente es un modelo quien juzga si se cumple, así que incluye en el objetivo la propia comprobación y no solo la descripción del resultado.
3. **Una puerta determinista** bloquea la finalización mientras la comprobación obligatoria no pase.
4. **Una segunda opinión** añade una revisión en un contexto fresco para comprobar la completitud y la calidad (ver [Escritor y revisor](writer-reviewer.md)).

La evidencia debe venir del entorno, no del relato del agente. Una salida que el agente copió en su mensaje final también pudo inventarla: escribir `4 passed` sin ejecutar nada o tomarlo de una ejecución anterior a la última edición. Verifica contra un registro que guardó el harness: la llamada a la herramienta en el log de la sesión, el log de CI, el código de salida en un hook, una captura de la herramienta de navegador. Estos datos muestran qué comprobó exactamente el agente y te permiten aceptar el trabajo sin reconstruir toda la sesión.

## Estructura

En el diagrama, el desarrollador entrega la tarea y los criterios de verificación.

```mermaid
---
title: evidencia en vez de afirmaciones de «listo»
---
flowchart TB
  dev["Desarrollador<br/>define la comprobación, acepta el trabajo"]:::accent
  agent["Agente<br/>trabaja e itera"]
  check["Comprobación<br/>tests · build · linter<br/>diff contra referencia · captura<br/>señal: pasa / no pasa"]
  evidence["Evidencia del entorno<br/>registro de ejecuciones, log de CI,<br/>código de salida, captura"]:::accent
  dev -- "tarea + forma de verificar" --> agent
  agent -- "ejecuta y lee" --> check
  check -- "no pasa — itera" --> agent
  check -- "pasa" --> evidence
  evidence --> dev
```

El agente repite el ciclo de ediciones y comprobaciones hasta tener éxito, y luego devuelve la evidencia. Un hook puede fijar la condición de salida, y una revisión independiente puede complementar las comprobaciones automáticas.

## Participantes / Componentes

- **Desarrollador** fija los criterios y acepta el resultado por su evidencia.
- **Agente** cambia el código, ejecuta la comprobación y analiza el resultado.
- **Comprobación** evalúa la propiedad especificada del resultado.
- **Señal** indica al agente si el criterio se cumple.
- **Evidencia** conserva el comando, la salida o una imagen del estado verificado. La registra el entorno, no el agente.

## Cuándo aplicarlo

- El resultado se puede comprobar de forma reproducible.
- El agente debe hacer varias iteraciones sin supervisión constante.
- Una interfaz se puede comparar con un diseño según criterios dados.
- Un bug se puede reproducir con un test antes de empezar la corrección.

## Consecuencias y compromisos

- ➕ El agente analiza los fallos encontrados sin esperar una comprobación manual de cada paso.
- ➕ Parte de los defectos se detecta antes de la revisión.
- ➕ Los resultados guardados te muestran cuánta verificación se hizo realmente.
- ➖ Si no hay comprobación, prepararla requiere un trabajo aparte.
- ➖ Una comprobación débil deja pasar una implementación que no resuelve la tarea por completo.
- ➖ El agente puede debilitar la comprobación para tener éxito. Los cambios en los criterios hay que controlarlos por separado.

## Implementación

1. Describe el comportamiento esperado antes de la implementación e indica cómo comprobarlo.
2. Si no hay comprobación, empieza con un test que reproduzca el problema (ver [TDD con agente](tdd-with-agent.md)).
3. Pide al agente ejecutar la comprobación tras sus ediciones, leer el resultado y corregir los fallos encontrados.
4. Protege los criterios del amaño. Acuerda por separado cualquier cambio en un test o debilitamiento de una condición; si hace falta, fija la restricción con un hook.
5. Para trabajo autónomo largo, añade control de finalización y una revisión en un contexto fresco.
6. Acepta el trabajo por los registros del entorno: el log de llamadas a herramientas, el log de CI o el resultado del hook. El relato del resultado en el mensaje final del agente no cuenta como evidencia.
7. Fija los comandos de verificación en la [memoria del proyecto](agents-md-memory.md) para que el agente los conozca en cada sesión.

En [OpenSpec](openspec.md), [Superpowers](superpowers.md) y las [skills de Matt Pocock](matt-pocock-skills.md), las comprobaciones forman parte del flujo de implementación. El mecanismo concreto depende del conjunto de skills y de los criterios de la tarea.

### Lo que no depende del agente

#### Escenarios de extremo a extremo

Con un prompt normal, pide al agente un conjunto pequeño de pruebas de extremo a extremo para los recorridos cuyo fallo te saldría más caro: inicio de sesión, pago, reembolso. El agente prepara la lista a partir del código y tú la corriges. El código muestra lo que la aplicación sabe hacer, pero no lo que importa al negocio. Revisa también el resultado esperado de cada recorrido; si no, la prueba consolidará un fallo que ya existía.

Empieza por un recorrido complejo que pase por el inicio de sesión, la base de datos y un servicio externo. Con él decides cómo preparar los datos y lanzar la comprobación con un solo comando, y las demás pruebas repetirán su estructura. Por eso conviene leer esta prueba con atención. Cada prueba crea sus propios datos, encuentra el botón por su texto, como haría el usuario, y espera el evento necesario en vez de hacer una pausa de dos segundos. Cuando la prueba pase, rompe la funcionalidad a propósito y comprueba que falla. Si una prueba nueva falla de inmediato, averigua primero quién se equivoca: la prueba o la aplicación.

##### Ejemplo

> Propón los recorridos críticos del usuario para las pruebas de extremo a extremo

En una tienda en línea, el agente encuentra nueve recorridos, entre ellos cambiar el avatar. Conservas el inicio de sesión, el pago y el reembolso, y añades el rechazo del banco, que no estaba en la lista. El agente escribe primero la prueba del pago: el comprador encuentra un producto, paga en modo de prueba y ve el pedido en el historial. Para comprobar la prueba, pides desactivar temporalmente el guardado del pedido. La página de confirmación se sigue abriendo, pero la prueba falla en el historial. Así sabes que detectará un pedido perdido aunque la pantalla parezca correcta.

#### Pruebas de propiedades

Con un prompt normal, pide al agente que pruebe una regla con muchas entradas generadas. Decide de antemano qué debe cumplirse para cualquier entrada válida. Guarda el contraejemplo como prueba de regresión.

##### Ejemplo

> Comprueba que repetir la solicitud de reembolso no cambia el importe total

El agente genera importes hasta el total del pago y varía el número de reintentos con la misma clave de operación. Un doble de prueba sustituye al servicio de pagos. Comprueba el saldo y cuántos reembolsos procesó el doble. Si la base registra uno pero el proveedor recibe dos órdenes independientes, comprobar solo el saldo oculta el fallo.

#### Comparación de implementaciones

Antes de sustituir un módulo, pide al agente que pase las mismas entradas por ambas implementaciones. Es un prompt normal para pruebas diferenciales. Acuerda las diferencias admisibles de antemano.

##### Ejemplo

> Compara el cálculo anterior y el nuevo del reembolso con los mismos pedidos

En un pedido con descuento los resultados difieren en un céntimo. El agente muestra un ejemplo mínimo. Averigua en qué paso exige el contrato redondear el importe antes de aprobar el cambio de comportamiento.

#### Verificación después del despliegue

Si la tarea promete menos latencia o errores con tráfico real, incluye la verificación después del despliegue en el criterio de terminado. Es una tarea normal para un agente con acceso a métricas, logs e historial de despliegues. Antes del despliegue, acuerda el efecto esperado, las desviaciones aceptables y el periodo de observación. Guarda los valores de referencia del escenario afectado; si falta una señal necesaria, añade primero la instrumentación.

Después del despliegue, el agente compara los datos de la nueva versión con la referencia para el endpoint, la región o el grupo de usuarios pertinente. El resultado incluye la versión, los intervalos de observación y enlaces a consultas y logs. Si no hay tráfico suficiente, el resultado queda sin verificar. Un pico en una métrica que coincide con un despliegue aporta una hipótesis para el [diagnóstico](hypothesis-driven-debugging.md) que aún debe comprobarse.

Acuerda de antemano la respuesta a una desviación: avisar al responsable, preparar una corrección o proponer una reversión. Ejecutar la reversión requiere una autorización acordada por separado. El periodo de observación limita esta comprobación; la observación continua sigue siendo tarea de la monitorización.

##### Ejemplo

Estás añadiendo una caché a la búsqueda y quieres reducir la latencia sin aumentar los errores. Mientras el agente prepara el cambio, le das esta tarea:

```text
Prepara una comprobación del rendimiento de la búsqueda después del despliegue
```

Apruebas un plan con el p95 de referencia, la tasa de errores aceptable y una ventana de observación de media hora. Después del despliegue, ejecutas la comprobación. La latencia media ha bajado, pero el agente encuentra más errores en una región y adjunta la consulta y ejemplos de los logs. Investigas la desviación antes de aceptar el cambio.

### Claude Code

Comprobado con la [documentación de skills de Claude Code](https://code.claude.com/docs/en/skills) el 2026-12-17.

#### Comprobar la aplicación: `/verify`

`/verify` es un skill integrado que compila y ejecuta la aplicación para comprobar el cambio en funcionamiento. Puede guardar el procedimiento de verificación en el proyecto para las siguientes sesiones. Ejecútalo tras modificar el comportamiento visible para el usuario; el resultado debe ser un escenario observado, además de los tests en verde ([documentación](https://code.claude.com/docs/en/skills#run-and-verify-your-app)).

Un procedimiento `/verify` guardado en el proyecto también puede incorporarse a las instrucciones de Claude antes del commit ([condiciones](https://code.claude.com/docs/en/skills#run-your-checks-before-each-commit)). Depende del skill disponible al iniciar la sesión y de si el agente puede invocarlo; un skill integrado o de plugin con el mismo nombre no añade esa instrucción. Es una indicación al modelo, así que conserva el control obligatorio en CI. Esta instrucción excluye los cambios de documentación o pruebas.

##### Ejemplo

```text
/verify
```

#### Continuar hasta el resultado: `/goal`

`/goal` es un comando integrado para tareas largas con una condición verificable de finalización. Tras cada respuesta, un modelo evalúa si se ha cumplido y continúa cuando hace falta. Acuerda antes un límite de recursos y señales de falta de progreso. El modelo evaluador no ejecuta herramientas y solo ve la conversación. Por eso debes comprobar la finalización mediante artefactos del entorno ([documentación](https://code.claude.com/docs/en/goal)).

##### Ejemplo

```text
/goal corrige la exportación hasta que pasen los escenarios de aceptación
```

### Codex

Comprobado con la [documentación de Codex sobre trabajos largos](https://learn.chatgpt.com/codex/long-running-work) el 2026-12-26.

#### Continuar hasta el resultado: `/goal`

`/goal` es un comando integrado para una tarea que requiere muchos pasos. El texto del objetivo sirve como primer prompt y como criterio de finalización, así que nombra en él las pruebas o mediciones con las que Codex puede comprobarse. En los modelos compatibles, el comando activa Persistent mode: Codex sigue trabajando sin un prompt nuevo y puede agotar tus límites bastante antes. Los permisos no se amplían. Acepta el resultado a partir de los registros de ejecución, como en cualquier otra sesión.

##### Ejemplo

```text
/goal corrige la exportación hasta que pasen los escenarios de aceptación
```

## Ejemplo

Para un validador de códigos promocionales, fijas los casos a comprobar junto con la tarea.

> Escribe validatePromoCode: SUMMER25 se acepta, un código caducado se rechaza con motivo expired, uno de otra región, con motivo region, y la cadena vacía se rechaza

El agente escribe los tests y la implementación. La comprobación del código caducado falla porque la comparación de fechas ignora la zona horaria. Tras la corrección, el agente vuelve a ejecutarlos. El log de la sesión muestra la última ejecución de los tests tras la edición final, con el resultado `4 passed`.

Recibes una implementación en la que el bug de la zona horaria ya se encontró y corrigió. Tu participación solo hizo falta para fijar los escenarios y aceptar el resultado.

## Antipatrones y errores comunes

- **Creer bajo palabra.** Un mensaje de «listo» no muestra qué comprobó el agente. Exige los resultados de la ejecución.
- **Salida relatada.** La línea `4 passed` en el mensaje final sigue siendo palabra del agente. Contrástala con la ejecución en el log de la sesión o en CI.
- **Oráculo débil.** La comprobación puede pasar por alto casos significativos. Contrástala con los requisitos de la tarea.
- **Comprobación sin ejecución.** Que haya tests en el repositorio no significa que el agente los ejecutara. Fija el comando y la condición de finalización.
- **Amañar la comprobación.** Una condición debilitada oculta el defecto. Los cambios del criterio requieren una decisión aparte.
- **Tests unitarios como final.** Para una funcionalidad de usuario, comprueba también el escenario de extremo a extremo; si no, te arriesgas al [éxito prematuro](premature-success.md).
- **El despliegue como prueba del efecto.** Un despliegue correcto no confirma menos latencia o errores. Compara las señales acordadas con los valores de referencia.

## Usos conocidos

- **Claude Code best practices** describen cómo plantear tareas con criterios y ejemplos de verificación.
- Durante la [migración de la API a Rust](https://www.anthropic.com/research/migrating-api-to-rust), Anthropic pasó la misma respuesta del modelo a ambas implementaciones para eliminar la variabilidad de la generación.
- **Las herramientas de agentes** pueden admitir objetivos de sesión, Stop hooks y subagentes de revisión.
- **El harness de Anthropic para agentes de larga duración** vincula los estados de las funcionalidades con comprobaciones y ejecuta una prueba de humo al comienzo de cada sesión.
- **Los toolkits de SDD** incluyen criterios de aceptación en las especificaciones y las tareas, y Superpowers usa el ciclo TDD.
- **Addy Osmani**, en [Testing for coding agents](https://addyo.substack.com/p/testing-for-coding-agents), describe cómo crear un conjunto de extremo a extremo, desde la lista de recorridos críticos hasta romper la funcionalidad a propósito.
- **Cursor**, en [Bots for the last mile](https://cursor.com/blog/rollouts-and-security-reviewer), describe un plan de observación antes del merge y la comparación de señales de producción con los valores de referencia después del despliegue.

## Patrones relacionados

- [Puertas de calidad](quality-gates.md) imponen los estándares de todo el proyecto en cada cambio, no el criterio de una tarea.
- [TDD con agente](tdd-with-agent.md) empieza cada iteración con un test antes de cambiar el código.
- [Escritor y revisor](writer-reviewer.md) comprueba propiedades que requieren juicio.
- [Reflexión](reflection.md) ayuda a encontrar defectos mediante autocrítica, pero necesita confirmación externa.
- [Cuatro fases](explore-plan-code-commit.md) fija las comprobaciones en el plan y las usa durante la implementación.
- [Éxito prematuro](premature-success.md) surge cuando el trabajo se declara terminado sin una comprobación de extremo a extremo del escenario de usuario.
- [One-shotting](one-shotting.md) describe esperar un resultado terminado de una sola pasada, sin ciclo de verificación.
