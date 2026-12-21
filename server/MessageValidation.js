
function validateMessage(message) {
  if (typeof message !== "string" || message.trim() === "") {
    return {
      valid: false,
      status: 400,
      error: "Please send a message."
    };
  }

  if (message.length > 500) {
    return {
      valid: false,
      status: 400,
      error: "Message must be 500 characters or fewer."
    };
  }

  return { valid: true };
}

module.exports = { validateMessage };
