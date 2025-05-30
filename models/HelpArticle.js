import mongoose from "mongoose"

const helpArticleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    content: {
      type: String,
      required: true,
    },
    excerpt: {
      type: String,
      maxlength: 500,
    },
    deviceTypes: [
      {
        type: String,
        enum: ["desktop", "laptop", "smartphone", "tablet", "server", "network", "printer", "other"],
      },
    ],
    category: {
      type: String,
      required: true,
      enum: ["troubleshooting", "maintenance", "setup", "security", "network", "hardware", "software", "general"],
    },
    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    helpfulCount: {
      type: Number,
      default: 0,
    },
    notHelpfulCount: {
      type: Number,
      default: 0,
    },
    lastModified: {
      type: Date,
      default: Date.now,
    },
    publishedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
)

// Indexes for better search performance
helpArticleSchema.index({ title: "text", content: "text", tags: "text" })
helpArticleSchema.index({ category: 1, isPublished: 1 })
helpArticleSchema.index({ deviceTypes: 1, isPublished: 1 })
helpArticleSchema.index({ tags: 1 })
helpArticleSchema.index({ createdAt: -1 })

// Virtual for excerpt if not provided
helpArticleSchema.virtual("autoExcerpt").get(function () {
  if (this.excerpt) return this.excerpt
  return this.content.substring(0, 200) + "..."
})

// Pre-save middleware to set publishedAt date
helpArticleSchema.pre("save", function (next) {
  if (this.isPublished && !this.publishedAt) {
    this.publishedAt = new Date()
  }
  this.lastModified = new Date()
  next()
})

// Static method to search articles
helpArticleSchema.statics.search = function (query, filters = {}) {
  const searchQuery = { isPublished: true }

  // Text search
  if (query) {
    searchQuery.$text = { $search: query }
  }

  // Category filter
  if (filters.category) {
    searchQuery.category = filters.category
  }

  // Device type filter
  if (filters.deviceType) {
    searchQuery.deviceTypes = { $in: [filters.deviceType] }
  }

  // Tag filter
  if (filters.tag) {
    searchQuery.tags = { $in: [filters.tag] }
  }

  return this.find(searchQuery).populate("author", "firstName lastName").sort({ createdAt: -1 })
}

// Instance method to increment view count
helpArticleSchema.methods.incrementView = function () {
  this.viewCount += 1
  return this.save()
}

// Instance method to mark as helpful
helpArticleSchema.methods.markHelpful = function () {
  this.helpfulCount += 1
  return this.save()
}

// Instance method to mark as not helpful
helpArticleSchema.methods.markNotHelpful = function () {
  this.notHelpfulCount += 1
  return this.save()
}

export default mongoose.model("HelpArticle", helpArticleSchema)
