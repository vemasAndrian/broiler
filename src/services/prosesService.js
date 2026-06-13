import { supabase } from "../../lib/supabase";
import { getUserProfile } from "./profileService";

// export const getAllProses = async (user_id) => {
//     const { data, error } = await supabase
//         .from('proses')
//         .select('*')
//         .not('status', 'in', '("Selesai","Dibatalkan")')
//         .eq('user_id', user_id)
//         .order('created_at', { ascending: false });

//     if (error) { throw new Error(error.message) }

//     return data;
// }

export const getDetailProses = async (id) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/driver/proses/${id}`, {
        method: 'GET',
    });

    const resData = await response.json();

    return resData;
}

export const updateStatusProses = async (updateData, id) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/driver/proses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
    });

    const resData = await response.json();

    return resData;
}

export const updateProses = async (updateData, id) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/admin/proses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
    });

    const resData = await response.json();

    return resData;
}

export const getLatestProses = async () => {
    const { data, error } = await supabase
        .from('proses')
        .select('no_order')
        .order('id', { ascending: false })
        .limit(1);

    return { data, error };
}

export const insertLocations = async (locationData) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/admin/proses/location`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(locationData)
    });

    const resData = await response.json();
    console.log(resData);

    return resData;
}

export const insertProses = async (prosesData) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/admin/proses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prosesData)
    });

    const resData = await response.json();
    console.log(resData);

    return resData;
}

export const insertProsesItem = async (itemData) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/admin/proses/item`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemData)
    });

    const resData = await response.json();

    return resData;
}

export const getDalamPerjalananOrSiapProses = async (id) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/driver/${id}/proses`, {
        method: 'GET',
    });

    const resData = await response.json();

    return resData;
}

export const getAllProses = async () => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/admin/proses`, {
        method: 'GET',
    });

    const resData = await response.json();

    return resData;
}

export const handleLanjutkanProses = async (updateData, id) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/driver/proses/${id}`, {
        method: 'GET',
    });

    const resData = await response.json();

    return resData;
}

export const handleBatalkanProses = async (id) => {
    const { error } = await supabase
        .from('proses')
        .update({ status: 'Dibatalkan', canceled_at: new Date().toISOString() })
        .eq('id', id)

    return error;
}

export const updateLocation = async (id, locationData) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/admin/proses/location/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(locationData)
    });

    const resData = await response.json();

    return resData;
}

export const deleteProsesItemsByProsesId = async (id) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/admin/proses/item/${id}`, {
        method: 'DELETE',
    });

    const resData = await response.json();

    return resData;
}