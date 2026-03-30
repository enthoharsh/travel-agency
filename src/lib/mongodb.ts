import { MongoClient } from "mongodb";

const globalForMongo = globalThis as unknown as {
  mongoClient?: MongoClient;
};

export async function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI environment variable.");
  }

  const mongoClient =
    globalForMongo.mongoClient ?? new MongoClient(uri, { appName: "nomad-web" });

  if (process.env.NODE_ENV !== "production") {
    globalForMongo.mongoClient = mongoClient;
  }

  const client = await mongoClient.connect();
  return client.db(process.env.MONGODB_DB_NAME ?? "travel_agency");
}
