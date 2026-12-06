import React from "react";
import Layout from "@fnet/react-layout-asya";
import { Mount } from "@fnet/react-app";

/**
 * A screen that keeps its place while a piece of the flow runs inside it.
 *
 * It is the frame (@fnet/react-layout-asya) with a title and a few words that stay, and
 * under them the form steps of a piece of flow, shown one after another: a group of
 * questions under one heading. With `panes` it holds several pieces side by side, each
 * going its own way.
 *
 *   flow      the piece of flow to show: written as m::flow in the flow
 *   panes     several pieces: each is { name, title, flow, done }, with flow written as m::flow
 *   labels    the words the form says itself: done (a pane whose piece has returned)
 *   messages  the words to say: failed (a piece that could not go on)
 *
 * With `flow` the answer is what the piece returned. With `panes` it is an object: the name
 * of each pane with what its piece returned, sent when all have returned.
 */

// A desk: a pointer that hovers. There a field can have the focus without a keyboard
// covering the screen.
const atADesk = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const FIELDS = ['input', 'textarea', 'select', '[tabindex]:not([tabindex="-1"])'].map(field => `[data-pane] ${field}`).join(', ');

const DONE = 'Done.';
const FAILED = 'This part could not go on.';

export default (props) => {
  const { flow, panes, labels, messages, ...frame } = props;

  const list = Array.isArray(panes) ? panes.filter(pane => pane && pane.name !== undefined) : null;

  const [answers, setAnswers] = React.useState({});
  const [failed, setFailed] = React.useState();
  const sent = React.useRef(false);

  const send = (value) => {
    if (sent.current) return;
    sent.current = true;
    if (typeof props.actionAnswer === 'function') props.actionAnswer(value);
    else props.actionClick?.();
  };

  const fail = (error) => {
    console.error(error);
    setFailed(error?.message || String(error));
  };

  // With panes, the form is done when every piece has returned.
  React.useEffect(() => {
    if (!list || list.length === 0) return;
    if (list.every(pane => Object.hasOwn(answers, pane.name))) send(answers);
  }, [answers]);

  // A pane that is done takes the field the person was in with it, and the keyboard is
  // nowhere. At a desk it goes on to the first pane that still asks.
  const grid = React.useRef(null);
  React.useEffect(() => {
    if (!list || Object.keys(answers).length === 0 || !atADesk()) return;
    const active = document.activeElement;
    if (active && active !== document.body) return;
    grid.current?.querySelector(FIELDS)?.focus({ preventScroll: true });
  }, [answers]);

  return (
    <Layout {...frame}>
      {list
        ? (
          <div ref={grid} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 16rem), 1fr))', gap: '2rem', alignItems: 'start' }}>
            {list.map(pane => (
              <section key={pane.name} data-pane={pane.name}>
                {pane.title ? <p className="asya-label">{pane.title}</p> : null}
                {Object.hasOwn(answers, pane.name)
                  ? <p data-done="">{pane.done || labels?.done || DONE}</p>
                  : <Mount flow={pane.flow} onDone={(value) => setAnswers(known => ({ ...known, [pane.name]: value }))} onError={fail} />}
              </section>
            ))}
          </div>
        )
        : <Mount flow={flow} onDone={send} onError={fail} />}
      {failed !== undefined
        ? <p className="asya-message" role="alert">{messages?.failed || FAILED} {failed}</p>
        : null}
    </Layout>
  );
};
