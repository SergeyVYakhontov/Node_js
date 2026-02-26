const express = require("express");

const loginCodes = require("../enums/loginCodes");
const utils = require("../utils");
const dbApi = require("../db_api");

const router = express.Router();

router.post("/", async (req, res) => {
  utils.printUrl(req);

  const db = req.db;
  const { username, password } = req.body;

  const tryToAddUserRes = await dbApi.tryToAddUser(db, username, password);

  switch (tryToAddUserRes.resultCode) {
    case loginCodes.UserFound: {
      req.session.redirectData = {
        user: undefined,
        authError: `Пользователь '${username}' уже зарегистрирован.`,
      };

      res.redirect("/");
      break;
    }
    case loginCodes.UserCreated: {
      const user = tryToAddUserRes.user;
      const userId = user._id;
      const uiSessionId = req.sessionID;

      await dbApi.addSession(db, userId, uiSessionId);
      await dbApi.createDemoNote(db, userId.toString());

      req.session.userId = userId;
      req.session.sessionId = uiSessionId;
      req.session.user = user;

      req.session.redirectData = {
        user: tryToAddUserRes.user,
        authError: undefined,
      };

      res.redirect("/");
      break;
    }
  }
});

module.exports = router;
