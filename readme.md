# @fnet/form-group

The Flownet form that keeps its place while a piece of the flow runs inside it: a group of
questions under one heading, or several flows side by side.

```yaml
main:
  steps:
    - visit:
        form: npm:@fnet/form-group
        props:
          title: Your visit
          description: Three short questions.
          m::flow:
            call: questions            # a flow of the same file, with form steps of its own
            return: e::result?.value
        result: answers                # what the flow inside returned
```

- The title and the words stay on the screen while the questions under them change.
- The flow inside is an ordinary flow: any forms, branches and calls.
- `panes` holds several flows side by side, each going its own way; the answer has what
  each returned, by the name of its pane.
- Side by side at a desk, one under the other on a phone.

Needs a flow built with the Flownet CLI after 1.28.0.

The reference:
[.justai/expert/reference/form-group.md](https://github.com/fnetai/form-group/blob/main/.justai/expert/reference/form-group.md).
