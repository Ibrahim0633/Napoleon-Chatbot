
const { validateMessage } = require("./messageValidation");

function testMessageLength() {
  const tests = [
    { length: 499, expected: true },
    { length: 500, expected: true },
    { length: 501, expected: false }
  ];

  tests.forEach(({ length, expected }) => {
    const message = "a".repeat(length);
    const result = validateMessage(message);

    console.log(
      `${length} characters: ${
        result.valid === expected ? "PASS" : "FAIL"
      }`
    );
  });
}

testMessageLength();
