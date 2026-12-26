---
group: project-org
status: draft
related: [explore-plan-code-commit, writer-reviewer, quality-gates, bounded-retry-escalation, risk-zones]
source_rev: 8b51142dbcf91dd78e3e0b3e5edcaca8b04262d0
---

# Entrega para revisión

## Propósito

Prepara el cambio para que quien lo revise pueda aceptarlo sin acceder a la sesión del agente. Relaciona la decisión con la tarea, muestra el comportamiento antes y después de la corrección y adjunta los resultados de las pruebas de la revisión exacta que propones fusionar.

## También conocido como

Preparación de una pull request, entrega revisable.

## Problema

Abres una pull request (PR). En la descripción, el agente dice que comprobó la exportación a mano. Un comentario del ticket incluye un CSV de ejemplo. Desde entonces se han añadido dos commits a la rama. Uno quitó los mensajes de depuración y el otro cambió la conversión de horas. ¿De qué revisión salió el ejemplo?

## Solución

Reúne en la PR lo necesario para decidir si se puede fusionar. Explica qué error veía el usuario, dónde lo corregiste y qué restricción influyó en tu decisión. Ofrece al revisor una entrada con la que pueda repetir la prueba. Si la prueba es costosa, enlaza el resultado correspondiente al commit.

Después de cada cambio, piensa qué conclusiones puede alterar. Si el agente modificó la conversión horaria, vuelve a exportar el CSV. Si corrigió una errata en la descripción de la PR, el archivo anterior sigue mostrando el comportamiento del código.

## Estructura

Empieza la siguiente revisión por lo que cambió desde la última comprobación.

```mermaid
---
title: repite las comprobaciones pertinentes tras cada corrección
---
flowchart TB
  edit["Preparar el diff"] --> check["Comprobar y adjuntar resultados"]
  check --> review{"Decisión del revisor"}
  review -- "Pide cambios" --> edit
  review -- "Acepta" --> accept["Comprobar requisitos de fusión"]:::accent
```

Cuando el revisor pida una corrección, conserva su contraejemplo. En la siguiente ronda te servirá para comprobar si desapareció el defecto. Las [puertas de calidad](quality-gates.md) siguen definiendo las condiciones de fusión para toda la rama.

## Participantes / Componentes

- **Tú** delimitas el cambio y decides si se fusiona según tus atribuciones.
- **El agente** prepara el diff, reproduce el caso y actualiza la descripción tras las correcciones.
- **El revisor** examina las decisiones discutibles y aporta contraejemplos.
- **La pull request** vincula la tarea, el diff final y los resultados de las pruebas.

## Cuándo aplicarlo

- Vas a aceptar el trabajo después de una sesión larga o a pasárselo a un compañero.
- Un archivo de ejemplo, una petición o una captura facilitan la comprobación de un contrato externo.
- El agente sigue modificando el código después de abrir la PR.

## Consecuencias y compromisos

- ➕ Puedes reproducir el caso en discusión incluso si la sesión ya no está disponible.
- ➕ Queda claro qué falta por comprobar a mano.
- ➖ Hay que actualizar los ejemplos tras las correcciones. Para un cambio de una línea suelen bastar el diff y el resultado de CI.

## Implementación

### Preparación del cambio

Revisa el diff desde el punto en que la rama se separó de la de destino y examina los archivos sin confirmar. El agente puede haber dejado mensajes de depuración o una exportación con datos de un cliente. Elimina los restos de los experimentos y conserva la prueba que reproduce el fallo. Si desconoces el origen de un cambio ajeno a la tarea, déjalo fuera de la PR y consulta con su autor.

Si encargas al agente el commit y el envío, examina el árbol de trabajo antes de empezar: todo lo que haya allí puede acabar en el commit. Una comprobación por nombre no detectará una clave dentro de un archivo normal, así que añade un escáner de secretos a las [puertas de calidad](quality-gates.md). Comprueba también la fusión automática. Si está activada, la PR se fusionará en cuanto pasen las comprobaciones obligatorias, aunque todavía no hayas visto los últimos cambios del agente.

Pide al agente que redacte la descripción a partir del diff final. Si entregas el trabajo sin una PR, adjunta la misma información al ticket o al parche.

