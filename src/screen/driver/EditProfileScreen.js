import React, { act, useEffect, useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    StatusBar,
    Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import dateFormatter from '../../lib/dateFormatter';
import DateTimePicker from '@react-native-community/datetimepicker';
import LoadingOverlay from '../../komponen/LoadingOverlay';
import { imagePicker } from '../../lib/imagePicker';
import { uploadImageService } from '../../services/uploadImageService';
import { handleUserUpdate } from '../../services/profileService';
import { useAuth } from '../../AuthProvider';
import DatePicker from '../../komponen/DatePicker';

export default function EditProfileScreen({ navigation, route }) {
    // State untuk menyimpan data input
    const [username, setUsername] = useState('');
    const [nama, setnama] = useState('');
    const [dob, setDob] = useState('');
    const [tempatLahir, setTempatLahir] = useState('');
    const [address, setAddress] = useState('');
    const [phone, setPhone] = useState('');
    const [plateNumber, setPlateNumber] = useState('');
    const [avatar, setAvatar] = useState('');
    const [photoUri, setPhotoUri] = useState(null);
    const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
    const { userData } = route.params;
    const { user, refreshUser } = useAuth();

    useEffect(() => {
        if (user) {
            setUsername(user.username);
        }
        if (userData) {
            setnama(userData.nama);
            setDob(userData.tgl_lahir);
            setTempatLahir(userData.tempat_lahir);
            setAddress(userData.alamat);
            setPhone(userData.no_telp);
            setPlateNumber(userData.no_kendaraan);
            setAvatar(userData.avatar);
        }
    }, [user, userData]);

    const activeImageUri = photoUri ? photoUri : avatar;

    async function handlePickPhoto() {
        const result = await imagePicker();
        if (result == null) return;
        setPhotoUri(result);
    };

    const handleSave = async () => {
        let uploadResult = avatar;
        setLoading(true);

        if (photoUri) {
            uploadResult = await uploadImageService(photoUri)
            if (uploadResult == null) {
                Alert.alert("Terjadi kesalahan", "Gagal upload gambar");
                setLoading(false);
                return;
            }
        }

        const updateData = {
            username,
            nama,
            tgl_lahir: dob,
            tempat_lahir: tempatLahir,
            alamat: address,
            no_telp: phone,
            no_kendaraan: plateNumber,
            avatar: uploadResult
        };

        const result = await handleUserUpdate(updateData, user.id);

        if (result.error) {
            Alert.alert("Terjadi kesalahan", "Gagal memperbarui data");
            console.log(error);
            setLoading(false);
            return;
        };

        await refreshUser();
        setLoading(false);
        navigation.goBack();
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
            <LoadingOverlay visible={loading} message='Menyimpan...' />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="black" />
                    {/* <ArrowLeft color="#000000" size={24} /> */}
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Edit Profile</Text>
                <TouchableOpacity onPress={handleSave}>
                    <Text style={styles.saveButton}>Save</Text>
                </TouchableOpacity>
            </View>

            {/* Profile Picture Section */}
            <View style={styles.avatarContainer}>
                <View style={styles.avatarBorder}>
                    {activeImageUri ? (
                        <Image style={{ width: 130, height: 130, borderRadius: 65 }} source={{ uri: activeImageUri }} />
                    ) : (
                        <Ionicons name="person-outline" size={60} color="#7f8c8d" />
                    )}
                    <TouchableOpacity style={styles.cameraBadge} onPress={handlePickPhoto}>
                        <Ionicons name="camera" size={24} color="black" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Form Fields */}
            <View style={styles.formContainer}>
                {/* Field: Nama Pengguna */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Nama Pengguna</Text>
                    <TextInput
                        style={styles.input}
                        value={username}
                        onChangeText={setUsername}
                    />
                </View>

                {/* Field: Nama */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Nama</Text>
                    <TextInput
                        style={styles.input}
                        value={nama}
                        onChangeText={setnama}
                    />
                </View>

                {/* Field: Tgl Lahir */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Tgl Lahir</Text>
                    <DatePicker label='Tanggal pengiriman' inputBoxStyle={{borderWidth: 0, padding: 5}} value={dob} onDateChange={(tgl) => setDob(tgl)} />
                    {/* <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.dateInput}>
                        <Text style={styles.input}>{dateFormatter(dob)}</Text>
                    </TouchableOpacity>
                    {showDatePicker && (
                        <DateTimePicker
                            value={dob ? new Date(dob) : new Date()}
                            mode="date"
                            display="default"
                            onChange={(event, selectedDate) => {
                                setShowDatePicker(false);
                                if (selectedDate) {
                                    // Store date as YYYY-MM-DD string
                                    const iso = selectedDate.toISOString().split('T')[0];
                                    setDob(iso);
                                }
                            }}
                        />
                    )} */}
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Tempat Lahir</Text>
                    <TextInput
                        style={styles.input}
                        value={tempatLahir}
                        onChangeText={setTempatLahir}
                    />
                </View>

                {/* Field: Alamat */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Alamat</Text>
                    <TextInput
                        style={styles.input}
                        value={address}
                        onChangeText={setAddress}
                    />
                </View>

                {/* Field: Nomor Telfon */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Nomor Telpon</Text>
                    <TextInput
                        style={styles.input}
                        value={phone}
                        onChangeText={setPhone}
                        keyboardType="phone-pad"
                    />
                </View>

                {/* Field: Plat Kendaraan */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Plat Kendaraan</Text>
                    <TextInput
                        style={styles.input}
                        value={plateNumber}
                        onChangeText={setPlateNumber}
                        autoCapitalize="characters"
                    />
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginTop: 10,
        backgroundColor: '#ffffff',
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000000',
        flex: 1,
        marginLeft: 16,
    },
    saveButton: {
        fontSize: 16,
        color: '#4A90E2', // Warna biru tombol save sesuai gambar
        fontWeight: '500',
    },
    avatarContainer: {
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 30,
    },
    avatarBorder: {
        width: 130,
        height: 130,
        borderRadius: 65,
        borderWidth: 1,
        borderColor: '#cccccc',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    cameraBadge: {
        position: 'absolute',
        bottom: 5,
        right: 5,
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#ffffff',
        backgroundColor: '#fff'
    },
    formContainer: {
        paddingHorizontal: 20,
    },
    inputGroup: {
        backgroundColor: '#ededed', // Background abu-abu tipis untuk textfield
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 6,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: '#dcdcdc',
    },
    label: {
        fontSize: 12,
        color: '#7a7a7a',
        marginBottom: -2,
    },
    input: {
        fontSize: 16,
        color: '#000000',
        paddingVertical: 4,
        fontWeight: '500',
    },
    dateInput: {
        paddingVertical: 4,
    },
});