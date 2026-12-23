import { describe, expect, it } from "vitest";
import { configSyntaxIssue } from "./configSyntax.js";

describe("configSyntaxIssue", () => {
    it("has nothing to say about a file without errors", () => {
        expect(configSyntaxIssue([])).toBeNull();
    });

    it("names the place and the kind of the first error", () => {
        expect(configSyntaxIssue([{ code: "TAB_AS_INDENT", linePos: [{ line: 2, col: 1 }] }])).toBe(
            "line 2, column 1: tab used as indentation, only spaces are allowed",
        );
    });

    it("counts the others", () => {
        expect(
            configSyntaxIssue([{ code: "DUPLICATE_KEY", linePos: [{ line: 3, col: 1 }] }, { code: "BAD_INDENT" }]),
        ).toBe("line 3, column 1: this key is there twice (and 1 more)");
    });

    it("falls back to the code for an error it has no words for", () => {
        expect(configSyntaxIssue([{ code: "UNEXPECTED_TOKEN" }])).toBe("UNEXPECTED_TOKEN");
    });
});