#### Ejemplo

> Prepara la descripción de la PR de REP-1432

Intenta reproducir el resultado solo con la descripción. Si necesitas un archivo privado de un cliente, sustitúyelo por un ejemplo sintético mínimo y repite la prueba. Indica a quién afecta el cambio y qué ocurrirá si lo reviertes. Por ejemplo, al revertir el exportador se recupera el comportamiento anterior para las nuevas exportaciones. Los destinatarios conservarán los archivos ya enviados.

### Análisis de los comentarios

Pide al agente que reproduzca el problema en la revisión que vio el revisor. Si el ejemplo demuestra que se incumple un requisito, consérvalo como prueba. Si el comentario modifica los requisitos, consúltalo primero con quien solicitó el trabajo.

#### Ejemplo

> Analiza los comentarios de la revisión de REP-1432

El revisor señala un desfase horario y sugiere añadir una columna con la zona horaria al CSV. El primer comentario aporta un caso de prueba. El segundo cambia el formato que leen los sistemas externos. Abres otro ticket para la propuesta y explicas la decisión en la PR.

Tras la corrección, compara la nueva revisión con la que vio el revisor. Comprueba que el agente respetó el alcance acordado y mantuvo el rigor de la prueba. Responde al comentario con enlaces a la corrección y a la nueva ejecución. Si el agente vuelve a modificar el código, comprueba qué conclusiones siguen siendo válidas.

## Ejemplo

En [Cuatro fases](explore-plan-code-commit.md) corregiste un desfase horario al escribir el CSV. El revisor observa que la prueba solo cubre uno de los lados del cambio al horario de verano. Te envía un segundo registro. El agente reproduce el error y descubre que usó el desfase de la primera fila para todo el archivo.

> Corrige la exportación según el comentario y actualiza el ejemplo de la PR

El agente calcula el desfase para cada registro, elimina la salida temporal de fechas y repite la exportación. Dejas este fragmento en la descripción de la PR.

> REP-1432. Exportamos las horas en la zona del informe, Europe/Berlin. Los archivos anteriores se leen igual que antes y se conserva el formato de la columna. El informe del 29 de marzo de 2026 tiene dos registros a las 00:30 y 01:30 UTC. Antes de la corrección, el CSV mostraba 01:30 y 02:30. Ahora muestra 01:30 y 03:30. Ese día se adelanta el reloj.

El agente adjunta la entrada, el CSV resultante y el enlace a la ejecución de la prueba para el último commit. Repites la exportación y ves ambas filas. El ejemplo deja sin probar el cambio de otoño. Si los requisitos lo incluyen, añade otro caso antes de fusionar.

## Antipatrones y errores comunes

- **Informe de actividad.** La lista de archivos leídos ocupa el lugar de la explicación del cambio de comportamiento.
- **Limpieza de todo el árbol de trabajo.** Junto con los mensajes de depuración podrías borrar cambios pendientes de otra persona.
- **Pruebas desactualizadas.** La rama contiene la corrección y la descripción sigue mostrando el resultado de una ejecución anterior.

## Usos conocidos

- El [skill `pr` de Matt Pocock](https://github.com/mattpocock/skills/blob/main/skills/engineering/pr/SKILL.md) propone mostrar el comportamiento antes y después del cambio, valorar si se puede revertir e identificar a quién afecta.
- En [Claude Code](https://code.claude.com/docs/en/ship-command), `/ship` y `/steward` pueden subir correcciones a la rama de la PR. `/ship` puede incluir en el commit todos los archivos sin confirmar y busca secretos solo por el nombre del archivo. Antes de fusionar, contrasta el último diff con los resultados de las pruebas.
- En [Codex](https://learn.chatgpt.com/docs/code-review) puedes examinar el diff y comentar una línea concreta. Vuelve a revisar esa sección tras la corrección.

## Patrones relacionados

- [Escritor y revisor](writer-reviewer.md) ayuda a detectar fallos antes de pasar el trabajo a una persona.
- [Intentos acotados](bounded-retry-escalation.md) ayuda a detener correcciones repetitivas.
- [Zonas de riesgo](risk-zones.md) determinan qué cambios lees por completo y dónde te apoyas en las comprobaciones.
