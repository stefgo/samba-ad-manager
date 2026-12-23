import type { DirectoryChanged, DirectoryErrorCode } from "@sadm/shared";

/**
 * A refusal with its reason: why a question about the directory, or a change to it, got no
 * result. Anything else thrown on the way is a fault of this server, not an answer.
 */
export class DirectoryError extends Error {
    readonly code: DirectoryErrorCode;

    constructor(code: DirectoryErrorCode, message: string) {
        super(message);
        this.name = "DirectoryError";
        this.code = code;
    }
}

/**
 * How a change ended that did not simply go through: `made` -- it was made, and only what came
 * after failed; `partial` -- some of its steps were made; `unknown` -- it was sent, and no answer came.
 */
export type UnfinishedState = "made" | "partial" | "unknown";

/**
 * A change that is answered as a failure although the directory was changed, or may have been.
 * It carries what a finished change answers with, so it is recorded like one.
 */
export class UnfinishedChange<T extends DirectoryChanged = DirectoryChanged> extends DirectoryError {
    constructor(
        readonly state: UnfinishedState,
        readonly changed: T,
        code: DirectoryErrorCode,
        message: string,
        /** What the record of it says instead of what was asked for: how many members it got to, say. */
        readonly facts: Record<string, unknown> = {},
    ) {
        super(code, message);
        this.name = "UnfinishedChange";
    }
}

/** The HTTP status a refusal is answered with. */
export function directoryErrorStatus(err: DirectoryError): number {
    switch (err.code) {
        case "invalid":
            return 400;
        case "forbidden":
            return 403;
        case "not-found":
            return 404;
        case "conflict":
            return 409;
        case "unavailable":
            return 503;
        case "failed":
            return 502;
    }
}
