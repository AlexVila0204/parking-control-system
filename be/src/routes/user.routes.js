const express = require('express');
const router = express.Router();

router.get('/test', (req, res) => {
  res.json({ message: 'User routes funciona' });
});

module.exports = router;