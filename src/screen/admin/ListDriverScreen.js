import React, { useEffect, useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    FlatList,
    TouchableOpacity,
    Alert,
    Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import LoadingOverlay from '../../komponen/LoadingOverlay';
import { deleteUser, getUserSupir } from '../../services/profileService';
import { getAllProses } from '../../services/prosesService';

export default function ListDriverScreen({ navigation }) {
    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(false);

    async function loadDrivers() {
        setLoading(true);

        const resData = await getUserSupir();
        if (resData.error) {
            Alert.alert("Terjadi kesalahan", "Gagal mengambil data driver");
            console.log(resData.message);
            setLoading(false);
            return;
        }

        setDrivers(resData.data);
        setLoading(false);
    }

    useEffect(() => {
        loadDrivers();
    }, []);

    async function handleDeleteUser(user_id, profile_id) {
        setLoading(true);

        const dataProses = await getAllProses();

        const hasProses = dataProses.data.some(
            item => item.profile_id === profile_id
        );

        if (hasProses) {
            Alert.alert("Terjadi kesalahan", "Tidak dapat mengahpus driver yang sudah memiliki proses!");
            setLoading(false);
            return;
        }

        const resData = await deleteUser(user_id);

        if (resData.error) {
            Alert.alert("Terjadi kesalahan", "Gagal menghapus driver");
            console.log(resData.message);
            setLoading(false);
            return;
        }

        loadDrivers();
        setLoading(false);
    }

    function konfirmasiHapus(user_id, profile_id, nama) {
        Alert.alert(
            "Hapus Driver",
            `Apakah Anda yakin ingin menghapus driver "${nama || 'ini'}"? Tindakan ini tidak dapat dibatalkan.`,
            [
                {
                    text: "Batal",
                    style: "cancel",
                },
                {
                    text: "Hapus",
                    style: "destructive",
                    onPress: () => handleDeleteUser(user_id, profile_id),
                },
            ]
        );
    }

    // Fungsi untuk merender setiap item/baris
    const renderItem = ({ item }) => (
        <View style={styles.card}>
            {/* Avatar Placeholder */}
            <View style={styles.avatarContainer}>
                {item.avatar ? (
                    <Image style={{ width: '100%', height: '100%', borderRadius: 22 }} source={{ uri: item.avatar }} />
                ) : (
                    <Ionicons name="person-outline" size={24} color="#7f8c8d" style={{ marginBottom: 2 }} />
                )}
            </View>

            {/* Nama Pengguna */}
            {item.nama ? (
                <Text style={styles.nameText}>{item.nama}</Text>
            ) : (
                <Text style={styles.nameText}>belum lengkap</Text>
            )}

            {/* Kontainer Tombol Aksi */}
            <View style={styles.actionContainer}>
                {/* Tombol Info */}
                <TouchableOpacity
                    style={styles.infoButton}
                    onPress={() => navigation.navigate('detailDriver', {user: item})}
                >
                    <Ionicons name="information-circle-outline" size={16} color="#3b82f6" style={styles.iconStyle} />
                    <Text style={styles.infoButtonText}>Info</Text>
                </TouchableOpacity>

                {/* Tombol Delete */}
                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => konfirmasiHapus(item.user_id, item.profile_id, item.nama)}
                >
                    <Ionicons name="trash-outline" size={16} color="#ef4444" style={styles.iconStyle} />
                    <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <LoadingOverlay visible={loading} message='Memuat...' />
            <FlatList
                data={drivers}
                renderItem={renderItem}
                keyExtractor={(item, index) => index}
                contentContainerStyle={styles.listContainer}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc', // Latar belakang abu-abu sangat terang
    },
    listContainer: {
        padding: 16,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        marginBottom: 12,
        // Efek Shadow / Bayangan (iOS)
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        // Efek Shadow / Bayangan (Android)
        elevation: 2,
    },
    // Style untuk membuat kustom Avatar seperti di gambar
    avatarContainer: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1.5,
        borderColor: '#4b5563',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        backgroundColor: '#e5e7eb',
    },
    avatarHead: {
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 1.5,
        borderColor: '#4b5563',
        marginBottom: 2,
        backgroundColor: '#e5e7eb',
    },
    avatarBody: {
        width: 32,
        height: 16,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        borderWidth: 1.5,
        borderColor: '#4b5563',
        backgroundColor: '#e5e7eb',
        marginBottom: -2,
    },
    nameText: {
        flex: 1,
        fontSize: 16,
        fontWeight: '500',
        color: '#1f2937',
        marginLeft: 16,
    },
    actionContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconStyle: {
        marginRight: 4,
    },
    // Tombol Info
    infoButton: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: '#3b82f6',
        borderRadius: 20,
        paddingVertical: 6,
        paddingHorizontal: 14,
        marginRight: 8,
    },
    infoButtonText: {
        color: '#3b82f6',
        fontWeight: '600',
        fontSize: 14,
    },
    // Tombol Delete
    deleteButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fee2e2', // Merah transparan/muda
        borderRadius: 20,
        paddingVertical: 6,
        paddingHorizontal: 12,
    },
    deleteButtonText: {
        color: '#ef4444',
        fontWeight: '600',
        fontSize: 14,
    },
});