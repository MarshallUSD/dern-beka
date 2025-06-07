import express from "express"
import { isAuthenticated } from "./auth.js"
import User from "../models/User.js"
import SupportRequest from "../models/SupportRequest.js"

const router = express.Router()

// Get statistics by region (Admin and Master access)
router.get("/statistics/regions", isAuthenticated, async (req, res) => {
  try {
    // Check if user is admin or master
    if (!req.session.isAdmin && !req.session.isMaster) {
      return res.status(403).json({ message: "Access denied" })
    }

    const { region, startDate, endDate } = req.query

    // Build query filters
    const userFilter = {}
    const requestFilter = {}

    if (region && region !== "all") {
      userFilter.region = region
      requestFilter.region = region
    }

    if (startDate && endDate) {
      requestFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      }
    }

    // Get user statistics by region
    const userStats = await User.aggregate([
      { $match: userFilter },
      {
        $group: {
          _id: "$region",
          totalUsers: { $sum: 1 },
          customers: {
            $sum: { $cond: [{ $and: [{ $eq: ["$isAdmin", false] }, { $eq: ["$isMaster", false] }] }, 1, 0] },
          },
          admins: { $sum: { $cond: ["$isAdmin", 1, 0] } },
          masters: { $sum: { $cond: ["$isMaster", 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ])

    // Get request statistics by region
    const requestStats = await SupportRequest.aggregate([
      { $match: requestFilter },
      {
        $group: {
          _id: {
            region: "$region",
            status: "$status",
          },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: "$_id.region",
          totalRequests: { $sum: "$count" },
          statusBreakdown: {
            $push: {
              status: "$_id.status",
              count: "$count",
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ])

    // Get urgency statistics by region
    const urgencyStats = await SupportRequest.aggregate([
      { $match: requestFilter },
      {
        $group: {
          _id: {
            region: "$region",
            urgency: "$urgency",
          },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: "$_id.region",
          urgencyBreakdown: {
            $push: {
              urgency: "$_id.urgency",
              count: "$count",
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ])

    // Get device type statistics by region
    const deviceStats = await SupportRequest.aggregate([
      { $match: requestFilter },
      {
        $group: {
          _id: {
            region: "$region",
            deviceType: "$deviceType",
          },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: "$_id.region",
          deviceBreakdown: {
            $push: {
              deviceType: "$_id.deviceType",
              count: "$count",
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ])

    // Combine all statistics
    const regions = [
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
    ]

    const combinedStats = regions.map((regionName) => {
      const userStat = userStats.find((stat) => stat._id === regionName) || {
        _id: regionName,
        totalUsers: 0,
        customers: 0,
        admins: 0,
        masters: 0,
      }

      const requestStat = requestStats.find((stat) => stat._id === regionName) || {
        _id: regionName,
        totalRequests: 0,
        statusBreakdown: [],
      }

      const urgencyStat = urgencyStats.find((stat) => stat._id === regionName) || {
        _id: regionName,
        urgencyBreakdown: [],
      }

      const deviceStat = deviceStats.find((stat) => stat._id === regionName) || {
        _id: regionName,
        deviceBreakdown: [],
      }

      return {
        region: regionName,
        users: userStat,
        requests: requestStat,
        urgency: urgencyStat,
        devices: deviceStat,
      }
    })

    res.json({
      success: true,
      data: combinedStats,
      filters: { region, startDate, endDate },
    })
  } catch (error) {
    console.error("❌ Error fetching statistics:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching statistics",
      error: error.message,
    })
  }
})

// Get overall statistics summary
router.get("/statistics/summary", isAuthenticated, async (req, res) => {
  try {
    if (!req.session.isAdmin && !req.session.isMaster) {
      return res.status(403).json({ message: "Access denied" })
    }

    const totalUsers = await User.countDocuments()
    const totalRequests = await SupportRequest.countDocuments()
    const pendingRequests = await SupportRequest.countDocuments({ approvalStatus: "pending_approval" })
    const approvedRequests = await SupportRequest.countDocuments({ approvalStatus: "approved" })
    const rejectedRequests = await SupportRequest.countDocuments({ approvalStatus: "rejected" })

    // Get top regions by request count
    const topRegions = await SupportRequest.aggregate([
      {
        $group: {
          _id: "$region",
          requestCount: { $sum: 1 },
        },
      },
      { $sort: { requestCount: -1 } },
      { $limit: 5 },
    ])

    res.json({
      success: true,
      summary: {
        totalUsers,
        totalRequests,
        pendingRequests,
        approvedRequests,
        rejectedRequests,
        topRegions,
      },
    })
  } catch (error) {
    console.error("❌ Error fetching summary:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching summary",
    })
  }
})

export { router as statisticsRoutes }
