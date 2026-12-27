# Zeeroz Academy — White & Champagne-Gold Learning Design

**Owner approval:** 26 December 2026  
**Reference:** Owner-uploaded lesson-session screenshot in the 26 December conversation.

## Visual language

- **Canvas:** white `#FFFFFF`; warm white `#FFFDF9` for subtle page grouping.
- **Primary accent:** champagne gold `#B69762` with softer gold `#C5A875` for borders, dividers, progress indicators and active navigation.
- **Text:** charcoal `#292929`; secondary text `#6E6A62`.
- **Success:** restrained green `#16845F`, reserved for correct answers and successful actions.
- **Surfaces:** white cards with thin warm-gold/neutral borders, restrained shadows and consistent rounded corners.

## Learning-session pattern

The target experience is a focused lesson workspace:

1. Course/chapter navigation remains available and clearly identifies the selected chapter and lesson.
2. The central learning area presents the lesson title, video or authored lesson material, diagrams and interactive models.
3. Practice is integrated beside or immediately after the lesson, with clear selected, correct and incorrect feedback.
4. Back/Continue controls, completion state and progress remain visible and understandable.
5. On mobile, chapter navigation becomes a compact collapsible or stacked control; the lesson and assessment use the full available width.
6. English, Urdu and Sindhi content remain authored/localized; Urdu keeps RTL layout and correct text direction.

## Implementation locations

- `assets/zeeroz-design-system.css`: shared homepage, catalogue, dashboard, sign-in and admin design layer.
- `platform.css`: shared platform and public lesson-preview surfaces.
- `course.html`: Firestore-backed course detail and lesson content presentation.

## Preservation requirements

Do not remove or replace the Zeeroz logo assets or orbital animation. Preserve existing URLs, Firebase configuration, auth and data flows, language controls, RTL behavior, public preview boundaries, accessibility focus states, reduced-motion support and PWA/TWA behavior. Keep Firebase Spark/free and do not publish private paid learning content.

## QA boundary

CSS/source updates do not prove visual correctness in a browser. Before calling the redesign fully verified, test homepage, class catalogue, public preview, course detail, student dashboard, sign-in and admin on desktop and Vivo Y04; verify English/Urdu/Sindhi switching, Urdu RTL, quiz feedback, keyboard focus, scroll, logo animation and app navigation. Record screenshots and any defects before closing the workstream.


## Class discovery and lesson navigation (27 December 2026)

- Class links such as `catalog.html?level=IX` must open directly into that class; do not ask the learner to choose the same class again.
- The class catalogue presents all available subjects on one page. Each illustrated subject panel expands inline to reveal chapter cards and direct preview links.
- The signed-in student dashboard follows the same pattern: choose a class once, then open a subject accordion and launch a chapter directly. Do not recreate a separate subject-selection screen.
- Public lesson previews show a matching subject illustration and provide a direct return link to the originating class.
- Original, local SVG artwork lives in `assets/images/subjects/`; the catalogue, student dashboard and public preview reuse the same image family. Avoid remote stock-image dependencies.
- Public lesson preview renders authored local Markdown image references as accessible figures. PWA shell cache v12 pre-caches the subject illustrations for offline return visits.

