import React from 'react';
import { StyleSheet, Text, View,Image, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import dateFormatter from '../../lib/dateFormatter';

const { width } = Dimensions.get('window');

export default function DetailDriverScreen({ route }) {
    const { user } = route.params;

    return (
        <SafeAreaView style={styles.container}>
            {/* Kartu Utama */}
            <View style={styles.card}>

                {/* Kontainer Avatar Bulat */}
                <View style={styles.avatarContainer}>
                    {user.avatar ? (
                        <Image style={{ width: 100, height: 100, borderRadius: 50 }} source={{ uri: user.avatar }} />
                    ) : (
                        <Ionicons name="person-outline" size={60} color="#7f8c8d" />
                    )}
                </View>

                {/* Kontainer Baris Data (Form Kelompok) */}
                <View style={styles.infoContainer}>

                    {/* 1. Nama Lengkap */}
                    <View style={styles.row}>
                        <View style={styles.labelColumn}>
                            {/* <User size={18} color="#1f2937" style={styles.icon} /> */}
                            <Ionicons name="person-outline" size={18} color="#1f2937" style={styles.icon} />
                            <Text style={styles.labelText}>Nama Lengkap</Text>
                        </View>
                        <Text style={styles.colon}>:</Text>
                        <Text style={styles.valueText}>{user.nama}</Text>
                    </View>

                    {/* 2. Tanggal Lahir (Tgl) */}
                    <View style={styles.row}>
                        <View style={styles.labelColumn}>
                            {/* <Calendar size={18} color="#1f2937" style={styles.icon} /> */}
                            <Ionicons name="calendar-outline" size={18} color="#1f2937" style={styles.icon} />
                            <Text style={styles.labelText}>Tanggal Lahir</Text>
                        </View>
                        <Text style={styles.colon}>:</Text>
                        <Text style={styles.valueText}>{user.tempat_lahir}, {dateFormatter(user.tgl_lahir)}</Text>
                    </View>

                    {/* 3. Alamat */}
                    <View style={styles.row}>
                        <View style={styles.labelColumn}>
                            {/* <MapPin size={18} color="#1f2937" style={styles.icon} /> */}
                            <Ionicons name="location-outline" size={18} color="#1f2937" style={styles.icon} />
                            <Text style={styles.labelText}>Alamat</Text>
                        </View>
                        <Text style={styles.colon}>:</Text>
                        <Text style={styles.valueText}>{user.alamat}</Text>
                    </View>

                    {/* 4. Nomor Telfon */}
                    <View style={styles.row}>
                        <View style={styles.labelColumn}>
                            {/* <Phone size={18} color="#1f2937" style={styles.icon} /> */}
                            <Ionicons name="call" size={18} color="#1f2937" style={styles.icon} />
                            <Text style={styles.labelText}>Nomor Telfon</Text>
                        </View>
                        <Text style={styles.colon}>:</Text>
                        <Text style={styles.valueText}>{user.no_telp}</Text>
                    </View>

                    {/* 6. Plat Kendaraan */}
                    <View style={styles.row}>
                        <View style={styles.labelColumn}>
                            {/* <Car size={18} color="#1f2937" style={styles.icon} /> */}
                            <Ionicons name="car" size={18} color="#1f2937" style={styles.icon} />
                            <Text style={styles.labelText}>Plat Kendaraan</Text>
                        </View>
                        <Text style={styles.colon}>:</Text>
                        <Text style={styles.valueText}>{user.no_kendaraan}</Text>
                    </View>

                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f1f5f9', // Warna latar belakang aplikasi luar
        alignItems: 'center',
        // justifyContent: 'center',
        padding: 20,
    },
    card: {
        width: width * 0.9, // Lebar kartu 90% dari layar
        backgroundColor: '#ffffff',
        borderRadius: 20,
        paddingVertical: 40,
        paddingHorizontal: 24,
        alignItems: 'center',
        // Efek Shadow Lembut (iOS & Android)
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.08,
        shadowRadius: 15,
        elevation: 5,
    },
    // Style untuk Kustom Avatar (Sama seperti halaman list sebelumnya)
    avatarContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 2,
        borderColor: '#6b7280',
        alignItems: 'center',
        justifyContent: 'flex-end',
        overflow: 'hidden',
        backgroundColor: '#e5e7eb',
        marginBottom: 40,
    },
    avatarHead: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 2,
        borderColor: '#6b7280',
        marginBottom: 4,
        backgroundColor: '#e5e7eb',
    },
    avatarBody: {
        width: 70,
        height: 36,
        borderTopLeftRadius: 36,
        borderTopRightRadius: 36,
        borderWidth: 2,
        borderColor: '#6b7280',
        backgroundColor: '#e5e7eb',
        marginBottom: -4,
    },
    // Pembungkus baris data detail
    infoContainer: {
        width: '100%',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 10,
    },
    // Kolom 1: Ikon + Label (Lebarnya dikunci agar titik duanya sejajar vertikal)
    labelColumn: {
        flexDirection: 'row',
        alignItems: 'center',
        width: 140,
    },
    icon: {
        marginRight: 10,
    },
    labelText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#374151',
    },
    // Kolom 2: Titik Dua
    colon: {
        fontSize: 14,
        color: '#374151',
        marginRight: 14,
    },
    // Kolom 3: Nilai / Isinya (Mengisi sisa ruang yang ada)
    valueText: {
        flex: 1,
        fontSize: 14,
        fontWeight: '600',
        color: '#111827',
    },
});