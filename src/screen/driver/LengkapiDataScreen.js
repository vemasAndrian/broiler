import React, { useState, useContext, useEffect } from 'react';
import {
	StyleSheet,
	View,
	Text,
	TextInput,
	TouchableOpacity,
	ScrollView,
	KeyboardAvoidingView,
	Platform,
	Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../AuthProvider';
import DatePicker from '../../komponen/DatePicker';

// 1. KOMPONEN INPUT (Dibuat di luar agar tidak re-render & keyboard tidak tutup)
const CustomInput = ({ label, value, onChangeText, keyboardType = 'default', editable = true }) => (
	<View style={styles.inputContainer}>
		<Text style={styles.label}>{label}</Text>
		<TextInput
			style={styles.input}
			value={value}
			onChangeText={onChangeText}
			keyboardType={keyboardType}
			editable={editable}
		/>
	</View>
);

export default function LengkapiDataScreen({ navigation }) {
	const [form, setForm] = useState({
		username: '',
		nama: '',
		tgl_lahir: '',
		tempat_lahir: '',
		alamat: '',
		no_telp: '',
		no_kendaraan: '',
	});
	const { user, authLoading } = useAuth()

	const handleInputChange = (field, value) => {
		setForm({ ...form, [field]: value });
	};

	useEffect(() => {
		handleInputChange('username', user.username);
	}, []);

	async function handleSave() {
		if (!form.username || !form.nama || !form.tgl_lahir || !form.tempat_lahir || !form.alamat || !form.no_telp || !form.no_kendaraan) {
			Alert.alert('Error', 'input data tidak boleh kosong');
			return;
		}

		navigation.navigate('uploadFoto', { userBiodata: form });
	}

	return (
		<SafeAreaView style={styles.container}>
			<KeyboardAvoidingView
				behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
				style={{ flex: 1 }}
			>
				<ScrollView contentContainerStyle={styles.scrollContent}>
					{/* List Input Berdasarkan Gambar */}
					<CustomInput
						label="Nama Pengguna"
						value={form.username}
						editable={false}
					/>
					<CustomInput
						label="Nama"
						value={form.nama}
						onChangeText={(txt) => handleInputChange('nama', txt)}
					/>
					<View style={styles.inputContainer}>
						<Text style={styles.label}>Tanggal lahir</Text>
						<DatePicker onDateChange={(tgl) => handleInputChange('tgl_lahir', tgl)} inputBoxStyle={{
							flexDirection: 'row',
							justifyContent: 'space-between',
							fontSize: 16,
							color: '#2c3e50',
							paddingVertical: 5,
							fontWeight: '500',
							backgroundColor: '#fff',
							borderColor: '#fff',
							padding: 0
						}} />
					</View>
					<CustomInput
						label="Tempat Lahir"
						value={form.tempat_lahir}
						onChangeText={(txt) => handleInputChange('tempat_lahir', txt)}
					/>
					<CustomInput
						label="Alamat"
						value={form.alamat}
						onChangeText={(txt) => handleInputChange('alamat', txt)}
					/>
					<CustomInput
						label="Nomor Telepon"
						value={form.no_telp}
						keyboardType="phone-pad"
						onChangeText={(txt) => handleInputChange('no_telp', txt)}
					/>
					<CustomInput
						label="Plat Kendaraan"
						value={form.no_kendaraan}
						onChangeText={(txt) => handleInputChange('no_kendaraan', txt)}
					/>
				</ScrollView>

				{/* Tombol Next di bagian bawah */}
				<View style={styles.footer}>
					<TouchableOpacity style={styles.button} onPress={handleSave}>
						<Text style={styles.buttonText}>Next</Text>
					</TouchableOpacity>
				</View>
			</KeyboardAvoidingView>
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
		paddingBottom: 100, // Memberi ruang agar tidak tertutup tombol
	},
	inputContainer: {
		borderWidth: 1,
		borderColor: '#7f8c8d',
		borderRadius: 8,
		paddingHorizontal: 10,
		paddingVertical: 5,
		marginBottom: 15,
	},
	label: {
		fontSize: 12,
		color: '#95a5a6',
		marginBottom: -2,
	},
	input: {
		fontSize: 16,
		color: '#2c3e50',
		paddingVertical: 5,
		fontWeight: '500',
	},
	footer: {
		padding: 20,
		backgroundColor: '#fff',
	},
	button: {
		backgroundColor: '#1a73e8', // Biru sesuai gambar
		paddingVertical: 15,
		borderRadius: 10,
		alignItems: 'center',
		elevation: 2, // Bayangan untuk Android
		shadowColor: '#000', // Bayangan untuk iOS
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
	},
	buttonText: {
		color: '#fff',
		fontSize: 16,
		fontWeight: 'bold',
	},
});