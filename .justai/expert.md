---
tags:
  - form-group
  - flownet
  - index
  - form
  - mount
  - ux

summary: |
  The index for `@fnet/form-group` (repo `fnetai/form-group`): the Flownet form that keeps its
  place while a piece of the flow runs inside it: a group of questions under one heading, or
  several flows side by side. It names the reference document, the tests and the demo page.

queries:
  # Questions
  - "What is the fnetai/form-group repo?"
  - "Where is the documentation of @fnet/form-group?"
  - "Which version of @fnet/form-group do these documents describe?"

  # Noun/keyword phrases
  - "Index of @fnet/form-group documents"
  - "fnetai/form-group documents"

  # Imperative/task forms
  - "Find the document for a group of questions under one heading"
---

# `@fnet/form-group`

The Flownet form that keeps its place while a piece of the flow runs inside it. Its title
and its words stay on the screen, and under them the form steps of a flow are shown one
after another: a group of questions under one heading. With `panes` it holds several flows
side by side. It is the frame of a screen (`@fnet/react-layout-asya`) with `Mount` of
`@fnet/react-app` in it.

The documents describe `@fnet/form-group` 0.1.1, the first release, on
`@fnet/react-layout-asya` 0.2.5 and `@fnet/react-app` 0.1.24, built with the Flownet CLI
after 1.28.0.

## Documents

| Document | Holds |
| --- | --- |
| `expert/reference/form-group.md` | the reference: what a group is for, the step in a flow and its result, the props, one piece and several panes, how the flow inside is written, what happens when a piece fails or leaves, how it looks on a phone and a desk, limits, symptoms |

## Sources

| Folder | Holds |
| --- | --- |
| `src/` | `index.js`: the form |
| `tests/` | `group.test.mjs`: pieces of flow shown in the form in a DOM, and answered |
| `app/` | a demo page: one group, and two panes |
