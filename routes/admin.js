import express from "express"
const router = express.Router()

import HelpArticle from "../models/HelpArticle.js"
import { isAuthenticated, isAdmin } from "./auth.js"
import User from "../models/User.js"
import SupportRequest from "../models/SupportRequest.js"
import SparePart from "../models/SparePart.js"

// Admin routes
router.get("/admin", isAuthenticated, isAdmin, (req, res) => {
  res.send("Admin page")
})

// Help Article routes
router.get("/admin/help-articles", isAuthenticated, isAdmin, async (req, res) => {
  try {
    const helpArticles = await HelpArticle.find()
    res.json(helpArticles)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.post("/admin/help-articles", isAuthenticated, isAdmin, async (req, res) => {
  const helpArticle = new HelpArticle({
    title: req.body.title,
    content: req.body.content,
  })

  try {
    const newHelpArticle = await helpArticle.save()
    res.status(201).json(newHelpArticle)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

router.put("/admin/help-articles/:id", isAuthenticated, isAdmin, async (req, res) => {
  try {
    const helpArticle = await HelpArticle.findById(req.params.id)
    if (!helpArticle) {
      return res.status(404).json({ message: "Cannot find help article" })
    }

    if (req.body.title != null) {
      helpArticle.title = req.body.title
    }
    if (req.body.content != null) {
      helpArticle.content = req.body.content
    }

    const updatedHelpArticle = await helpArticle.save()
    res.json(updatedHelpArticle)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.delete("/admin/help-articles/:id", isAuthenticated, isAdmin, async (req, res) => {
  try {
    const helpArticle = await HelpArticle.findById(req.params.id)
    if (!helpArticle) {
      return res.status(404).json({ message: "Cannot find help article" })
    }

    await helpArticle.remove()
    res.json({ message: "Deleted help article" })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// User routes
router.get("/admin/users", isAuthenticated, isAdmin, async (req, res) => {
  try {
    const users = await User.find()
    res.json(users)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Support Request routes
router.get("/admin/support-requests", isAuthenticated, isAdmin, async (req, res) => {
  try {
    const supportRequests = await SupportRequest.find()
    res.json(supportRequests)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Spare Part routes
router.get("/admin/spare-parts", isAuthenticated, isAdmin, async (req, res) => {
  try {
    const spareParts = await SparePart.find()
    res.json(spareParts)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export const adminRoutes = router
