import React, { useState } from 'react';
import {
	StyleSheet,
	View,
	Text,
	TouchableOpacity,
	Image,
	Dimensions,
	Alert,
	ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../AuthProvider';
import { uploadImageService } from '../../services/uploadImageService';
import { imagePicker } from '../../lib/imagePicker';
import { handleLengkapiDataUser } from '../../services/profileService';

// Dapatkan lebar layar untuk membuat lingkaran yang responsif
const screenWidth = Dimensions.get('window').width;
const avatarSize = screenWidth * 0.45; // Ukuran lingkaran profil

export default function UploadFotoProfileScreen({ navigation, route }) {
	const [photoUri, setPhotoUri] = useState(null);
	const { userBiodata } = route.params ?? {};
	const [loading, setLoading] = useState(false);
	const { user, updateIsComplete } = useAuth();

	const handlePickPhoto = async () => {
		const imgUri = await imagePicker();

		if (imagePicker == null) {
			return;
		}

		setPhotoUri(imgUri);
	}

	async function handleSimpan() {
		setLoading(true);
		let uploadResult = null;

		if (photoUri) {
			uploadResult = await uploadImageService(photoUri);
			if (uploadResult == null) {
				Alert.alert("Terjadi kesalahan", "Gagal upload gambar");
				setLoading(false);
				return;
			}
		}
		console.log(userBiodata)
		const userData = {
			user_id: user.id,
			nama: userBiodata?.nama,
			tgl_lahir: userBiodata?.tgl_lahir,
			tempat_lahir: userBiodata?.tempat_lahir,
			alamat: userBiodata?.alamat,
			no_telp: userBiodata?.no_telp,
			no_kendaraan: userBiodata?.no_kendaraan,
			avatar: uploadResult
		}

		const result = await handleLengkapiDataUser(userData);
		console.log(result);

		if (result.error) {
			Alert.alert("Terjadi kesalahan", "Gagal menyimpan data profile");
			return;
		}

		setLoading(false);
		updateIsComplete();
	}

	return (
		<SafeAreaView style={styles.container}>
			{/* BAGIAN TENHAH: CONTAINER FOTO */}
			<View style={styles.content}>
				<View style={styles.avatarWrapper}>
					{/* LINGKARAN UTAMA */}
					<View style={styles.avatarCircle}>
						{photoUri ? (
							// Tampilkan foto jika ada
							<Image source={{ uri: photoUri }} style={styles.photo} />
						) : (
							// Tampilkan ikon profil default jika belum ada foto
							<Ionicons name="person" size={avatarSize * 0.5} color="#bdc3c7" />
						)}
					</View>

					{/* TOMBOL KAMERA KECIL */}
					<TouchableOpacity style={styles.cameraButton} onPress={handlePickPhoto}>
						<Ionicons name="camera" size={20} color="white" />
					</TouchableOpacity>
				</View>
			</View>

			{/* BAGIAN BAWAH: CONTAINER TOMBOL */}
			<View style={styles.footer}>
				{/* TOMBOL LEWATI (Bordered) */}
				<TouchableOpacity style={styles.buttonSecondary} disabled={loading} onPress={handleSimpan}>
					{loading ? (
						<ActivityIndicator color="#000000" />
					) : (
						<Text style={styles.buttonText}>Lewati</Text>
					)}
				</TouchableOpacity>

				{/* TOMBOL NEXT (Biru Solid) */}
				<TouchableOpacity style={[styles.buttonPrimary, { marginTop: 15 }]} disabled={loading} onPress={handleSimpan}>
					{loading ? (
						<ActivityIndicator color="#fff" />
					) : (
						<Text style={styles.buttonText}>Simpan</Text>
					)}
				</TouchableOpacity>
			</View>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#fff',
	},
	content: {
		flex: 1,
		justifyContent: 'center', // Taruh foto di tengah layar secara vertikal
		alignItems: 'center', // Taruh foto di tengah layar secara horizontal
	},
	avatarWrapper: {
		position: 'relative', // Penting untuk tombol kamera
	},
	avatarCircle: {
		width: avatarSize,
		height: avatarSize,
		borderRadius: avatarSize / 2, // Biar jadi lingkaran sempurna
		borderWidth: 1,
		borderColor: '#7f8c8d',
		backgroundColor: '#f9f9f9', // Background abu muda agar ikon default terlihat
		justifyContent: 'center',
		alignItems: 'center',
		overflow: 'hidden', // Biar foto di dalam tidak keluar lingkaran
	},
	photo: {
		width: '100%',
		height: '100%',
		resizeMode: 'cover',
	},
	cameraButton: {
		position: 'absolute',
		bottom: avatarSize * 0.05, // Sedikit di atas bagian paling bawah lingkaran
		right: avatarSize * 0.05, // Sedikit di kiri bagian paling kanan lingkaran
		backgroundColor: '#1a1a1a', // Warna latar tombol kamera (hitam sesuai gambar)
		width: avatarSize * 0.25, // Ukuran tombol kamera relatif terhadap lingkaran
		height: avatarSize * 0.25,
		borderRadius: (avatarSize * 0.25) / 2, // Biar tombol kamera jadi lingkaran
		justifyContent: 'center',
		alignItems: 'center',
		elevation: 3, // Bayangan Android
		shadowColor: '#000', // Bayangan iOS
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.2,
		shadowRadius: 3,
	},
	footer: {
		padding: 20,
		backgroundColor: '#fff',
		borderTopWidth: 1, // Sedikit garis pemisah (optional, sesuai gambar tampaknya tidak ada tapi bagus untuk UX)
		borderTopColor: '#f1f1f1',
	},
	buttonPrimary: {
		backgroundColor: '#1a73e8', // Biru solid sesuai gambar sebelumnya
		paddingVertical: 15,
		borderRadius: 10,
		alignItems: 'center',
	},
	buttonTextPrimary: {
		color: '#fff',
		fontSize: 16,
		fontWeight: 'bold',
	},
	buttonSecondary: {
		backgroundColor: 'transparent',
		paddingVertical: 15,
		borderRadius: 10,
		alignItems: 'center',
		borderWidth: 1,
		borderColor: '#7f8c8d', // Warna border "Lewati" sesuai gambar
	},
	buttonTextSecondary: {
		color: '#1a1a1a', // Warna teks "Lewati"
		fontSize: 16,
		fontWeight: '600',
	},
});