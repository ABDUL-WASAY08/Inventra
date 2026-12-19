import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeEmail,
  isEmail,
  requireString,
  parseQuantity,
  parseDelta,
  escapeRegex,
} from "./validate.js";
import { ApiError } from "./apiError.js";

test("normalizeEmail trims and lowercases", () => {
  assert.equal(normalizeEmail("  Admin@EXAMPLE.com "), "admin@example.com");
});

test("isEmail accepts valid and rejects invalid", () => {
  assert.equal(isEmail("a@b.com"), true);
  assert.equal(isEmail("bad"), false);
});

test("requireString returns trimmed value", () => {
  assert.equal(requireString("  hello  ", "name", { min: 1, max: 10 }), "hello");
});

test("requireString throws ApiError on bad input", () => {
  assert.throws(
    () => requireString("", "name", { min: 1, max: 10 }),
    (err) => err instanceof ApiError && err.statusCode === 400
  );
});

test("parseQuantity accepts non-negative integers only", () => {
  assert.equal(parseQuantity(0), 0);
  assert.equal(parseQuantity("5"), 5);
  assert.throws(() => parseQuantity(-1), ApiError);
  assert.throws(() => parseQuantity(1.2), ApiError);
});

test("parseDelta accepts non-zero integers and rejects invalid", () => {
  assert.equal(parseDelta(-3), -3);
  assert.throws(() => parseDelta(0), ApiError);
  assert.throws(() => parseDelta(1.5), ApiError);
});

test("escapeRegex escapes regex special chars", () => {
  assert.equal(escapeRegex("a+b?"), "a\\+b\\?");
});
