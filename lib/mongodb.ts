import { MongoClient, type Db, type Collection } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function getClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Copy .env.example to .env.local and set it.");
  }
  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      global._mongoClientPromise = new MongoClient(uri).connect();
    }
    return global._mongoClientPromise;
  }
  if (!global._mongoClientPromise) {
    global._mongoClientPromise = new MongoClient(uri).connect();
  }
  return global._mongoClientPromise;
}

let indexesEnsured = false;

async function ensureIndexes(db: Db) {
  if (indexesEnsured) return;
  indexesEnsured = true;
  const events = db.collection("events");
  await Promise.all([
    events.createIndex({ session_id: 1, timestamp: 1 }),
    events.createIndex({ url: 1, type: 1 }),
    events.createIndex({ timestamp: -1 }),
  ]);
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  const dbName = process.env.MONGODB_DB || "causalfunnel_analytics";
  const db = client.db(dbName);
  await ensureIndexes(db);
  return db;
}

export type EventType = "page_view" | "click";

export interface AnalyticsEvent {
  session_id: string;
  type: EventType;
  url: string;
  timestamp: Date;
  x?: number;
  y?: number;
  viewport_w?: number;
  viewport_h?: number;
  referrer?: string;
  user_agent?: string;
  target_tag?: string;
  target_text?: string;
}

export async function eventsCollection(): Promise<Collection<AnalyticsEvent>> {
  const db = await getDb();
  return db.collection<AnalyticsEvent>("events");
}
