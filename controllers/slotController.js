import { supabase } from '../config/supabase.js'

export const getSlotsByTour = async (req, res) => {
    try {
        const { tourId } = req.params

        const { data, error } = await supabase
            .from('tour_slots')
            .select(`
        *,
        tours (
          id,
          title,
          price
        )
      `)
            .eq('tour_id', tourId)
            .eq('status', 'available')
            .gte('tour_date', new Date().toISOString().split('T')[0])
            .order('tour_date')
            .order('tour_time')

        if (error) throw error

        res.json({ success: true, data })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
}

export const getSlotById = async (req, res) => {
    try {
        const { id } = req.params

        const { data, error } = await supabase
            .from('tour_slots')
            .select(`
        *,
        tours (
          id,
          title,
          price,
          description
        )
      `)
            .eq('id', id)
            .single()

        if (error) throw error

        res.json({ success: true, data })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
}