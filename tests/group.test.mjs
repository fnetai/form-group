// Run with: frun test   (after fnode build)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { React, lib, draw, act } from './env.mjs';

const Form = lib.default;
const h = React.createElement;

const q = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const click = (element) => act(async () => { element.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); });
// A piece starts a moment after its mount is drawn, and a mount leaves a moment after it is taken away.
const tick = () => act(async () => { await new Promise(resolve => setTimeout(resolve, 5)); });

// A piece of flow as a build makes it: a function that, given a screen as `this`, shows its
// forms there one after another and returns at the end. Each form here is one button.
const pieceOf = (titles, calls = []) => async function (...args) {
  calls.push(args);
  const answers = [];
  for (const title of titles) {
    answers.push(await new Promise(resolve => {
      this.setActiveForm({ form: () => h('button', { 'data-inner': title, onClick: () => resolve(title) }, title) });
    }));
  }
  return answers;
};

const inner = (title) => q(`[data-inner="${title}"]`);

test('one piece: its forms are shown under the title, which stays, and its return is the answer', async () => {
  const answers = [];
  const calls = [];
  const screen = await draw(h(Form, { title: 'Your visit', description: 'Two questions.', flow: pieceOf(['one', 'two'], calls), actionAnswer: (value) => answers.push(value) }));
  await tick();

  assert.equal(q('.asya-title').textContent, 'Your visit');
  assert.equal(q('.asya-description').textContent, 'Two questions.');
  assert.ok(inner('one'), 'the first form of the piece is on the screen');
  assert.equal(q('.asya-button'), null, 'the group has no button of its own');
  assert.deepEqual(calls, [[]], 'the piece was started once');

  await click(inner('one'));
  assert.ok(inner('two'));
  assert.equal(inner('one'), null);
  assert.equal(q('.asya-title').textContent, 'Your visit', 'the title stays');
  assert.deepEqual(answers, []);

  await click(inner('two'));
  await tick();
  assert.deepEqual(answers, [['one', 'two']]);

  await screen.remove();
  await tick();
});

test('panes: the pieces go their own way, and the answer has what each returned', async () => {
  const answers = [];
  const screen = await draw(h(Form, {
    title: 'A table for tonight',
    panes: [
      { name: 'table', title: 'The table', flow: pieceOf(['window', 'four']) },
      { name: 'drink', title: 'The first drink', done: 'Noted.', flow: pieceOf(['coffee']) }
    ],
    actionAnswer: (value) => answers.push(value)
  }));
  await tick();

  assert.deepEqual(all('[data-pane]').map(pane => pane.dataset.pane), ['table', 'drink']);
  assert.deepEqual(all('[data-pane] > .asya-label').map(label => label.textContent), ['The table', 'The first drink']);
  assert.ok(inner('window') && inner('coffee'), 'both pieces show their first form');

  // The second pane is answered first.
  await click(inner('coffee'));
  await tick();
  assert.equal(q('[data-pane="drink"] [data-done]').textContent, 'Noted.', 'a pane whose piece returned says so');
  assert.ok(inner('window'), 'the other pane is where it was');
  assert.deepEqual(answers, [], 'not done until every piece has returned');

  await click(inner('window'));
  await click(inner('four'));
  await tick();
  assert.equal(q('[data-pane="table"] [data-done]').textContent, 'Done.');
  assert.deepEqual(answers, [{ drink: ['coffee'], table: ['window', 'four'] }]);

  await screen.remove();
  await tick();
});

test('the words of a pane that is done can be said once for all panes', async () => {
  const screen = await draw(h(Form, { panes: [{ name: 'a', flow: pieceOf([]) }, { name: 'b', flow: pieceOf(['b']) }], labels: { done: 'Tamam.' } }));
  await tick();
  assert.equal(q('[data-pane="a"] [data-done]').textContent, 'Tamam.');
  await screen.remove();
  await tick();
});

test('at a desk, the keyboard goes on to the next pane when the pane it was in is done', async () => {
  // Each piece shows one field, and returns when its release is called.
  const release = {};
  const fieldPiece = (name) => async function () {
    await new Promise(resolve => {
      release[name] = resolve;
      this.setActiveForm({ form: () => h('input', { 'data-field': name }) });
    });
    return name;
  };
  const panes = [{ name: 'a', flow: fieldPiece('a') }, { name: 'b', flow: fieldPiece('b') }, { name: 'c', flow: fieldPiece('c') }];
  const field = (name) => q(`[data-field="${name}"]`);

  // On a touch screen nothing is focused.
  let screen = await draw(h(Form, { panes }));
  await tick();
  field('a').focus();
  await act(async () => { release.a(); });
  await tick();
  assert.equal(field('a'), null);
  assert.equal(document.activeElement, document.body);
  await screen.remove();
  await tick();

  window.matchMedia = () => ({ matches: true });
  screen = await draw(h(Form, { panes }));
  await tick();
  field('a').focus();
  await act(async () => { release.a(); });
  await tick();
  assert.equal(document.activeElement, field('b'), 'the first pane that still asks');

  // The person is in the third pane when the second is done: the keyboard stays there.
  field('c').focus();
  await act(async () => { release.b(); });
  await tick();
  assert.equal(document.activeElement, field('c'));

  await screen.remove();
  await tick();
  delete window.matchMedia;
});

test('a piece that fails is said on the screen, and the form does not answer', async () => {
  const answers = [];
  const said = [];
  const error = console.error;
  console.error = (...parts) => said.push(parts.map(String).join(' '));
  let screen;
  try {
    screen = await draw(h(Form, { title: 'Your visit', flow: async function () { throw new Error('no such flow'); }, actionAnswer: (value) => answers.push(value) }));
    await tick();
  } finally {
    console.error = error;
  }

  assert.equal(q('[role="alert"]').textContent, 'This part could not go on. no such flow');
  assert.deepEqual(answers, []);
  assert.equal(said.length, 1, 'the error is on the console too');

  await screen.remove();
  await tick();
});

test('without actionAnswer the form says it is done with actionClick', async () => {
  let clicks = 0;
  const screen = await draw(h(Form, { flow: pieceOf(['only']), actionClick: () => { clicks++; } }));
  await tick();
  await click(inner('only'));
  await tick();
  assert.equal(clicks, 1);
  await screen.remove();
  await tick();
});
