const mongoose = require("mongoose")

const supportRequestSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["pending", "in progress", "resolved", "closed"],
    default: "pending",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  region: {
    type: String,
    required: true,
    enum: [
      "Bektemir",
      "Chilonzor",
      "Mirobod",
      "Mirzo Ulugbek",
      "Olmazor",
      "Sergeli",
      "Shaykhontohur",
      "Uchtepa",
      "Yakkasaray",
      "Yashnobod",
      "Yunusobod",
    ],
  },
  approvedAt: {
    type: Date,
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
})

const SupportRequest = mongoose.model("SupportRequest", supportRequestSchema)

module.exports = SupportRequest
