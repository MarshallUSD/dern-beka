import express from "express"
const router = express.Router()

import { isAuthenticated, isMaster } from "./auth.js"
import User from "../models/User.js"
import SupportRequest from "../models/SupportRequest.js"
import SparePart from "../models/SparePart.js"
import HelpArticle from "../models/HelpArticle.js"

// Import email service at the top
import { sendGuestApprovalNotification, sendGuestRejectionNotification } from "../utils/emailService.js"

// Master Routes
router.get("/master/dashboard", isAuthenticated, isMaster, (req, res) => {
  res.send("Master Dashboard")
})

// User Management Routes
router.get("/master/users", isAuthenticated, isMaster, async (req, res) => {
  try {
    const users = await User.find()
    res.json(users)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error fetching users" })
  }
})

router.post("/master/users/create", isAuthenticated, isMaster, async (req, res) => {
  try {
    const { username, email, password, role } = req.body
    const newUser = new User({ username, email, password, role })
    await newUser.save()
    res.status(201).json({ message: "User created successfully", user: newUser })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error creating user" })
  }
})

router.put("/master/users/:id", isAuthenticated, isMaster, async (req, res) => {
  try {
    const { id } = req.params
    const { username, email, role } = req.body
    const updatedUser = await User.findByIdAndUpdate(id, { username, email, role }, { new: true })
    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" })
    }
    res.status(200).json({ message: "User updated successfully", user: updatedUser })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error updating user" })
  }
})

router.delete("/master/users/:id", isAuthenticated, isMaster, async (req, res) => {
  try {
    const { id } = req.params
    const deletedUser = await User.findByIdAndDelete(id)
    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" })
    }
    res.status(200).json({ message: "User deleted successfully" })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error deleting user" })
  }
})

// Support Request Routes
router.get("/master/support-requests", isAuthenticated, isMaster, async (req, res) => {
  try {
    const supportRequests = await SupportRequest.find()
    res.json(supportRequests)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error fetching support requests" })
  }
})

// Add this route for approving requests
router.post("/support/:id/approve", isAuthenticated, isMaster, async (req, res) => {
  try {
    const { id } = req.params
    const { masterSetPrice, masterComments } = req.body

    const supportRequest = await SupportRequest.findById(id).populate("customer")

    if (!supportRequest) {
      return res.status(404).json({ message: "Support request not found" })
    }

    // Update request status
    supportRequest.approvalStatus = "approved"
    supportRequest.status = "approved"
    supportRequest.masterSetPrice = masterSetPrice
    supportRequest.masterComments = masterComments
    supportRequest.approvedAt = new Date()
    supportRequest.approvedBy = req.session.user._id

    await supportRequest.save()

    // Send approval email
    try {
      if (supportRequest.customer && supportRequest.customer.email) {
        await sendGuestApprovalNotification(supportRequest)
        console.log("✅ Approval email sent")
      }
    } catch (emailError) {
      console.error("❌ Failed to send approval email:", emailError)
    }

    res.json({
      success: true,
      message: "Request approved successfully",
      supportRequest,
    })
  } catch (error) {
    console.error("❌ Error approving request:", error)
    res.status(500).json({ message: "Error approving request" })
  }
})

// Add this route for rejecting requests
router.post("/support/:id/reject", isAuthenticated, isMaster, async (req, res) => {
  try {
    const { id } = req.params
    const { rejectionReason, masterComments } = req.body

    const supportRequest = await SupportRequest.findById(id).populate("customer")

    if (!supportRequest) {
      return res.status(404).json({ message: "Support request not found" })
    }

    // Update request status
    supportRequest.approvalStatus = "rejected"
    supportRequest.status = "rejected"
    supportRequest.rejectionReason = rejectionReason
    supportRequest.masterComments = masterComments
    supportRequest.approvedBy = req.session.user._id

    await supportRequest.save()

    // Send rejection email
    try {
      if (supportRequest.customer && supportRequest.customer.email) {
        await sendGuestRejectionNotification(supportRequest)
        console.log("✅ Rejection email sent")
      }
    } catch (emailError) {
      console.error("❌ Failed to send rejection email:", emailError)
    }

    res.json({
      success: true,
      message: "Request rejected",
      supportRequest,
    })
  } catch (error) {
    console.error("❌ Error rejecting request:", error)
    res.status(500).json({ message: "Error rejecting request" })
  }
})

// Spare Part Routes
router.get("/master/spare-parts", isAuthenticated, isMaster, async (req, res) => {
  try {
    const spareParts = await SparePart.find()
    res.json(spareParts)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error fetching spare parts" })
  }
})

router.post("/master/spare-parts/create", isAuthenticated, isMaster, async (req, res) => {
  try {
    const { name, description, quantity } = req.body
    const newSparePart = new SparePart({ name, description, quantity })
    await newSparePart.save()
    res.status(201).json({ message: "Spare part created successfully", sparePart: newSparePart })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error creating spare part" })
  }
})

router.put("/master/spare-parts/:id", isAuthenticated, isMaster, async (req, res) => {
  try {
    const { id } = req.params
    const { name, description, quantity } = req.body
    const updatedSparePart = await SparePart.findByIdAndUpdate(id, { name, description, quantity }, { new: true })
    if (!updatedSparePart) {
      return res.status(404).json({ message: "Spare part not found" })
    }
    res.json({ message: "Spare part updated successfully", sparePart: updatedSparePart })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error updating spare part" })
  }
})

router.delete("/master/spare-parts/:id", isAuthenticated, isMaster, async (req, res) => {
  try {
    const { id } = req.params
    const deletedSparePart = await SparePart.findByIdAndDelete(id)
    if (!deletedSparePart) {
      return res.status(404).json({ message: "Spare part not found" })
    }
    res.json({ message: "Spare part deleted successfully" })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error deleting spare part" })
  }
})

// Help Article Routes
router.get("/master/help-articles", isAuthenticated, isMaster, async (req, res) => {
  try {
    const helpArticles = await HelpArticle.find()
    res.json(helpArticles)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error fetching help articles" })
  }
})

router.post("/master/help-articles/create", isAuthenticated, isMaster, async (req, res) => {
  try {
    const { title, content } = req.body
    const newHelpArticle = new HelpArticle({ title, content })
    await newHelpArticle.save()
    res.status(201).json({ message: "Help article created successfully", helpArticle: newHelpArticle })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error creating help article" })
  }
})

router.put("/master/help-articles/:id", isAuthenticated, isMaster, async (req, res) => {
  try {
    const { id } = req.params
    const { title, content } = req.body
    const updatedHelpArticle = await HelpArticle.findByIdAndUpdate(id, { title, content }, { new: true })
    if (!updatedHelpArticle) {
      return res.status(404).json({ message: "Help article not found" })
    }
    res.json({ message: "Help article updated successfully", helpArticle: updatedHelpArticle })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error updating help article" })
  }
})

router.delete("/master/help-articles/:id", isAuthenticated, isMaster, async (req, res) => {
  try {
    const { id } = req.params
    const deletedHelpArticle = await HelpArticle.findByIdAndDelete(id)
    if (!deletedHelpArticle) {
      return res.status(404).json({ message: "Help article not found" })
    }
    res.json({ message: "Help article deleted successfully" })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Error deleting help article" })
  }
})

export { router as masterRoutes }
