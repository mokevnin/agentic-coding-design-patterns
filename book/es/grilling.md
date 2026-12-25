---
group: task-setting
status: draft
related: [let-claude-interview-you, prototype-to-answer, writer-reviewer]
source_rev: c9d53200df921e91f61fbad600875aa5052b9adf
---

# Grilling

## Propósito

El grilling es una entrevista en la que el agente pone a prueba tus suposiciones y explora cómo influye una decisión en las demás. Puedes empezar con una idea, una decisión concreta o un plan ya escrito.

## También conocido como

Grilling, interrogatorio.

## Problema

Supón que escribiste un plan de migración de tarifas. Describe la suscripción normal, pero se salta las inscripciones corporativas. El plan te parece completo porque recuerdas las suposiciones que no escribiste. Pero otro participante, por ejemplo el agente, no las ve.

Si antes de la implementación nadie pregunta por las inscripciones corporativas, el agente aplicará una sola regla a todos los usuarios. Por eso recorre con el agente cada rama del plan: así un hueco como este aparece antes de que el agente cambie el código.

## Solución

Describe tu idea o muéstrale al agente la decisión que quieres poner a prueba. Si ya estás hablando de la tarea, puedes invocar el [skill de Matt Pocock](https://github.com/mattpocock/skills/blob/main/skills/productivity/grill-me/SKILL.md) en esa misma conversación.

> /grill-me

El agente comprueba los hechos en el proyecto y te consulta las decisiones. Agrupa las preguntas independientes en una ronda y recomienda una respuesta para cada una. Deja para la siguiente ronda las preguntas que dependen de lo que elijas.

Supón que quieres permitir que los clientes cambien a una tarifa más barata. El agente te pregunta cuándo entra en vigor el cambio. Si es inmediato, ¿qué pasa con el dinero que el cliente pagó por los días restantes? Si el cambio se aplica al final del periodo de facturación, ¿puede el cliente cancelarlo antes de esa fecha? Tu primera respuesta determina qué rama exploraréis a continuación.

## Estructura

Después de cada ronda, el agente comprueba qué preguntas puede hacer ahora.

```mermaid
---
title: las preguntas encuentran los huecos antes de la implementación
---
flowchart TB
  start["Idea, decisión o plan"]:::accent
  grill["Ronda de preguntas<br/>El agente propone opciones,<br/>tú decides"]
  next{"¿Quedan preguntas abiertas?"}
  proto["Prueba con un prototipo"]:::muted
  shared["Confirmas que tú y el agente<br/>os habéis entendido"]:::accent
  start --> grill --> next
  next -- "Sí, tienes que decidir" --> grill
  next -- "Sí, hace falta un experimento" --> proto --> grill
  next -- "No" --> shared
```

Si necesitas un experimento para responder, comprueba la hipótesis con un [prototipo desechable](prototype-to-answer.md). Vuelve a la conversación con el resultado y decide cómo afecta a los requisitos.

## Participantes / Componentes

- **El tema de la entrevista** es la idea, la decisión o el plan cuyas suposiciones quieres poner a prueba.
- **El agente** — hace las preguntas, comprueba él mismo los hechos en el código y propone opciones de decisión.
- **El desarrollador** responde a las preguntas y decide cómo debe comportarse el producto.
- **Las lagunas** son los escenarios y las dependencias que aún no has tenido en cuenta.
- **El entendimiento común** significa que tú y el agente coincidís en cómo debe funcionar el producto. Lo confirmas de forma explícita antes de la implementación.

## Cuándo aplicarlo

- Tienes una idea y quieres averiguar qué decisiones tendrás que tomar.
- La decisión es difícil de revertir: por ejemplo, cambia un contrato público o un esquema de datos.
- El plan contiene suposiciones que nadie ha puesto a prueba con preguntas.

Si el cambio es pequeño y fácil de revertir, el grilling puede llevar más tiempo que la propia implementación.

## Consecuencias y compromisos

- ➕ Encuentras los escenarios olvidados antes de que el agente escriba código.
- ➕ Para cada pregunta el agente da una recomendación, así que discutes una opción concreta.
- ➕ Ves qué otras decisiones tendrías que tomar si eligieras cada opción.
- ➖ Cuesta revisar decisiones que dabas por definitivas.
- ➖ Una revisión detallada requiere reservarle un tiempo aparte.
- ➖ El agente puede aceptar tu propuesta sin comprobar en qué casos podría fallar.

## Implementación

1. Describe la idea en pocas palabras. Si ya tienes un plan, compártelo con el agente.
2. Comenta las recomendaciones del agente. Cuando respondas, el agente planteará las preguntas que dependan de tus decisiones.
3. Si desconoces la respuesta, deja la pregunta abierta.
4. Anota las decisiones sobre la marcha. Si estás revisando un plan, incorpora los cambios en cuanto los acuerdes.
5. Las preguntas que necesitan un experimento, llévalas a un [prototipo desechable](prototype-to-answer.md).
6. Anota los términos acordados en el [vocabulario del dominio](domain-context-file.md), y las razones de las decisiones arquitectónicas en un ADR (architecture decision record), un archivo breve con la decisión y su razón.
7. Confirma que tú y el agente os habéis entendido. Si estás recopilando requisitos, pide al agente que redacte una especificación en _SPEC.md_ a partir de esa misma [entrevista](let-claude-interview-you.md).

## Ejemplo

Antes de la migración de tarifas entregas el plan al agente para que lo revise. El agente empieza por las reglas de cambio de tarifa.

> En el plan la subida de tarifa se aplica de inmediato. Propongo aplicar la bajada desde el inicio del siguiente periodo y no devolver la diferencia por los días restantes. ¿Le sirve esta regla al producto?

La pregunta sobre los acuerdos corporativos no depende de la regla de bajada, y el agente la hace en la misma ronda. En cambio, la fecha de recálculo del pago sí depende de ella, así que el agente aplaza esa pregunta hasta tu respuesta.

> En el plan la suscripción siempre está ligada al pago. Pero según el vocabulario, un acuerdo corporativo crea una inscripción — el acceso a un curso — sin suscripción. ¿Cómo migrar los acuerdos corporativos que aún no han entrado en vigor?

Ese escenario no está en el plan. Precisas la regla de producto: si un acuerdo se cancela antes de su fecha de inicio, en esa fecha el acceso no debe abrirse. Queda una pregunta técnica: si el evento de inicio del acuerdo ya está en la cola, ¿no abrirá el acceso después de la cancelación?

Esta pregunta no se responde hablando, hace falta un [prototipo](prototype-to-answer.md). En el prototipo creas un acuerdo con una fecha de inicio futura, lo cancelas y adelantas el reloj al día siguiente a la fecha de inicio. Si el acceso se abre, el manejador del evento de inicio no tiene en cuenta la cancelación.

El agente prepara un [traspaso de sesión](handoff.md) con esta pregunta y el escenario. Volverás a la migración cuando hayas comprobado la solución.

## Antipatrones y errores comunes

- **Preguntas dependientes en la misma ronda.** Una pregunta posterior puede apoyarse en una decisión que aún no has tomado. Por ejemplo, la fecha de recálculo del pago depende de la regla de bajada. Aplaza esa pregunta hasta la respuesta. Y si una ronda de preguntas independientes es tan larga que te saltas parte de los puntos, acórtala.
- **El agente responde por ti.** La recomendación del agente todavía no es una decisión. La decisión la tomas tú, así que el agente debe esperar tu respuesta.
- **Confiar en la memoria.** Al final de la conversación es fácil olvidar por qué elegiste una opción concreta. Anota el motivo junto con la decisión.
- **Conformidad formal.** El agente elogia el plan, pero no revisa las suposiciones. Así los escenarios olvidados no se encuentran.

## Usos conocidos

- En el [paquete de Matt Pocock](matt-pocock-skills.md), tanto `/grill-me` como `/grill-with-docs` usan [grilling](https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md) para conducir la entrevista. En el [mapa de investigación](wayfinder.md), un ticket de tipo grilling te ayuda a precisar una decisión concreta.
- **El premortem** — antes de empezar el proyecto imaginas que ha fracasado y buscas por qué pudo pasar.
- **Las revisiones de documentos de diseño** resuelven un problema parecido: el plan no lo revisa su autor, sino otro participante.

## Patrones relacionados

- [Entrevista del agente](let-claude-interview-you.md) muestra cómo recopilar requisitos y pasarlos a una sesión nueva. El grilling es una forma de llevar a cabo esa entrevista.
- [Prototipo desechable](prototype-to-answer.md) responde a las preguntas que no se resuelven hablando.
- [Escritor y revisor](writer-reviewer.md) revisa de forma independiente el código ya escrito.
- [Vocabulario del dominio](domain-context-file.md) guarda los términos y las decisiones acordados.
