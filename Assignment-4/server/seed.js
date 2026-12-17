const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const Product = require("./models/Product");

dotenv.config({ path: path.join(__dirname, ".env") });

async function seedDatabase() {
  const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/apple_store_a4";
  const seedFile = path.join(__dirname, "data", "products.json");
  const products = JSON.parse(fs.readFileSync(seedFile, "utf-8"));

  await mongoose.connect(mongoUri);
  console.log(`Connected to MongoDB at ${mongoUri}`);

  for (const item of products) {
    await Product.findOneAndUpdate({ id: item.id }, item, {
      upsert: true,
      new: true,
      runValidators: true,
    });
  }

  const total = await Product.countDocuments();
  console.log(`Seed complete. ${total} products available in MongoDB.`);
  await mongoose.disconnect();
}

seedDatabase().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
