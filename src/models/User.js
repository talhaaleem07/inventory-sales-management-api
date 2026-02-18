const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: true 
    },
    email: { 
      type: String, 
      required: true, 
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    password: { 
      type: String, 
      required: true 
    },
    role: {
      type: String,
      enum: ["admin", "staff"],
      default: "staff"
    },
    // Soft delete fields
    isActive: {
      type: Boolean,
      default: true
    },
    deletedAt: {
      type: Date,
      default: null
    },
    // Password reset fields
    resetPasswordToken: {
      type: String,
      default: null
    },
    resetPasswordExpiry: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// Method to check if user is deleted
userSchema.methods.isDeleted = function() {
  return !this.isActive || this.deletedAt !== null;
};

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
