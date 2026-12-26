---
group: project-org
status: draft
related: [reviewable-agent-delivery, quality-gates, executable-guardrails, triage-state-machine, refactoring, vibe-coding]
source_rev: 8b51142dbcf91dd78e3e0b3e5edcaca8b04262d0
---

# Zonas de riesgo

## Propósito

Divide el código en zonas según el coste de un error y la fiabilidad con que lo detectan las comprobaciones. La zona determina dónde trabaja solo el agente, dónde escribe primero las pruebas y dónde participas tú en cada paso. También te indica qué cambios leer por completo.

## También conocido como

Risk zones, risk tiers, revisión según el riesgo, zonas verde, amarilla y roja.

## Problema

El agente abre ocho PR en un día. Lees las tres primeras línea por línea y ojeas las demás. En la quinta, el agente corrigió los márgenes de un correo; en la séptima, cambió una condición de reembolso en un módulo compartido. Ambas recibieron la misma poca atención. Pero los márgenes los arreglas en el siguiente despliegue, mientras que los reembolsos de más ya habrán llegado a los clientes.

Un proceso igual de estricto para todo el código no ayuda. Si hay que aprobar cada detalle, se forma una cola y empiezas a aprobar sin mirar. Si lo dejas pasar todo, un día los pagos quedarán sin supervisión. El agente no te señalará la diferencia: informa del éxito con la misma seguridad en ambos casos.

## Solución

Hazte tres preguntas sobre cada parte del código. ¿Cuánto tardarás en enterarte de un error? ¿Es fácil deshacerlo? ¿A quién afectará? Las respuestas sitúan esa parte en una de tres zonas.

1. **Verde.** Las comprobaciones detectan la rotura y revertir no causa daños. El agente trabaja solo. Tú miras los resultados de las comprobaciones y lees partes del diff.
2. **Amarilla.** El comportamiento está cubierto solo en parte. Primero llegan las pruebas del comportamiento actual y después el cambio. Tú lees esas pruebas y las partes dudosas del diff.
3. **Roja.** Dinero, accesos, datos de clientes, migraciones irreversibles o código que entiende una sola persona. El agente investiga y propone; tú apruebas cada paso y lees el diff completo.

En cualquier zona, la fusión la decide una persona. Cambia aquello en lo que se apoya: en la verde bastan los resultados de las comprobaciones; en la roja hay que entender el propio código.

Si un cambio toca varias zonas, se aplica la más estricta. Una modificación en un módulo compartido del que dependen los pagos pertenece a la zona roja, aunque el archivo esté en otro directorio.

## Estructura

La zona la determina todo aquello a lo que afecta el cambio, no solo los archivos del diff.

```mermaid
---
title: la zona más estricta afectada marca la forma de trabajar
---
flowchart TB
  change["Cambio"] --> zone{"Zona más estricta<br/>afectada"}
  zone -- "verde" --> green["El agente trabaja solo<br/>tú miras las comprobaciones"]:::accent
  zone -- "amarilla" --> yellow["Primero, pruebas del<br/>comportamiento actual"]
  zone -- "roja" --> red["Tú apruebas<br/>cada paso"]:::warn
  green --> merge["Una persona decide<br/>la fusión"]
  yellow --> merge
  red --> merge
```

Los tres caminos terminan en la decisión de una persona. Se diferencian en cuánta atención tuya requiere el cambio antes de esa decisión.

## Participantes / Componentes

- **Tú** trazas el mapa, mueves los límites de las zonas y aceptas los cambios.
- **La persona responsable del área** conoce sus fallos pasados y participa en el trabajo de la zona roja.
- **El mapa de zonas** está en el repositorio y explica por qué cada área pertenece a su zona.
- **El agente** elige la forma de trabajar según el mapa y avisa si la tarea toca una zona más estricta.
- **Las comprobaciones** dan motivos para confiar en código que nadie ha leído completo.

## Cuándo aplicarlo

- Los agentes producen más cambios de los que puedes leer con atención.
- En un mismo repositorio hay pantallas inofensivas y código donde un error cuesta dinero.
- Incorporas un agente a un proyecto antiguo con muchas restricciones que nadie ha escrito.

Un prototipo sin usuarios no necesita mapa. Allí basta con elegir la [profundidad de la verificación para todo el proyecto](vibe-coding.md).

## Consecuencias y compromisos

- ➕ La atención se dedica a los cambios donde un error saldría más caro.
- ➕ El agente gana autonomía allí donde la respaldan las comprobaciones.
- ➕ Se ve en qué invertir: las pruebas en la zona amarilla reducen el trabajo manual.
- ➖ El mapa envejece junto con el código y hay que revisarlo.
- ➖ Un error en la zona verde puede pasar inadvertido si las comprobaciones son más débiles de lo que creías.
- ➖ El trabajo en la zona roja sigue siendo lento.

## Implementación

### Mapa de zonas

Es un prompt normal en modo de planificación. El agente mira qué módulos tienen pruebas, dónde se han corregido más errores y qué depende de qué, y propone un borrador. Los límites los apruebas tú con las personas responsables de cada área: el código no muestra que una exportación nocturna retrasó una vez los pagos. Limita el mapa a una página, anota un motivo en cada línea y enlázalo desde la [memoria del proyecto](agents-md-memory.md).

#### Ejemplo

```text
Propón un mapa de zonas de riesgo para este repositorio
```

