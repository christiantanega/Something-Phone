---
name: Something Phone
description: Orange titanium and white signal light on a near-black stage.
colors:
  orange: "#ff6524"
  orange-hover: "#ff8248"
  stage: "#050505"
  graphite: "#101011"
  ink: "#fafafa"
  muted: "#aaa9ad"
  line: "#28282a"
  stroke: "#656568"
  on-action: "#090909"
  signal: "#fff"
typography:
  display:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(4rem,7.25vw,7rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-.04em"
  headline:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(42px,5vw,80px)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-.04em"
  body:
    fontFamily: "Manrope, sans-serif"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: "Manrope, sans-serif"
    fontSize: "14px"
    fontWeight: 600
  option:
    fontFamily: "Manrope, sans-serif"
    fontSize: "15px"
    fontWeight: 700
rounded:
  action: "40px"
  chip: "28px"
  storage: "12px"
  media: "16px"
  circle: "50%"
spacing:
  options: "10px"
  inline: "12px"
  actions: "24px"
  group: "36px"
  chapter: "clamp(80px,10vw,170px)"
components:
  button-primary:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.on-action}"
    rounded: "{rounded.action}"
    padding: "16px 26px"
  button-primary-hover:
    backgroundColor: "{colors.orange-hover}"
  button-compact:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-action}"
    rounded: "{rounded.action}"
    padding: "10px 21px"
  navigation:
    typography: "{typography.label}"
    textColor: "{colors.muted}"
    padding: "12px 0"
  signal-chip:
    typography: "{typography.option}"
    rounded: "{rounded.chip}"
    padding: "11px 21px"
    textColor: "{colors.ink}"
  signal-chip-selected:
    backgroundColor: "{colors.ink}"
  storage-option:
    typography: "{typography.option}"
    rounded: "{rounded.storage}"
    padding: "20px"
    width: "48%"
  storage-option-selected:
    textColor: "{colors.orange}"
  finish:
    size: "44px"
    rounded: "{rounded.circle}"
---

# Design System: Something Phone

## Overview

**Creative North Star: "The Signal Stage"**

Treat the handset like an object under studio lights. Leave room around the metal edges so the white signal strips read clearly against the dark surface.

The dotted S mark echoes the perforations on the phone. Keep the surrounding type solid and the controls simple enough to distinguish by silhouette.

**Key Characteristics:**
- Orange titanium, white light and graphite planes
- Tight headings and spacious sections
- Circular finish samples with separate selection and focus rings

## Colors

**Primary:** Titanium orange connects the hardware to actions, heading punctuation, selected storage and keyboard focus. The lighter orange marks action hover.

**Neutral:** Alternate stage black and graphite. Use ink for text, muted gray for captions and links, thin dark lines for rows and brighter strokes for options. Signal white marks illuminated strips and active navigation.

## Typography

Locally hosted Manrope (SIL Open Font License) runs from medium body copy to extra-bold actions (800). Display and section headings share tight tracking. Limit descriptive text to 42ch and use tabular figures for changing prices.

## Layout

Center content at 86% width (1320px maximum). Equal columns share an 8% gap. At 1000px and below, widen to 90% and set display type to 7.6vw. At 760px and below, stack columns with a 44px gap, stack specification terms above values and center the introduction with `clamp(52px,13vw,70px)` display type.

## Elevation & Depth

**The Signal Light Rule.** Keep controls flat and reserve the white glow for the handset lights.

The original `assets/titanium.webp` was rendered procedurally on the local machine with `render.py`. SVG strips overlay the metal. A warm radial wash separates it from stage black; the sticky header blurs passing content (16px).

## Shapes

Use pills for actions and signal patterns, rounded rectangles for capacity choices and a softly clipped square for product details. Circular finish samples (25px) sit inside larger targets (44px).

## Components

- **Actions:** The orange action lifts 2px and shifts its arrow 3px on hover. The compact header link uses ink and a diagonal arrow.
- **Navigation:** Muted links brighten on hover or current location. The sticky bar shrinks from 78px to 66px on mobile and folds links into a menu.
- **Choices:** Fill the pressed pattern with ink. Outline selected storage in orange and match its text. Ring the selected finish in white (1.5px, offset 4px).
- **Focus and motion:** Use an orange outline (3px, offset 5px). Reduced motion removes transitions, animation and smooth scrolling.

## Do's and Don'ts

- Do pair each finish sample group with its selected name.
- Do separate specifications with fine horizontal rules.
- Don't replace the keyboard focus ring with the selection indicator.
- Don't apply the signal glow to buttons or text.
