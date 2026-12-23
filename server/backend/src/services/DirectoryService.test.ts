import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Change, Entry } from "ldapts";

/** A directory of a few objects, and which changes it refuses or leaves unanswered. */
const world = vi.hoisted(() => ({
    entries: new Map<string, Record<string, unknown>>(),
    applied: [] as string[],
    /** Asked before every change; what it returns is thrown. */
    refuse: (_change: string): unknown => null,
    /** Whether an entry just added can be read. */
    readable: true,
    recorded: [] as Record<string, unknown>[],
    mayBind: true,
}));

vi.mock("../config/AppConfig.js", () => ({ directoryConfig: { enabled: true, readOnly: false, bindDn: "sadm@sadm.test" } }));
vi.mock("../core/logger.js", () => ({ logger: { debug: () => undefined } }));
vi.mock("../repositories/DomainControllerRepository.js", () => ({
    DomainControllerRepository: { findAll: () => [{ id: "dc", name: "DC1", dns_host_name: "dc1.sadm.test", address: "192.0.2.1" }] },
}));
vi.mock("./DcHealthService.js", () => ({ DcHealthService: { get: () => ({ services: [{ port: 636, ok: true }] }) } }));
vi.mock("./ActivityService.js", () => ({ ActivityService: { record: (event: Record<string, unknown>) => world.recorded.push(event) } }));
vi.mock("../dc/DcConnections.js", () => {
    const change = (text: string) => {
        const err = world.refuse(text);
        if (err) throw err;
        world.applied.push(text);
    };
    const ldap = {
        url: "ldaps://dc1.sadm.test",
        read: async (dn: string) => {
            if (dn === "") return { dn: "", defaultNamingContext: "DC=sadm,DC=test" };
            return world.entries.get(dn.toLowerCase()) ?? null;
        },
        search: async () => [],
        add: async (dn: string) => {
            change(`add ${dn}`);
            if (world.readable) world.entries.set(dn.toLowerCase(), { dn, objectGUID: Buffer.alloc(16, 9), objectClass: ["user"] });
        },
        modify: async (dn: string, changes: Change[]) => {
            for (const { operation, modification } of changes) change(`${operation} ${modification.type} ${dn} ${modification.type === "member" ? modification.values[0] : ""}`.trim());
        },
    };
    return { DcConnections: { isConfigured: () => true, mayBind: () => world.mayBind, for: () => ldap } };
});

import { guidDn } from "@sadm/shared";
import { OutcomeUnknownError } from "../dc/DcLdap.js";
import { DirectoryService } from "./DirectoryService.js";

const ACTOR = { username: "admin" };
const guid = (n: number) => `0000000${n}-0000-0000-0000-000000000000`;
const put = (n: number, name: string, type: string) =>
    world.entries.set(guidDn(guid(n)).toLowerCase(), {
        dn: `CN=${name},DC=sadm,DC=test`,
        objectGUID: Buffer.alloc(16, n),
        objectClass: ["top", type],
        sAMAccountName: name,
    } satisfies Entry);
const ldapError = (code: number, text: string) => Object.assign(new Error(text), { code });

beforeEach(() => {
    world.entries.clear();
    world.applied.length = 0;
    world.recorded.length = 0;
    Object.assign(world, { refuse: () => null, readable: true, mayBind: true });
    put(1, "staff", "group");
    put(2, "jane", "user");
    put(3, "john", "user");
    put(4, "joe", "user");
    world.entries.set("ou=staff,dc=sadm,dc=test", { dn: "OU=Staff,DC=sadm,DC=test", objectClass: ["organizationalUnit"] });
});

const addMembers = (...members: number[]) =>
    DirectoryService.change(ACTOR, "directory.members_added", (d) => d.addMembers({ guid: guid(1), members: members.map(guid) }), { members: members.length });

