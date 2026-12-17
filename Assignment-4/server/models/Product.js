const mongoose = require("mongoose");

const configSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    priceDelta: { type: Number, default: 0 },
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    badge: { type: String, default: "" },
    tagline: { type: String, default: "" },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    detailImage: { type: String, default: "" },
    alt: { type: String, default: "" },
    finishes: { type: [String], default: [] },
    configs: { type: [configSchema], default: [] },
    specs: { type: Map, of: String, default: {} },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Product", productSchema);
