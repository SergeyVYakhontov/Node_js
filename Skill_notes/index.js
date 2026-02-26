const { StatusCode } = require("status-code-enum");
const cookieParser = require("cookie-parser");
const http = require("http");
const nunjucks = require("nunjucks");
const cors = require("cors");
const express = require("express");
const passport = require("passport");
const GitHubStrategy = require("passport-github2").Strategy;
// eslint-disable-next-line
const { blue } = require("kleur");

const dbOpCodes = require("./enums/dbOpCodes");
const utils = require("./utils");

console.log(blue("Starting index.js..."));
require("dotenv").config();

const dbApi = require("./db_api");
const usersApi = require("./users_api");
const notesApi = require("./notes_api");

const app = express();
const httpServer = http.createServer(app);

app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use(express.urlencoded({ extended: false }));

app.use(cookieParser());
app.use(usersApi.session());
app.use(dbApi.connectToMongoDB);
app.set("view engine", "njk");

app.use(passport.initialize());
app.use(passport.session());

const webAppPort = process.env.WEB_APP_PORT || 443;

passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: `${process.env.WEB_APP_SERVER}:${webAppPort}/auth/github/callback`,
    },
    // eslint-disable-next-line
    function (accessToken, refreshToken, profile, done) {
      console.log("Profile from GitHub:", profile);

      return done(null, profile);
    },
  ),
);

passport.serializeUser(function (user, done) {
  done(null, user);
});

passport.deserializeUser(function (user, done) {
  done(null, user);
});

nunjucks.configure("views", {
  autoescape: true,
  express: app,
});

app.get("/", async (req, res) => {
  utils.printUrl(req);
  const redirectData = req.session.redirectData;

  if (redirectData) {
    const user = redirectData.user;

    if (user) {
      res.redirect("dashboard");
    } else {
      res.render("index", redirectData);
      delete req.session.redirectData;
    }

    return;
  }

  const userId = req.session.userId;

  if (userId) {
    res.redirect("dashboard");
  } else {
    res.render("index", {});
  }
});

app.get("/dashboard", async (req, res) => {
  utils.printUrl(req);

  const user = req.session.user;

  if (user) {
    res.render("dashboard", { user: user });
  } else {
    res.redirect("/");
  }
});

app.use(async (req, res, next) => {
  const db = req.db;
  const uiSessionId = req.session.sessionId;

  if (!uiSessionId) {
    next();
    return;
  }

  const userSession = await dbApi.userBySessionId(db, uiSessionId);

  if (userSession.code === dbOpCodes.ObjectNotFound) {
    return res.status(StatusCode.ClientErrorBadRequest).json(`Некорректный ID сессии: ${uiSessionId}`);
  }

  next();
});

app.use("/login", usersApi.login);
app.use("/signup", usersApi.signup);
app.use("/logout", usersApi.logout);

app.get("/auth/github", passport.authenticate("github", { scope: ["read:user"] }));

app.get("/auth/github/callback", passport.authenticate("github", { failureRedirect: "/" }), async function (req, res) {
  const { data: user } = await usersApi.loginViaOuterService(req);

  req.session.redirectData = {
    user: user,
    authError: undefined,
  };

  res.redirect("/dashboard");
});

app.use("/api/notes", notesApi.createNote);
app.use("/api/notes", notesApi.readNoteByID);
app.use("/api/notes", notesApi.readNotes);
app.use("/api/notes", notesApi.editNote);
app.use("/api/notes", notesApi.deleteNote);
app.use("/api/notes", notesApi.archiveNote);
app.use("/api/notes", notesApi.unarchiveNote);
app.use("/api/notes", notesApi.deleteAllArchived);
app.use("/api/notes", notesApi.notePdfUrl);

// eslint-disable-next-line
app.use((req, res, next) => {
  res.status(404).render("404", { page: `${req.originalUrl}` });
});

// eslint-disable-next-line
app.use((err, req, res, next) => {
  console.error(err);

  res.status(StatusCode.ClientErrorBadRequest).send(err.message);
});

// eslint-disable-next-line
const cleanup = async (event) => {
  await dbApi.closeMongoDBConnection();
  process.exit();
};

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);

const serverUrl = process.env.HTTP_SERVER_URL;
const serverPort = process.env.HTTP_SERVER_PORT || 3000;

httpServer.listen(serverPort, () => {
  console.log(blue(`Listening on ${serverUrl}:${serverPort}`));
});
