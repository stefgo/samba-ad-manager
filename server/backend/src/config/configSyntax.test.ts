import YAML from "yaml";
import { describe, expect, it } from "vitest";
import { configSyntaxIssue } from "@sadm/shared";

/** What the yaml library really reports, so that a new version of it cannot make the check blind. */
describe("a config.yaml with a syntax error", () => {
    const issue = (text: string) => configSyntaxIssue(YAML.parseDocument(text).errors);

    it("is refused for a tab used as indentation", () => {
        expect(issue("security:\n\tallowed_networks: [10.0.0.0/8]\n")).toContain("line 2");
    });

    it("is refused for a quote that is never closed, without quoting the line", () => {
        const text = 'jwtSecret: "topsecret\nsecretKey: other\n';
        expect(issue(text)).not.toBeNull();
        expect(issue(text)).not.toContain("topsecret");
    });

    it("is refused for a block that is there twice", () => {
        expect(issue("security:\n  hsts: true\nsecurity:\n  hsts: false\n")).toContain("twice");
    });

    it("is accepted when it is empty, or only comments", () => {
        expect(issue("")).toBeNull();
        expect(issue("# nothing here\n")).toBeNull();
    });
});
