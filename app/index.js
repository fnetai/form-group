import React from "react";
import Layout from "@fnet/react-layout-asya";

import Form from '../src';

// A page to look at the group with: open it with ?show=one or ?show=panes.
//
// In a flow the pieces are functions of the flow (m::flow). Here they are written by hand
// in the same shape: given a screen as `this`, they show their forms there one after
// another and return at the end.

// One question on a screen, answered by typing.
function Ask({ title, send }) {
  const [value, setValue] = React.useState('');
  return (
    <Layout title={title} answer={{ value, required: true }} actionAnswer={send}>
      <input className="asya-field" value={value} onChange={(event) => setValue(event.target.value)} />
    </Layout>
  );
}

const ask = (screen, title) => new Promise(send => {
  screen.setActiveForm({ form: () => <Ask title={title} send={send} /> });
});

const pieceOf = (titles) => async function () {
  const answers = [];
  for (const title of titles) answers.push(await ask(this, title));
  return answers;
};

const shows = {
  one: { title: "Your visit", description: "Three short questions, and this line stays.", flow: pieceOf(["What should we call you?", "Where did you sit?", "What would you change?"]) },
  panes: { title: "A table for tonight", panes: [
    { name: "table", title: "The table", done: "Noted.", flow: pieceOf(["Where would you like to sit?", "How many guests?"]) },
    { name: "drink", title: "The first drink", done: "Noted.", flow: pieceOf(["Tea or coffee?", "Which size?"]) }
  ] }
};

export default function App() {
  const name = new URLSearchParams(window.location.search).get("show") || "one";
  const [answer, setAnswer] = React.useState();

  if (answer !== undefined) {
    return (
      <Layout title="Thank you" description={JSON.stringify(answer)} controls={[{ title: "Again", action: () => setAnswer(undefined) }]} />
    );
  }

  return <Form key={name} {...(shows[name] || shows.one)} actionAnswer={setAnswer} />;
}
