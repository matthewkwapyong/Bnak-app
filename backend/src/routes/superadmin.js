const express = require('express')
const { requireAuth, requireRole } = require('../middleware/auth')
const {
  createBranch, getBranches, getBranchById, toggleBranchStatus,
  createManager, getManagers, toggleManagerStatus, transferManager, getAnalytics
} = require('../controllers/superadminController')

const router = express.Router()

router.use(requireAuth)
router.use(requireRole('superadmin'))

router.get('/analytics', getAnalytics)

router.post('/branches', createBranch)
router.get('/branches', getBranches)
router.get('/branches/:id', getBranchById)
router.patch('/branches/:id/:action', toggleBranchStatus)

router.post('/managers', createManager)
router.get('/managers', getManagers)
router.patch('/managers/:id/:action', toggleManagerStatus)
router.patch('/managers/:id/transfer', transferManager)

module.exports = router
