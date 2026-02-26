const { StatusCode } = require("status-code-enum");
const express = require("express");

const constants = require("../constants");
const utils = require("../utils");
const dbApi = require("../db_api");
const { requireAuth } = require("../users_api");

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  utils.printUrl(req);

  const db = req.db;
  const userId = req.session.userId;

  const { age, search, page } = req.query;
  const readResult = await dbApi.readNotes(db, userId, age, search, page, constants.NotesPerPage);

  res.status(StatusCode.SuccessOK).json(readResult);
});

module.exports = router;
