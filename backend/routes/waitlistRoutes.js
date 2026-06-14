const express = require('express');
const router = express.Router();
const { registerWaitlist } = require('../controllers/waitlistController');

router.post('/', registerWaitlist);

module.exports = router;
