const { StatusCode } = require("status-code-enum");
const express = require("express");
const marked = require("marked");
const htmlPdf = require("html-pdf");

const dbOpCodes = require("../enums/dbOpCodes");
const utils = require("../utils");
const dbApi = require("../db_api");
const { requireAuth } = require("../users_api");

const router = express.Router();

router.get("/:id/notePdfUrl", requireAuth, async (req, res) => {
  utils.printUrl(req);

  const db = req.db;
  const userId = req.session.userId;
  const noteId = req.params.id;

  if (!utils.isValidObjectId(noteId)) {
    res.status(StatusCode.ClientErrorBadRequest).json(`Некорректный id=${noteId} заметки.`);
    return;
  }

  const { code, data: noteObj, error: readError } = await dbApi.readNoteByID(db, userId, noteId);

  switch (code) {
    case dbOpCodes.ObjectNotFound: {
      res.status(StatusCode.ClientErrorNotFound).json(readError);
      break;
    }
  }

  try {
    const markdownText = noteObj.text;
    const htmlContent = marked.parse(markdownText);

    const pdfOptions = {
      format: "A4",
      orientation: "portrait",
      border: {
        top: "20mm",
        right: "20mm",
        bottom: "20mm",
        left: "20mm",
      },
      childProcessOptions: {
        env: {
          OPENSSL_CONF: "/dev/null",
        },
      },
    };

    const finalHtml = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Сгенерированный PDF</title>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; }
          h1, h2, h3 { margin-top: 1.5em; }
          p { margin-bottom: 1em; }
          strong, b { font-weight: bold; }
          em, i { font-style: italic; }
          ul, ol { margin-left: 20px; }
          code { background-color: #f4f4f4; padding: 2px 4px; border-radius: 4px; }
          pre { background-color: #f4f4f4; padding: 1em; border-radius: 4px; overflow-x: auto; }
        </style>
    </head>
    <body>
      ${htmlContent}
    </body>
    </html>
  `;

    htmlPdf.create(finalHtml, pdfOptions).toStream((error, stream) => {
      if (error) {
        console.error("Error generating PDF", error);
        return res.status(500).send("Error generating PDF.");
      }

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename=note-pdf-${noteId}.pdf`);

      stream.pipe(res);
    });
  } catch (error) {
    console.error("Error generating PDF:", error);

    res.status(StatusCode.ServerErrorInternal).send({ error: "Error generating PDF." });
  }
});

module.exports = router;
