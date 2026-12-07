<div align="center">

# Intervia · UI & UX

**Geolocated maintenance. Clear journeys. One consistent interface.**

A desktop maquette covering the five principal screens of Intervia.

**Web application** · **5 screens** · **Client & Technician** · **1440 × 900**

[**Explore the maquette in Figma →**](https://www.figma.com/design/CE71KJxeNBltACyLvPaPgq/intervia?node-id=0-1&t=bH3FGNT7fxA0sOJR-1)

[Project planning](planification.md) · [Documentation ticket](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-69)

</div>

---

## The design at a glance

Intervia helps clients report and follow maintenance interventions, while technicians locate nearby requests and manage their assigned work.

This maquette brings those journeys together through a warm palette, the approved Intervia branding, an icon-only sidebar, and coordinated list-and-map views. **The agreed Figma scope is five principal desktop screens.**

## Explore the screens

| # | Screen | User | What it shows |
| :---: | --- | --- | --- |
| 01 | [**Login**](https://www.figma.com/design/CE71KJxeNBltACyLvPaPgq/intervia?node-id=1208-353) | Shared | Email and password fields, Sign in action, Register link, and the approved editorial illustration. |
| 02 | [**Client overview**](https://www.figma.com/design/CE71KJxeNBltACyLvPaPgq/intervia?node-id=1208-378) | Client | Key metrics, recent interventions, site locations, and the reporting entry point. |
| 03 | [**My sites**](https://www.figma.com/design/CE71KJxeNBltACyLvPaPgq/intervia?node-id=1208-379) | Client | Site cards, active/inactive status, editing and reporting actions, and map markers. |
| 04 | [**Nearby interventions**](https://www.figma.com/design/CE71KJxeNBltACyLvPaPgq/intervia?node-id=1208-380) | Technician | Availability, saved position, search radius, nearby requests, and their locations. |
| 05 | [**Assigned mission**](https://www.figma.com/design/CE71KJxeNBltACyLvPaPgq/intervia?node-id=1208-381) | Technician | Breakdown details, site information, observations, activity history, and the Start intervention action. |

## User journeys

The screens illustrate two complementary workflows:

```mermaid
flowchart LR
    A[Login] --> B[Client overview]
    B --> C[My sites]
    D[Nearby interventions] -. Request assignment .-> E[Assigned mission]
```

The dotted connection describes a business journey; request preview and assignment interactions are outside these five screens.

**Saved prototype links:** Sign in → Client overview; View sites → My sites. Other controls currently specify the intended interface visually.

## Visual identity

| Design token | Color | Purpose |
| --- | --- | --- |
| Warm paper | `#F0EDE4` | Page background |
| Soft cream | `#F8F6EF` | Application canvas |
| Charcoal | `#252A23` | Main text and selected navigation |
| Warm orange | `#F1A461` | Primary actions and selected map markers |
| Deep teal | `#245A50` | Supporting accents |

**Typography:** Inter in Figma. The approved PDFs use Trebuchet MS; Inter provides an editable fallback in the Figma file.

**Layout:** rounded cards, clear spacing, compact navigation, and visible status labels. Sage, lavender, and apricot distinguish supporting information without relying on color alone.

## Built for implementation

- **Editable content:** native text, cards, markers, labels, and controls.
- **Reusable components:** buttons, fields, badges, metric cards, site cards, request cards, navigation, intervention rows, and map controls.
- **Shared variables:** primitive and semantic color tokens for consistent styling.
- **Approved assets:** the Intervia logo and illustration, with Casablanca map tiles and attribution.

The maquette guides the React interface. Its example data and visual controls are not connected to the backend.

<details>
<summary><strong>Design rules and review notes</strong></summary>

- Inactive sites display a disabled reporting action.
- Resolution metrics exclude open interventions.
- Nearby results show distance, site, and sector; the assigned view provides detailed mission information.
- Mission status progresses through Reported, Assigned, In progress, and Completed.
- The five screens follow the approved PDF designs; mobile is outside the current scope.
- Final visual review of the saved map-overlay and metric-color corrections remains pending because the Figma tool limit was reached. Additional prototype wiring is also pending under [IN-72](https://mehdikarbitou-1769453505855.atlassian.net/browse/IN-72).

</details>

---

**Credits:** [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [Lucide icons — ISC license](https://lucide.dev/license) · Approved Intervia branding and illustration.
