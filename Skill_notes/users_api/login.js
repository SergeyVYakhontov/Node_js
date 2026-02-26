const express = require("express");

const loginCodes = require("../enums/loginCodes");
const utils = require("../utils");
const dbApi = require("../db_api");

const router = express.Router();

router.post("/", async (req, res) => {
  utils.printUrl(req);

  const db = req.db;
  const { username, password } = req.body;

  const tryToFindUserRes = await dbApi.tryToFindUser(db, username, password);

  switch (tryToFindUserRes.resultCode) {
    case loginCodes.UserFound: {
      const user = tryToFindUserRes.user;
      const userId = user._id;
      const uiSessionId = req.sessionID;

      await dbApi.addSession(db, userId, uiSessionId);

      req.session.userId = userId;
      req.session.sessionId = uiSessionId;
      req.session.user = user;

      req.session.redirectData = {
        user: tryToFindUserRes.user,
        authError: undefined,
      };

      res.redirect("/");
      break;
    }
    case loginCodes.UserNotFound: {
      req.session.redirectData = {
        user: undefined,
        authError: `Пользователь '${username}' не найден.`,
      };

      res.redirect("/");
      break;
    }
    case loginCodes.PswdIncorrect: {
      req.session.redirectData = {
        user: tryToFindUserRes.user,
        authError: `Пароль пользователя '${username}' неверный.`,
      };

      res.redirect("/");
      break;
    }
  }
});

module.exports = router;
