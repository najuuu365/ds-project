const express = require('express');
const router = express.Router();
const { predictChurn } = require('../controllers/predictionController');

router.post('/predict', predictChurn);

module.exports = router;
