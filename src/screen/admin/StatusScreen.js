import React, { useState, useCallback, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    FlatList,
    StatusBar,
    ActivityIndicator,
    RefreshControl,
    Image,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { getAllDalamPerjalananOrSiapProses, getAllProses, getDalamPerjalananOrSiapProses } from '../../services/prosesService';
import { getSelesaiOrDibatalkanProses } from '../../services/riwayatService';
import LoadingOverlay from '../../komponen/LoadingOverlay';

function formatTanggal(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

const OrderCard = ({ item, onPress }) => {
    const driverName = item.nama || 'Driver';
    const driverAvatar = item.avatar;
    const alamat = item.alamat || '-';
    const customer = item.customer || '-';
    const status = item.status || '-';
    const date = formatTanggal(item.tgl_penggiriman);

    return (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
            {/* Header Kartu (Profile & Info Utama) */}
            <View style={styles.cardHeader}>
                <View style={styles.avatarContainer}>
                    {driverAvatar ? (
                        <Image style={{ width: '100%', height: '100%', borderRadius: 22 }} source={{ uri: driverAvatar }} />
                    ) : (
                        <Ionicons name="person-outline" size={24} color="#7f8c8d" style={{ marginBottom: 2 }} />
                    )}
                </View>
                {/* <View style={styles.profileSection}>
                    <View style={styles.avatarCircle}>
                        {driverAvatar ? (
                            <Image style={{ width: 60, height: 60, borderRadius: 50 }} source={{ uri: driverAvatar }} />
                        ) : (
                            <Ionicons name="person-outline" size={60} color="#7f8c8d" />
                        )}
                    </View>
                    <Text style={styles.driverName} numberOfLines={2}>{driverName}</Text>
                </View> */}

                <View style={styles.infoSection}>
                    <Text style={styles.orderTitle} numberOfLines={2}>
                        {alamat}
                    </Text>

                    <View style={styles.statusWrapper}>
                        <Text style={styles.statusLabel}>Status : </Text>
                        <MaterialCommunityIcons name="truck-fast" size={13} color="#666666" style={{ marginRight: 5 }} />
                        <Text style={styles.statusValue}>{status}</Text>
                    </View>
                </View>
            </View>

            {/* Garis Pembatas (Divider) */}
            <View style={styles.divider} />

            {/* Detail Konten Bawah */}
            <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Customer :</Text>
                <Text style={styles.detailValue}>{customer}</Text>
            </View>

            <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Tanggal kirim :</Text>
                <View style={styles.dateValueWrapper}>
                    <Ionicons name="calendar-outline" size={13} color="black" style={{ marginRight: 5 }} />
                    <Text style={styles.detailValue}>{date}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
};

export default function StatusScreen({ navigation }) {
    const [activeTab, setActiveTab] = useState('Proses');
    const [dataProses, setDataProses] = useState([]);
    const [dataRiwayat, setDataRiwayat] = useState([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = async () => {
        const prosesData = await getAllProses();

        const result = {
            siapDalamPerjalanan: [],
            selesaiDibatalkan: []
        };

        prosesData.data.forEach(item => {
            switch (item.status) {
                case 'Siap':
                    result.siapDalamPerjalanan.push(item);
                    break;
                case 'Dalam Perjalanan':
                    result.siapDalamPerjalanan.push(item);
                    break;
                case 'Selesai':
                    result.selesaiDibatalkan.push(item);
                    break;
                case 'Dibatalkan':
                    result.selesaiDibatalkan.push(item);
                    break;
            }
        });

        if (prosesData.error) {
            Alert.alert("Terjadi kesalahan", "Gagal memuat data proses");
            setLoading(false);
            return;
        }

        setDataProses(result.siapDalamPerjalanan);
        setDataRiwayat(result.selesaiDibatalkan);
        setLoading(false);
        setRefreshing(false);
    };

    useEffect(() => {
        setLoading(true);
        fetchData();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const currentData = activeTab === 'Proses' ? dataProses : dataRiwayat;

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Judul Halaman */}
            <Text style={styles.pageTitle}>Status Pengiriman</Text>

            {/* Segmented Control / Tab Switcher */}
            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tabButton, activeTab === 'Proses' ? styles.tabActive : styles.tabInactive]}
                    onPress={() => setActiveTab('Proses')}
                >
                    <Text style={[styles.tabText, activeTab === 'Proses' && styles.tabTextActive]}>
                        Proses
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.tabButton, activeTab === 'Riwayat' ? styles.tabActive : styles.tabInactive]}
                    onPress={() => setActiveTab('Riwayat')}
                >
                    <Text style={[styles.tabText, activeTab === 'Riwayat' && styles.tabTextActive]}>
                        Riwayat
                    </Text>
                </TouchableOpacity>
            </View>

            {/* List Konten */}
            {loading && !refreshing ? (
                <LoadingOverlay visible={loading} message='Memuat...' />
            ) : (
                <FlatList
                    data={currentData}
                    keyExtractor={(item) => item.proses_id}
                    renderItem={({ item }) => (
                        <OrderCard
                            item={item}
                            onPress={() => {
                                if (activeTab === 'Proses') {
                                    navigation.navigate('detailProses', { id: item.proses_id });
                                } else {
                                    navigation.navigate('detailRiwayat', { id: item.proses_id, fromStatusScreen: true });
                                }
                            }}
                        />
                    )}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={['#1D68E4']}
                        />
                    }
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>Tidak ada data proses.</Text>
                    }
                />
            )}

            {/* Floating Action Button (FAB) */}
            <TouchableOpacity style={styles.fabButton} onPress={() => { navigation.navigate('buatProses') }}>
                <Text style={styles.fabText}>+ New Job</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    pageTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 20,
        marginBottom: 25,
        color: '#000000',
    },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#F0F0F0',
        padding: 3,
        borderRadius: 4,
        marginHorizontal: 20,
        marginBottom: 25,
    },
    tabButton: {
        flex: 1,
        paddingVertical: 8,
        alignItems: 'center',
        borderRadius: 4,
    },
    tabActive: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#000000',
    },
    tabInactive: {
        backgroundColor: 'transparent',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#555555',
    },
    tabTextActive: {
        color: '#000000',
        fontWeight: 'bold',
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 80,
    },
    card: {
        backgroundColor: '#FAFAFA',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        marginBottom: 15,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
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
        marginRight: 10
    },
    driverName: {
        fontSize: 12,
        fontWeight: 'bold',
        marginTop: 6,
        color: '#000000',
        textAlign: 'center',
    },
    infoSection: {
        flex: 1,
    },
    orderTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#000000',
        lineHeight: 20,
        marginBottom: 6,
    },
    statusWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusLabel: {
        fontSize: 13,
        color: '#666666',
    },
    statusValue: {
        fontSize: 13,
        color: '#555555',
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: '#E0E0E0',
        marginVertical: 12,
    },
    detailRow: {
        flexDirection: 'row',
        marginBottom: 8,
        alignItems: 'center',
    },
    detailLabel: {
        width: 110,
        fontSize: 13,
        color: '#555555',
    },
    detailValue: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#000000',
    },
    dateValueWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    fabButton: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        backgroundColor: '#1D68E4',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    fabText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    emptyText: {
        textAlign: 'center',
        color: '#888888',
        marginTop: 40,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});