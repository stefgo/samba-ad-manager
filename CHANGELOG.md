## [1.2.1](https://github.com/stefgo/samba-ad-manager/compare/v1.2.0...v1.2.1) (2026-12-24)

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

### Bug Fixes

* **deps:** Raise the semver behind umzug to 7.8.6 (GHSA-rfgr-cjwv-66j6) ([740a353](https://github.com/stefgo/samba-ad-manager/commit/740a353a8e6f5f9fae4e40855c30f58104f05b51))
* Record every directory change and keep the password from unchecked hosts ([7f7fb34](https://github.com/stefgo/samba-ad-manager/commit/7f7fb34d4c5806d8e28ed408dc4865d450bcb872))
* Refuse to start on a config.yaml with a syntax error ([7b0d1a4](https://github.com/stefgo/samba-ad-manager/commit/7b0d1a420ab18f5c9c5f900d4cfd2f8d179abbdb))

## [1.2.0](https://github.com/stefgo/samba-ad-manager/compare/v1.1.0...v1.2.0) (2026-12-15)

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

### Features

* Add the picked objects on Return in the object picker ([7737c62](https://github.com/stefgo/samba-ad-manager/commit/7737c62dce15acc3dc0fa7f0689b2a38b18c75f1))

### Bug Fixes

* **deps:** update dependency @stefgo/react-ui-components to v4.13.0 ([a880288](https://github.com/stefgo/samba-ad-manager/commit/a880288789a625db1d731cb6d63c1df4f94101d2))

## [1.1.0](https://github.com/stefgo/samba-ad-manager/compare/v1.0.1...v1.1.0) (2026-12-13)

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

### Features

* **client:** Listen on one configured address ([6271d03](https://github.com/stefgo/samba-ad-manager/commit/6271d03430e9b0390f3750a0813de79b85c13677))

### Bug Fixes

* **deps:** lock file maintenance ([#12](https://github.com/stefgo/samba-ad-manager/issues/12)) ([10eaf16](https://github.com/stefgo/samba-ad-manager/commit/10eaf16b54feeb8b3873f508c978c3e8f383e550))
* **deps:** lock file maintenance ([#9](https://github.com/stefgo/samba-ad-manager/issues/9)) ([6be8626](https://github.com/stefgo/samba-ad-manager/commit/6be8626fe0537803fbeb5b6aeccd4a67cd0ef29f))
* **deps:** update dependency @fastify/static to v11 ([#11](https://github.com/stefgo/samba-ad-manager/issues/11)) ([4ed297b](https://github.com/stefgo/samba-ad-manager/commit/4ed297b6972d25d7eb9755b535e836ac9cbbf127))
* **deps:** update dependency @stefgo/react-ui-components to v4.12.1 ([#13](https://github.com/stefgo/samba-ad-manager/issues/13)) ([8175075](https://github.com/stefgo/samba-ad-manager/commit/8175075f9ba558408a80768632454fa7e9ed7453))
* **deps:** update node.js to v26 ([#7](https://github.com/stefgo/samba-ad-manager/issues/7)) ([5becfd8](https://github.com/stefgo/samba-ad-manager/commit/5becfd8bb715eca976aa5479416cc2f6fbf5c24d))
* **docker:** Ship libatomic with the agent and build on Debian 13 ([91baab7](https://github.com/stefgo/samba-ad-manager/commit/91baab74d8fa3afe4cb42ac4dc0039966138816b))

### Dependencies

* **deps:** bump minimatch from 11.0.9 to 11.0.13 ([#16](https://github.com/stefgo/samba-ad-manager/issues/16)) ([1497bcc](https://github.com/stefgo/samba-ad-manager/commit/1497bcc8287febc9109b6da7e8e6725569f34da8))

## [1.0.1](https://github.com/stefgo/samba-ad-manager/compare/v1.0.0...v1.0.1) (2026-11-14)

### Read the domain's status from elsewhere

`GET /api/v1/status` answers with what the dashboard shows -- the verdict (`healthy`,
`degraded`, `critical`, `unknown`) and every finding with the dashboard's text -- for Home
Assistant, a monitoring system or a script. Besides a session it takes a status token that
opens this route and nothing else: set `statusToken` in `config.yaml` or
`SADM_STATUS_TOKEN` (`_FILE`), at least 32 characters. Without one nothing changes. See
[Reading the status from elsewhere](https://stefgo.github.io/samba-ad-manager/health/#reading-the-status-from-elsewhere).

### Features

* **server:** Report the domain's status and findings at /api/v1/status ([6db717a](https://github.com/stefgo/samba-ad-manager/commit/6db717a83c72c7a2cdd9199e48ceebb369f9ffb4))

## 1.0.0 (2026-10-26)

### The first release

SADM gives an Active Directory that is run by Samba AD domain controllers one dashboard. One
server is told where the domain is and as whom to ask. It finds every domain controller in
the directory, measures each of them over the network and shows the domain as a whole.
Nothing has to be installed on a domain controller, and nothing has to be registered: a
domain controller that joins the domain is measured from the next minute on.

### Domain controller health

Every domain controller is measured once a minute: who it is and how it sees its domain,
which of its services answer, how its replication links are doing and how far its clock is
off. The dashboard lays the measurements next to each other and names what is wrong --
including what no single domain controller can see, such as two of them disagreeing about
who holds a FSMO role. *Measure now* takes a measurement at once, of one domain controller
on its page or of all of them above their list.

The dot next to a domain controller says whether it is there and whether all is well: green
for one that answers and has no finding, red for one that answers on none of its services,
yellow for one that answers and has a finding, grey while it has not been measured yet. How
serious a finding is says the badge beside it. In the list of domain controllers, whose
status column says how each is doing, the dot says only whether it answers: green or red,
grey until it has been measured.

A domain controller that is away is one finding, its own. The others cannot replicate from
it while it is gone, and that is not held against them: they keep their status.

The directory, DNS and Kerberos are asked a real question in their own protocol, not only
whether their port is open. A service that hangs keeps its port open, and that is noticed.

Each domain controller's DNS server is asked for every zone the directory holds. Where a zone
lists name servers that are no domain controllers -- secondaries that transfer the zone --
those are asked as well, and one that does not answer, or that has not picked up a change
for longer than the zone allows, is a finding. They are found in the zones' NS records; a
secondary no zone lists is named in `health.dnsServers`. The server needs port 53 open to
them.

A domain controller is found through the DNS records it registers for itself. Those are
checked against the list Samba registers them from: a domain controller that lacks some is
a finding, and so is a record that still names a domain controller the directory no longer
lists.

The server needs the network open to every domain controller (636, 53, 88, and 135, 389,
445, 464 and 3268) and an account in the directory; see `server/config.example.yaml` and the
Quick Start. Samba's self-signed certificates are trusted through one CA file, which adds to
the public CAs the server trusts anyway: a domain controller with a certificate from Let's Encrypt or another
public CA is accepted without it, next to those that need it. Where the name the directory gives a domain controller does not resolve from
the server, an address can be set for it on its page.

### Central URLs and certificates

Where applications reach the directory under a name of its own -- that of a virtual address,
in any domain --, that name goes into `directory.serviceUrls` (or `SADM_LDAP_SERVICE_URLS`),
as an `ldap://` and an `ldaps://` URL, one name for both or one each. The dashboard lists
them: whether each answers, which domain controller is behind it at the moment, and until
when its certificate holds -- over LDAPS, or after StartTLS for `ldap://`. One that does
not answer, or presents a certificate that is not good for its name, is a finding.

A domain controller's certificate may carry such a name instead of its own. That is what a
certificate from Let's Encrypt for a domain controller of a private realm looks like, and it
is accepted with its chain checked in full.

The certificate of every domain controller's LDAPS is read as well, and shown on its page. A
certificate that expires within 14 days is a warning, within 3 days an error; both are
settings under *Domain Health*. One from Let's Encrypt that is renewed on time never comes
that close.

### The agent

Some things nothing on the network answers for. An optional agent in a domain controller's
container reports them: which of Samba's services run -- replication and the topology
checker included, which listen on no port --, how the programs of its supervisor are doing,
how full the storage of the directory's database is, and which version of every group
policy its sysvol holds. Samba does not replicate the sysvol, so a domain controller whose
copy differs from what its directory describes is a finding.

The agent also runs Samba's database check, read-only and over every partition the domain
controller holds: once a day, and when *Check now* is chosen on the domain controller's
page. A check that stays away is a finding of its own.

Where the check counted errors, *Fix errors* has the agent fix them as `samba-tool dbcheck
--cross-ncs --fix --yes` does, in one transaction, and check again; the page then shows what
is left. This is off unless the domain controller allows it with `SADM_DBCHECK_ALLOW_FIX=true`
in its environment, and the server does not ask for it while `directory.readOnly` is set.
A fix that fails or leaves errors is tried again, twice and ten minutes apart unless set
otherwise under *Agent Requests*; the page says which attempt comes next and when.

After a replication problem was dealt with, *Replicate now* above a domain controller's
inbound links has its agent pull from every partner at once, instead of at Samba's next
round, and the links are measured again right after. A replication in which a link fails is
tried again in the same way, two minutes apart.

Who asked and how it went are recorded in the activity as one row: each attempt that is tried
again is a step of it, and only the outcome counts as a warning or an error -- or that none
arrived in time. Retries need the agent of this release in the domain controller's image; an
older one tries once.

The agent is published as the image `ghcr.io/stefgo/sadm-client`, which holds one directory
for a domain controller's image to copy. *Add Agent* on the domain controller's page asks
which side opens the connection: the agent registers with a token issued there, or it is
dialled by the server with a setup PIN from its log. The token is good once and for 30
minutes; until the agent has registered, the domain controller shows *Awaiting registration*
with *Generate New Token* for a token that was lost or has expired. *Re-register Agent*
replaces an agent that dials in -- one whose volume was lost, say -- and keeps what it
reported. Where the server dials an agent can be changed afterwards. It reads, and the server can ask it for four things only: to report, to
run the check, to replicate now and -- where the domain controller allowed it -- to fix what
the check found.
A domain controller without an agent is measured over the network as before.

### Directory management

Users, groups, computers and organizational units can be browsed and changed: create, edit,
rename, move and delete; set a password, enable, disable and unlock an account; add and
remove group members. The organizational units are shown as a tree with what lives in each.

A user or a computer is deleted together with what lives below its account -- the BitLocker
recovery keys or published printers of a machine, for instance -- and the question before
the deletion says how many objects that are. An organizational unit is deleted only when it
is empty.

Objects the directory cannot do without -- its built-in accounts and groups, a domain
controller's own account -- can be looked at and are not offered for deletion. Every change
is recorded in the activity with who made it.

What SADM may change is what its account in the directory may change. `directory.readOnly:
true` in the server's `config.yaml` lets the directory be looked at and not changed;
`directory.enabled: false` keeps it out of SADM altogether. Neither can be set from the
dashboard.

### DNS records

The DNS zones the directory holds are listed with their serial number and name servers, and
each zone with every record of every name in it. They are read and changed in the directory,
so it makes no difference whether Samba's own DNS server or BIND answers for the domain. A
zone's page also shows who answers for it and with which serial number.

Records of the types A, AAAA, CNAME, PTR, TXT, MX and SRV can be created, changed and
deleted. Every change raises the zone's serial number, so that a secondary name server
transfers the zone at its next refresh, and is recorded in the activity. The records a
domain controller registers for itself are marked and are not changed -- except that one
which still names a domain controller that is gone can be deleted. Zones themselves are not
created or deleted here.

To change records the server's account needs to write in the DNS partitions; members of
`DnsAdmins` may.

### Findings as events, and webhooks

What is wrong is reported by incident: everything wrong with one domain controller is one
incident, and what concerns the domain as a whole another. An incident is recorded in the
activity once a finding of it has lasted five minutes, again when another finding joins it or
a warning lasts as an error, and once more when all of it has been gone as long -- with how
long it lasted. A service that misses an answer, or a replication that fails once, shows on
the dashboard and goes no further. Until a finding is reported, the dashboard says under it
when it will be if it lasts. A problem that comes and goes is reported all the same, as one
finding. Both waits are settings, under *Findings*, and each kind of finding can have a wait
of its own.

Each of these events lists every finding of its incident with what it went through: since
when, the worst it was, how often it was gone and came back, and a short history in which
repeats are counted rather than listed. An incident that was over before it was reported can
be recorded too; it is off unless switched on under *Event Levels*.

The events can be sent on by a webhook, with a JSON body of your own that can list the
findings line by line; so can every change to the directory and a domain controller that
joins or leaves the domain. The thresholds for a
clock that is off, replication that is stale, a database check that is late and storage that
runs low are settings, under *Domain Health*, and so is how often the domain controllers are
measured.

In the activity list, the events of one finding or one operation are one row. Expanded, an
incident's row lists every finding of it -- how bad each got, when it was there, and whether
it was reported --, and the all-clear says how many were only seen and never reported. The
same event repeated one after the other -- a scheduled job that keeps failing -- is one row as
well, with how many times it happened, and expanded, when and how often.

### Features

* **activity:** Show repeated activity rows as one row with a count ([97a4d7f](https://github.com/stefgo/samba-ad-manager/commit/97a4d7f629b166d2b95eedeb3af37a8270e8b87d))
* **activity:** Show the findings of an incident in its row ([d957840](https://github.com/stefgo/samba-ad-manager/commit/d9578404b1ad0c55f6f3da21d8c404585ba1ccd4))
* Add an optional agent in the domain controller's container ([580b3de](https://github.com/stefgo/samba-ad-manager/commit/580b3decee37542a0731b7e5d863b1bbbc68c194))
* **agent:** Add an agent through one flow and manage it from the page header ([d90d5fb](https://github.com/stefgo/samba-ad-manager/commit/d90d5fb25f68f10f5eae1544381ccb1368f37536))
* **agent:** Fix what the database check finds, where the domain controller allows it ([001c3e8](https://github.com/stefgo/samba-ad-manager/commit/001c3e8fb1e0746d7e130236fab11c50244d7b8f))
* **agent:** Have a domain controller replicate from its partners on request ([296fb9a](https://github.com/stefgo/samba-ad-manager/commit/296fb9a071d42b1de2fd3970faa8a4c843829deb))
* **agent:** Have the agent try a fix or a replication again until it succeeds ([4921dfe](https://github.com/stefgo/samba-ad-manager/commit/4921dfeaf6bb1d18b65802b85d0ffad216ca6109))
* **dashboard:** Copy the domain's name and DN, and drop the monospace type ([8b854d3](https://github.com/stefgo/samba-ad-manager/commit/8b854d30f7aeee18235b1805b51f43948fdd87d8))
* **dbcheck:** Check every partition, not the domain's alone ([67a2c7d](https://github.com/stefgo/samba-ad-manager/commit/67a2c7d797ec7c54b3e46886c7d91b613273fe72))
* **directory:** Accept a central name in a domain controller's certificate ([34b3791](https://github.com/stefgo/samba-ad-manager/commit/34b3791b2c89dd4bfd5bd8b3b807d524965635ca))
* **directory:** Page through what lives in a container ([4daf2b2](https://github.com/stefgo/samba-ad-manager/commit/4daf2b23b3e32f32f19449e35d9cf40e212bb6f5))
* **dns:** Create, change and delete DNS records ([7ced2b9](https://github.com/stefgo/samba-ad-manager/commit/7ced2b96b5d376a2e4cc4ceacbc131aef89e9bb9))
* **dns:** Show a zone's state in the list as one short badge ([4de52dc](https://github.com/stefgo/samba-ad-manager/commit/4de52dc62027ccfcb11785613b87a3bb75bccac1))
* **dns:** Show the DNS zones the directory holds ([17c8ab0](https://github.com/stefgo/samba-ad-manager/commit/17c8ab04979b907a7cca2af4a200084ad743b2a8))
* **domain-controllers:** Show only reachability in the list's status dot ([b0d95a9](https://github.com/stefgo/samba-ad-manager/commit/b0d95a9e32d5b400264450649a6da27c55a83c38))
* **domaincontrollers:** Copy a domain controller's names, and drop the monospace type ([2f7fb8a](https://github.com/stefgo/samba-ad-manager/commit/2f7fb8aa82d11c0ed0153f94b31958ee1e7c6d8f))
* **domaincontrollers:** Show the FSMO badge without the number of roles ([f751ebb](https://github.com/stefgo/samba-ad-manager/commit/f751ebbe9ed54bdec17a6a41b242891a4fb52936))
* Draw the app icon as a forest of three domains ([f4dfbbd](https://github.com/stefgo/samba-ad-manager/commit/f4dfbbd9c4dfec57c6d5d25f7dab8d2bf936d722))
* **health:** Ask every name server of the domain for every zone ([4ea608e](https://github.com/stefgo/samba-ad-manager/commit/4ea608e3750283aa90645fedee29b25e039521e9))
* **health:** Check the DNS records the domain controllers register ([1a20045](https://github.com/stefgo/samba-ad-manager/commit/1a2004568191608c9fdec2d89e4ece9603eea49d))
* **health:** Measure every domain controller at once from the list ([7bcbb23](https://github.com/stefgo/samba-ad-manager/commit/7bcbb23ea2e0d9a93e7caa971f2745c9609039b9))
* **health:** Measure the central URLs and the certificates ([5227220](https://github.com/stefgo/samba-ad-manager/commit/522722067809587b3928ce38503bcaaf5e11adf5))
* **health:** Report a finding only once it has lasted, with waits set per kind ([a4d6c8f](https://github.com/stefgo/samba-ad-manager/commit/a4d6c8fb6919d474ef318a2f49b4692afb88a176))
* **health:** Report findings as one incident per domain controller ([abb4018](https://github.com/stefgo/samba-ad-manager/commit/abb40188a3e3e3512388a91417b4bea7bfbb8866))
* **health:** Show in a domain controller's dot whether it is there ([e0e7f98](https://github.com/stefgo/samba-ad-manager/commit/e0e7f9886d3f104d002f1d75ff77b17ea876b196))
* List the domain controllers first under Directory in the sidebar ([3b61e4a](https://github.com/stefgo/samba-ad-manager/commit/3b61e4aa9c338f3251309771822ddc7f11a51df5))
* Manage users, groups, computers and organizational units ([24983c0](https://github.com/stefgo/samba-ad-manager/commit/24983c0175f33ccc1b1ea2e17fc7765d37530fab))
* Measure and manage the domain from the server, without an agent ([5818465](https://github.com/stefgo/samba-ad-manager/commit/5818465a4c981e175195bfe8ffda592839d55389))
* Measure the health of every domain controller ([023d0b9](https://github.com/stefgo/samba-ad-manager/commit/023d0b9cc4e1817f228ebb7153d1173ad5fedb29))
* Read and change the directory through the agents ([f3963b0](https://github.com/stefgo/samba-ad-manager/commit/f3963b0df2787073f77b0c83ebd5722f43fda6e9))
* Report findings as events, with thresholds and documentation ([a6b697c](https://github.com/stefgo/samba-ad-manager/commit/a6b697ce250dbe8d729dd70641af5ccf1728c94f))
* Say when an agent has nothing to measure from ([c2951bf](https://github.com/stefgo/samba-ad-manager/commit/c2951bfc689257ba0e99d1011f43c0e777a7b131))
* **server:** Store the registration token on its domain controller ([e7b38c5](https://github.com/stefgo/samba-ad-manager/commit/e7b38c51c238ad8b938ce3c5277fbb1dfd203204))

### Bug Fixes

* **activity:** Wrap long messages instead of widening the table ([0f8a971](https://github.com/stefgo/samba-ad-manager/commit/0f8a971bb9e308943310e17e7782bcd91278ea6f))
* **agent:** Say a policy's sysvol state without a version it does not have ([6205998](https://github.com/stefgo/samba-ad-manager/commit/62059983affcb82fc65d94f8fc14fc9a39f369aa))
* **directory:** Delete a user or computer with what lives below its account ([f84a123](https://github.com/stefgo/samba-ad-manager/commit/f84a123775638038717f9d79cf9e1984401025d8))
* **directory:** Open an object from anywhere in its row ([3936b22](https://github.com/stefgo/samba-ad-manager/commit/3936b22910e5996a324b88d550c4bf51cea3d4fc))
* **directory:** Trust the public CAs next to the CA file, not instead of them ([c8cc1cd](https://github.com/stefgo/samba-ad-manager/commit/c8cc1cd9e92bbb49c1eaa1481ead747598ddcaca))
* **domain-controllers:** Set the DNS name in the list in the size of the other columns ([08c3104](https://github.com/stefgo/samba-ad-manager/commit/08c31045cff557143316e1ab3505962b9bca1aa3))
* **health:** Do not hold an unreachable partner against a domain controller ([9c638c6](https://github.com/stefgo/samba-ad-manager/commit/9c638c602bb250cef8d495004eeedc9878840d89))
* Update the UI library so wrapped table text sits 20px apart ([3309cc5](https://github.com/stefgo/samba-ad-manager/commit/3309cc5eba387d426e33631deaea0969b09ef59c))
* Update the UI library to 4.10.0 ([b638594](https://github.com/stefgo/samba-ad-manager/commit/b638594872fed6d77fb0b2326b87926a6efdf57c))
* Update the UI library to 4.12.0 ([fd3e9a3](https://github.com/stefgo/samba-ad-manager/commit/fd3e9a339c262de53af2d3f4295ec7d599ac5079))
