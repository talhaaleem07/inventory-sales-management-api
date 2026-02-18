const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    sku: {
      type: String,
      required: true,
      unique: true
    },
    category: {
      type: String,
      trim: true,
      default: "General"
    },
    price: {
      type: Number,
      required: true
    },
    cost: {
      type: Number,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      default: 0
    },
    lowStockThreshold: {
      type: Number,
      default: 5
    }
  },
  { timestamps: true }
);

// Text index for search
productSchema.index({ name: "text", sku: "text" });

// Index for filtering
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ quantity: 1 });

module.exports = mongoose.models.Product || mongoose.model("Product", productSchema);
