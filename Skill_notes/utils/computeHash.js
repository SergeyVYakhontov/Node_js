const crypto = require("crypto");
const constants = require("../constants");

function computeHash(strValue) {
  const hashValueComputed = crypto.createHash(constants.HashAlgo);
  const hashValueCompAsString = hashValueComputed.update(strValue).digest("hex");

  return hashValueCompAsString;
}

module.exports = { computeHash };
