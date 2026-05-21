import express from 'express'
import { getSlotsByTour, getSlotById } from '../controllers/slotController.js'

const router = express.Router()

router.get('/tour/:tourId', getSlotsByTour)
router.get('/:id', getSlotById)

export default router