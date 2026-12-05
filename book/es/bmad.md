---
group: sdd
kind: tool
checked_on: 2026-12-04
status: draft
related: [spec-driven-development]
source_rev: cfd9096d486434273a57b9cd2ac54deabd0bc72e
---

# BMad Method

_Revisión basada en la documentación de [BMad Method 7.2.0](https://github.com/bmad-code-org/BMAD-METHOD/releases/tag/v7.2.0), consultada el 4 de diciembre de 2026._

BMad Method te ayuda a llevar una decisión de producto desde la conversación con el equipo hasta la implementación de una historia de usuario. Acuerdas los requisitos con ayuda del agente que desempeña el papel de product manager. El agente que actúa como product owner divide el trabajo en épicas e historias. En una sesión nueva, basta con indicar el número de historia para que el agente encuentre los criterios de aceptación y las decisiones relacionadas en el repositorio.

## Del requisito a la historia

Imagina que vas a añadir el envío programado de informes. El equipo tiene que decidir qué ocurre si un destinatario pierde el acceso después de que alguien programe el envío. Con el skill `bmad-agent-pm`, recoges en el documento de requisitos del producto (PRD) la regla que has acordado con la persona responsable del informe. En cada envío, el servicio comprueba si el destinatario aún tiene acceso.

Con `bmad-agent-po`, divides la iniciativa en dos épicas, una para programar los envíos y otra para entregar los informes. Cuando el equipo empieza a trabajar en la entrega, detallas las historias de esa épica. Para la comprobación de acceso, acuerdas un criterio de aceptación. Si se revoca el acceso entre dos envíos, el destinatario no recibe el segundo correo. El equipo ya puede verificar ese resultado. [Flujo de trabajo en equipo con BMad](https://docs.bmad-method.org/scenarios/plan-a-feature-as-a-team/)

En la épica de entrega puedes asignar el identificador `E02-REQ-01` al requisito de acceso. BMad conserva ese identificador en la historia y en el plan de implementación. Si el requisito se pierde al dividir la épica, la comprobación de cobertura muestra que ninguna historia lo referencia. [Cobertura de requisitos](https://docs.bmad-method.org/reference/ticket-tree/#ticketspy-subcommands)

## Implementación en una sesión nueva

Por defecto, BMad guarda el árbol de tickets en `_bmad-output/`. Cada épica tiene su propia especificación y cada historia refinada tiene un archivo Markdown con los requisitos y las comprobaciones. Supón que la comprobación de acceso corresponde a la historia 2.1. En una sesión nueva, puedes pasarle ese número al skill de implementación. [Estructura del árbol de tickets](https://docs.bmad-method.org/reference/ticket-tree/)

```text
/bmad-build 2.1
```

El skill lee la historia, la épica a la que pertenece y los documentos vinculados, examina el código y escribe un plan de implementación. Una vez hecho el cambio, ejecuta las comprobaciones, revisa el código y crea un commit local si todo pasa. Antes de aceptar la historia, fíjate en lo que cubre la prueba. En este ejemplo, el servicio debe entregar el primer informe y omitir el siguiente envío al mismo destinatario después de que pierda el acceso. Una prueba con un destinatario que nunca tuvo acceso pasaría por alto un fallo que reutilizara el permiso del primer envío. [Cómo funciona bmad-build](https://docs.bmad-method.org/build/build-a-change/)

## Cuándo elegirlo

BMad encaja cuando varias personas se encargan de distintas partes de una funcionalidad y necesitan acordar una regla común. Mantener los documentos al día tiene un coste. Si el equipo decide que revocar el acceso debe desactivar toda la programación de ese informe, actualiza el PRD y revisa las historias afectadas en ambas épicas. Para un solo cambio bien definido puedes pasar la tarea directamente a `bmad-build`. La [guía de BMad](https://docs.bmad-method.org/start/install-bmad/) explica cómo conectar los skills a tu agente.
