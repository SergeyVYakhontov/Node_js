const { MongoClient } = require("mongodb");
// eslint-disable-next-line
const { green, yellow, grey } = require("kleur");

let db = undefined;
let mongoClient = undefined;

// eslint-disable-next-line
const connectToMongoDB = async (req, res, next) => {
  try {
    if (db) {
      console.log(grey("Reusing existing MongoDB connection."));
      req.db = db;

      return next();
    }

    const _mongoClient = new MongoClient(process.env.DB_URL);

    await _mongoClient.connect();
    console.log(green(`Connected successfully to MongoDB server: ${process.env.DB_URL}`));

    const _db = _mongoClient.db(process.env.DB_NAME);

    db = _db;
    mongoClient = _mongoClient;

    next();
  } catch (error) {
    console.error("Failed to connect to MongoDB: ", error);

    throw new Error("Failed to connect to MongoDB", { cause: error });
  }
};

// eslint-disable-next-line
const closeMongoDBConnection = async (event) => {
  if (!mongoClient) {
    return;
  }

  try {
    await mongoClient.close();
    console.log(yellow("MongoDB connection closed."));
  } catch (error) {
    throw new Error("Error closing MongoDB connection", { cause: error });
  }
};

module.exports = { connectToMongoDB, closeMongoDBConnection };
