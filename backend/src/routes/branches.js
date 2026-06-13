const express = require('express')
const { getAllBranches } = require('../controllers/branchController')

const router = express.Router()

// Public endpoint, no auth required
router.get('/', getAllBranches)

module.exports = router
