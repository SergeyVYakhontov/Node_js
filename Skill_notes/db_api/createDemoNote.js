const fs = require("fs");
const noteFuncs = require("./noteFuncs");

async function createDemoNote(db, userId) {
  const title = "Demo";
  const text = fs.readFileSync("./resources/markdownDemo.txt", "utf8");

  await noteFuncs.createNote(db, userId, title, text);
}

module.exports = { createDemoNote };
