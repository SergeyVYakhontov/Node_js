const { StatusCode } = require("status-code-enum");
const express = require("express");
const marked = require("marked");

const dbOpCodes = require("../enums/dbOpCodes");
const utils = require("../utils");
const dbApi = require("../db_api");
const { requireAuth } = require("../users_api");

const router = express.Router();

router.get("/:id/read", requireAuth, async (req, res) => {
  utils.printUrl(req);

  const db = req.db;
  const userId = req.session.userId;

  const noteId = req.params.id;

  if (!utils.isValidObjectId(noteId)) {
    res.status(StatusCode.ClientErrorBadRequest).json(`Некорректный id=${noteId} заметки.`);
    return;
  }

  const { code, data: noteObj, error } = await dbApi.readNoteByID(db, userId, noteId);

  switch (code) {
    case dbOpCodes.ObjectFetched: {
      noteObj.html = marked.parse(noteObj.text);

      res.status(StatusCode.SuccessCreated).json(noteObj);
      break;
    }
    case dbOpCodes.ObjectNotFound: {
      res.status(StatusCode.ClientErrorNotFound).json(error);
      break;
    }
  }
});

module.exports = router;
