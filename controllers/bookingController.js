import { supabase } from '../config/supabase.js'
import { generateBookingReference } from '../utils/generateReference.js'

export const createBooking = async (req, res) => {
    try {
        const {
            slot_id,
            number_of_people,
            customer_name,
            customer_email,
            customer_phone,
            pickup_location,
            preferred_contact,
            payment_method,
            special_requests
        } = req.body

        // Validate required fields
        const requiredFields = ['slot_id', 'number_of_people', 'customer_name', 'customer_email', 'customer_phone', 'preferred_contact', 'payment_method']
        for (const field of requiredFields) {
            if (!req.body[field]) {
                return res.status(400).json({
                    success: false,
                    error: `Missing required field: ${field}`
                })
            }
        }

        const { data: slot, error: slotError } = await supabase
            .from('tour_slots')
            .select(`
        *,
        tours (
          id,
          title,
          price
        )
      `)
            .eq('id', slot_id)
            .single()

        if (slotError || !slot) {
            return res.status(404).json({ success: false, error: 'Slot not found' })
        }
        const total_price = slot.tours.price * number_of_people
        const booking_reference = generateBookingReference()
        const { data: booking, error: bookingError } = await supabase
            .from('bookings')
            .insert({
                booking_reference,
                tour_id: slot.tour_id,
                slot_id,
                tour_date: slot.tour_date,
                tour_time: slot.tour_time,
                number_of_people,
                customer_name,
                customer_email,
                customer_phone,
                pickup_location: pickup_location || null,
                preferred_contact,
                payment_method,
                total_price,
                special_requests: special_requests || null,
                status: 'pending',
                payment_status: payment_method === 'cash_on_tour' ? 'cash_collected' : 'pending'
            })
            .select()
            .single()

        if (bookingError) throw bookingError
        res.status(201).json({
            success: true,
            data: booking,
            message: 'Booking created successfully'
        })
    } catch (error) {
        console.error('Create booking error:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

export const getBookingByReference = async (req, res) => {
    try {
        const { reference } = req.params

        const { data, error } = await supabase
            .from('bookings')
            .select(`
        *,
        tours (
          title,
          description,
          image_url
        )
      `)
            .eq('booking_reference', reference.toUpperCase())
            .single()

        if (error || !data) {
            return res.status(404).json({ success: false, error: 'Booking not found' })
        }

        res.json({ success: true, data })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
}

export const getBookingsByEmail = async (req, res) => {
    try {
        const { email } = req.params

        const { data, error } = await supabase
            .from('bookings')
            .select(`
        *,
        tours (
          title,
          image_url
        )
      `)
            .eq('customer_email', email)
            .order('created_at', { ascending: false })

        if (error) throw error

        res.json({ success: true, data })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
}

export const updatePaymentStatus = async (req, res) => {
    try {
        const { bookingId, paymentStatus, paymentDetails, bookingStatus } = req.body

        const updateData = {
            payment_status: paymentStatus
        }

        if (paymentDetails) {
            updateData.payment_details = paymentDetails
        }

        if (bookingStatus) {
            updateData.status = bookingStatus
        } else if (paymentStatus === 'paid') {
            updateData.status = 'confirmed'
        }

        const { data, error } = await supabase
            .from('bookings')
            .update(updateData)
            .eq('id', bookingId)
            .select()
            .single()

        if (error) throw error

        res.json({ success: true, data })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
}

export const cancelBooking = async (req, res) => {
    try {
        const { reference } = req.params

        const { data, error } = await supabase
            .from('bookings')
            .update({
                status: 'cancelled',
                payment_status: 'cancelled'
            })
            .eq('booking_reference', reference.toUpperCase())
            .select()
            .single()

        if (error) throw error

        if (!data) {
            return res.status(404).json({ success: false, error: 'Booking not found' })
        }

        res.json({
            success: true,
            data,
            message: 'Booking cancelled successfully'
        })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
}