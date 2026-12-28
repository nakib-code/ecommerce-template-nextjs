import mongoose from "mongoose";

async function resetDatabase() {
  const confirm = process.env.CONFIRM_DB_RESET;
  if (confirm !== "yes") {
    console.error(
      "Safety check: Run with CONFIRM_DB_RESET=yes to drop all collections in MONGODB_URI."
    );
    process.exit(1);
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Missing MONGODB_URI environment variable.");
    process.exit(1);
  }

  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  if (!db) {
    throw new Error("Database connection not initialized.");
  }

  const collections = await db.listCollections().toArray();
  console.log(`Found ${collections.length} collections. Dropping...`);

  for (const col of collections) {
    await db.dropCollection(col.name);
    console.log(`- Dropped: ${col.name}`);
  }

  await mongoose.disconnect();
  console.log("Database reset complete! Run `npm run seed:admin` next.");
}

resetDatabase().catch((err) => {
  console.error("DB Reset Error:", err);
  process.exit(1);
});
