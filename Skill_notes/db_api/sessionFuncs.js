// eslint-disable-next-line
const { yellow } = require("kleur");

const dbOpCodes = require("../enums/dbOpCodes");

async function addSessionUser(db, userId, sessionId) {
  try {
    const newSessionUser = {
      sessionId: sessionId,
      userId: userId,
    };

    const { insertedId } = await db.collection("session_user").insertOne(newSessionUser);

    console.log(yellow("New session_user created:"));
    console.log(newSessionUser);

    return { code: dbOpCodes.ObjectCreated, data: insertedId };
  } catch (error) {
    console.error("Error adding object:", error);

    throw new Error("Error adding object.", { cause: error });
  }
}

async function addSession(db, userId, uiSessionId) {
  try {
    const newSession = {
      uiSessionId: uiSessionId,
      isActive: true,
      createdAt: new Date(),
    };

    const { insertedId } = await db.collection("session").insertOne(newSession);
    const { data } = await addSessionUser(db, userId, insertedId);

    console.log(yellow(`New session added: ${uiSessionId}`));
    return { code: dbOpCodes.ObjectCreated, data: data };
  } catch (error) {
    console.error("Error adding object:", error);

    throw new Error("Error adding object.", { cause: error });
  }
}

async function deleteSession(db, uiSessionId) {
  try {
    const obj = await db.collection("session").findOneAndUpdate(
      { uiSessionId: uiSessionId, isActive: true },
      {
        $set: {
          isActive: false,
          deletedAt: new Date(),
        },
      },
    );

    if (obj) {
      console.log(yellow(`Session ${uiSessionId} deleted`));
      return { code: dbOpCodes.ObjectCreated, data: obj };
    } else {
      console.log(yellow(`Session ${uiSessionId} not found`));
      return { code: dbOpCodes.ObjectNotFound };
    }
  } catch (error) {
    console.error("Error updating object:", error);

    throw new Error("Error updating object.", { cause: error });
  }
}

async function userBySessionId(db, uiSessionId) {
  try {
    const sessionObj = await db.collection("session").findOne({
      uiSessionId: uiSessionId,
      isActive: true,
    });

    if (!sessionObj) {
      console.log(yellow(`Session ${uiSessionId} not found`));
      return { code: dbOpCodes.ObjectNotFound };
    }

    const sessionUserObjs = await db.collection("session_user").find({ sessionId: sessionObj._id }).toArray();

    if (sessionUserObjs.length === 1) {
      const sessionUser = sessionUserObjs[0];

      console.log(yellow(`Session_user ${uiSessionId} found`));
      return { code: dbOpCodes.ObjectFetched, data: sessionUser };
    } else {
      console.log(yellow(`Session_user ${uiSessionId} not found`));
      return { code: dbOpCodes.ObjectNotFound };
    }
  } catch (error) {
    console.error("Error fetching object:", error);

    throw new Error("Error fetching object.", { cause: error });
  }
}

async function checkIfSessionExists(db, uiSessionId) {
  try {
    const sessionObj = await db.collection("session").findOne({
      uiSessionId: uiSessionId,
      isActive: true,
    });

    return !!sessionObj;
  } catch (error) {
    console.error("Error fetching object:", error);

    throw new Error("Error fetching object.", { cause: error });
  }
}

module.exports = {
  addSession,
  deleteSession,
  userBySessionId,
  checkIfSessionExists,
};
