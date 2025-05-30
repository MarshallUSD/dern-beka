const express = require("express")
const router = express.Router()
const HelpArticle = require("../models/HelpArticle") // Updated import
const { ensureAuthenticated, forwardAuthenticated } = require("../config/auth")

// Admin Dashboard
router.get("/dashboard", ensureAuthenticated, (req, res) => {
  res.render("admin/dashboard", {
    name: req.user.name,
  })
})

// Help Article Routes
router.get("/help-articles", ensureAuthenticated, async (req, res) => {
  try {
    const helpArticles = await HelpArticle.find()
    res.render("admin/help-articles/index", { helpArticles })
  } catch (err) {
    console.error(err)
    res.render("admin/help-articles/index", { helpArticles: [] }) // Handle error gracefully
  }
})

router.get("/help-articles/add", ensureAuthenticated, (req, res) => {
  res.render("admin/help-articles/add")
})

router.post("/help-articles/add", ensureAuthenticated, async (req, res) => {
  const { title, content } = req.body
  const errors = []

  if (!title || !content) {
    errors.push({ msg: "Please enter all fields" })
  }

  if (errors.length > 0) {
    res.render("admin/help-articles/add", {
      errors,
      title,
      content,
    })
  } else {
    const newHelpArticle = new HelpArticle({
      title,
      content,
    })

    try {
      await newHelpArticle.save()
      req.flash("success_msg", "Help Article added successfully")
      res.redirect("/admin/help-articles")
    } catch (err) {
      console.error(err)
      res.render("admin/help-articles/add", {
        errors: [{ msg: "Error adding help article" }],
        title,
        content,
      })
    }
  }
})

router.get("/help-articles/edit/:id", ensureAuthenticated, async (req, res) => {
  try {
    const helpArticle = await HelpArticle.findById(req.params.id)
    if (!helpArticle) {
      req.flash("error_msg", "Help Article not found")
      return res.redirect("/admin/help-articles")
    }
    res.render("admin/help-articles/edit", { helpArticle })
  } catch (err) {
    console.error(err)
    req.flash("error_msg", "Error fetching help article")
    res.redirect("/admin/help-articles")
  }
})

router.post("/help-articles/edit/:id", ensureAuthenticated, async (req, res) => {
  const { title, content } = req.body
  const errors = []

  if (!title || !content) {
    errors.push({ msg: "Please enter all fields" })
  }

  if (errors.length > 0) {
    const helpArticle = {
      _id: req.params.id,
      title,
      content,
    }
    res.render("admin/help-articles/edit", {
      errors,
      helpArticle,
    })
  } else {
    try {
      await HelpArticle.findByIdAndUpdate(req.params.id, { title, content })
      req.flash("success_msg", "Help Article updated successfully")
      res.redirect("/admin/help-articles")
    } catch (err) {
      console.error(err)
      req.flash("error_msg", "Error updating help article")
      res.redirect("/admin/help-articles")
    }
  }
})

router.get("/help-articles/delete/:id", ensureAuthenticated, async (req, res) => {
  try {
    await HelpArticle.findByIdAndDelete(req.params.id)
    req.flash("success_msg", "Help Article deleted successfully")
    res.redirect("/admin/help-articles")
  } catch (err) {
    console.error(err)
    req.flash("error_msg", "Error deleting help article")
    res.redirect("/admin/help-articles")
  }
})

module.exports = router
