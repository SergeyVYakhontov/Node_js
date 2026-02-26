const { StatusCode } = require("status-code-enum");
const express = require("express");

const dbOpCodes = require("../enums/dbOpCodes");
const utils = require("../utils");
const dbApi = require("../db_api");
const { requireAuth } = require("../users_api");

const router = express.Router();

router.delete("/:id/delete", requireAuth, async (req, res) => {
  utils.printUrl(req);

  const db = req.db;
  const userId = req.session.userId;

  const noteId = req.params.id;
  const { title, text } = req.body;

  if (!utils.isValidObjectId(noteId)) {
    res.status(StatusCode.ClientErrorBadRequest).json(`Некорректный id=${noteId} заметки.`);
    return;
  }

  const { code, error } = await dbApi.deleteNote(db, userId, noteId, title, text);

  switch (code) {
    case dbOpCodes.ObjectDeleted: {
      res.status(StatusCode.SuccessOK).json(noteId);
      break;
    }
    case dbOpCodes.ObjectNotFound: {
      res.status(StatusCode.ClientErrorNotFound).json(error);
      break;
    }
  }
});

module.exports = router;
