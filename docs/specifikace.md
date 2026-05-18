# Divadlo PUK — Technical Specification

## Project Goal

Build a frontend prototype for Divadlo PUK using:

* Next.js
* TypeScript
* App Router

Current stage:

* localhost prototype only
* NOT a WordPress plugin yet

The system will later become a WordPress plugin.

---

# Data Sources

Use public Google Sheets CSV exports.

## Program data

https://docs.google.com/spreadsheets/d/1E2Yc26eDoTc3Tr_se98vlYkrXkb0LnwC/edit?gid=386544968#gid=386544968

## Booking restrictions

https://docs.google.com/spreadsheets/d/1E2Yc26eDoTc3Tr_se98vlYkrXkb0LnwC/edit?gid=1997510678#gid=1997510678

## Plugin settings

https://docs.google.com/spreadsheets/d/1E2Yc26eDoTc3Tr_se98vlYkrXkb0LnwC/edit?gid=151718304#gid=151718304

## Show dictionary

https://docs.google.com/spreadsheets/d/1E2Yc26eDoTc3Tr_se98vlYkrXkb0LnwC/edit?gid=1777851307#gid=1777851307

---

# Mockups

Use:

* /mockups/program.jpg
* /mockups/objednavka.jpg

These mockups are the primary visual reference.

Do not redesign the interface.
Do not invent different UX.

---

# Current Stage

Implement ONLY:

* Google Sheets loading
* Program page
* Responsive layout

Do NOT implement yet:

* booking logic
* postcode logic
* forms
* emails
* WordPress export

---

# Program Rules

## Public event

Display:

* date
* time
* title
* venue
* organizer website
* ticket button

## Private event

Display:

* date
* title
* text "neveřejné"

Do not display:

* venue
* organizer website
* tickets

---

# Past Events

Past events must:

* remain visible
* render with reduced opacity (0.5)

---

# Architecture Rules

Use:

* reusable React components
* TypeScript types
* utility functions
* clean modular architecture

Prepare architecture for future:

* booking calendar
* postcode calculations
* distance logic
* forms
* WordPress plugin export

---

# Responsive Rules

Desktop:

* 3 months visible side-by-side if possible

Mobile:

* single month view
* navigation buttons below calendar

---

# Styling

Use:

* Tailwind CSS

Do NOT:

* add unnecessary libraries
* redesign UI
* create custom animations

---

# Postcode JSON

The project contains:

/data/puk_psc_souradnice.json

This file must:

* stay backend-only
* never be sent to browser

---

# Important

Do not invent features outside specification.
Keep implementation production-ready and modular.
