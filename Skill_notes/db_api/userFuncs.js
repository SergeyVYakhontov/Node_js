// eslint-disable-next-line
const { yellow } = require("kleur");

const loginCodes = require("../enums/loginCodes");
const dbOpCodes = require("../enums/dbOpCodes");
const { computeHash } = require("../utils");

async function createUser(db, username, password) {
  try {
    const hashedPswd = computeHash(password);

    let newUser = {
      username: username,
      password: hashedPswd,
      createdAt: new Date(),
    };

    const { insertedId } = await db.collection("user").insertOne(newUser);

    newUser = {
      ...newUser,
      _id: insertedId,
    };

    console.log(yellow("New user created:"));
    console.log(newUser);

    return { code: dbOpCodes.ObjectCreated, data: newUser };
  } catch (error) {
    console.error("Error adding object:", error);

    throw new Error("Error adding object.", { cause: error });
  }
}

async function createUser_OuterService(db, username, user_id, provider, avatar_url, html_url) {
  try {
    let newUser = {
      username: username,
      user_id: user_id,
      provider: provider,
      avatar_url: avatar_url,
      html_url: html_url,
      createdAt: new Date(),
    };

    const { insertedId } = await db.collection("user").insertOne(newUser);

    newUser = {
      ...newUser,
      _id: insertedId,
    };

    console.log(yellow("New user created:"));
    console.log(newUser);

    return { code: dbOpCodes.ObjectCreated, data: newUser };
  } catch (error) {
    console.error("Error adding object:", error);

    throw new Error("Error adding object.", { cause: error });
  }
}

async function findUserByName(db, username) {
  try {
    const userObj = await db.collection("user").findOne({ username: username, provider: null });

    if (!userObj) {
      console.log(yellow(`No user found: ${username}`));
      return { code: dbOpCodes.ObjectNotFound };
    } else {
      console.log(yellow(`User found: ${username}`));
      return { code: dbOpCodes.ObjectFetched, data: userObj };
    }
  } catch (error) {
    console.error("Error finding object:", error);

    throw new Error("Error finding object.", { cause: error });
  }
}

async function findUser_OuterService(db, username, user_id, provider) {
  try {
    const userObj = await db.collection("user").findOne({
      username: username,
      user_id: user_id,
      provider: provider,
    });

    if (!userObj) {
      console.log(yellow(`No user found: ${username}`));
      return { code: dbOpCodes.ObjectNotFound };
    } else {
      console.log(yellow(`User found: ${username}`));
      return { code: dbOpCodes.ObjectFetched, data: userObj };
    }
  } catch (error) {
    console.error("Error finding object:", error);

    throw new Error("Error finding object.", { cause: error });
  }
}

async function tryToFindUser(db, username, password) {
  const { code, data: userFound } = await findUserByName(db, username);

  if (code === dbOpCodes.ObjectNotFound) {
    return {
      resultCode: loginCodes.UserNotFound,
      user: undefined,
    };
  }

  const hashedPswd = computeHash(password);

  console.log(yellow("UserFound"));
  console.log(userFound);

  console.log(yellow("HashedPswd"));
  console.log(hashedPswd);

  if (userFound.password === hashedPswd) {
    return { resultCode: loginCodes.UserFound, user: userFound };
  } else {
    return { resultCode: loginCodes.PswdIncorrect };
  }
}

async function tryToFindUser_OuterService(db, username, user_id, provider) {
  const { code, data: userFound } = await findUser_OuterService(db, username, user_id, provider);

  if (code === dbOpCodes.ObjectNotFound) {
    return {
      resultCode: loginCodes.UserNotFound,
      user: undefined,
    };
  }

  console.log(yellow("UserFound"));
  console.log(userFound);

  return { resultCode: loginCodes.UserFound, user: userFound };
}

async function tryToAddUser(db, username, password) {
  const { code, data: userFound } = await findUserByName(db, username);

  if (code === dbOpCodes.ObjectFetched) {
    return { resultCode: loginCodes.UserFound, user: userFound };
  }

  const { data: newUser } = await createUser(db, username, password);

  return {
    resultCode: loginCodes.UserCreated,
    user: newUser,
  };
}

async function addUser_OuterService(db, username, user_id, provider, avatar_url, html_url) {
  const { data: newUser } = await createUser_OuterService(db, username, user_id, provider, avatar_url, html_url);

  return {
    resultCode: loginCodes.UserCreated,
    user: newUser,
  };
}

module.exports = {
  tryToFindUser,
  tryToAddUser,
  tryToFindUser_OuterService,
  addUser_OuterService,
};
