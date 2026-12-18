---
group: project-org
status: draft
related: [give-agent-a-way-to-verify, hypothesis-driven-debugging, handoff, reviewable-agent-delivery]
source_rev: 703e56cc6a5579322276467df3c5b1b597df3b0b
---

# Intentos acotados

## Propósito

Decide cuántos intentos dedicarás a un enfoque y cómo reconocerás el progreso. Si el agente agota el límite o empieza a repetirse, conserva el resultado comprobado y elige el siguiente paso en función de lo que aún necesites averiguar.

## También conocido como

Límite de reintentos, escalado de problemas.

## Problema

El agente corrige la hora en una exportación. Tras el primer cambio pasa la prueba de enero y falla la de julio. Tras el segundo ocurre lo contrario. El agente se dispone a invertir otra vez el signo del ajuste. Cada cambio resuelve el último error, pero las dos fechas nunca pasan juntas.

Pedir al agente que continúe hasta que funcione deja abierta la cuestión de cuándo conviene replantear la explicación del fallo.

## Solución

Acuerda de antemano qué cuenta como intento. Para la exportación, un intento abarca una hipótesis, un cambio y una ejecución con las dos fechas. Repetir el comando tras un fallo de red consume tiempo pero no aporta información sobre la hipótesis.

Distingue la **condición de éxito** de la **condición de parada**. El éxito exige que ambas fechas sean correctas y que se conserve el formato. Detén el trabajo aunque la tarea siga pendiente si el agente vuelve a una hipótesis descartada o agota el tiempo disponible.

Una prueba fallida también puede indicar progreso. Si compruebas que la fecha ya es incorrecta cuando llega al exportador, sabes dónde seguir investigando. Por ahora puedes dejar el exportador como está.

## Estructura

Antes de repetir, comprueba qué aprendiste del intento anterior y si queda tiempo para otro experimento.

```mermaid
---
title: puedes parar aunque quede trabajo pendiente
---
flowchart TB
  run["Probar la hipótesis"] --> test{"¿Se cumplen los criterios?"}
  test -- "Sí" --> done["Aceptar el resultado"]:::accent
  test -- "No" --> next{"¿Cabe otro experimento<br/>en el presupuesto?"}
  next -- "Sí" --> run
  next -- "No" --> stop["Guardar conclusiones y consultar"]:::warn
```

Una observación útil no amplía el presupuesto automáticamente. Guárdala y decide si conviene seguir en otro punto.

## Participantes / Componentes

- **Tú** defines los criterios de aceptación y el presupuesto y autorizas un cambio de enfoque.
- **El agente** compara los resultados de los intentos con las mismas entradas.
- **La prueba** muestra qué se ha corregido y qué ha vuelto a fallar.
- **El responsable del requisito** decide entre comportamientos plausibles.

## Cuándo aplicarlo

- El agente resuelve comentarios de revisión o fallos de CI de forma autónoma.
- El siguiente intento exige una ejecución costosa o un entorno restringido.
- Corregir un caso rompe otro repetidamente.

## Consecuencias y compromisos

- ➕ Detectas los errores repetidos antes de que el agente agote los recursos.
- ➕ La siguiente sesión recibe un caso reproducible y las explicaciones descartadas.
- ➖ Un límite estricto puede interrumpir una investigación útil. Reserva tiempo para guardar los resultados y decidir si continuar.

## Implementación

En modo de planificación, elige una prueba que distinga las posibles explicaciones. Expresa el límite en unidades observables. Para una prueba rápida puedes contar intentos. En ejecuciones largas en la nube puede importar más el tiempo o el coste. Si el límite es obligatorio, aplícalo en el entorno de ejecución. Un acuerdo en el chat por sí solo no limita el gasto.

Antes del siguiente cambio, pregunta al agente qué resultado nuevo modificaría la decisión. Si ya sabes la respuesta, detén la repetición. Guarda el último estado comprobado, la entrada, el resultado obtenido y las hipótesis descartadas. Señala por separado los cambios pendientes.

Si desconoces la causa, vuelve al [diagnóstico](hypothesis-driven-debugging.md). Si la tarea mezcla dos fallos independientes, sepáralos. Si el resultado depende de una decisión de producto, muestra al responsable una entrada y las posibles salidas. Reanuda el trabajo cuando tengas información nueva o cambie el plan.

## Ejemplo

Investigas una discrepancia en un CSV. El ticket incluye registros de enero y julio de un cliente. En el plan reservas tres intentos para encontrar la causa. Te detendrás antes si el siguiente intento repite uno anterior.

> Investiga REP-1450

Dos registros de las 10:00 UTC deberían mostrar las 11:00 en enero y las 12:00 en julio. El agente usa primero el desfase del día de la exportación y obtiene las 11:00 en ambas filas. Luego usa el del inicio del periodo del informe. En un informe que va de julio a enero, ambas filas muestran ahora las 12:00. El agente propone usar el final del periodo. Paras tras dos intentos. Cualquier desfase único para todo el archivo dará la misma hora en las dos filas.

Antes de cambiar de enfoque, el agente deja una nota en el ticket.

> REP-1450 sigue abierto. Formato CSV comprobado. Los dos intentos con un solo desfase fallaron al combinar julio y enero. Se revirtieron los cambios temporales y se conservaron las dos filas en la prueba. Falta aclarar qué zona horaria determina el resultado.

El agente encuentra dos ajustes. El informe usa Europe/Berlin y la persona que descarga el archivo usa UTC. Los ejemplos del ticket coinciden con la zona del informe, pero los requisitos no dicen qué debe ver otro destinatario. Muestras al responsable del informe el registro de julio y le preguntas si un compañero de otra zona debería recibir las mismas 12:00.

El responsable confirma que todos los destinatarios deben recibir archivos idénticos. Anotas la decisión en el ticket. El agente ya tiene un enfoque nuevo y otra comprobación. Aplica la zona del informe a cada fecha y compara las exportaciones de dos usuarios. Tras comprobar las dos fechas y confirmar que los archivos coinciden, preparas la [entrega para revisión](reviewable-agent-delivery.md).

## Antipatrones y errores comunes

- **Un chat nuevo reinicia el contador.** Sin un registro de los intentos, el agente vuelve a probar los mismos desfases.
- **Solo mejora la métrica.** Fallan menos pruebas porque el agente eliminó julio del conjunto.
- **Se agota el presupuesto y se cierra el ticket.** Informa del error pendiente y adjunta un ejemplo que falle.

## Usos conocidos

[The Agentic SDLC Handbook](https://danielmeppiel.github.io/agentic-sdlc-handbook/handbook/ch20-anti-patterns-and-failure-modes.html#cost-runaway) propone dividir la tarea, añadir el contexto que falta o recurrir a una persona tras dos intentos fallidos. El [equipo de Claude Code](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) pide ayuda a una persona tras tres rondas fallidas de correcciones. Elige tu límite según el coste del siguiente intento y lo que podrías averiguar.

## Patrones relacionados

- [Bucle de retroalimentación](give-agent-a-way-to-verify.md) define la comprobación del resultado.
- [Traspaso de sesión](handoff.md) conserva información para el siguiente intento.
- [Éxito prematuro](premature-success.md) describe la aceptación sin pruebas suficientes.
