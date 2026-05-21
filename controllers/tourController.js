import { supabase } from '../config/supabase.js'

export const getAllTours = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('tours')
            .select('*')
            .eq('status', 'active')
            .order('id')

        if (error) throw error

        res.json({ success: true, data })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
}

export const getTourById = async (req, res) => {
    try {
        const { id } = req.params

        const { data: tour, error: tourError } = await supabase
            .from('tours')
            .select('*')
            .eq('id', id)
            .single()

        if (tourError) throw tourError

        const { data: slots, error: slotsError } = await supabase
            .from('tour_slots')
            .select('*')
            .eq('tour_id', id)
            .eq('status', 'available')
            .gte('tour_date', new Date().toISOString().split('T')[0])
            .order('tour_date')
            .order('tour_time')

        if (slotsError) throw slotsError

        res.json({
            success: true,
            data: { ...tour, slots }
        })
    } catch (error) {
        res.status(500).json({ success: false, error: error.message })
    }
}