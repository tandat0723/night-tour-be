export const generateBookingReference = () => {
    const prefix = 'SGN'
    const random = Math.random().toString(36).substring(2, 8).toUpperCase()
    return `${prefix}-${random}`
}