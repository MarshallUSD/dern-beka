```js file="routes/guest.js"
[v0-no-op-code-block-prefix]import express from 'express';
const router = express.Router();

// Define guest routes here
// Example:
router.get('/', (req, res) => {
  res.send('Welcome Guest!');
});

export const guestRoutes = router
