const loginCodes = require("../enums/loginCodes");
const dbApi = require("../db_api");

async function loginViaOuterService(req) {
  const db = req.db;
  const serviceUser = req.user._json;

  const provider = req.user.provider;
  const { login: username, id: user_id, avatar_url, html_url } = serviceUser;

  const tryToFindUserRes = await dbApi.tryToFindUser_OuterService(db, username, user_id, provider);

  switch (tryToFindUserRes.resultCode) {
    case loginCodes.UserFound: {
      const user = tryToFindUserRes.user;
      const userId = user._id;
      const uiSessionId = req.sessionID;

      await dbApi.addSession(db, userId, uiSessionId);

      req.session.userId = userId;
      req.session.sessionId = uiSessionId;
      req.session.user = user;

      return { data: user };
    }
    case loginCodes.UserNotFound: {
      const addedUserRes = await dbApi.addUser_OuterService(db, username, user_id, provider, avatar_url, html_url);

      const user = addedUserRes.user;
      const userId = user._id;
      const uiSessionId = req.sessionID;

      await dbApi.addSession(db, userId, uiSessionId);
      await dbApi.createDemoNote(db, userId.toString());

      req.session.userId = userId;
      req.session.sessionId = uiSessionId;
      req.session.user = user;

      return { data: user };
    }
  }
}

module.exports = { loginViaOuterService };
