const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const Product = require("./models/Product");

dotenv.config({ path: path.join(__dirname, ".env") });

// P = (70 mod 5) + 8 = 8 products
const PRODUCTS = [
  {
    name: 'MacBook Pro 16"',
    price: 2499,
    category: "Mac",
    image:
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80",
    description:
      "Mind-blowing performance with the M3 Max chip, Liquid Retina XDR display, and up to 22 hours of battery life.",
    stock: 10,
  },
  {
    name: 'MacBook Air 15"',
    price: 1299,
    category: "Mac",
    image:
      "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=600&q=80",
    description:
      "Incredibly thin aluminum enclosure with M3 speed, fanless silence, and up to 18 hours of battery life.",
    stock: 8,
  },
  {
    name: "iPhone 16 Pro",
    price: 999,
    category: "iPhone",
    image:
      "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=600&q=80",
    description:
      "Aerospace-grade titanium design, A18 Pro chip, Camera Control button, and 4K 120 fps Dolby Vision video.",
    stock: 12,
  },
  {
    name: "iPhone 16",
    price: 799,
    category: "iPhone",
    image:
      "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=600&q=80",
    description:
      "Built for Apple Intelligence with the A18 chip, Action button, and 48MP Fusion camera system.",
    stock: 10,
  },
  {
    name: "iPad Pro (M4)",
    price: 999,
    category: "iPad",
    image:
      "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=600&q=80",
    description:
      "Ultra Retina XDR tandem OLED display paired with groundbreaking M4 silicon performance.",
    stock: 6,
  },
  {
    name: 'iPad Air 11"',
    price: 599,
    category: "iPad",
    image:
      "https://images.unsplash.com/photo-1561154464-82e9adf32764?auto=format&fit=crop&w=600&q=80",
    description:
      "Supercharged by the M2 chip with landscape front camera and Magic Keyboard support.",
    stock: 2,
  },
  {
    name: "Apple Watch Series 10",
    price: 399,
    category: "Watch",
    image:
      "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=600&q=80",
    description:
      "Our thinnest design with our biggest wide-angle OLED display and advanced health insights.",
    stock: 9,
  },
  {
    name: "AirPods Pro 2",
    price: 249,
    category: "AirPods",
    image:
      "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=600&q=80",
    description:
      "Active Noise Cancellation, Adaptive Audio, Personalized Spatial Audio, and USB-C charging case.",
    stock: 15,
  },
];

async function seedDatabase() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error("Error: MONGO_URI is not defined in .env");
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");

    await Product.deleteMany({});
    const inserted = await Product.insertMany(PRODUCTS);
    console.log(`Seeded ${inserted.length} products successfully.`);
  } catch (err) {
    console.error("Failed to seed database:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
