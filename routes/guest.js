import express from 'express';
const router = express.Router();

// Define guest routes here
// Example:
router.get('/', (req, res) => {
  res.send('Welcome Guest!');
});

export const guestRoutes = router
