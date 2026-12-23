import { beforeEach, describe, expect, it, vi } from "vitest";

const config = vi.hoisted(() => ({
    directoryConfig: {
        urls: ["ldaps://dc1.sadm.test"],
        serviceUrls: [],
        bindDn: "sadm@sadm.test",
        password: "pw",
        allowSelfSigned: true,
        allowUnverifiedAddresses: false,
        timeoutMs: 1000,
    },
}));
vi.mock("../config/AppConfig.js", () => ({ ...config, readDirectoryCa: () => undefined }));
vi.mock("../core/logger.js", () => ({ logger: { debug: () => undefined } }));

import { DcConnections, mayBindTo } from "./DcConnections.js";

const own = { address: null, dnsHostName: "dc1.sadm.test" };
const byHand = { address: "192.0.2.66", dnsHostName: "dc1.sadm.test" };

beforeEach(() => Object.assign(config.directoryConfig, { allowSelfSigned: true, allowUnverifiedAddresses: false }));

describe("mayBindTo", () => {
    const unchecked = { allowSelfSigned: true, allowUnverifiedAddresses: false };

    it("does not send the password to an address set by hand while no certificate is checked", () => {
        expect(mayBindTo(byHand, unchecked)).toBe(false);
        expect(mayBindTo({ ...byHand, dnsHostName: null }, unchecked)).toBe(false);
    });

    it("sends it to the host the directory names, also when somebody typed that name", () => {
        expect(mayBindTo(own, unchecked)).toBe(true);
        expect(mayBindTo({ ...own, address: "DC1.sadm.test" }, unchecked)).toBe(true);
    });

    it("sends it to any address when certificates are checked, or config.yaml allows it", () => {
        expect(mayBindTo(byHand, { allowSelfSigned: false, allowUnverifiedAddresses: false })).toBe(true);
        expect(mayBindTo(byHand, { allowSelfSigned: true, allowUnverifiedAddresses: true })).toBe(true);
    });
});

describe("DcConnections.for", () => {
    it("opens no bound connection to such an address, and an anonymous one all the same", () => {
        expect(() => DcConnections.for({ id: "1", ...byHand })).toThrow(/allowUnverifiedAddresses/);
        expect(DcConnections.anonymous({ id: "1", ...byHand }).url).toBe("ldaps://192.0.2.66");
        expect(DcConnections.for({ id: "1", ...own }).url).toBe("ldaps://dc1.sadm.test");
        // An address set later does not get the connection that was open before.
        expect(() => DcConnections.for({ id: "1", ...byHand })).toThrow(/set by hand/);
    });
});
