// routes/master.js

const express = require("express")
const router = express.Router()

// Import route handlers
const authRoutes = require("./auth")
const userRoutes = require("./user")
const productRoutes = require("./product")
const orderRoutes = require("./order")
const helpArticleRoutes = require("./helpArticle") // Renamed from knowledgeBaseRoutes

// Middleware (example - you might have more)
const { authenticate } = require("../middleware/auth")

// Define routes
router.use("/auth", authRoutes)
router.use("/users", authenticate, userRoutes) // Example of protected route
router.use("/products", productRoutes)
router.use("/orders", authenticate, orderRoutes)
router.use("/help-articles", helpArticleRoutes) // Renamed route

// Add more routes as needed

module.exports = router
