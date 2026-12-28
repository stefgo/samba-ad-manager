<!--
The hand-written part of the next release: what is new, why it matters, and
what an upgrade needs. It is placed above the list of commits in the GitHub
release and in CHANGELOG.md.

Write below this comment. Use "###" for headings -- "##" is the level of the
version itself. A release with nothing written here is refused. A beta from
dev keeps the text; the stable release from main empties this file again.

Nothing inside an HTML comment is published.
-->

### Dialogs keep what was typed

A click beside a form closed it, and everything typed into it was gone. Forms now close only by
**Cancel**, × or Escape. Three smaller faults went with it:

- A click in a confirmation could also close the dialog below it.
- Selecting text in a field and letting go of the mouse beside the dialog closed it.
- When a confirmation and the dialog below it closed at the same moment, the page behind could no
  longer be scrolled until it was reloaded.

### Dependency updates

- `@fontsource-variable/inter` 5.3.2 → 6.0.0
