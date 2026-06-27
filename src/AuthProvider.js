import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
	const [user, setUser] = useState(null);
	const [authLoading, setAuthLoading] = useState(true);

	// 1. Fungsi untuk memuat session dari AsyncStorage (Auto Login)
	useEffect(() => {
		const loadSession = async () => {
			try {
				const savedUser = await AsyncStorage.getItem('@user_session');
				const savedToken = await AsyncStorage.getItem('@user_token');

				if (savedUser && savedToken) {
					const parsedUser = JSON.parse(savedUser);

					setUser({
						id: parsedUser.id,
						profile_id: parsedUser.profile_id,
						username: parsedUser.username,
						role: parsedUser.role || null,
						nama: parsedUser.nama || null,
						is_complete: parsedUser.is_complete
					});
				} else {
					setUser(null);
				}
			} catch (error) {
				console.error("Error loading session:", error);
				setUser(null);
			} finally {
				setAuthLoading(false);
			}
		};

		loadSession();
		// logout();

	}, []);

	// 2. Fungsi untuk refresh data user (misal setelah update profile atau validasi ulang ke server)
	const refreshUser = async () => {
		try {
			const savedToken = await AsyncStorage.getItem('@user_token');
			const savedUser = await AsyncStorage.getItem('@user_session');

			if (!savedToken || !savedUser) return;

			const currentUser = JSON.parse(savedUser);

			const response = await fetch(`https://${process.env.EXPO_PUBLIC_API_HOST}/api/users/profile/${currentUser.id}`, {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' },
			});

			if (response.ok) {
				const resData = await response.json(); 
				const updatedProfile = resData.data || resData;

				// Simpan data terbaru ke storage lokal
				const newUserData = {
					id: currentUser.id,
					profile_id: updatedProfile.profile_id || updatedProfile.id || currentUser.profile_id,
					username: updatedProfile.username || currentUser.username,
					role: updatedProfile.role || currentUser.role,
					nama: updatedProfile.nama || currentUser.nama,
					is_complete: updatedProfile.is_complete !== undefined ? updatedProfile.is_complete : currentUser.is_complete
				};

				await AsyncStorage.setItem('@user_session', JSON.stringify(newUserData));

				// Update state
				setUser(newUserData);
			}
		} catch (error) {
			console.error("Error refreshing user:", error);
		}
	};

	// 3. Tambahkan fungsi logout di sini agar logika hapus AsyncStorage terpusat
	const logout = async () => {
		try {
			setUser(null);
			await AsyncStorage.removeItem('@user_token');
			await AsyncStorage.removeItem('@user_session');
			console.log('Session cleared successfully on logout.');
		} catch (error) {
			console.error('Error on logout:', error);
		}
	};

	const login = async (username, password) => {
		const response = await fetch(`https://${process.env.EXPO_PUBLIC_API_HOST}/api/users/login`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ username, password })
		});

		const resData = await response.json();
		console.log(resData);

		if (!response.ok) {
			return resData;
		}

		// Simpan token dan data user ke storage lokal
		await AsyncStorage.setItem('@user_token', resData.data.token);
		await AsyncStorage.setItem('@user_session', JSON.stringify(resData.data.user));

		// Update state global agar UI langsung berubah ke halaman utama
		setUser(resData.data.user);
	};

	const updateIsComplete = async () => {
		const updated = { ...user, is_complete: true };
		try {
			await AsyncStorage.setItem('@user_session', JSON.stringify(updated));
		} catch (e) {
			console.error(e);
		}
		setUser(updated);
	}

	return (
		<AuthContext.Provider value={{ user, setUser, updateIsComplete, refreshUser, authLoading, logout, login }}>
			{children}
		</AuthContext.Provider>
	);
};

export const useAuth = () => useContext(AuthContext);