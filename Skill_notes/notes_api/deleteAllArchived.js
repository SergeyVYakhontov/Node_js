const { StatusCode } = require("status-code-enum");
const express = require("express");

const dbApi = require("../db_api");
const utils = require("../utils");
const { requireAuth } = require("../users_api");

const router = express.Router();

router.delete("/allArchived", requireAuth, async (req, res) => {
  utils.printUrl(req);

  const db = req.db;
  const userId = req.session.userId;

  const deleteResult = await dbApi.deleteAllArchived(db, userId);

  res.status(StatusCode.SuccessOK).json(deleteResult);
});

module.exports = router;
