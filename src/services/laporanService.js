import { supabase } from "../../lib/supabase";

export const getLaporanData = async (filter) => {
    const now = new Date();
    let startDate = new Date();
    let endDate = new Date();

    if (filter === 'Hari') {
        // Dari jam 00:00:00 Hari Ini sampai jam 23:59:59 Hari Ini
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
    }
    else if (filter === 'Bulan') {
        // Dari tanggal 1 Jam 00:00:00 di bulan ini sampai akhir bulan ini
        startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    }
    else if (filter === 'Tahun') {
        // Dari 1 Januari Jam 00:00:00 di tahun ini sampai 31 Desember
        startDate = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
        endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
    }

    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/admin/laporan/${startDate.toLocaleString('sv-SE').replace('T', ' ')}/${endDate.toLocaleString('sv-SE').replace('T', ' ')}`, {
        method: 'GET',
    });

    const resData = await response.json();

    return resData;
}