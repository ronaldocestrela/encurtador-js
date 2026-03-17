const { MongoClient } = require("mongodb");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017";
const MONGODB_DB = process.env.MONGODB_DB || "encurtador";

let client;
let linksCollection;

async function initStore() {
  if (linksCollection) {
    return;
  }

  client = new MongoClient(MONGODB_URI);
  await client.connect();

  const db = client.db(MONGODB_DB);
  linksCollection = db.collection("links");

  await linksCollection.createIndex({ code: 1 }, { unique: true });
  await linksCollection.createIndex({ createdAt: -1 });
}

function mapLink(doc) {
  if (!doc) {
    return null;
  }

  const { _id, ...rest } = doc;
  return rest;
}

async function findByCode(code) {
  const found = await linksCollection.findOne({ code });
  return mapLink(found);
}

async function createLink(entry) {
  const link = {
    ...entry,
    clicks: 0,
    lastClickedAt: null,
  };

  await linksCollection.insertOne(link);
  return link;
}

async function registerClick(code) {
  const now = new Date().toISOString();

  const result = await linksCollection.findOneAndUpdate(
    { code },
    {
      $inc: { clicks: 1 },
      $set: { lastClickedAt: now },
    },
    { returnDocument: "after" }
  );

  return mapLink(result.value);
}

module.exports = {
  initStore,
  findByCode,
  createLink,
  registerClick,
};
