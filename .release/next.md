<!--
The hand-written part of the next release: what is new, why it matters, and
what an upgrade needs. It is placed above the list of commits in the GitHub
release and in CHANGELOG.md.

Write below this comment. Use "###" for headings -- "##" is the level of the
version itself. A release with nothing written here is refused. A beta from
dev keeps the text; the stable release from main empties this file again.

Nothing inside an HTML comment is published.
-->

### Every change to the directory is in the activity history

Some changes were made and left no entry, because a later step failed and the whole was
reported as an error: the first members added to a group when a later one did not exist, a new
password when the account may not write the logon flag, a new object that could not be read back.
They are recorded now, and the message says what was already done. Members are all looked up
before the first one is changed.

When the connection breaks before the domain controller answers, SADM no longer sends the change
again. It says that the outcome is unknown and records that. The pages read the directory again
after a failure too, so they show what is really there. Webhooks for changes to the directory
can now arrive as a warning.

### With `allowSelfSigned`, the password no longer goes to an address set in the dashboard

With certificates unchecked, every login of the dashboard could set a domain controller's address
to a machine of its own and was sent the password SADM uses for the directory.

**Before the upgrade**, check whether you use `allowSelfSigned: true` (or
`SADM_LDAP_ALLOW_SELF_SIGNED=true`) *and* have set the address of a domain controller by hand.
SADM no longer logs in there: the domain controller is measured in part only, and if all of them
are set by hand, the pages of the directory stay empty. The better way out is a file with the CA of
every domain controller in `directory.caFile`, with `allowSelfSigned` switched off. To keep it as
it was, set `directory.allowUnverifiedAddresses: true` in `config.yaml`.

If somebody you do not trust had a login, change the password of that account.

### `compose.yaml` names the published image

It named an image that does not exist. It is `ghcr.io/stefgo/sadm-server:latest` now.

### A config.yaml with a syntax error stops the start

The server and the agent now refuse to start when `config.yaml` has a syntax error, and the log names the line. Until now
the part that could still be read was used and the rest fell away without a word -- a tab in
the wrong place was enough to switch off a restriction such as `readOnly`.

**Before the upgrade**, look for keys that are there twice, tabs used as indentation and quotes
that are never closed: such a file kept working so far and does not any more.

### Dependency updates

- `semver` 7.5.4 → 7.8.6
