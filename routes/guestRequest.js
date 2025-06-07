import express from "express"
import User from "../models/User.js"
import SupportRequest from "../models/SupportRequest.js"
import { sendAccountCreationNotification } from "../utils/emailService.js"

const router = express.Router()

// Submit support request without login (auto-create account)
router.post("/submit-guest-request", async (req, res) => {
  try {
    const {
      title,
      description,
      deviceType,
      urgency,
      guestName,
      guestEmail,
      guestPhone,
      region,
      // Additional user info for account creation
      firstName,
      lastName,
      accountType,
      businessName,
      address,
    } = req.body

    console.log("📝 Processing guest request submission...")

    // Validate required fields
    if (!title || !description || !guestEmail || !guestName || !region) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields",
      })
    }

    // Check if user already exists
    let existingUser = await User.findOne({ email: guestEmail })
    let newAccountInfo = null

    if (!existingUser) {
      // Generate secure credentials for new user
      const { generateSecurePassword, generateUsername } = await import("../utils/emailService.js")
      const securePassword = generateSecurePassword(12)
      const username = generateUsername(
        guestEmail,
        firstName || guestName.split(" ")[0],
        lastName || guestName.split(" ")[1],
      )

      // Create new user account
      const newUser = new User({
        email: guestEmail,
        password: securePassword,
        firstName: firstName || guestName.split(" ")[0] || "Guest",
        lastName: lastName || guestName.split(" ").slice(1).join(" ") || "User",
        phone: guestPhone || "Not provided",
        accountType: accountType || "individual",
        businessName: businessName || "",
        username: username,
        region: region,
        address: {
          street: address?.street || "",
          city: address?.city || "Tashkent",
          state: address?.state || "Tashkent",
          zipCode: address?.zipCode || "",
          country: address?.country || "Uzbekistan",
        },
      })

      await newUser.save()
      console.log("✅ New user account created")

      newAccountInfo = {
        email: guestEmail,
        username: username,
        password: securePassword,
        userId: newUser._id,
      }

      existingUser = newUser
    }

    // Create support request
    const supportRequest = new SupportRequest({
      title,
      description,
      deviceType: deviceType || "other",
      urgency: urgency || "medium",
      customer: existingUser._id,
      region: region,
      status: "pending",
      approvalStatus: "pending_approval",
      guestName,
      guestEmail,
      guestPhone,
      isGuestRequest: false, // Since we created an account
    })

    await supportRequest.save()
    console.log("✅ Support request created")

    // Send account creation email if new account was created
    if (newAccountInfo) {
      try {
        await sendAccountCreationNotification(newAccountInfo, supportRequest)
        console.log("✅ Account creation email sent")
      } catch (emailError) {
        console.error("❌ Failed to send account creation email:", emailError)
      }
    }

    res.status(201).json({
      success: true,
      message: newAccountInfo
        ? "Request submitted successfully! Account created and login details sent to your email."
        : "Request submitted successfully! Linked to your existing account.",
      requestId: supportRequest._id,
      accountCreated: !!newAccountInfo,
    })
  } catch (error) {
    console.error("❌ Error processing guest request:", error)
    res.status(500).json({
      success: false,
      error: "Failed to process request",
      details: error.message,
    })
  }
})

export { router as guestRequestRoutes }
