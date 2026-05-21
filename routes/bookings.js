import express from 'express'
import {
    createBooking,
    getBookingByReference,
    getBookingsByEmail,
    updatePaymentStatus,
    cancelBooking
} from '../controllers/bookingController.js'

const router = express.Router()

router.post('/', createBooking)
router.get('/reference/:reference', getBookingByReference)
router.get('/email/:email', getBookingsByEmail)
router.put('/payment', updatePaymentStatus)
router.put('/cancel/:reference', cancelBooking)

export default router