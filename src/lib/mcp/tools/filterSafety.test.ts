import { describe, expect, it } from "vitest";
import { sanitizeFilterTerm } from "./filterSafety";

describe("sanitizeFilterTerm", () => {
  it("removes PostgREST filter delimiters from user text", () => {
    expect(sanitizeFilterTerm('linear algebra%),id.neq.null,(x)')).toBe(
      "linear algebra id neq null x",
    );
  });

  it("removes wildcard operators while preserving ordinary search terms", () => {
    expect(sanitizeFilterTerm("C++ %_# exam")).toBe("C++ # exam");
  });

  it("bounds the normalized search text to 120 characters", () => {
    expect(sanitizeFilterTerm("a".repeat(130))).toHaveLength(120);
  });
});