import { rootCertificates } from "node:tls";
import { serviceUrlHosts } from "@sadm/shared";
import { directoryConfig, readDirectoryCa } from "../config/AppConfig.js";
import { DcLdap } from "./DcLdap.js";

/** What of a domain controller says where it is reached. */
export interface DcLocation {
    id: string;
    dnsHostName: string | null;
    /** Set by an operator where the name in the directory does not resolve from here. */
    address: string | null;
}

/** Where a domain controller is reached, or null when the directory names no host for it and none was set. */
export const dcHost = (dc: DcLocation): string | null => dc.address || dc.dnsHostName || null;

/** What of `directory` decides whether the password may go to a domain controller. */
export interface BindPolicy {
    allowSelfSigned: boolean;
    allowUnverifiedAddresses: boolean;
}

/**
 * Whether the bind password may be sent to where a domain controller is reached. Its address
 * can be set by every login of the dashboard. With certificates checked that does no harm: the
 * host has to present the domain controller's own. With `allowSelfSigned` nothing about the
 * host is checked, and whoever set the address to a machine of theirs would be sent the
 * password -- so there only a host the directory named is bound to, unless config.yaml says
 * otherwise.
 */
export function mayBindTo(dc: Pick<DcLocation, "address" | "dnsHostName">, policy: BindPolicy): boolean {
    if (!policy.allowSelfSigned || policy.allowUnverifiedAddresses) return true;
    return !dc.address || dc.address.toLowerCase() === dc.dnsHostName?.toLowerCase();
}

/** Why it is not bound to, and what to do about it. */
export const UNVERIFIED_ADDRESS =
    "Its address was set by hand and its certificate is not checked (directory.allowSelfSigned), so the password is not sent there. " +
    "Name its CA in directory.caFile and switch allowSelfSigned off, or set directory.allowUnverifiedAddresses: true in config.yaml";

/**
 * The connections to the directory, one per domain controller, opened on demand and kept.
 *
 * All of them bind as the one account of `directory.bindDn` and check certificates against
 * the public CAs Node ships with and the one CA file: the domain has one administrator's
 * worth of trust in this server, not one per domain controller.
 */
export class DcConnections {
    private static bound = new Map<string, { key: string; ldap: DcLdap }>();
    private static seeds = new Map<string, DcLdap>();
    private static ca: { read: boolean; value: (string | Buffer)[] | undefined } = { read: false, value: undefined };

    /** Whether this server has been given an account in the directory. */
    static canBind(): boolean {
        return !!directoryConfig.bindDn && !!directoryConfig.password;
    }

    /** Whether it has been told where the directory is, and as whom to ask. */
    static isConfigured(): boolean {
        return directoryConfig.urls.length > 0 && this.canBind();
    }

    /**
     * The CAs a certificate is checked against: the CA file adds to the public ones Node
     * ships with, it does not replace them -- a domain controller with a certificate from a
     * public CA, Let's Encrypt say, has to pass next to those whose Samba CA is in the file.
     * Undefined leaves Node on the public ones alone.
     */
    static trustedCas(): (string | Buffer)[] | undefined {
        // Read once: a file that is missing fails every connection the same way, and says so there.
        if (!this.ca.read) {
            const file = readDirectoryCa();
            this.ca = { read: true, value: file ? [...rootCertificates, file] : undefined };
        }
        return this.ca.value;
    }

    private static open(url: string, servername: string | null, bind: boolean): DcLdap {
        return new DcLdap({
            url,
            servername,
            bind: bind && this.canBind() ? { dn: directoryConfig.bindDn!, password: directoryConfig.password! } : null,
            ca: this.trustedCas(),
            alsoAcceptedNames: serviceUrlHosts(directoryConfig.serviceUrls),
            allowSelfSigned: directoryConfig.allowSelfSigned,
            timeoutMs: directoryConfig.timeoutMs,
        });
    }

    /** The certificate name to check when the host connected to is an address set by hand. */
    private static servername(dc: DcLocation): string | null {
        return dc.address && dc.dnsHostName && dc.address !== dc.dnsHostName ? dc.dnsHostName : null;
    }

    /** Whether this domain controller may be sent the password (`mayBindTo`). */
    static mayBind(dc: DcLocation): boolean {
        return mayBindTo(dc, directoryConfig);
    }

    /** The kept, bound connection to a domain controller. Throws when it has no host, or one the password must not go to. */
    static for(dc: DcLocation): DcLdap {
        const host = dcHost(dc);
        if (!host) throw new Error("The directory names no host for this domain controller, and no address is set");
        if (!this.mayBind(dc)) throw new Error(UNVERIFIED_ADDRESS);
        const key = `${host}|${dc.dnsHostName ?? ""}`;
        const existing = this.bound.get(dc.id);
        if (existing?.key === key) return existing.ldap;
        // Its address changed: the old connection goes to a host it is no longer reached at.
        void existing?.ldap.reset();
        const ldap = this.open(`ldaps://${hostInUrl(host)}`, this.servername(dc), true);
        this.bound.set(dc.id, { key, ldap });
        return ldap;
    }

    /**
     * A connection of its own, not bound and not kept: for asking a domain controller what
     * it tells anyone, which is also the test whether its directory answers at all. The
     * caller closes it (`reset`).
     */
    static anonymous(dc: DcLocation): DcLdap {
        const host = dcHost(dc);
        if (!host) throw new Error("The directory names no host for this domain controller, and no address is set");
        return this.open(`ldaps://${hostInUrl(host)}`, this.servername(dc), false);
    }

    /** The kept, bound connection to one of `directory.urls`: where the domain is first asked who its domain controllers are. */
    static seed(url: string): DcLdap {
        let ldap = this.seeds.get(url);
        if (!ldap) {
            ldap = this.open(url, null, true);
            this.seeds.set(url, ldap);
        }
        return ldap;
    }

    /** Closes and forgets the connection to a domain controller that is gone. */
    static forget(dcId: string): void {
        void this.bound.get(dcId)?.ldap.reset();
        this.bound.delete(dcId);
    }
}

/** A host as a URL wants it: an IPv6 address in brackets. */
export function hostInUrl(host: string): string {
    return host.includes(":") ? `[${host}]` : host;
}
