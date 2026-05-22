# Design Spec: Blades & Brotherhood Barbershop
**Date:** 2026-05-21
**Status:** Approved
**Author:** Antigravity (System Pilot)

## 1. Problem Statement
Create a premium, luxury 3D barbershop website ("Blades & Brotherhood") that provides an immersive user experience, highlights services via a 3D flip book, showcases barbers, and allows for direct booking.

## 2. Context
The user has provided a complete HTML/CSS/JS blueprint including styling and structure for the website. The goal is to set up this project in the workspace (`e:\websites\signature cuts`), following the B.L.A.S.T. protocol, Superpowers planning framework, and UI/UX Pro Max guidelines.

## 3. Proposed Approaches
### Approach 1: Plain HTML/CSS/JS (Selected)
- **Pros:** Matches the user's provided blueprint perfectly. Fast to implement. No build step required.
- **Cons:** Less modular than React/Next.js.

**Recommendation:** Approach 1, as the complete blueprint is already provided in this format.

## 4. Technical Architecture
- **Components:** Single-page application structure with Hero, Offers (3D Book), Booking, Barbers Carousel, Testimonials, Footer.
- **Data Flow:** Static for now. Booking form actions are simulated via JS alerts/toasts.
- **Styling:** Vanilla CSS with custom properties (CSS variables) for the color palette (Dark, Gold, Cream).

## 5. UI/UX
Follows the UI/UX Pro Max "Liquid Glass" and "Bento Grid Showcase" patterns.
- High-contrast Dark Mode design.
- Animated 3D interactions (Razor hero, flip book).

## 6. Open Questions
- When will the AI-generated video assets (hero loop, barbers loop) be provided?
- How should the booking form integrate with the backend API (if any)?
