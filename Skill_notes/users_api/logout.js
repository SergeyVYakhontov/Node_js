const { StatusCode } = require("status-code-enum");
const express = require("express");

const constants = require("../constants");
const utils = require("../utils");
const dbApi = require("../db_api");

const router = express.Router();

router.get("/", async (req, res) => {
  utils.printUrl(req);

  req.session.destroy((error) => {
    if (error) {
      return res.status(StatusCode.ServerErrorInternal).json({ error: "Could not log out" });
    }

    const db = req.db;
    const uiSessionId = req.sessionID;

    if (db) {
      dbApi.deleteSession(db, uiSessionId).then(() => {
        res.clearCookie(constants.SessionIdCookie).redirect("/");
      });
    } else {
      res.clearCookie(constants.SessionIdCookie).redirect("/");
    }
  });
});

module.exports = router;
