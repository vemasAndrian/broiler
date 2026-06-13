import React, { useCallback, useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, FlatList, Alert, RefreshControl, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../AuthProvider';
import { getAllProses, getDalamPerjalananOrSiapProses } from '../../services/prosesService';

const getStepColors = (status) => {
	const inactive = '#D1D5DB'; // Abu-abu
	const active = '#1a73e8';   // Biru sesuai tema kamu

	const config = {
		'Siap': [active, inactive, inactive],
		'Dalam Perjalanan': [active, active, inactive],
		'Selesai': [active, active, active],
	};

	return config[status] || [inactive, inactive, inactive];
};

function formatTanggal(dateString) {
	const date = new Date(dateString);

	return date.toLocaleDateString('id-ID', {
		day: 'numeric',
		month: 'long',
		year: 'numeric'
	});
}

export default function DashboardScreen({ navigation }) {
	const [dataProses, setDataProses] = useState([]);
	const [loading, setLoading] = useState(false);
	const { user } = useAuth();
	const [refreshing, setRefreshing] = useState(false);

	useEffect(() => {
		loadData();
	}, []);

	const loadData = async () => {
		setLoading(true);
		const resData = await getDalamPerjalananOrSiapProses(user.profile_id);

		const updatedData = resData.data?.map((item) => {
			let pgrs = 0;

			if (item.status === 'Siap') {
				pgrs = 0;
			} else if (item.status === 'Dalam Perjalanan') {
				pgrs = 0.5;
			} else {
				pgrs = 1;
			}

			const newData = { ...item, progress: pgrs }
			return newData;
		});

		setDataProses(updatedData);
		setLoading(false);
	}

	const handleRefreshData = async () => {
		setRefreshing(true);

		try {
			await loadData();
		} catch (err) {
			console.log(err);
		} finally {
			setRefreshing(false);
		}
	}

	const renderItem = ({ item }) => {
		const dotColors = getStepColors(item.status);

		return (
			<View style={styles.cardWrapper}>
				<View style={styles.card}>
					{/* HEADER: Order, Alamat, dan Icon Truck */}
					<View style={styles.cardHeader}>
						<View style={styles.cardTextWrapper}>
							<Text style={styles.orderText}>
								{item.alamat}
							</Text>
							<Text style={styles.statusLabel}>Status ({item.status})</Text>
						</View>
						<MaterialCommunityIcons name="truck-delivery" size={40} color="#1a73e8" />
					</View>

					{/* STEPPER SECTION */}
					<View style={styles.progressContainer}>
						<View style={styles.progressBarBackground}>
							<View style={[styles.progressBarFill, { width: `${item.progress * 100}%` }]} />
						</View>
						<View style={styles.dotContainer}>
							{dotColors.map((color, index) => (
								<View key={index} style={[styles.dot, { backgroundColor: color }]} />
							))}
						</View>
					</View>

					{/* DESKRIPSI TENGAH */}
					<Text style={styles.driverText}>{"Driver telah berangkat"}</Text>

					{/* GARIS PEMISAH (HR) */}
					<View style={styles.separator} />

					{/* FOOTER: Customer, Tanggal, dan Tombol View */}
					<View style={styles.footerRow}>
						<View style={styles.footerInfo}>
							<Text style={styles.infoLabel}>
								Customer: <Text style={styles.infoValue}>{item.customer || 'Burhan'}</Text>
							</Text>
							<Text style={styles.infoLabel}>
								Tanggal Kirim: <Text style={styles.infoValue}>{formatTanggal(item.tgl_penggiriman)}</Text>
							</Text>
						</View>

						<TouchableOpacity
							style={styles.viewButton}
							onPress={() => navigation.navigate('detailProses', { id: item.proses_id })}
						>
							<Text style={styles.viewButtonText}>View</Text>
						</TouchableOpacity>
					</View>
				</View>
			</View>
		);
	};

	return (
		<SafeAreaView style={styles.container}>
			{/* HEADER BIRU */}
			<View style={styles.header}>
				<View style={styles.headerContent}>
					<Image source={require('../../../assets/logo.png')} style={styles.logo} />
					<View style={styles.headerTextWrapper}>
						<Text style={styles.subHeaderText}>CV. AULIA MADINA</Text>
						<Text style={styles.mainHeaderText}>Broiler</Text>
						<Text style={styles.taglineHeaderText}>Potongan Ayam Pilihan, Segar & Higienis</Text>
					</View>
				</View>
			</View>

			{/* KONTEN UTAMA */}
			<View style={styles.content}>
				<Text style={styles.titleText}>Proses</Text>

				<FlatList
					data={dataProses}
					renderItem={renderItem}
					keyExtractor={item => item.proses_id}
					contentContainerStyle={{ paddingBottom: 100 }}
					refreshControl={
						<RefreshControl
							refreshing={refreshing}
							onRefresh={handleRefreshData}
							colors={['#1D68E4']}
						/>
					}
					ListEmptyComponent={
						<Text style={styles.emptyText}>Tidak ada data proses.</Text>
					}
				/>
			</View>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: '#fff' },
	header: {
		backgroundColor: '#28A8FD',
		padding: 20,
		justifyContent: 'center',
	},
	headerContent: { flexDirection: 'row', alignItems: 'center', marginTop: 15 },
	logo: {
		marginTop: -50,
		width: 50,
		height: 50
	},
	subHeaderText: { color: '#fff', fontSize: 10, fontWeight: 'bold', marginLeft: -2},
	mainHeaderText: { color: '#fff', fontSize: 28, fontWeight: 'bold',  marginLeft: -20, marginTop: -7 },
	taglineHeaderText: { color: '#fff', fontSize: 9, marginLeft: -20, marginTop: -5 },
	content: { flex: 1, padding: 15 },
	titleText: { fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
	cardWrapper: {
		paddingHorizontal: 15,
		paddingVertical: 8,
	},
	card: {
		backgroundColor: '#fff',
		borderRadius: 12,
		padding: 16,
		// Shadow untuk iOS & Android
		elevation: 3,
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
	},
	cardHeader: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'flex-start',
	},
	cardTextWrapper: {
		flex: 1,
		marginRight: 10,
	},
	orderText: {
		fontSize: 16,
		fontWeight: 'bold',
		color: '#000',
	},
	statusLabel: {
		fontSize: 14,
		color: '#444',
		marginTop: 4,
	},

	// Progress Bar
	progressContainer: {
		height: 20,
		justifyContent: 'center',
		marginHorizontal: 30,
		marginVertical: 20,
	},
	progressBarBackground: {
		height: 6,
		backgroundColor: '#E0E0E0',
		borderRadius: 3,
	},
	progressBarFill: {
		height: 6,
		backgroundColor: '#1a73e8',
		borderRadius: 3,
	},
	dotContainer: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		position: 'absolute',
		width: '100%',
	},
	dot: {
		width: 14,
		height: 14,
		borderRadius: 7,
		borderWidth: 2,
		borderColor: '#fff',
	},

	stepperLabelWrapper: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		marginTop: 5,
	},
	stepperLabel: {
		fontSize: 10,
		color: '#666',
		flex: 1,
	},

	driverText: {
		textAlign: 'center',
		fontSize: 12,
		color: '#333',
		marginBottom: 15,
	},
	separator: {
		height: 1,
		backgroundColor: '#EEEEEE',
		marginBottom: 15,
	},
	footerRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'flex-end',
	},
	footerInfo: {
		flex: 1,
	},
	infoLabel: {
		fontSize: 13,
		color: '#666',
		marginBottom: 4,
	},
	infoValue: {
		fontWeight: 'bold',
		color: '#000',
	},
	viewButton: {
		backgroundColor: '#1a73e8',
		paddingVertical: 8,
		paddingHorizontal: 25,
		borderRadius: 8,
	},
	viewButtonText: {
		color: '#fff',
		fontWeight: 'bold',
		fontSize: 14,
	},

	dotActive: { backgroundColor: '#1a73e8' },

	descriptionText: { textAlign: 'center', marginTop: 15, fontSize: 12, color: '#444' },

	// FAB
	fab: {
		position: 'absolute',
		bottom: 30,
		right: 20,
		backgroundColor: '#1a73e8',
		flexDirection: 'row',
		alignItems: 'center',
		paddingHorizontal: 15,
		paddingVertical: 10,
		borderRadius: 25,
		elevation: 5,
	},
	fabText: { color: '#fff', fontWeight: 'bold', marginLeft: 5 },
	emptyText: {
        textAlign: 'center',
        color: '#888888',
        marginTop: 60,
    },
});
