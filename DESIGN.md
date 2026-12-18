---
name: Fernando Torres Portfolio
description: A dark, type-led portfolio that presents enterprise software work with clear visual evidence.
colors:
  amber: "#e69955"
  charcoal: "#0e0f0f"
  charcoal-raised: "#101111"
  charcoal-soft: "#141514"
  warm-muted: "#bbbaa6"
  body-muted: "#aaa"
  white: "#fff"
  warm-paper: "#ece9df"
  home-muted: "#b7b6a8"
typography:
  display:
    fontFamily: "Vela Sans, Inter, Noto Sans, sans-serif"
    fontSize: "80px"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  heading-lg:
    fontFamily: "Vela Sans, Inter, Noto Sans, sans-serif"
    fontSize: "32px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  heading:
    fontFamily: "Vela Sans, Inter, Noto Sans, sans-serif"
    fontSize: "24px"
    fontWeight: 500
    lineHeight: 1.33
  heading-sm:
    fontFamily: "Vela Sans, Inter, Noto Sans, sans-serif"
    fontSize: "20px"
    fontWeight: 500
    lineHeight: 1.4
  subheading:
    fontFamily: "Vela Sans, Inter, Noto Sans, sans-serif"
    fontSize: "18px"
    fontWeight: 500
    lineHeight: 1.4
  body:
    fontFamily: "Vela Sans, Inter, Noto Sans, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "Vela Sans, Inter, Noto Sans, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.7
    letterSpacing: "0.02em"
  caption:
    fontFamily: "Inter, Noto Sans, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0.02em"
  control:
    fontFamily: "Inter, Noto Sans, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.02em"
rounded:
  xs: "5px"
  sm: "10px"
  md: "14px"
  lg: "22px"
  pill: "999px"
spacing:
  xs: "5px"
  sm: "10px"
  md: "15px"
  lg: "25px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.charcoal}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "16px 22px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "#f0ac70"
    textColor: "{colors.charcoal}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.warm-paper}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "16px 22px"
    height: "52px"
  button-secondary-hover:
    backgroundColor: "{colors.warm-paper}"
    textColor: "{colors.charcoal}"
  chip:
    backgroundColor: "rgba(255,255,255,0.015)"
    textColor: "rgba(255,255,255,0.68)"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "9px 14px"
  certification-card:
    backgroundColor: "{colors.charcoal-raised}"
    textColor: "{colors.warm-muted}"
    rounded: "{rounded.md}"
    padding: "24px"
  contact-composer:
    backgroundColor: "#191919"
    textColor: "#eee"
    typography: "{typography.body}"
    rounded: "15px"
    padding: "14px 14px 10px"
  nav-shiny-cta:
    backgroundColor: "{colors.charcoal}"
    textColor: "{colors.warm-paper}"
    typography: "{typography.control}"
    rounded: "{rounded.pill}"
    padding: "11px 24px"
    height: "42px"
  project-card:
    backgroundColor: "transparent"
    textColor: "{colors.warm-paper}"
    typography: "{typography.heading}"
    rounded: "8px"
    padding: "0"
---

# Design System: Fernando Torres Portfolio

<!-- impeccable:design-map -->
Name: Fernando Torres Portfolio
Colors: primary: amber #e69955; neutral: charcoal #0e0f0f; neutral: charcoal-raised #101111; neutral: charcoal-soft #141514; neutral: warm-muted #bbbaa6; neutral: body-muted #aaa; neutral: white #fff (+2 more in the sidecar)
Fonts: Vela Sans (display, heading-lg, heading, heading-sm, subheading, body, body-sm); Inter (caption, control)
Type sizes: display 80px, heading-lg 32px, heading 24px, heading-sm 20px, subheading 18px, body 16px, body-sm 14px, caption 12px, control 15px
Spacing: xs 5px, sm 10px, md 15px, lg 25px, xl 40px
Radius: xs 5px, sm 10px, md 14px, lg 22px, pill 999px
North Star: "The Modern Portfolio"
Rules:
- The Amber Signal Rule. Keep amber as a focused interaction and emphasis color; do not turn it into a broad surface fill.
- The Resting Surface Rule. Keep shadow and glow emphasis tied to floating layers or interaction states; use tonal layering for ordinary content grouping.
Don't:
- Don't introduce a competing accent palette into shared site components.
- Don't flatten all charcoal surfaces into one undifferentiated black field.
- Don't introduce page-specific font families or bypass the shared typography tokens.
Do:
- Do keep the warm amber accent focused on emphasis, active states, and interaction.
- Do use the Vela Sans stack for prose and headings, and the compact Inter token for labels, controls and tabular metrics.
- Do preserve the wide dark canvas and differentiated charcoal surfaces.
- Do keep case-study imagery and project evidence prominent in the experience.
- Do retain rounded, lightly bordered components and clear focus treatment.
Components (7): Primary Hero Action, Secondary Hero Action, Shiny Navbar CTA, Technology Chip, Certification Card, Contact Composer, Portfolio Project Card
Map: assets/css/style.css
Map: assets/css/engineering.css
Map: assets/css/contact.css
Map: assets/css/typography.css
Map: assets/js/engineering.js
Map: assets/js/scripts.js
Map: assets/css/trading.css
Map: assets/js/trading.js
Full: .impeccable/design-full.md (read a section when you need its detail)
