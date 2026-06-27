import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Modal, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../AuthProvider';
import * as FileSystem from 'expo-file-system/legacy';
import { WebView } from 'react-native-webview';
import { getDetailProses, handleBatalkanProses, handleLanjutkanProses, updateStatusProses } from '../../services/prosesService';
import { takePhoto } from '../../lib/imagePicker';
import { uploadImageService } from '../../services/uploadImageService';
import { useFocusEffect } from '@react-navigation/native';

function getMapHtml(lat, lng) {
    return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"><\/script>
    <style>
      body { margin: 0; padding: 0; }
      #map { height: 100vh; width: 100vw; background-color: #EAEAEA; }
      .custom-pin {
        background: none;
        border: none;
      }
    </style>
  </head>
  <body>
    <div id="map"></div>
    <script>
      var map = L.map('map', { zoomControl: false }).setView([${lat}, ${lng}], 16);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '\u00a9 OpenStreetMap'
      }).addTo(map);
      
      var customIcon = L.divIcon({
        html: '<div style="font-size: 30px; line-height: 1; text-align: center;">📍</div>',
        className: 'custom-pin',
        iconSize: [40, 40],
        iconAnchor: [20, 40]
      });
      L.marker([${lat}, ${lng}], { icon: customIcon }).addTo(map);
      setTimeout(function() { map.invalidateSize(); }, 500);
    <\/script>
  </body>
  </html>
