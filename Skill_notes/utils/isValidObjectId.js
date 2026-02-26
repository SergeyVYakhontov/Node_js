function isValidObjectId(str) {
  if (typeof str !== "string" || str.length !== 24) {
    return false;
  }

  return /^[0-9a-fA-F]{24}$/.test(str);
}

module.exports = { isValidObjectId };
