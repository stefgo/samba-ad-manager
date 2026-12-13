<!--
The hand-written part of the next release: what is new, why it matters, and
what an upgrade needs. It is placed above the list of commits in the GitHub
release and in CHANGELOG.md.

Write below this comment. Use "###" for headings -- "##" is the level of the
version itself. A release with nothing written here is refused. A beta from
dev keeps the text; the stable release from main empties this file again.

Nothing inside an HTML comment is published.
-->

### Bind the agent to one address

An agent can now listen on one IP address of its domain controller instead of every
interface -- for a domain controller that Samba serves on one interface only. Set
`listenHost` in the agent's `config.yaml`, or `SADM_CLIENT_HOST`, to an IPv4 or IPv6 address;
the variable wins over the file, as `SADM_CLIENT_PORT` does for the port. Without it nothing
changes. A server that dials the agent has to name that address.

### Dependency updates

- Locked dependencies refreshed to the newest versions their ranges allow
- `dotenv` 17.4.2 → 18.0.10
- `@fastify/static` 10.1.12 → 11.0.0
- `node` image 22 → 26
- `@stefgo/react-ui-components` 4.12.0 → 4.12.1

The images are now built on Debian 13 (trixie). Node 26 needs `libatomic`, which the agent
brings along: nothing has to be installed in a domain controller's image. An image that runs
the agent's `bin/node` directly has to start it through `bin/sadm-client` instead.
