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

			const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/users/profile/${currentUser.id}`, {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' },
			});

			if (response.ok) {
				const resData = await response.json(); // Format response disamakan dari backend

				// Simpan data terbaru ke storage lokal
				await AsyncStorage.setItem('@user_session', JSON.stringify(resData));

				// Update state
				setUser({
					id: resData.id,
					username: resData.username,
					role: resData.role || null,
					nama: resData.nama || null,
					is_complete: resData.is_complete
				});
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
		const response = await fetch(`http://${process.env.EXPO_PUBLIC_API_HOST}:4000/api/users/login`, {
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

	const updateIsComplete = () => {
		setUser({ ...user, is_complete: true })
	}

	return (
		<AuthContext.Provider value={{ user, setUser, updateIsComplete, refreshUser, authLoading, logout, login }}>
			{children}
		</AuthContext.Provider>
	);
};

export const useAuth = () => useContext(AuthContext);