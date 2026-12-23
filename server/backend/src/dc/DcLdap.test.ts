import { beforeEach, describe, expect, it, vi } from "vitest";

/** One directory behind every connection: what reaches it, and what goes wrong on the way. */
const net = vi.hoisted(() => ({
    opened: 0,
    log: [] as string[],
    /** Thrown by the next change, after it reached the directory. */
    failChange: null as unknown,
    /** Thrown by the next search. */
    failSearch: null as unknown,
}));

vi.mock("../core/logger.js", () => ({ logger: { debug: () => undefined } }));
vi.mock("ldapts", async (original) => {
    const take = (key: "failChange" | "failSearch") => {
        const err = net[key];
        net[key] = null;
        if (err) throw err;
    };
    class Client {
        isConnected = true;
        private readonly id = ++net.opened;
        async bind() {}
        async unbind() {
            this.isConnected = false;
        }
        async search() {
            net.log.push(`${this.id} search`);
            take("failSearch");
            return { searchEntries: [] };
        }
        async add(dn: string) {
            net.log.push(`${this.id} add ${dn}`);
            take("failChange");
        }
    }
    return { ...(await original<typeof import("ldapts")>()), Client };
});

import { DcLdap, OutcomeUnknownError } from "./DcLdap.js";

const connect = () =>
    new DcLdap({ url: "ldaps://dc1.sadm.test", bind: { dn: "sadm@sadm.test", password: "pw" }, allowSelfSigned: false, timeoutMs: 1000 });

beforeEach(() => {
    Object.assign(net, { opened: 0, failChange: null, failSearch: null });
    net.log.length = 0;
});

describe("a change", () => {
    it("is not sent twice when the connection breaks before the answer, and says that nobody knows", async () => {
        const ldap = connect();
        net.failChange = new Error("Connection closed before message response was received");
        await expect(ldap.add("CN=a", {})).rejects.toBeInstanceOf(OutcomeUnknownError);
        expect(net.log).toEqual(["1 search", "1 add CN=a"]);
    });

    it("says the same when the directory takes too long", async () => {
        net.failChange = new Error("AddRequest: Operation timed out");
        await expect(connect().add("CN=a", {})).rejects.toBeInstanceOf(OutcomeUnknownError);
    });

    it("goes out on a new connection when the kept one turns out to be gone", async () => {
        const ldap = connect();
        net.failSearch = Object.assign(new Error("read ECONNRESET"), { code: "ECONNRESET" });
        await ldap.add("CN=a", {});
        expect(net.log).toEqual(["1 search", "2 search", "2 add CN=a"]);
    });

    it("passes on what the directory answers", async () => {
        const refusal = Object.assign(new Error("exists"), { code: 68 });
        net.failChange = refusal;
        await expect(connect().add("CN=a", {})).rejects.toBe(refusal);
    });
});

describe("a read", () => {
    it("is tried once more on a new connection", async () => {
        net.failSearch = new Error("socket hang up");
        await expect(connect().search("DC=sadm,DC=test", { scope: "base" })).resolves.toEqual([]);
        expect(net.log).toEqual(["1 search", "2 search"]);
    });
});
