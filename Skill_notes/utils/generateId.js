const { nanoid } = require("nanoid");
const constants = require("../constants");

function generateId() {
  return nanoid(constants.IdLength);
}

module.exports = { generateId };
