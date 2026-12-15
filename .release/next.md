<!--
The hand-written part of the next release: what is new, why it matters, and
what an upgrade needs. It is placed above the list of commits in the GitHub
release and in CHANGELOG.md.

Write below this comment. Use "###" for headings -- "##" is the level of the
version itself. A release with nothing written here is refused. A beta from
dev keeps the text; the stable release from main empties this file again.

Nothing inside an HTML comment is published.
-->

### Dialogs answer to Return

- **Confirmations can be answered from the keyboard.** Return confirms a question where
  nothing is lost, such as issuing a new agent token. Where something is deleted, disabled
  or changed for good — deleting an object or a DNS record, disabling an account, removing
  a member, fixing the database — focus starts on Cancel, so Return cancels and going ahead
  takes Tab first. Before, every dialog put the focus on its × button, and Return closed it.
- **Forms in a dialog start in their first field**, ready to type — the name of a new user,
  group or OU, the new password, a DNS record's value. They were meant to, but the focus
  went to the × button instead.
- **Adding members or groups takes Return.** In the search dialog, Return adds what is
  ticked — from the search field as from a row. Space ticks a row.

### Dependency updates

- `@stefgo/react-ui-components` 4.12.1 → 4.13.0
