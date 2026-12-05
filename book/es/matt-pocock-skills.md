---
group: sdd
kind: tool
checked_on: 2026-12-04
status: draft
related: [spec-driven-development, explore-plan-code-commit]
source_rev: cfd9096d486434273a57b9cd2ac54deabd0bc72e
---

# Skills de Matt Pocock

_Comandos y capacidades de mattpocock/skills ([72188b2](https://github.com/mattpocock/skills/tree/72188b29f453b07d5759c56e303e1542cb1cea92)) comprobados el 4 de diciembre de 2026._

[El pack de skills de Matt Pocock](https://github.com/mattpocock/skills) implementa el [desarrollo orientado a especificaciones](spec-driven-development.md) mediante un conjunto de [procedimientos para el agente de código](skills-as-packaged-workflows.md). La especificación y los tickets vinculados van al **tracker**, donde el equipo sigue con su trabajo habitual.

## Preparar el proceso

Conecta el pack siguiendo la [guía del autor](https://github.com/mattpocock/skills#installation-30-second-setup). Después ejecuta una vez `/setup-matt-pocock-skills`. El skill comprueba dónde gestiona el equipo las tareas y dónde guarda los documentos de dominio. Si tienes instalado `triage`, también acuerda contigo las etiquetas del tracker.

## Flujo de trabajo

El proceso principal consta de varias fases.

1. **Entrevista.** `/grill-me` plantea, mediante `grilling`, rondas de preguntas independientes con recomendaciones. Las preguntas que dependen de puntos sin resolver pasan a la siguiente ronda. Los hechos los busca el skill en el código; las decisiones las acuerda con el humano. `/grill-with-docs` guarda además los términos en _GLOSSARY.md_ y las decisiones arquitectónicas en ADR mediante `domain-modeling`.
2. **Especificación.** `/to-spec` reúne los requisitos de la discusión y publica un documento con la etiqueta `ready-for-agent`. No incluye rutas de archivos concretas ni listados ordinarios, porque caducan rápido. La excepción es un fragmento breve de un prototipo que fija con más precisión una decisión tomada, por ejemplo un modelo de estados. Los límites de testing el skill los acuerda con el usuario.
3. **Tareas.** `/to-tickets` crea tickets trazadores, cada uno con un resultado verificable propio y enlaces de bloqueo. El agente elige un ticket cuyas dependencias estén cerradas. Para una refactorización mecánica amplia se usa expand–contract.
4. **Implementación.** `/implement` busca el ticket y su especificación por la referencia, usa `tdd` en los límites acordados y ejecuta las comprobaciones. Después crea un commit en la rama actual y llama a `code-review`. Las correcciones de la revisión van en otro commit.
5. **Revisión.** `/code-review` comprueba los estándares del proyecto y los requisitos de la especificación en contextos separados. Si el skill no encuentra la especificación original y confirmas que no existe, el informe recoge solo la revisión de estándares.

El diagrama muestra qué artefactos conectan la conversación con la implementación.

```mermaid
---
title: las decisiones acordadas pasan de la conversación a tareas verificables
---
flowchart TB
  talk["Entrevista y decisiones"] --> spec["Especificación en el tracker"]
  talk --> domain["Vocabulario del dominio y ADR"]:::muted
  spec --> tickets["Tickets con dependencias"]
  tickets --> ready["Elección de una tarea sin dependencias bloqueantes"]
  ready --> code["Implementación con tests"]
  code --> review["Revisión según estándares y especificación"]:::accent
  domain -.-> code
```

En este diagrama el tracker guarda los requisitos y la cola de trabajo. El vocabulario y los ADR aportan a la tarea el significado de los términos y las razones de las decisiones, y la revisión contrasta el resultado con la especificación original.

Otros skills dan soporte a etapas adicionales del trabajo.

- `/wayfinder` crea un mapa de preguntas de investigación para una idea grande.
- `/triage` lleva las incidencias entrantes hasta un brief y el estado de lista para trabajar.
- `/prototype` pone a prueba una pregunta de diseño. Para la lógica crea un archivo HTML independiente con escenarios controlables; para la UI, varias variantes intercambiables. El prototipo se conserva en una rama separada enlazada desde la tarea.
- Para una especificación completa, `/implement-spec` asigna cada ticket desbloqueado a un agente con su propio árbol de trabajo. Los cambios se reúnen en una rama de integración, donde el skill revisa el resultado frente a toda la especificación. [Flujo de implementación](https://github.com/mattpocock/skills/blob/72188b29f453b07d5759c56e303e1542cb1cea92/skills/engineering/implement-spec/SKILL.md)
- `/retro` analiza una sesión y propone mejoras del flujo de trabajo.
- `/handoff` traspasa el estado del trabajo a la siguiente sesión.
- `/diagnosing-bugs` organiza el [diagnóstico mediante hipótesis](hypothesis-driven-debugging.md).
- `/to-questionnaire` prepara un cuestionario para la persona que dispone de la información que falta.
- `/wizard` crea un script interactivo para pasos manuales de configuración o migración.
- `/writing-for-agents` ayuda a redactar instrucciones y documentos para el agente. Es el nuevo nombre del ampliado `writing-great-skills`.

## Artefactos

| Artefacto | Dónde vive |
| ---------- | ----------- |
| Especificación (PRD) | Un ticket con la etiqueta `ready-for-agent` o un archivo _spec.md_ en el directorio de la funcionalidad del tracker local |
| Tickets con enlaces de bloqueo | El tracker (o archivos en _.scratch/\<funcionalidad\>/issues/_, si el tracker es local) |
| _GLOSSARY.md_ | Raíz del repositorio: el glosario de dominio |
| ADR | _docs/adr/_: decisiones arquitectónicas |
| Documento de handoff | El directorio temporal del SO — deliberadamente fuera del repositorio |

## En qué se diferencia

- Las especificaciones y los tickets viven en el tracker junto con las tareas del equipo.
- La entrevista ayuda a descubrir la incertidumbre antes de escribir la especificación.
- Cada ticket trazador termina en un comportamiento verificable y declara explícitamente sus dependencias.
- El glosario y los ADR se completan durante la discusión y los usan el resto de skills.

## Cuándo elegirlo

El pack encaja con un equipo que quiere organizar el SDD dentro de un agente de código y del tracker que ya tiene. [OpenSpec](openspec.md) es cómodo para guardar el paquete de cambio en el repositorio, y [Superpowers](superpowers.md) ofrece otro conjunto de skills con puntos de control obligatorios.
