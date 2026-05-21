import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import tourRoutes from './routes/tours.js'
import slotRoutes from './routes/slots.js'
import bookingRoutes from './routes/bookings.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

//middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

//route
app.use('/api/tours', tourRoutes)
app.use('/api/slots', slotRoutes)
app.use('/api/bookings', bookingRoutes)

//test route
app.get('/', (req, res) => {
    res.json({ message: 'Bui Tour API is running!' })
})

//error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(500).json({ error: 'Something went wrong!' })
})

//start server 
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
})