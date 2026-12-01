---
name: "Mi Promedio Design System"
description: "Sistema de diseño minimalista, moderno y claro para la gestión y simulación de calificaciones escolares en Chile."
---

## Overview

**Mi Promedio** es una aplicación web responsive diseñada para estudiantes de enseñanza básica y media en Chile. El sistema de diseño prioriza la **claridad inmediata**, la **calma cognitiva** y una **jerarquía numérica precisa** para que los estudiantes comprendan su promedio general, asistencia y estado de promoción escolar sin sobrecarga visual.

El estilo sigue un enfoque **Minimalista Moderno**: superficies limpias en blanco puro y gris muy claro, tarjetas con bordes ligeramente redondeados (`12px`), contorno sutil en lugar de sombras pesadas, y un **azul índigo** como color principal que transmite confianza académica. Los colores semánticos (verde, amarillo y rojo) se reservan estrictamente para indicar estados de aprobación, advertencia o reprobación.

## Colors

La paleta combina un **Azul Índigo** profundo para acciones principales y navegación activa, sobre fondos blancos (`#FFFFFF`) y grises neutros muy claros (`#F8FAFC` / `#F1F5F9`) para maximizar la legibilidad.

- **Primary (Azul Índigo):** Botones principales, enlaces activos, ítem seleccionado en navegación y encabezados destacados.
- **Success (Verde):** Calificaciones aprobatorias (≥ 4,0), asignaturas aprobadas, asistencia adecuada (≥ 85%) y estado de promoción favorable.
- **Warning (Amarillo/Ámbar):** Promedios al límite (4,0 – 4,4), asistencia en zona de riesgo o alertas preventivas.
- **Error (Rojo):** Calificaciones insuficientes (< 4,0), asignaturas reprobadas o riesgo de repitencia según Decreto 67.

```yaml
colors:
  primary: "#3525CD"
  on-primary: "#FFFFFF"
  primary-container: "#EEF2FF"
  on-primary-container: "#312E81"
  secondary: "#4F46E5"
  on-secondary: "#FFFFFF"
  secondary-container: "#E0E7FF"
  on-secondary-container: "#3730A3"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FEE2E2"
  on-error-container: "#7F1D1D"
  background: "#F8FAFC"
  on-background: "#0F172A"
  surface: "#FFFFFF"
  on-surface: "#0F172A"
  surface-container-low: "#F8FAFC"
  surface-container: "#F1F5F9"
  surface-container-high: "#E2E8F0"
  on-surface-variant: "#475569"
  outline: "#64748B"
  outline-variant: "#E2E8F0"
```

## Typography

Toda la interfaz utiliza **Inter** por su legibilidad excepcional en pantallas pequeñas, su claridad en cifras decimales (como notas `6,4` o `3,8`) y su estética limpia y contemporánea. Los números de notas, promedios, porcentajes y fechas deben usar `tabular-nums` para mantener alineación vertical perfecta.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.01em
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.02em
```

## Layout & Spacing

El sistema utiliza una **grilla fluida** en dispositivos móviles (390px) con barra de navegación inferior fija (`sticky bottom-0`) de 5 secciones, y una **grilla adaptable con menú lateral izquierdo** (`240px`) en computadores (1280px) con contenedor central de ancho máximo `1120px`. La escala base es de `4px` / `8px` para mantener ritmo visual uniforme.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

Estrategia plana de **capas tonales y contornos suaves**:
- El fondo general de la aplicación es gris muy claro (`background: #F8FAFC`).
- Las tarjetas principales y contenedores de datos usan blanco puro (`surface: #FFFFFF`) con borde sutil de `1px` en `outline-variant` (`#E2E8F0`) y sin sombras pesadas.
- Los elementos secundarios o estados hover dentro de tarjetas usan `surface-container-low` (`#F8FAFC`) o `surface-container` (`#F1F5F9`).

## Shapes

Bordes ligeramente redondeados y consistentes para transmitir cercanía sin perder orden académico.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Transiciones rápidas y discretas (`150ms` `ease-out`) únicamente en propiedades de color, opacidad y transformación para confirmar interacciones sin distraer al estudiante.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tono:** Cercano, claro, alentador y directo, adaptado a estudiantes de enseñanza básica y media en Chile (tutear de forma respetuosa: *"Tu promedio"*, *"Simula tus notas"*).
- **Formato de notas:** Escala chilena de `1,0` a `7,0` usando **coma decimal** (ej. `6,2`, `3,8`, `4,0`).
- **Porcentajes:** Sin espacio antes del signo (ej. `92%`, `85%`).
- **Fechas:** Formato chileno corto `DD/MM/AAAA` o `15 oct` en listas compactas.
- **Claridad legal:** En la sección de Situación académica, indicar siempre de forma breve y clara que el cálculo es referencial según los criterios generales del Decreto 67 y que la decisión oficial corresponde al establecimiento educacional.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
