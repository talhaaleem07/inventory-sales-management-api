const mongoose = require("mongoose");

const saleSchema = new mongoose.Schema(
  {
    products: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true
        },
        quantity: {
          type: Number,
          required: true
        },
        sellingPrice: {
          type: Number,
          required: true
        }
      }
    ],
    totalAmount: {
      type: Number,
      required: true
    },
    profit: {
      type: Number,
      required: true
    },
    soldBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

// Indexes for efficient querying
saleSchema.index({ createdAt: -1 });
saleSchema.index({ soldBy: 1 });
saleSchema.index({ totalAmount: -1 });

module.exports = mongoose.models.Sale || mongoose.model("Sale", saleSchema);
