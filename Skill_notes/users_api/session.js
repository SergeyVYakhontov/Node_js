const { StatusCode } = require("status-code-enum");
const ms = require("ms");
const expressSession = require("express-session");
// eslint-disable-next-line
const { white } = require("kleur");

const constants = require("../constants");
const { generateId } = require("../utils");

function session() {
  return expressSession({
    key: constants.SessionIdCookie,
    secret: process.env.SESSION_SECRET,
    genid: function () {
      const id = generateId();
      console.log(white(`New session id generated: ${id}`));
      return id;
    },
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: ms("1h"),
      secure: false,
    },
  });
}

function requireAuth(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }

  res.status(StatusCode.ClientErrorUnauthorized).json({ error: "Unauthorized" });
}

module.exports = { session, requireAuth };
