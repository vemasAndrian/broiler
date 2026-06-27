import React, { useEffect, useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    SectionList,
    StatusBar,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import LoadingOverlay from '../../komponen/LoadingOverlay';
import { useAuth } from '../../AuthProvider';
import { getAllRiwayat } from '../../services/riwayatService';

export default function RiwayatScreen({ navigation }) {
    const [riwayat, setRiwayat] = useState([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        loadRiwayat();
    }, []);

    async function onRefresh() {
        setRefreshing(true);
        await loadRiwayat();
    }

    async function loadRiwayat() {
        setLoading(true);

        const resData = await getAllRiwayat(user.profile_id);

        if (resData.error) {
            console.log(resData.error);
            Alert.alert("Terjadi kesalahan", "Gagal mengambil riwayat");
            setLoading(false);
            return;
        }

        setRiwayat(groupAndSortRiwayat(resData.data));
        setLoading(false);
        setRefreshing(false);
    }

    function formatTanggal(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);

        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    }

    function groupAndSortRiwayat(data) {
        if (!data || !Array.isArray(data)) return [];

        const getdateVal = (item) => {
            const rawDate = item.proses.status === 'Selesai' ? item.proses.delivered_at : item.proses.canceled_at;
            return rawDate ? new Date(rawDate).getTime() : 0;
        };

        const sorted = [...data].sort((a, b) => getdateVal(b) - getdateVal(a));

        const groups = {};
        sorted.forEach(item => {
            const rawDate = item.proses.status === 'Selesai' ? item.proses.delivered_at : item.proses.canceled_at;
            const dateKey = formatTanggal(rawDate);
            if (!groups[dateKey]) {
                groups[dateKey] = [];
            }
            groups[dateKey].push(item);
        });

        return Object.keys(groups).map(dateKey => ({
            title: dateKey,
            data: groups[dateKey]
        }));
    }

    const HistoryCard = ({ item }) => {
        const isSelesai = item.proses.status === 'Selesai';

        return (

            <View style={styles.card}>
                <TouchableOpacity onPress={() => navigation.navigate('detailRiwayat', { id: item.proses.id })}>
                    {/* Header Kartu */}
                    <View style={styles.cardHeader}>
                        <View style={styles.headerLeft}>
                            <View style={[styles.iconBox, { backgroundColor: isSelesai ? '#D1E3FF' : '#FFF4D1' }]}>
                                <MaterialCommunityIcons name="truck-outline" size={24} color="black" />
                            </View>
                            <View style={styles.headerTitleWrapper}>
                                <Text style={styles.titleText}>Pengiriman</Text>
                                <Text style={styles.dateText}>{isSelesai ? formatTanggal(item.proses.delivered_at) : formatTanggal(item.proses.canceled_at)}</Text>
                            </View>
                        </View>

                        <View style={[styles.statusBadge, { backgroundColor: isSelesai ? '#2F6BFF' : '#FFB800' }]}>
                            <Text style={styles.statusText}>
                                {isSelesai ? 'Selesai' : 'Dibatalkan'}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* Konten Detail */}
                    <View style={styles.detailRow}>
                        <Text style={styles.label}>Customer</Text>
                        <Text style={styles.value}>{item.proses.customer}</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Text style={styles.label}>Item</Text>
                        <Text style={styles.value}>
                            {Array.isArray(item.proses_item)
                                ? item.proses_item.map(i => i.nama).join(', ')
                                : (item.proses_item?.nama || '-')}
                        </Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Text style={styles.label}>Alamat</Text>
                        <Text style={styles.valueAddress}>{item.locations.alamat}</Text>
                    </View>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <LoadingOverlay visible={loading} message='Memuat...' />
            <StatusBar barStyle="dark-content" />
            <Text style={styles.headerPage}>Riwayat Pekerjaan</Text>

            <SectionList
                sections={riwayat}
                keyExtractor={(item, index) => item.proses.id.toString() + index}
                renderItem={({ item }) => (
                    <HistoryCard item={item} />
                )}
                renderSectionHeader={({ section: { title } }) => (
                    <Text style={styles.dateGroupText}>{title}</Text>
                )}
                refreshing={refreshing}
                onRefresh={onRefresh}
                contentContainerStyle={styles.listContent}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    headerPage: {
        fontSize: 22,
        fontWeight: 'bold',
        textAlign: 'center',
        marginVertical: 20,
        color: '#000',
    },
    listContent: {
        paddingHorizontal: 20,
    },
    section: {
        marginBottom: 20,
    },
    dateGroupText: {
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 15,
        marginBottom: 10,
        color: '#000',
    },
    card: {
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: 15,
        marginBottom: 10,
        // Shadow untuk iOS
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        // Shadow untuk Android
        elevation: 3,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitleWrapper: {
        marginLeft: 12,
    },
    titleText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    dateText: {
        fontSize: 12,
        color: '#888',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        color: '#FFF',
        fontSize: 11,
        fontWeight: '600',
    },
    divider: {
        height: 1,
        backgroundColor: '#EEE',
        marginVertical: 12,
    },
    detailRow: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    label: {
        width: 80,
        fontSize: 14,
        color: '#666',
    },
    value: {
        flex: 1,
        fontSize: 14,
        color: '#333',
    },
    valueAddress: {
        flex: 1,
        fontSize: 14,
        color: '#333',
        lineHeight: 20,
    },
});