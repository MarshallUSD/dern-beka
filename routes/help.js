import express from "express"

const router = express.Router()

router.get("/", (req, res) => {
  res.send("Help page")
})

export const helpRoutes = router
