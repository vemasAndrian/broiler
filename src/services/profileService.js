import { supabase } from "../../lib/supabase";

export const getUserProfile = async (id) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/users/profile/${id}`, {
        method: 'GET',
    });

    const resData = await response.json();

    return resData;
}

export const handleUserLogout = async () => {
    await supabase.auth.signOut();
}

export const handleLengkapiDataUser = async (data) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/users/profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    const resData = await response.json();

    return resData;
}

export const handleUserUpdate = async (updateData, id) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/users/profile/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
    });

    const resData = await response.json();

    return resData;
}

export const getUserSupir = async () => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/admin/profile?role=supir`, {
        method: 'GET',
    });

    const resData = await response.json();

    return resData;
}

export const deleteUser = async (id) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/admin/user/${id}`, {
        method: 'DELETE',
    });

    const resData = await response.json();

    return resData;
}

export const handleRegisterUser = async (data) => {
    const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    const resData = await response.json();

    return resData;
}