describe("changing the members of a group", () => {
    it("changes nothing when one of them does not exist", async () => {
        await expect(addMembers(2, 8)).rejects.toMatchObject({ code: "not-found" });
        expect(world.applied).toEqual([]);
        expect(world.recorded).toEqual([]);
    });

    it("records those that went through when a later one is refused, and names them", async () => {
        world.refuse = (change) => (change.includes("john") ? ldapError(50, "denied") : null);
        await expect(addMembers(2, 3, 4)).rejects.toMatchObject({ code: "forbidden", message: expect.stringMatching(/Already added: jane$/) });
        expect(world.recorded).toMatchObject([
            { kind: "directory.members_added", level: "warning", data: { actor: "admin", name: "staff", members: 1, incomplete: "partial" } },
        ]);
    });

    it("records the one nobody knows about as well", async () => {
        world.refuse = () => new OutcomeUnknownError(new Error("timed out"));
        await expect(addMembers(2, 3)).rejects.toMatchObject({ code: "unavailable", message: expect.stringMatching(/not known whether/) });
        expect(world.recorded).toMatchObject([{ level: "warning", data: { members: 1, incomplete: "unknown" } }]);
    });

    it("leaves no record of a change that was refused altogether, and an ordinary one of one that went through", async () => {
        world.refuse = () => ldapError(50, "denied");
        await expect(addMembers(2)).rejects.toMatchObject({ code: "forbidden" });
        expect(world.recorded).toEqual([]);
        // A member already: no failure of the others.
        world.refuse = (change) => (change.includes("jane") ? ldapError(68, "exists") : null);
        await addMembers(2, 3);
        expect(world.recorded).toMatchObject([{ level: "info", data: { members: 2 } }]);
    });
});

describe("setting a password", () => {
    const set = () =>
        DirectoryService.change(
            ACTOR,
            "directory.password_set",
            (d) => d.setPassword({ guid: guid(2), password: "S3cret-value", mustChangePassword: true }),
            { mustChangePassword: true },
        );

    it("is recorded when only the logon flag was refused, without the password in it", async () => {
        world.refuse = (change) => (change.includes("pwdLastSet") ? ldapError(50, "denied") : null);
        await expect(set()).rejects.toMatchObject({ code: "forbidden", message: expect.stringMatching(/^The password was set, but not/) });
        expect(world.recorded).toMatchObject([{ kind: "directory.password_set", level: "warning", data: { incomplete: "partial", mustChangePassword: null } }]);
        expect(JSON.stringify(world.recorded)).not.toContain("S3cret-value");
    });

    it("leaves no record when the password itself was refused", async () => {
        world.refuse = () => ldapError(19, "too short");
        await expect(set()).rejects.toMatchObject({ code: "invalid" });
        expect(world.recorded).toEqual([]);
    });
});

describe("creating an object", () => {
    const create = () =>
        DirectoryService.change(ACTOR, "directory.group_created", (d) => d.createGroup({ parentDn: "OU=Staff,DC=sadm,DC=test", name: "sales" }));

    it("is recorded when the object cannot be read back", async () => {
        world.readable = false;
        await expect(create()).rejects.toMatchObject({ code: "failed", message: expect.stringMatching(/^sales was created/) });
        expect(world.recorded).toMatchObject([{ level: "info", subject: { dn: "CN=sales,OU=Staff,DC=sadm,DC=test", name: "sales" }, data: { type: "group" } }]);
    });

    it("is recorded when no answer came", async () => {
        world.refuse = () => new OutcomeUnknownError(new Error("closed"));
        await expect(create()).rejects.toMatchObject({ code: "unavailable" });
        expect(world.recorded).toMatchObject([{ level: "warning", data: { name: "sales", incomplete: "unknown" } }]);
    });
});

describe("a domain controller the password must not go to", () => {
    it("is not used to read or change the directory", () => {
        world.mayBind = false;
        expect(DirectoryService.status()).toMatchObject({ available: false, reason: "unreachable" });
    });
});
