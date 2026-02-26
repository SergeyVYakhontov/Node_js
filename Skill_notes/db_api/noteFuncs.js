const { ObjectId } = require("mongodb");
const noteAge = require("../enums/noteAge");
const lodash = require("lodash");
// eslint-disable-next-line
const { red, yellow } = require("kleur");

const dbOpCodes = require("../enums/dbOpCodes");

async function createNote(db, userId, title, text) {
  let newNote = {
    userId: userId,
    title: title,
    text: text,
    created: new Date(),
    deleted: undefined,
    isArchived: false,
  };

  try {
    const { insertedId } = await db.collection("note").insertOne(newNote);

    newNote = {
      ...newNote,
      _id: insertedId,
    };

    console.log(yellow("New note created:"));
    console.log(newNote);

    return { code: dbOpCodes.ObjectCreated, data: newNote };
  } catch (error) {
    console.error("Error inserting object:", error);

    throw new Error("Error inserting object.", { cause: error });
  }
}

async function readNotes(db, userId, age, search, pageNumber, pageSize) {
  try {
    let filter = {
      userId: userId,
      isArchived: false,
      deleted: null,
      title: { $regex: search, $options: "i" },
    };

    switch (age) {
      case noteAge._archive: {
        filter = {
          ...filter,
          isArchived: true,
        };

        break;
      }
      case noteAge._1month:
      case noteAge._3months: {
        const currDate = new Date();
        const monthsAgo = new Date(currDate);

        monthsAgo.setMonth(currDate.getMonth() - (age === noteAge._1month ? 1 : 3));

        filter = {
          ...filter,
          created: {
            $gte: monthsAgo,
          },
        };
      }
    }

    const skipAmount = (pageNumber - 1) * pageSize;
    const totalNotes = await db.collection("note").countDocuments(filter);

    const noteObjs = await db
      .collection("note")
      .find(filter)
      .sort({ created: -1 })
      .skip(skipAmount)
      .limit(pageSize)
      .toArray();

    const hasMore = skipAmount + noteObjs.length < totalNotes;
    console.log(yellow(`Reading notes: ${noteObjs.length}`));

    const preserveCase = (match) => {
      return `<mark>${match}</mark>`;
    };

    if (!lodash.isEmpty(search)) {
      let regex = new RegExp(search, "gi");

      noteObjs.forEach((t) => {
        t.highlights = t.title.replace(regex, preserveCase);
      });
    }

    return { code: dbOpCodes.ObjectFetched, data: noteObjs, hasMore: hasMore };
  } catch (error) {
    console.error("Error reading objects: ", error);

    throw new Error("Error reading objects.", { cause: error });
  }
}

async function readNoteByID(db, userId, noteId) {
  try {
    const noteObj = await db.collection("note").findOne({
      _id: new ObjectId(noteId),
      userId: userId,
      deleted: null,
    });

    if (noteObj) {
      console.log(yellow(`Reading note: ${noteId} found`));
      return { code: dbOpCodes.ObjectFetched, data: noteObj };
    } else {
      const message = `Note id=${noteId} not found.`;
      console.log(red(message));

      return { code: dbOpCodes.ObjectNotFound, error: message };
    }
  } catch (error) {
    console.error("Error reading object: ", error);

    throw new Error("Error reading object.", { cause: error });
  }
}

async function editNote(db, userId, noteId, title, text) {
  try {
    const dateNow = new Date();

    const { modifiedCount } = await db.collection("note").updateOne(
      {
        _id: new ObjectId(noteId),
        userId: userId,
      },
      [
        {
          $set: {
            deleted: dateNow,
          },
        },
      ],
    );

    if (modifiedCount !== 1) {
      const message = `Note id=${noteId} not found.`;
      console.log(red(message));

      return { code: dbOpCodes.ObjectNotFound, error: message };
    }

    let newNote = {
      userId: userId,
      title: title,
      text: text,
      created: dateNow,
      deleted: undefined,
      isArchived: false,
    };

    const { insertedId } = await db.collection("note").insertOne(newNote);

    newNote = {
      ...newNote,
      _id: insertedId,
    };

    console.log(yellow("Note edited:"));
    console.log(newNote);

    return { code: dbOpCodes.ObjectEdited, data: newNote };
  } catch (error) {
    console.error("Error editing object:", error);

    throw new Error("Error editing object.", { cause: error });
  }
}

async function deleteNote(db, userId, noteId) {
  try {
    const { modifiedCount } = await db.collection("note").updateOne(
      {
        _id: new ObjectId(noteId),
        userId: userId,
      },
      [
        {
          $set: {
            deleted: new Date(),
          },
        },
      ],
    );

    if (modifiedCount === 1) {
      console.log(yellow(`Note id=${noteId} deleted.`));
      return { code: dbOpCodes.ObjectDeleted, data: noteId };
    } else {
      const message = `Note id=${noteId} not found.`;
      console.log(red(message));

      return { code: dbOpCodes.ObjectNotFound, error: message };
    }
  } catch (error) {
    console.error("Error updating object:", error);

    throw new Error("Error updating object.", { cause: error });
  }
}

async function archiveNote(db, userId, noteId, archive) {
  try {
    const { modifiedCount } = await db.collection("note").updateOne(
      {
        _id: new ObjectId(noteId),
        userId: userId,
      },
      [
        {
          $set: {
            isArchived: archive,
          },
        },
      ],
    );

    if (modifiedCount === 1) {
      console.log(yellow(`Note id=${noteId} archived.`));
      return { code: dbOpCodes.ObjectUpdated, data: noteId };
    } else {
      const message = `Note id=${noteId} not found.`;
      console.log(red(message));

      return { code: dbOpCodes.ObjectNotFound, error: message };
    }
  } catch (error) {
    console.error("Error updating object:", error);

    throw new Error("Error updating object.", { cause: error });
  }
}

async function deleteAllArchived(db, userId) {
  try {
    const { modifiedCount } = await db.collection("note").updateMany(
      {
        userId: userId,
        isArchived: true,
        deleted: null,
      },
      [
        {
          $set: {
            deleted: new Date(),
          },
        },
      ],
    );

    console.log(yellow(`Notes deleted: ${modifiedCount}`));
    return { data: modifiedCount };
  } catch (error) {
    console.error("Error updating object:", error);

    throw new Error("Error updating object.", { cause: error });
  }
}

module.exports = {
  createNote,
  readNotes,
  readNoteByID,
  editNote,
  archiveNote,
  deleteNote,
  deleteAllArchived,
};
