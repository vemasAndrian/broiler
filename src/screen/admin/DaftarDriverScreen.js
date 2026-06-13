import React, { useState } from 'react';
import {
	StyleSheet,
	Text,
	View,
	TextInput,
	TouchableOpacity,
	ScrollView,
	KeyboardAvoidingView,
	Platform,
	Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LoadingOverlay from '../../komponen/LoadingOverlay';
import { handleRegisterUser } from '../../services/profileService';

export default function DaftarDriverScreen({ navigation }) {
	const [username, setUsername] = useState('');
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [loading, setLoading] = useState(false);

	const handleRegister = async () => {
		if (!username || !password || !confirmPassword) {
			Alert.alert('Input tidak valid', 'Semua kolom harus diisi!');
			return;
		}

		if (password.length < 6) {
			Alert.alert('Input tidak valid', 'Kata sandi minimal 6 karakter!');
			return;
		} 

		if (password !== confirmPassword) {
			Alert.alert('Input tidak valid', 'Kata sandi dan ulangi sandi tidak cocok!');
			return;
		}

		setLoading(true);

		const credentialData = {
			username,
			password
		};
		const signupRes = await handleRegisterUser(credentialData);
		if (signupRes.error) {
			Alert.alert("Terjadi kesalahan", "Gagal mendaftarkan pengguna baru");
			console.log(signupRes.message);
			setLoading(false);
			return;
		}

		setLoading(false);
		Alert.alert("Berhasil", "Berhasil mendaftarkan pengguna baru");
		navigation.goBack();
	};

	return (
		<SafeAreaView style={styles.container}>
			{/* KeyboardAvoidingView memastikan input tidak tertutup keyboard saat mengetik */}
			<KeyboardAvoidingView
				behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
				style={{ flex: 1 }}
			>
				<ScrollView contentContainerStyle={styles.scrollContent}>
					{/* Judul Halaman */}
					<Text style={styles.screenHeader}>Daftar</Text>

					{/* FIELD 1: USERNAME */}
					<View style={styles.formGroup}>
						<Text style={styles.fieldLabel}>Masukan Username</Text>
						<View style={styles.inputContainer}>
							<Text style={styles.floatingPlaceholder}>Username</Text>
							<TextInput
								style={styles.textInput}
								placeholderTextColor="#A0A0A0"
								value={username}
								onChangeText={setUsername}
								autoCapitalize="none"
							/>
						</View>
					</View>

					{/* FIELD 2: PASSWORD */}
					<View style={styles.formGroup}>
						<Text style={styles.fieldLabel}>Masukan Kata Sandi</Text>
						<Text style={styles.hintText}>
							Kata sandi anda harus paling tidak 6 karakter dan harus menyertakan kombinasi angka, huruf dan karakter khusus (!S@%)
						</Text>
						<View style={styles.inputContainer}>
							<Text style={styles.floatingPlaceholder}>Sandi</Text>
							<TextInput
								style={styles.textInput}
								placeholderTextColor="#A0A0A0"
								secureTextEntry={true}
								value={password}
								onChangeText={setPassword}
							/>
						</View>
					</View>

					{/* FIELD 3: CONFIRM PASSWORD */}
					<View style={styles.formGroup}>
						<Text style={styles.fieldLabel}>Masukan Ulang Sandi</Text>
						<View style={styles.inputContainer}>
							<Text style={styles.floatingPlaceholder}>Ulangi</Text>
							<TextInput
								style={styles.textInput}
								placeholderTextColor="#A0A0A0"
								secureTextEntry={true}
								value={confirmPassword}
								onChangeText={setConfirmPassword}
							/>
						</View>
					</View>

					{/* TOMBOL SUBMIT DAFTAR */}
					<TouchableOpacity style={styles.btnDaftar} onPress={handleRegister}>
						<Text style={styles.btnDaftarText}>Daftar</Text>
					</TouchableOpacity>
				</ScrollView>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#FFFFFF',
	},
	scrollContent: {
		paddingHorizontal: 24,
		paddingTop: 20,
		paddingBottom: 40,
	},
	screenHeader: {
		fontSize: 22,
		fontWeight: 'bold',
		color: '#000000',
		textAlign: 'center',
		marginBottom: 30,
	},
	formGroup: {
		marginBottom: 24,
	},
	fieldLabel: {
		fontSize: 16,
		fontWeight: '600',
		color: '#000000',
		marginBottom: 8,
	},
	hintText: {
		fontSize: 12,
		color: '#333333',
		lineHeight: 18,
		marginBottom: 10,
	},
	inputContainer: {
		borderWidth: 1.5,
		borderColor: '#000000',
		borderRadius: 14,
		backgroundColor: '#FFFFFF',
		paddingHorizontal: 16,
		paddingVertical: 6,
		position: 'relative',
		// Shadow tipis di bawah input box
		elevation: 1,
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.05,
		shadowRadius: 2,
	},
	floatingPlaceholder: {
		fontSize: 12,
		color: '#8E8E93',
		marginBottom: -2,
	},
	textInput: {
		fontSize: 15,
		color: '#000000',
		paddingVertical: Platform.OS === 'ios' ? 6 : 4,
		fontWeight: '500',
	},
	btnDaftar: {
		backgroundColor: '#1D68E4', // Warna biru seragam dengan tombol utama aplikasi kamu
		paddingVertical: 14,
		borderRadius: 12,
		alignItems: 'center',
		marginTop: 20,
		// Shadow untuk tombol biru
		shadowColor: '#1D68E4',
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.2,
		shadowRadius: 4,
		elevation: 3,
	},
	btnDaftarText: {
		color: '#FFFFFF',
		fontSize: 16,
		fontWeight: 'bold',
	},
});