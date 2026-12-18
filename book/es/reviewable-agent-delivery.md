---
group: project-org
status: draft
related: [explore-plan-code-commit, writer-reviewer, quality-gates, bounded-retry-escalation]
source_rev: a3174ffcb165391da9ac632aed854333a355b0f7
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

### Lo que no depende del agente

#### Preparación del cambio

Con un prompt normal, pide al agente que prepare una PR. Revisa el diff completo desde el punto en que la rama se separó de la rama de destino y examina los archivos sin confirmar. Quita los registros temporales y las exportaciones que se crearon para la tarea. Si desconoces el origen de un cambio, consérvalo fuera de la PR y consulta con su autor. Mantén la prueba que reproduce el fallo original. Ejecuta las comprobaciones tras la limpieza.

##### Ejemplo

> Prepara una PR para REP-1432

Lee la descripción como si fueras un compañero que acaba de abrir el ticket por primera vez. ¿Podría reproducir el resultado con el ejemplo adjunto? Si hace falta un archivo privado de un cliente, sustitúyelo por un ejemplo sintético mínimo y repite la prueba.

### Claude Code

Comprobado con la [guía de PR](https://code.claude.com/docs/en/ship-command) el 2026-12-17.

#### Apertura de una PR

El comando integrado `/ship` puede hacer un commit con los cambios, incluidos los archivos nuevos, subir la rama, abrir una PR e iniciar la revisión. Después Claude supervisa las comprobaciones y los comentarios y puede subir correcciones. Prepara el árbol de trabajo y usa el comando solo si confías en quienes pueden modificar cualquiera de las dos ramas. Las pruebas se ejecutan con tus permisos. Si la fusión automática está activada, la próxima corrección podría cumplir la última condición para la fusión.

##### Ejemplo

```text
/ship
```

#### Seguimiento de una PR abierta

El skill integrado [`/steward`](https://code.claude.com/docs/en/ship-command) supervisa tu PR en la sesión actual y omite la revisión inicial. Úsalo cuando ya se haya revisado el cambio y estés esperando los resultados de CI. Antes de aceptar el cambio, comprueba qué ha subido el agente.

##### Ejemplo

```text
/steward
```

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

El equipo de Claude Code [prepara un resumen para el revisor](https://claude.com/resources/articles/how-the-claude-code-team-uses-artifacts) cuando necesita explicar varios cambios juntos. Tras la fusión se puede descartar ese resumen. Conserva en el repositorio la justificación de las decisiones duraderas.

## Patrones relacionados

- [Escritor y revisor](writer-reviewer.md) ayuda a detectar fallos antes de pasar el trabajo a una persona.
- [Intentos acotados](bounded-retry-escalation.md) ayuda a detener correcciones repetitivas.
