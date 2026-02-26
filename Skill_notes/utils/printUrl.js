// eslint-disable-next-line
const { magenta } = require("kleur");

function printUrl(req) {
  console.log(magenta(`Processing ${req.originalUrl}, method: ${req.method} ...`));
}

module.exports = { printUrl };
