---
tags:
  - form-group
  - form
  - group
  - mount
  - panes
  - shell
  - ux
  - typeform
  - flownet
  - reference

summary: |
  The reference for `@fnet/form-group`: the Flownet form that keeps its place while a piece
  of the flow runs inside it. Its title and words stay on the screen and the form steps of a
  flow are shown under them, one after another: a group of questions under one heading.
  With `panes` it holds several flows side by side, each going its own way. The document
  covers what a group is for, the step in a flow and its result, the props, how the flow
  inside is written, one piece and several panes, what happens when a piece fails or leaves
  the form, how it looks on a phone and a desk, the limits and the symptoms.

queries:
  # Questions
  - "How do I show a group of questions under one heading in a flow?"
  - "What is @fnet/form-group?"
  - "How do I keep a title on the screen while the questions change?"
  - "How do I show a flow inside a form without writing a form?"
  - "How do I show two flows side by side on one screen?"
  - "How do I build a screen with panes that each run a flow?"
  - "What does a group of questions give back to the flow?"
  - "Is there a published form that mounts a flow?"
  - "How do I build a Typeform question group in Flownet?"
  - "Can the questions of a group branch on an earlier answer?"
  - "How does going back work inside a group of questions?"
  - "Why does a group of questions show one back arrow?"
  - "Does the back button of the browser work inside a group of questions?"

  # Noun/keyword phrases
  - "@fnet/form-group"
  - "form: npm:@fnet/form-group"
  - "question group"
  - "m::flow"
  - "panes name title flow done"
  - "a shell around the questions"
  - "flows side by side"
  - "mount a flow in a form"

  # Imperative/task forms
  - "Ask several questions under one heading"
  - "Keep a heading on the screen for a part of a survey"
  - "Run two flows side by side on one screen"
  - "Collect the answers of a group of questions as one result"

  # Symptoms
  - "This part could not go on."
  - "the answer of the group is undefined"
  - "the questions of the group replace the whole screen"
  - "the group ends and the flow does not go on"
  - "nothing is shown under the title of the group"
---

# `@fnet/form-group`

The reference for `@fnet/form-group` 0.1.1, the first release, on `@fnet/react-layout-asya`
0.2.5 and `@fnet/react-app` 0.1.24, built with the Flownet CLI after 1.28.0. The statements
about the form are tests in `tests/group.test.mjs`, which shows pieces of flow in the form
in a DOM. The statements about a flow were played with the reference flows of the Flownet
CLI (`fnet-reference/fnet/form/17.yml` and `18.yml` in `fnetai/cli`).

## What it is for

A form step shows one form in place of the one before it. That is right for a survey that
asks one thing at a time, and it leaves nothing on the screen that says where the person
is. Some questions belong together: three about a visit, four about an order. This form
says what they are about and stays, while the questions run under its title.

It is also the way to put more than one thing on a screen: with `panes`, several groups
stand side by side, each going on at its own pace.

The form holds no questions of its own. What runs inside it is a flow: any forms, any
order, branches, calls. That is called mounting, and it is described for forms in general
in the forms reference of the Flownet CLI ("A piece of flow inside a form: mount").

## In a flow

```yaml
main:
  steps:
    - visit:
        form: npm:@fnet/form-group
        props:
          title: Your visit
          description: Three short questions.
          m::flow:
            call: questions            # a flow of the same file
            return: e::result?.value   # a called flow gives its value wrapped
        result: answers                # { name: 'Ada', stars: 4 }

    - done:
        return: v::answers

questions:
  steps:
    - name:
        form: npm:@fnet/form-text
        props:
          title: What should we call you?
          input:
            required: true
        result: name

    - stars:
        form: npm:@fnet/form-rating
        props:
          title: e::`How was it, ${v::name}?`
        result: stars

    - end:
        return:
          name: v::name
          stars: v::stars
```

The title `Your visit` and its words stay on the screen. Under them the person sees the
first question, answers it, and sees the second. When `questions` returns, the group is
done, and what the flow returned is the result of the step (`result:`).

`m::flow` is a function of the form, written as a piece of flow. Write it as a call of a
flow, with `return: e::result?.value`: the questions are then in a flow of their own, with
their own variables, and the function gives back what that flow returned.

## The props

| Prop | Is |
| --- | --- |
| `title`, `description` | what stays on the screen. Every other prop of the frame works too (`progress`, `image`, `controls`, and so on: see the reference of `@fnet/react-layout-asya`) |
| `m::flow` | the piece of flow to show |
| `panes` | several pieces side by side, in place of `m::flow`: a list of `{ name, title, done, m::flow }` |
| `labels` | the words the form says itself: `done`, for a pane whose piece has returned (`Done.`) |
| `messages` | the words to say: `failed`, for a piece that could not go on (`This part could not go on.`) |

The form has no button of its own. The questions inside have theirs.

## Several flows side by side: `panes`

```yaml
- booking:
    form: npm:@fnet/form-group
    props:
      title: A table for tonight
      panes:
        - name: table
          title: The table
          done: Noted.
          m::flow:
            call: table
            return: e::result?.value
        - name: drink
          title: The first drink
          done: Noted.
          m::flow:
            call: drink
            return: e::result?.value
    result: booking          # { table: {...}, drink: {...} }
```

