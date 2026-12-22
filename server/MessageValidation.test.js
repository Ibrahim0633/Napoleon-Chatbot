const test = require("node:test");
const assert = require("node:assert/strict");
const { validateMessage } = require("./MessageValidation");

for (const [length, expected] of [[499, true], [500, true], [501, false]]) {
  test(`validates a message of ${length} characters`, () => {
    assert.equal(validateMessage("a".repeat(length)).valid, expected);
  });
}

test("rejects empty and nonstring messages", () => {
  for (const message of ["", "   ", null, 42]) {
    const result = validateMessage(message);
    assert.equal(result.valid, false);
    assert.equal(result.status, 400);
  }
});
