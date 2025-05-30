import express from "express"
import HelpArticle from "../models/HelpArticle.js"
import { isAuthenticated, isAdmin } from "./auth.js"

const router = express.Router()

// Public routes - Help article search and viewing
router.get("/", async (req, res) => {
  try {
    const { q, category, deviceType, tag } = req.query
    const page = Number.parseInt(req.query.page) || 1
    const limit = 12
    const skip = (page - 1) * limit

    const query = { isPublished: true }
    let sort = { createdAt: -1 }

    // Build search query
    if (q) {
      query.$text = { $search: q }
      sort = { score: { $meta: "textScore" }, createdAt: -1 }
    }

    if (category) {
      query.category = category
    }

    if (deviceType) {
      query.deviceTypes = { $in: [deviceType] }
    }

    if (tag) {
      query.tags = { $in: [tag] }
    }

    // Get articles and total count
    const [articles, totalCount] = await Promise.all([
      HelpArticle.find(query).populate("author", "firstName lastName").sort(sort).skip(skip).limit(limit),
      HelpArticle.countDocuments(query),
    ])

    // Get filter options
    const [categories, deviceTypes, tags] = await Promise.all([
      HelpArticle.distinct("category", { isPublished: true }),
      HelpArticle.distinct("deviceTypes", { isPublished: true }),
      HelpArticle.distinct("tags", { isPublished: true }),
    ])

    const totalPages = Math.ceil(totalCount / limit)

    res.render("help/search", {
      articles,
      currentPage: page,
      totalPages,
      totalCount,
      query: { q, category, deviceType, tag },
      categories,
      deviceTypes,
      tags,
      title: "Help Articles",
    })
  } catch (error) {
    console.error("Help search error:", error)
    res.status(500).render("error", { error: "Failed to search help articles" })
  }
})

// View specific article
router.get("/article/:id", async (req, res) => {
  try {
    const article = await HelpArticle.findById(req.params.id).populate("author", "firstName lastName")

    if (!article || !article.isPublished) {
      return res.status(404).render("error", { error: "Help article not found" })
    }

    // Increment view count
    await article.incrementView()

    // Get related articles
    const relatedArticles = await HelpArticle.find({
      _id: { $ne: article._id },
      $or: [{ category: article.category }, { deviceTypes: { $in: article.deviceTypes } }],
      isPublished: true,
    })
      .limit(5)
      .populate("author", "firstName lastName")

    res.render("help/article", {
      article,
      relatedArticles,
      title: article.title,
    })
  } catch (error) {
    console.error("Article view error:", error)
    res.status(500).render("error", { error: "Failed to load help article" })
  }
})

// Mark article as helpful (AJAX endpoint)
router.post("/article/:id/helpful", async (req, res) => {
  try {
    const article = await HelpArticle.findById(req.params.id)
    if (!article) {
      return res.status(404).json({ error: "Article not found" })
    }

    await article.markHelpful()
    res.json({ success: true, helpfulCount: article.helpfulCount })
  } catch (error) {
    console.error("Mark helpful error:", error)
    res.status(500).json({ error: "Failed to mark as helpful" })
  }
})

// Mark article as not helpful (AJAX endpoint)
router.post("/article/:id/not-helpful", async (req, res) => {
  try {
    const article = await HelpArticle.findById(req.params.id)
    if (!article) {
      return res.status(404).json({ error: "Article not found" })
    }

    await article.markNotHelpful()
    res.json({ success: true, notHelpfulCount: article.notHelpfulCount })
  } catch (error) {
    console.error("Mark not helpful error:", error)
    res.status(500).json({ error: "Failed to mark as not helpful" })
  }
})

// Admin routes for managing help articles
router.get("/admin", isAuthenticated, isAdmin, async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page) || 1
    const limit = 20
    const skip = (page - 1) * limit

    const [articles, totalCount] = await Promise.all([
      HelpArticle.find().populate("author", "firstName lastName").sort({ createdAt: -1 }).skip(skip).limit(limit),
      HelpArticle.countDocuments(),
    ])

    const totalPages = Math.ceil(totalCount / limit)

    res.render("admin/help-list", {
      articles,
      currentPage: page,
      totalPages,
      totalCount,
      title: "Manage Help Articles",
    })
  } catch (error) {
    console.error("Admin help list error:", error)
    res.status(500).render("error", { error: "Failed to load help articles" })
  }
})

// Create new article form
router.get("/admin/new", isAuthenticated, isAdmin, (req, res) => {
  res.render("admin/help-form", {
    article: null,
    title: "Create Help Article",
  })
})

// Edit article form
router.get("/admin/edit/:id", isAuthenticated, isAdmin, async (req, res) => {
  try {
    const article = await HelpArticle.findById(req.params.id)
    if (!article) {
      return res.status(404).render("error", { error: "Help article not found" })
    }

    res.render("admin/help-form", {
      article,
      title: "Edit Help Article",
    })
  } catch (error) {
    console.error("Edit article error:", error)
    res.status(500).render("error", { error: "Failed to load help article" })
  }
})

// Create article
router.post("/admin", isAuthenticated, isAdmin, async (req, res) => {
  try {
    const { title, content, excerpt, deviceTypes, category, tags, isPublished } = req.body

    const article = new HelpArticle({
      title,
      content,
      excerpt,
      deviceTypes: Array.isArray(deviceTypes) ? deviceTypes : [deviceTypes].filter(Boolean),
      category,
      tags: tags ? tags.split(",").map((tag) => tag.trim().toLowerCase()) : [],
      author: req.session.user,
      isPublished: isPublished === "on",
    })

    await article.save()
    res.redirect("/help/admin")
  } catch (error) {
    console.error("Create article error:", error)
    res.status(500).render("error", { error: "Failed to create help article" })
  }
})

// Update article
router.put("/admin/:id", isAuthenticated, isAdmin, async (req, res) => {
  try {
    const { title, content, excerpt, deviceTypes, category, tags, isPublished } = req.body

    const updateData = {
      title,
      content,
      excerpt,
      deviceTypes: Array.isArray(deviceTypes) ? deviceTypes : [deviceTypes].filter(Boolean),
      category,
      tags: tags ? tags.split(",").map((tag) => tag.trim().toLowerCase()) : [],
      isPublished: isPublished === "on",
      lastModified: new Date(),
    }

    await HelpArticle.findByIdAndUpdate(req.params.id, updateData)
    res.redirect("/help/admin")
  } catch (error) {
    console.error("Update article error:", error)
    res.status(500).render("error", { error: "Failed to update help article" })
  }
})

// Delete article
router.delete("/admin/:id", isAuthenticated, isAdmin, async (req, res) => {
  try {
    await HelpArticle.findByIdAndDelete(req.params.id)
    res.redirect("/help/admin")
  } catch (error) {
    console.error("Delete article error:", error)
    res.status(500).render("error", { error: "Failed to delete help article" })
  }
})

export const helpRoutes = router
