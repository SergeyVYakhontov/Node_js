const { StatusCode } = require("status-code-enum");
const express = require("express");

const dbApi = require("../db_api");
const utils = require("../utils");
const { requireAuth } = require("../users_api");

const router = express.Router();

router.post("/", requireAuth, async (req, res) => {
  utils.printUrl(req);

  const db = req.db;
  const userId = req.session.userId;

  const { title, text } = req.body;
  const { data: newNote } = await dbApi.createNote(db, userId, title, text);

  res.status(StatusCode.SuccessCreated).json({
    ...newNote,
    _id: newNote._id.toString(),
  });
});

module.exports = router;
