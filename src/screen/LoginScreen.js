import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { handleUserLogin } from '../services/profileService';
import { useAuth } from '../AuthProvider';

const LoginScreen = ({ navigation }) => {
	const [username, setUsername] = useState('');
	const [password, setPassword] = useState('');
	const [showPassword, setShowPassword] = useState(false);
	const [loading, setLoading] = useState(false);
	const { login } = useAuth();

	const handleLogin = async () => {
		if (!username || !password) {
			Alert.alert('Error', 'Username dan password tidak boleh kosong');
			return;
		}

		setLoading(true);

		try {
			const result = await login(username, password);

			if (result.error) {
				Alert.alert('Terjadi kesahalan', "Username dan password salah");
				console.log(result);
				setLoading(false);
				return;
			}
		} catch (e) {
			console.log(e);
		}


	};

	return (
		<View style={styles.container}>
			<Text style={styles.subtitle}>Log In ke Akun Anda</Text>

			<TextInput
				style={styles.input}
				placeholder="Username"
				value={username}
				onChangeText={setUsername}
				autoCapitalize="none"
			/>

			<View style={styles.passwordContainer}>
				<TextInput
					style={styles.passwordInput}
					placeholder="Password"
					value={password}
					onChangeText={setPassword}
					secureTextEntry={!showPassword}
				/>
				<TouchableOpacity
					onPress={() => setShowPassword(!showPassword)}
					style={styles.eyeIcon}
				>
					<Ionicons
						name={showPassword ? 'eye-off' : 'eye'}
						size={22}
						color="#666"
					/>
				</TouchableOpacity>
			</View>

			<TouchableOpacity
				style={styles.button}
				onPress={handleLogin}
				disabled={loading}
			>
				{loading ? (
					<ActivityIndicator color="white" />
				) : (
					<Text style={styles.buttonText}>Masuk</Text>
				)}
			</TouchableOpacity>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		justifyContent: 'center',
		padding: 20,
		backgroundColor: '#fff',
	},
	title: {
		fontSize: 24,
		fontWeight: 'bold',
		textAlign: 'center',
		color: '#00fd58', // efefe
		marginBottom: 5,
	},
	subtitle: {
		fontSize: 16,
		textAlign: 'center',
		color: '#666',
		marginBottom: 30,
	},
	input: {
		borderWidth: 1,
		borderColor: '#ddd',
		padding: 15,
		borderRadius: 10,
		marginBottom: 15,
		fontSize: 16,
	},
	passwordContainer: {
		flexDirection: 'row',
		alignItems: 'center',
		borderWidth: 1,
		borderColor: '#ddd',
		borderRadius: 10,
		marginBottom: 15,
	},
	passwordInput: {
		flex: 1,
		padding: 15,
		fontSize: 16,
	},
	eyeIcon: {
		paddingHorizontal: 15,
		justifyContent: 'center',
		alignItems: 'center',
	},
	button: {
		backgroundColor: '#E63946', // #E63946
		padding: 15,
		borderRadius: 10,
		alignItems: 'center',
		marginTop: 10,
	},
	buttonText: {
		color: '#fff',
		fontSize: 18,
		fontWeight: 'bold',
	},
});

export default LoginScreen;