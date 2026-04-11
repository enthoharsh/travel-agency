import { MongoClient } from "mongodb";

const globalForMongo = globalThis as unknown as {
  mongoClient?: MongoClient;
  mongoIndexesReady?: Promise<void>;
};

async function ensureMongoIndexes(client: MongoClient) {
  const db = client.db(process.env.MONGODB_DB_NAME ?? "travel_agency");

  await Promise.all([
    db.collection("payments").createIndex({ paymentId: 1 }, { unique: true, name: "payment_id_unique" }),
    db.collection("payments").createIndex({ orderId: 1 }, { name: "payments_order_id_idx" }),
    db.collection("payments").createIndex(
      { status: 1, tripSlug: 1, createdAt: -1 },
      { name: "payments_status_trip_created_idx" },
    ),

    db.collection("booking_intents").createIndex(
      { bookingIntentId: 1 },
      { unique: true, name: "booking_intent_id_unique" },
    ),
    db.collection("booking_intents").createIndex({ orderId: 1 }, { name: "booking_intents_order_id_idx" }),
    db.collection("booking_intents").createIndex(
      { status: 1, tripSlug: 1, expiresAt: 1 },
      { name: "booking_intents_status_trip_expiry_idx" },
    ),

    db.collection("leads").createIndex({ tripSlug: 1, createdAt: -1 }, { name: "leads_trip_created_idx" }),
    db.collection("leads").createIndex({ createdAt: -1 }, { name: "leads_created_idx" }),
  ]);
}

export async function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI environment variable.");
  }

  const mongoClient =
    globalForMongo.mongoClient ?? new MongoClient(uri, { appName: "exoamb-web" });

  if (process.env.NODE_ENV !== "production") {
    globalForMongo.mongoClient = mongoClient;
  }

  const client = await mongoClient.connect();
  const indexPromise = globalForMongo.mongoIndexesReady ?? ensureMongoIndexes(client);
  globalForMongo.mongoIndexesReady = indexPromise;
  await indexPromise;
  return client.db(process.env.MONGODB_DB_NAME ?? "travel_agency");
}
