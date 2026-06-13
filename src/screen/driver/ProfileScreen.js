import React, { useCallback, useEffect, useState } from 'react';
import {
	StyleSheet,
	View,
	Text,
	Image,
	TouchableOpacity,
	ScrollView,
	Alert,
	ActivityIndicator
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../AuthProvider';
import LoadingOverlay from '../../komponen/LoadingOverlay';
import { getUserProfile, handleUserLogout } from '../../services/profileService';
import dateFormatter from '../../lib/dateFormatter';
import { useFocusEffect } from '@react-navigation/native';

export default function ProfileScreen({ navigation }) {
	const [userData, setUserData] = useState({
		username: '',
		nama: '',
		tgl_lahir: '',
		tempat_lahir: '',
		alamat: '',
		no_telp: '',
		no_kendaraan: '',
		avatar: ''
	})
	const { user, logout } = useAuth();
	const [loading, setLoading] = useState(false);

	async function loadData() {
		setLoading(true);

		const result = await getUserProfile(user.id);
		if (result.error) {
			Alert.alert("Terjadi kesalahan", "Gagal memuat data profile")
			console.log(result.message);
			setLoading(false);
			return;
		}

		setUserData({ ...userData, ...result.data });
		setLoading(false);
	}

	useFocusEffect(
		useCallback(() => {
			loadData();
		}, [])
	);

	async function handleLogout() {
		await logout();
	}

	return (
		<SafeAreaView style={styles.container}>
			<ScrollView contentContainerStyle={styles.scrollContent}>
				<LoadingOverlay visible={loading} message='Memuat...' />

				{/* HEADER: FOTO & NAMA SINGKAT */}
				<View style={styles.headerSection}>
					<View style={styles.avatarContainer}>
						{userData.avatar ? (
							<Image style={{ width: 100, height: 100, borderRadius: 50 }} source={{ uri: userData.avatar }} />
						) : (
							<Ionicons name="person-outline" size={60} color="#7f8c8d" />
						)}
					</View>
					<Text style={styles.shortName}>{userData.username}</Text>
				</View>

				{/* CARD 1: PERSONAL DATA */}
				<View style={styles.infoCard}>
					<Text style={styles.sectionTitle}>Personal Data</Text>
					<View style={styles.infoRow}>
						<MaterialCommunityIcons name="account-outline" size={20} color="#666" style={styles.iconStyle} />
						<Text style={styles.labelText}>Nama</Text>
						<Text style={styles.colon}>:</Text>
						<Text style={styles.valueText}>{userData.nama}</Text>
					</View>
					<View style={styles.infoRow}>
						<MaterialCommunityIcons name="calendar-range-outline" size={20} color="#666" style={styles.iconStyle} />
						<Text style={styles.labelText}>Tgl Lahir</Text>
						<Text style={styles.colon}>:</Text>
						<Text style={styles.valueText}>{userData.tempat_lahir}, {dateFormatter(userData.tgl_lahir)}</Text>
					</View>
					<View style={styles.infoRow}>
						<MaterialCommunityIcons name="map-marker-outline" size={20} color="#666" style={styles.iconStyle} />
						<Text style={styles.labelText}>Alamat</Text>
						<Text style={styles.colon}>:</Text>
						<Text style={styles.valueText}>{userData.alamat}</Text>
					</View>
				</View>

				{/* CARD 2: CONTACT & VEHICLE */}
				<View style={styles.infoCard}>
					<Text style={styles.sectionTitle}>Contact & Vehicle</Text>
					<View style={styles.infoRow}>
						<MaterialCommunityIcons name="phone-outline" size={20} color="#666" style={styles.iconStyle} />
						<Text style={styles.labelText}>No Telepon</Text>
						<Text style={styles.colon}>:</Text>
						<Text style={styles.valueText}>{userData.no_telp}</Text>
					</View>
					<View style={styles.infoRow}>
						<MaterialCommunityIcons name="car-outline" size={20} color="#666" style={styles.iconStyle} />
						<Text style={styles.labelText}>Plat Kendaraan</Text>
						<Text style={styles.colon}>:</Text>
						<Text style={styles.valueText}>{userData.no_kendaraan}</Text>
					</View>
				</View>

				{/* TOMBOL AKSI */}
				<View style={styles.actionSection}>
					<TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('editProfile', { userData })}>
						<MaterialCommunityIcons name="pencil-outline" size={20} color="#666" style={styles.iconStyle} />
						<Text style={styles.actionButtonText}>Edit Profil</Text>
					</TouchableOpacity>

					<TouchableOpacity style={styles.actionButton} onPress={handleLogout}>
						<MaterialCommunityIcons name="logout" size={20} color="#666" style={{ backgroundColor: '#F6BEBE' }} />
						<Text style={styles.actionButtonText}>Keluar</Text>
					</TouchableOpacity>
				</View>

			</ScrollView>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#fff',
	},
	scrollContent: {
		padding: 20,
	},
	headerSection: {
		alignItems: 'center',
		marginBottom: 30,
		marginTop: 20,
	},
	avatarContainer: {
		width: 100,
		height: 100,
		borderRadius: 50,
		borderWidth: 1,
		borderColor: '#bdc3c7',
		justifyContent: 'center',
		alignItems: 'center',
		marginBottom: 15,
	},
	shortName: {
		fontSize: 22,
		fontWeight: 'bold',
		color: '#2c3e50',
	},
	sectionTitle: {
		fontSize: 16,
		fontWeight: 'bold',
		color: '#2c3e50',
		marginBottom: 8,
	},
	infoCard: {
		backgroundColor: '#f2f2f2', // Abu-abu muda sesuai gambar
		borderRadius: 20,
		padding: 15,
		marginBottom: 15,
		elevation: 2, // Shadow halus Android
		shadowColor: '#000', // Shadow halus iOS
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
	},
	infoRow: {
		flexDirection: 'row',
		marginBottom: 7
	},
	labelText: {
		flex: 1.8, // Mengatur lebar label agar sejajar
		fontSize: 14,
		color: '#4f4f4f',
	},
	iconStyle: {
		marginRight: 10,
		backgroundColor: '#A0C1F6',
		borderRadius: 3
	},
	colon: {
		width: 15,
		fontSize: 14,
		color: '#4f4f4f',
	},
	valueText: {
		flex: 3,
		fontSize: 14,
		color: '#2c3e50',
		fontWeight: '500',
	},
	emailText: {
		color: '#3498db', // Biru untuk email sesuai gambar
		textDecorationLine: 'underline',
	},
	actionSection: {
		marginTop: 7,
	},
	actionButton: {
		flexDirection: 'row',
		alignItems: 'center',
		backgroundColor: '#fff',
		padding: 15,
		borderRadius: 10,
		marginBottom: 10,
		// Shadow untuk tombol agar terlihat timbul
		elevation: 3,
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.1,
		shadowRadius: 2,
	},
	actionButtonText: {
		fontSize: 16,
		fontWeight: 'bold',
		marginLeft: 10,
		color: '#2c3e50',
	},
});