`;
}
const STATUS_STEPS = [
    { key: 'Siap', label: 'Siap', icon: 'check-circle', column: 'created_at' },
    { key: 'Dalam Perjalanan', label: 'Dalam Perjalanan', icon: 'truck-delivery', column: 'shipped_at' },
    { key: 'Selesai', label: 'Selesai', icon: 'clipboard-check-outline', column: 'delivered_at' },
    { key: 'Dibatalkan', label: 'Dibatalkan', icon: 'clipboard-check-outline', column: 'canceled_at' },
];
export default function DetailProsesScreen({ route, navigation }) {
    const { id } = route.params;
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';
    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);

    useEffect(() => {
        fetchDetail();
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchDetail();
        }, [])
    )

    async function fetchDetail() {
        setLoading(true);

        const resultData = await getDetailProses(id);

        if (resultData.error) {
            console.log(resultData.message);
            Alert.alert("Terjadi kesalahan", "Gagal mengambil data");
            setLoading(false);
            return;
        }

        setDetail(resultData.data);
        setLoading(false);
    }

    function formatTanggal(dateString) {
        const date = new Date(dateString);

        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    }

    function formatTanggalDanWaktu(timestamp) {
        const date = new Date(timestamp);

        return date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    async function updateStatus() {
        const photoUri = await takePhoto();
        if (photoUri == null) {
            Alert.alert("Gagal menyelesaikan pengiriman", "Wajib mengupload foto")
            return;
        };

        setLoading(true);
        let uploadUrl = null;

        uploadUrl = await uploadImageService(photoUri, false);

        try {
            await FileSystem.deleteAsync(photoUri, { idempotent: true });
        } catch (fsError) {
            console.log("Gagal membersihkan cache gambar:", fsError);
        }

        if (uploadUrl == null) {
            Alert.alert("Gagal", "Gagal mengunggah foto bukti pengiriman. Silakan coba lagi.");
            setLoading(false);
            return;
        }

        const updateData = {
            status: 'Selesai',
            delivered_at: new Date().toLocaleString('sv-SE').replace('T', ' '),
            bukti_pengiriman: uploadUrl
        };

        const resultData = await updateStatusProses(updateData, id);

        if (resultData.error) {
            Alert.alert("Gagal", "Gagal memperbaru status pengiriman. Silakan coba lagi.");
            setLoading(false);
            return;
        }

        fetchDetail();
        setLoading(false);
    }

    async function handleBatal() {
        setLoading(true);

        const updateData = {
            status: 'Dibatalkan',
            canceled_at: new Date().toLocaleString('sv-SE').replace('T', ' ')
        };

        const resultData = await updateStatusProses(updateData, id);

        if (resultData.error) {
            Alert.alert("Gagal", "Gagal memperbaru status pengiriman. Silakan coba lagi.");
            setLoading(false);
            return;
        }

        fetchDetail();
        setLoading(false);
    }

    async function handleLanjutkan() {
        setLoading(true);

        const updateData = {
            status: 'Dalam Perjalanan',
            shipped_at: new Date().toLocaleString('sv-SE').replace('T', ' ')
        };

        const resultData = await updateStatusProses(updateData, id);

        if (resultData.error) {
            Alert.alert("Gagal", "Gagal memperbarui status pengiriman. Silakan coba lagi.");
            setLoading(false);
            return;
        }

        fetchDetail();
        setLoading(false);
    }

    const isCancelled = detail?.status === 'Dibatalkan';
    const filteredSteps = STATUS_STEPS.filter(step => {
        if (isCancelled) {
            // Jika batal, hilangkan step 'Selesai'
            // Dan jika dibatalkan sewaktu masih 'Siap' (shipped_at kosong), hilangkan juga 'Dalam Perjalanan'
            if (step.key === 'Selesai') return false;
            if (step.key === 'Dalam Perjalanan' && !detail?.shipped_at) return false;
            return true;
        } else {
            // Jika normal, hilangkan step 'Dibatalkan'
            return step.key !== 'Dibatalkan';
        }
    });
    const currentStatusIndex = filteredSteps.findIndex(step => step.key === detail?.status);

    if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

    return (
        <SafeAreaView style={styles.container}>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* CARD DATA INFORMASI */}
                <View style={styles.infoCard}>
                    <InfoRow label="Nama Driver" value={detail.profile?.nama} />
                    <InfoRow label="Customer" value={detail.customer} />
                    <InfoRow label="Alamat" value={detail.location?.alamat} />

                    <View style={styles.itemHeaderDivider} />

                    <View style={styles.tableHeaderRow}>
                        <Text style={[styles.headerCell, { width: '34%' }]}>Nama Item</Text>
                        <Text style={[styles.headerCell, { width: '22%', textAlign: 'center' }]}>Qty (Kg)</Text>
                        <Text style={[styles.headerCell, { width: '18%', textAlign: 'center' }]}>Pack</Text>
                        <Text style={[styles.headerCell, { width: '26%', textAlign: 'right' }]}>Harga</Text>
                    </View>

                    {detail.proses_item?.map((item, index) => (
                        <View key={index} style={styles.itemRowWrapper}>
                            <Text style={[styles.valueCell, { width: '34%' }]} numberOfLines={2}>
                                {item.nama}
                            </Text>
                            <Text style={[styles.valueCell, { width: '22%', textAlign: 'center' }]}>
                                {item.qty}
                            </Text>
                            <Text style={[styles.valueCell, { width: '18%', textAlign: 'center' }]}>
                                {item.pack}
                            </Text>
                            <Text style={[styles.valueCell, { width: '26%', textAlign: 'right' }]}>
                                {item.harga}
                            </Text>
                        </View>
                    ))}

                    <View style={styles.itemHeaderDivider} />

                    <InfoRow label="Tanggal Kirim" value={formatTanggal(detail.tgl_penggiriman)} />
                    <InfoRow label="Plat Mobil" value={detail.profile?.no_kendaraan} />
                </View>

                {/* PETA LOKASI PENGIRIMAN */}
                {detail.location?.latitude && detail.location?.longitude && (
                    <View style={styles.mapCard}>
                        <View style={styles.mapContainer}>
                            <WebView
                                originWhitelist={['*']}
                                source={{ html: getMapHtml(detail.location?.latitude, detail.location?.longitude) }}
                                style={{ flex: 1 }}
                                javaScriptEnabled={true}
                                domStorageEnabled={true}
                                scrollEnabled={false}
                            />
                        </View>
                    </View>
                )}

                {/* TIMELINE SECTION */}
                <View style={styles.timelineCard}>
                    {filteredSteps.map((step, index) => {
                        let stepStatus = 'pending';

                        if (index < currentStatusIndex) {
                            stepStatus = 'done';
                        } else if (index === currentStatusIndex) {
                            stepStatus = step.key === 'Dibatalkan' ? 'canceled' : 'active';
                        }

                        // --- PERBAIKAN DI SINI ---
                        // Ambil waktu berdasarkan kolom yang didaftarkan di STATUS_STEPS
                        const rawTime = detail?.[step.column];
                        const displayTime = rawTime ? formatTanggalDanWaktu(rawTime) : "-";
                        // -------------------------

                        return (
                            <TimelineItem
                                key={step.key}
                                title={step.label}
                                time={displayTime} // Pakai waktu hasil mapping
                                icon={step.icon}
                                status={stepStatus}
                                isLast={index === filteredSteps.length - 1}
                            >
                                {step.key === 'Selesai' && detail?.status === 'Selesai' && detail?.bukti_pengiriman && (
                                    <TouchableOpacity style={styles.linkBuktiWrapper} onPress={() => setModalVisible(true)}>
                                        <Text style={styles.linkBuktiText}>lihat bukti pengiriman</Text>
                                    </TouchableOpacity>
                                )}
                            </TimelineItem>
                        );
                    })}
                </View>

                {/* BUTTONS */}
                {detail?.status !== 'Selesai' && detail?.status !== 'Dibatalkan' && (
                    <View style={styles.buttonContainer}>
                        {isAdmin ? (
                            // Tombol untuk Admin
                            <>
                                <TouchableOpacity
                                    style={styles.btnEdit}
                                    onPress={() => navigation.navigate('buatProses', { editId: id })}
                                >
                                    <Text style={styles.btnTextWhite}>Edit Pengiriman</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.btnCancel} onPress={handleBatal}>
                                    <Text style={styles.btnTextWhite}>Batalkan</Text>
                                </TouchableOpacity>
                            </>
                        ) : (
                            // Tombol untuk Driver
                            <>
                                {detail?.status === 'Siap' && (
                                    <TouchableOpacity style={styles.btnLanjutkan} onPress={handleLanjutkan}>
                                        <Text style={styles.btnTextWhite}>Lanjutkan Perjalanan</Text>
                                    </TouchableOpacity>
                                )}
                                {detail?.status === 'Dalam Perjalanan' && (
                                    <TouchableOpacity style={styles.btnFinish} onPress={updateStatus}>
                                        <Text style={styles.btnTextWhite}>Tandai Selesai</Text>
                                    </TouchableOpacity>
                                )}
                            </>
                        )}
                    </View>
                )}
            </ScrollView>

            {/* Modal untuk melihat foto bukti pengiriman */}
            <Modal
                visible={modalVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalBackground}>
                    <View style={styles.modalContent}>
                        <TouchableOpacity style={styles.closeModalButton} onPress={() => setModalVisible(false)}>
                            <MaterialCommunityIcons name="close-circle" size={30} color="white" />
                        </TouchableOpacity>
                        {detail?.bukti_pengiriman && (
                            <Image
                                source={{ uri: detail.bukti_pengiriman }}
                                style={styles.fullImage}
                                resizeMode="contain"
                            />
                        )}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

// Komponen Kecil untuk Baris Informasi
const InfoRow = ({ label, value, flex = 1 }) => (
    <View style={[styles.infoRow, { flex }]}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.colon}>:</Text>
        <Text style={styles.value}>{value || '-'}</Text>
    </View>
);

const TimelineItem = ({ title, time, icon, status, isLast, children }) => {
    const isDone = status === 'done';
    const isActive = status === 'active';
    const isCanceled = status === 'canceled';

    return (
        <View style={styles.timelineItem}>
            <View style={styles.timelineLeft}>
                <View style={[
                    styles.iconCircle,
                    isDone && { backgroundColor: '#444' }, // Warna gelap untuk yang sudah lewat
                    isActive && { backgroundColor: '#1a73e8' }, // Biru untuk yang aktif
                    isCanceled && { backgroundColor: '#FFB507' }
                ]}>
                    <MaterialCommunityIcons
                        name={icon}
                        size={22}
                        color="white"
                    />
                </View>
                {!isLast && <View style={[styles.verticalLine, isDone && { backgroundColor: '#1a73e8' }]} />}
            </View>

            <View style={styles.timelineRight}>
                <Text style={[
                    styles.timelineTitle,
                    isActive && { color: '#1a73e8' },
                    status === 'pending' && { color: '#999' }
                ]}>
                    {title}
                </Text>
                <Text style={styles.timelineTime}>{time}</Text>
                {children}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    header: {
        flexDirection: 'row', justifyContent: 'space-between', padding: 16,
        backgroundColor: 'white', alignItems: 'center'
    },
    headerTitle: { fontSize: 20, fontWeight: 'bold' },
    scrollContent: { padding: 16 },

    // Card Styles
    infoCard: {
        backgroundColor: 'white', borderRadius: 15, padding: 20,
        marginBottom: 20, elevation: 2
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'flex-start'
    },
    label: {
        width: 76,
        color: '#666',
        fontSize: 12,
        marginBottom: 8
    },
    labelSmall: {
        width: 45, // Label untuk Qty dan Pack lebih kecil lagi
        color: '#666',
        fontSize: 12,
    },
    colon: {
        width: 8,
        color: '#666',
        fontSize: 11
    },
    value: {
        flex: 1, // Agar teks value bisa "bungkus" (wrap) ke bawah kalau panjang
        fontWeight: '600',
        color: '#000',
        fontSize: 12,
        flexWrap: 'wrap', // Kunci agar tidak bablas ke samping
    },
    row: { flexDirection: 'row' },
    itemHeaderDivider: {
        height: 1,
        backgroundColor: '#eee',
        marginVertical: 12,
    },
    tableHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
        paddingBottom: 4,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    headerCell: {
        fontSize: 11,
        color: '#666',
    },
    valueCell: {
        fontSize: 12,
        fontWeight: '600',
        color: '#000',
    },
    itemRowWrapper: {
        flexDirection: 'row',
        width: '100%', // Kunci agar tidak lewat layar
        marginBottom: 8,
        justifyContent: 'space-between',
    },
    innerRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },

    // Map Styles
    mapCard: {
        backgroundColor: 'white',
        borderRadius: 15,
        padding: 20,
        marginBottom: 20,
        elevation: 2,
    },
    mapTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 6,
    },
    mapAddress: {
        fontSize: 12,
        color: '#666',
        marginBottom: 10,
        lineHeight: 18,
    },
    mapContainer: {
        height: 200,
        borderRadius: 10,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },

    // Timeline Styles
    timelineCard: {
        backgroundColor: 'white', borderRadius: 15, padding: 20, elevation: 2
    },
    timelineItem: { flexDirection: 'row', height: 80 },
    timelineLeft: { alignItems: 'center', marginRight: 15 },
    iconCircle: {
        width: 45, height: 45, borderRadius: 22.5, backgroundColor: '#E0E0E0',
        justifyContent: 'center', alignItems: 'center', zIndex: 1
    },
    verticalLine: {
        width: 2, flex: 1, backgroundColor: '#E0E0E0', marginVertical: -5
    },
    bgDone: { backgroundColor: '#666' },
    bgActive: { backgroundColor: '#1a73e8' },
    timelineRight: { flex: 1, paddingTop: 5 },
    timelineTitle: { fontSize: 16, fontWeight: 'bold' },
    timelineTime: { fontSize: 12, color: '#999' },
    textMuted: { color: '#999' },

    // Progress Bar kecil di timeline
    miniProgressBar: {
        height: 6, backgroundColor: '#E0E0E0', borderRadius: 3,
        marginTop: 8, width: '90%'
    },
    miniProgressFill: {
        height: 6, backgroundColor: '#1a73e8', borderRadius: 3
    },

    // Button Styles
    buttonContainer: { marginTop: 30 },
    btnFinish: {
        backgroundColor: '#1a73e8',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 12,
    },
    btnCancel: {
        padding: 15,
        borderRadius: 10, alignItems: 'center', backgroundColor: '#ff4f3b'
    },
    btnTextWhite: { color: 'white', fontWeight: 'bold', fontSize: 16 },
    btnTextGray: { color: '#666', fontWeight: 'bold', fontSize: 16 },
    btnEdit: {
        backgroundColor: '#1a73e8',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 12,
    },
    btnLanjutkan: {
        backgroundColor: '#27ae60',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 12,
    },

    // Link Bukti Styles
    linkBuktiWrapper: {
        marginTop: 4,
    },
    linkBuktiText: {
        color: '#1a73e8',
        textDecorationLine: 'underline',
        fontSize: 12,
        fontWeight: '500',
    },

    // Modal Styles
    modalBackground: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeModalButton: {
        position: 'absolute',
        top: 40,
        right: 20,
        zIndex: 10,
    },
    fullImage: {
        width: '90%',
        height: '80%',
    },
});