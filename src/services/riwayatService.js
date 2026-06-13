import { supabase } from "../../lib/supabase";

export const getDetailRiwayat = async (id) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/driver/riwayat/${id}`, {
        method: 'GET',
    });

    const resData = await response.json();

    return resData;
}

export const getAllRiwayat = async (id) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/driver/${id}/riwayat`, {
        method: 'GET',
    });

    const resData = await response.json();

    return resData;
}

export const getSelesaiOrDibatalkanProses = async () => {
    const { data, error } = await supabase
        .from('proses')
        .select(`
            *,
            profiles (
                nama,
                no_kendaraan,
                avatar
            )
        `)
        .in('status', ['Selesai', 'Dibatalkan'])
        .order('created_at', { ascending: false });
    
    return { data, error };
}