| Key of a pane | Is |
| --- | --- |
| `name` | the name of the pane, and of its part of the answer |
| `title` | a small heading over the pane |
| `m::flow` | the piece of flow of the pane |
| `done` | what the pane says when its piece has returned (otherwise `labels.done`, otherwise `Done.`) |

- **Each pane goes its own way.** The person answers in any order; a pane does not wait for
  another.
- **A pane whose piece has returned** shows its `done` words in place of the questions.
- **The form is done when every piece has returned.** The answer is an object: the name of
  each pane with what its piece returned.
- **Where the keyboard is.** At a desk the first pane has the focus when the screen
  appears, and a key goes to the pane that has it. When that pane is done, the focus goes
  on to the first pane that still asks, so two panes can be answered without the mouse
  (gone through in Chrome). On a touch screen nothing is focused.
- **How the panes are placed.** Side by side where two fit (each at least 16rem wide), one
  under the other on a phone.

## The way back in a group

A group has two ways back: its own, to the screen before the group (the flow around says
`features: back: true`), and the way of the questions inside, to the question before (the
flow inside says `features: back: true` itself; each flow says its own).

- **One arrow**, in the head of the group, above its title. It leads the nearest way: to
  the question before while the question inside has one, and out of the group from its
  first question. The frame does it (`@fnet/react-layout-asya` 0.2.8: a frame inside a
  frame gives its way back to the one around it). With an earlier frame the group and the
  question each drew an arrow, and the one of the group left it from any question.
- **The back of the browser** (`features: history: true` on the flow the page starts with)
  goes the same way: the question before first, then out of the group.
- **With `panes`** each piece keeps its own arrow, above its question: the arrow of the
  group could not say which pane it means.
- **A person who comes back to the group from a later screen** is at its last question:
  the flow inside is come back into at the question it was left at, and the questions
  before it are answered as they were, without being shown (the Flownet CLI after 1.28.0;
  see "Where the way back leads" in its forms reference). So the way back is the way the
  person came: the screen after the group, its last question, the one before, the screen
  before the group. Coming to the group going on, it starts at its first question. The
  questions have the answers they had, when the flow inside says `features: back: true`.

Nothing of this is in the form: it gives the flow its place, and the frame and the flows
do the rest. Played in `fnetai/damage-report` (its `play-back` list goes back inside the
group with the arrow and with the back of the browser).

## When a piece fails

A piece that fails (a step of it throws, and no `try` catches it) is said on the screen,
with the role `alert`:

```
This part could not go on. <the message of the error>
```

The error is written to the console too. The form does not answer, so the flow stays on
this step. `messages.failed` gives other words for the first sentence.

## When a piece leaves the form

A function can end with `next: <step>` in place of `return:`. The flow then goes to that
step of the flow around the form, and the group is replaced by whatever that step shows.
This is how a group is left early (a question that ends the survey). The step can be the
step of the group itself: the group is shown again, with its props worked out anew.
Described and played in the forms reference of the Flownet CLI (`form/14.yml`,
`form/16.yml`).

## Limits

- **Needs a flow built with the Flownet CLI after 1.28.0.** A function of a flow built with
  1.28.0 or earlier shows its forms in place of the group, not inside it.
- **The form steps belong in a flow that the function calls.** Form steps written directly
  in `m::flow` are shown and answered, and then the flow does not go on (fnetai/cli#38).
- **A piece cannot be stopped.** When the group is replaced while a piece still asks, that
  piece is left waiting. Let the pieces end, or leave with `next:` from inside one.
- **No progress of its own.** The frame can show a line of progress (`progress`), but the
  group does not know how far the flow inside is; the props of a form on the screen are not
  worked out again.
- Not measured: a screen reader, dark mode on a real device, a real phone. The panes were
  looked at in Chrome at 390×844, 320×568 and 1280×800.

## Symptoms

| Symptom | Cause | Do |
| --- | --- | --- |
| the answer of the group is `undefined` | the function has no `return:`, or returns `e::result` without `?.value` from a flow that returned nothing | `return: e::result?.value`, and a `return:` at the end of the flow inside |
| the questions replace the whole screen, and the title is gone | the flow was built with the CLI 1.28.0 or earlier | build with a CLI after 1.28.0 |
| the group ends and the flow does not go on | the form steps are written directly in `m::flow` | put them in a flow of their own and call it |
| nothing under the title | `m::flow` is missing or is not a function (written as `flow:`), or the flow inside has no form step and has not returned yet | write `m::flow`; check the flow inside |
| `This part could not go on.` and a message | a step of the piece failed | read the message; catch what can fail with `try` in the flow inside |
| the form with `panes` never answers | one pane has no `m::flow`, or its flow never returns | every pane needs a piece that returns |

## Looking at it

`frun look` builds the demo page and serves it: `?show=one` is a group of three questions,
`?show=panes` two panes. The pieces of the demo are written by hand, in the shape a build
gives a function of a flow.

## Tests

`fnode build`, then `frun test`: `tests/group.test.mjs` runs on the built package with React
and a DOM (jsdom) from the workspace of the project, where `frun test` runs them.