### Límites de la zona roja

Un mapa en el repositorio sigue siendo un consejo y el agente puede pasarlo por alto. Para la zona roja, exige la revisión de la persona responsable mediante la protección de la rama y bloquea las acciones peligrosas con [límites ejecutables](executable-guardrails.md). Una regla basada en rutas de archivos no lo detecta todo, así que [pruébala con PR anteriores](quality-gates.md#probar-una-regla-nueva).

#### Ejemplo

```text
Haz que los cambios en pagos no se puedan fusionar sin la revisión de sus responsables
```

### Lectura del resultado

Antes de leer el diff, pregunta al agente dónde saldría más caro un error. La respuesta sugiere por dónde empezar, pero es la versión del propio agente. Repite tú una de las comprobaciones que menciona. Lee las pruebas modificadas antes que el código: un resultado verde no significa nada si el agente ajustó las expectativas.

#### Ejemplo

```text
¿Qué sería lo más difícil de revertir aquí y qué no has comprobado?
```

### Revisión de los límites

Un área pasa de amarilla a verde cuando las pruebas fijan su comportamiento y la persona responsable ha leído los primeros cambios del agente sin encontrar errores graves. Vuelve atrás tras un fallo que las comprobaciones no detectaron. Revisa el mapa después de esos fallos y durante el [mantenimiento programado](scheduled-maintenance.md).

#### Ejemplo

```text
¿Qué zonas conviene revisar tras los últimos incidentes?
```

## Ejemplo

En una tienda en línea, tú y el equipo de pagos habéis aprobado este mapa.

```markdown
# Zonas de riesgo

- Verde: `src/catalog`, `src/emails`.
  Las pruebas detectan la rotura; un despliegue recupera la versión anterior.
- Amarilla: `src/orders`.
  La cancelación no tiene pruebas; primero fijamos su comportamiento.
- Roja: `src/payments`, `src/auth`, `db/migrations`.
  Revertir el código no deshace un error de dinero o de accesos.
```

Los clientes preguntan cuándo recibirán su dinero y encargas al agente añadir la fecha prevista al correo.

> Toma SHOP-214

Los correos están en la zona verde. Pero el agente descubre que solo el módulo de pagos conoce la fecha y propone añadirla al evento de reembolso. La tarea ha tocado la zona roja, así que se detiene y muestra un plan. Divides el trabajo en dos PR: la primera cambia el evento y la segunda, el correo.

El equipo de pagos aprueba el plan de la primera PR. Antes de leer el diff, preguntas:

> ¿Qué sería lo más difícil de revertir aquí y qué no has comprobado?

El agente responde que un sistema externo de contabilidad está suscrito al evento y que ya no se podrá quitar el campo nuevo sin avisar. Tampoco ha comprobado los eventos que entraron en la cola antes del despliegue: no llevan fecha. Pides una prueba para ese caso y el equipo de pagos lee el diff completo.

La segunda PR solo cambia la plantilla del correo. El agente la hace solo, las comprobaciones pasan y tú miras una captura del correo. Esta PR no necesitó una lectura línea por línea.

## Antipatrones y errores comunes

- **El agente aprobó el mapa.** Juzga por el código y desconoce los fallos y acuerdos que no constan allí. La persona responsable del área revisa el borrador del agente.
- **Una zona por el nombre del directorio.** Una errata en un texto de `src/payments` es inofensiva, mientras que un cambio en una función de redondeo compartida altera los importes. Mira a qué afecta el cambio.
- **Todo es rojo.** Si cada paso exige aprobación, vuelves a aprobar sin mirar. Deja en la zona roja lo que de verdad no se puede deshacer.
- **Ascenso por antigüedad.** Se declara verde un módulo porque hace mucho que no falla. Quizá nadie lo ha tocado. Los motivos válidos son las pruebas y los cambios leídos por la persona responsable.
- **Un resumen en lugar de una revisión.** El agente escribe que el cambio es seguro y se fusiona una PR roja por esa descripción. La zona roja necesita una persona capaz de explicar el diff.

## Usos conocidos

- **Addy Osmani**, en [Brownfield Agentic Engineering](https://addyo.substack.com/p/brownfield-agentic-engineering), divide una base de código antigua en zonas verde, amarilla y roja e insiste en que el mapa lo traza una persona. En [The Code Nobody Reads](https://addyo.substack.com/p/the-code-nobody-reads) describe una revisión más ligera para los cambios de poco alcance y una lectura atenta para el código sensible.
- **[El equipo de Claude Code](https://claude.dev/blog/our-prs-doubled-every-45-days/)** comprueba con cambios anteriores cuáles habrían necesitado la participación de una persona según las reglas nuevas.

## Patrones relacionados

- [Entrega para revisión](reviewable-agent-delivery.md) prepara las pruebas con las que aceptas un cambio en cualquier zona.
- [Puertas de calidad](quality-gates.md) aportan las comprobaciones en las que se apoya la zona verde.
- [Límites ejecutables](executable-guardrails.md) impiden que el agente se salte el límite de la zona roja.
- [Refactorización](refactoring.md) muestra cómo fijar el comportamiento de la zona amarilla antes de cambiarlo.
- [Triaje de tareas](triage-state-machine.md) decide a quién se entrega una tarea; la zona indica cuánta participación necesitará.
- [Vibe coding](vibe-coding.md) describe qué ocurre cuando se acepta código de producción sin verificarlo.
