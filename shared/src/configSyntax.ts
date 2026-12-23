/** What is needed of a problem the yaml library reports in `Document.errors`. */
export interface YamlProblem {
    code: string;
    linePos?: readonly { line: number; col: number }[];
}

const EXPLANATIONS: Record<string, string> = {
    BAD_INDENT: "wrong indentation",
    DUPLICATE_KEY: "this key is there twice",
    MISSING_CHAR: "a character is missing, often a closing quote or bracket",
    TAB_AS_INDENT: "tab used as indentation, only spaces are allowed",
};

/**
 * Names the first syntax error of a config.yaml, or answers null for a file without one.
 *
 * `YAML.parseDocument` does not throw on a syntax error: it collects it and hands out what it
 * could still read. A tab before `allowed_networks` would leave that list empty, and with it
 * the restriction switched off, so whoever parses the file has to ask here.
 *
 * Only the place and the kind are named. The library's own message quotes the line, and the
 * lines of this file hold secrets.
 */
export function configSyntaxIssue(errors: readonly YamlProblem[]): string | null {
    if (errors.length === 0) return null;
    const [first] = errors;
    const at = first.linePos?.[0];
    const more = errors.length > 1 ? ` (and ${errors.length - 1} more)` : "";
    return `${at ? `line ${at.line}, column ${at.col}: ` : ""}${EXPLANATIONS[first.code] ?? first.code}${more}`;
}
