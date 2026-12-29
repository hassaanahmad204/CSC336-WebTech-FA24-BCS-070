const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      required: true,
      enum: ["Mac", "iPhone", "iPad", "Watch", "AirPods"],
    },
    image: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    stock: {
      type: Number,
      min: 0,
      default: 10,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Product", productSchema);
