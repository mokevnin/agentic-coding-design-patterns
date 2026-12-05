---
group: sdd
kind: tool
checked_on: 2026-12-04
status: draft
related: [spec-driven-development, explore-plan-code-commit]
source_rev: cfd9096d486434273a57b9cd2ac54deabd0bc72e
---

# Superpowers

_Comandos y capacidades de Superpowers [7.0.2](https://github.com/obra/superpowers/releases/tag/v7.0.2) comprobados el 4 de diciembre de 2026._

[Superpowers](https://github.com/obra/superpowers), de Jesse Vincent (obra), implementa el [SDD](spec-driven-development.md) como un conjunto de [skills](skills-as-packaged-workflows.md). Apruebas el diseño antes de que el agente redacte el plan de implementación.

La [guía de Superpowers](https://github.com/obra/superpowers#installation) explica cómo conectarlo a tu agente. Una vez conectado, el pack ayuda a elegir el procedimiento según la tarea: discutir una función nueva, investigar un fallo o ejecutar un plan acordado.

## Flujo de trabajo

Al iniciar la sesión, un hook carga `using-superpowers`, que exige comprobar si algún skill es aplicable antes de responder. El agente trata una funcionalidad nueva con `brainstorming` e investiga un bug con `systematic-debugging`.

Si el objetivo aún no está claro, `brainstorming` te pregunta primero para qué quieres el cambio. Una vez conocido el objetivo, el agente te pregunta de una en una por las decisiones que afectarían al resultado. Si de la petición y del código se desprende un único enfoque, en la primera respuesta recibes un diseño breve para que lo apruebes. Un cambio pequeño recibe un diseño escrito breve; un proyecto recibe uno completo. Ambos guardan las alternativas y los motivos de la elección. Revisas el documento antes de implementar.

```mermaid
---
title: el tamaño cambia la profundidad del diseño
---
flowchart TB
  discuss["Discusión y elección del enfoque"] --> size{"Tamaño"}
  size --> short["Cambio pequeño<br/>diseño breve"]
  size --> full["Proyecto<br/>diseño completo"]
  full --> check["Comprobación del constructor<br/>contexto nuevo"]
  short --> approval["Revisas el diseño"]:::accent
  check --> approval
  approval --> plan["Plan → implementación → comprobaciones"]
```

En un proyecto, el builder check detecta preguntas que impedirían planificar la construcción. Normalmente lo hace un subagente con contexto nuevo; sin esa herramienta, lo hace el propio agente. Un cambio pequeño pasa directamente a tu revisión. Una petición trivial y clara puede ejecutarse directamente; un spike desechable acordado y el rechazo explícito de la entrevista también tienen excepciones propias. Consulta [brainstorming](https://github.com/obra/superpowers/blob/v7.0.2/skills/brainstorming/SKILL.md).

Tras aprobar el diseño, `writing-plans` prepara tareas con acciones y comprobaciones. El aislamiento mediante `using-git-worktrees` pertenece a la preparación de la ejecución. `subagent-driven-development` o `executing-plans` ejecuta el plan; `test-driven-development` fija el ciclo TDD. `requesting-code-review` y `receiving-code-review` ayudan a revisar, y `finishing-a-development-branch` termina la rama verificada mediante merge o PR, según elijas. `verification-before-completion` exige comprobar antes de declarar el éxito.

## Artefactos

| Artefacto | Dónde vive |
| ---------- | ----------- |
| Documento de diseño | _docs/superpowers/specs/AAAA-MM-DD-\<tema\>-design.md_ |
| Plan de implementación | _docs/superpowers/plans/AAAA-MM-DD-\<funcionalidad\>.md_ |

Los diseños breve y completo se guardan en Markdown. En un proyecto, el builder check precede a tu revisión. El plan aparece tras aprobar el diseño; su ubicación se puede cambiar. Un spike desechable termina con una respuesta; conservar su código requiere una decisión nueva.

## En qué se diferencia

- Un cambio pequeño recibe un diseño escrito breve; un proyecto, uno completo con una comprobación adicional.
- Un hook ayuda al agente a elegir automáticamente el procedimiento adecuado.
- Contextos separados para el ejecutor y el revisor mantienen la implementación aparte de la evaluación.
- El plan incluye pasos red–green–refactor.

## Cuándo elegirlo

Superpowers encaja con un equipo que necesita un orden único con puntos de control obligatorios. Para cambios rápidos este proceso puede resultar excesivo. Si prefieres guardar el resultado de las discusiones en el tracker, compara [los skills de Matt Pocock](matt-pocock-skills.md).
