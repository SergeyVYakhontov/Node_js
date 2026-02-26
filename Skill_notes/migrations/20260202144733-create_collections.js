// eslint-disable-next-line
const { red, blue } = require("kleur");

module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */

  // eslint-disable-next-line
  async up(db, client) {
    /*eslint-enable no-unused-vars*/
    // TODO write your migration here.
    // See https://github.com/seppevs/migrate-mongo/#creating-a-new-migration-script
    // Example:
    // await db.collection('albums').updateOne({artist: 'The Beatles'}, {$set: {blacklisted: true}});

    console.log(blue("Starting mongodb.up..."));

    let collectionName = "user";
    await db.createCollection(collectionName);
    console.log(`Collection '${collectionName}' created.`);

    collectionName = "session";
    await db.createCollection(collectionName);
    console.log(`Collection '${collectionName}' created.`);

    collectionName = "session_user";
    await db.createCollection(collectionName);
    console.log(`Collection '${collectionName}' created.`);

    collectionName = "note";
    await db.createCollection(collectionName);
    console.log(`Collection '${collectionName}' created.`);

    collectionName = "user";
    await db.collection(collectionName).createIndex({
      username: -1,
      user_id: -1,
      provider: -1,
    });
    console.log(`Indexes for '${collectionName}' created.`);

    collectionName = "session";
    await db.collection(collectionName).createIndex({ uiSessionId: -1 });
    console.log(`Indexes for '${collectionName}' created.`);

    collectionName = "session_user";
    await db.collection(collectionName).createIndex({
      uiSessionId: 1,
      userId: -1,
    });
    console.log(`Indexes for '${collectionName}' created.`);

    collectionName = "note";
    await db.collection(collectionName).createIndex({
      userId: -1,
    });

    await db.collection(collectionName).createIndex({
      title: -1,
    });

    await db.collection(collectionName).createIndex({
      created: -1,
      deleted: -1,
    });

    console.log(`Indexes for '${collectionName}' created.`);
  },

  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  // eslint-disable-next-line
  async down(db, client) {
    /*eslint-enable no-unused-vars*/
    // TODO write the statements to rollback your migration (if possible)
    // Example:
    // await db.collection('albums').updateOne({artist: 'The Beatles'}, {$set: {blacklisted: false}});

    console.log(red("Starting mongodb.down..."));

    let collectionName = "user";
    await db.collection(collectionName).drop();
    console.log(`Collection '${collectionName}' deleted.`);

    collectionName = "session";
    await db.collection(collectionName).drop();
    console.log(`Collection '${collectionName}' deleted.`);

    collectionName = "session_user";
    await db.collection(collectionName).drop();
    console.log(`Collection '${collectionName}' deleted.`);

    collectionName = "note";
    await db.collection(collectionName).drop();
    console.log(`Collection '${collectionName}' deleted.`);
  },
};
