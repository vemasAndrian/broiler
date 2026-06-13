import React, { useState, useRef, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StatusBar,
    ActivityIndicator,
    Modal,
    FlatList,
    Image,
    TouchableWithoutFeedback,
    Alert,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Ionicons } from '@expo/vector-icons';
import DatePicker from '../../komponen/DatePicker';
import LoadingOverlay from '../../komponen/LoadingOverlay';
import { useAuth } from '../../AuthProvider';
import { getUserSupir } from '../../services/profileService';
import { getLatestProses, insertLocations, insertProses, insertProsesItem, getDetailProses, updateProses, updateLocation, deleteProsesItemsByProsesId } from '../../services/prosesService';

const MAP_HTML = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <style>
      body { margin: 0; padding: 0; }
      #map { height: 100vh; width: 100vw; background-color: #EAEAEA; }
      .center-pin {
        position: absolute; top: 50%; left: 50%;
        transform: translate(-50%, -100%); z-index: 1000;
        font-size: 32px; pointer-events: none;
      }
    </style>
  </head>
  <body>
    <div id="map"></div>
    <div class="center-pin">📍</div>

    <script>
      // Inisialisasi awal sekali saja
      var map = L.map('map', { zoomControl: false }).setView([-6.2088, 106.8456], 13);
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap'
      }).addTo(map);

      // Pastikan tiles ter-render sempurna saat pertama dimuat
      setTimeout(function() {
        map.invalidateSize();
      }, 500);

      // Event saat admin selesai menggeser peta secara manual
      map.on('moveend', function() {
        var center = map.getCenter();
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'MANUAL_MOVE',
          lat: center.lat,
          lng: center.lng
        }));
      });
    </script>
  </body>
  </html>
`;

export default function CreateDeliveryScreen({ navigation, route }) {
    const editId = route.params?.id || route.params?.editId;
    const [locationId, setLocationId] = useState(null);
    const [drivers, setDrivers] = useState([]);
    const [selectedDriver, setSelectedDriver] = useState(null);
    const [showDropdown, setShowDropdown] = useState(false);
    const [loadingDrivers, setLoadingDrivers] = useState(false);
    const [loading, setLoading] = useState(false);
    const [customerName, setCustomerName] = useState('');
    const [alamatText, setAlamatText] = useState('');
    const [items, setItems] = useState([{ id: Date.now(), itemName: '', qty: '', pack: '', harga: '' }]);
    const [tanggal, setTanggal] = useState('');
    const [platMobil, setPlatMobil] = useState('');
    const [isLoadingMap, setIsLoadingMap] = useState(false);
    const webViewRef = useRef(null);
    const [coords, setCoords] = useState({ lat: -6.2088, lng: 106.8456 });
    const [coordInputText, setCoordInputText] = useState('');
    const [orderNumber, setOrderNumber] = useState('');

    useEffect(() => {
        navigation.setOptions({
            title: editId ? 'Edit Pengiriman' : 'Buat Pengiriman'
        });
    }, [navigation, editId]);

    useEffect(() => {
        async function fetchDriversAndDetails() {
            setLoadingDrivers(true);

            const userData = await getUserSupir();
            if (userData.error) {
                Alert.alert("Terjadi kesalahan", "Gagal memuat data driver");
                console.log(userData.message);
                setLoadingDrivers(false);
                return;
            }

            setDrivers(userData.data);
            setLoadingDrivers(false);

            if (editId) {
                setLoading(true);
                const prosesData = await getDetailProses(editId);
                if (prosesData.error) {
                    Alert.alert("Terjadi kesalahan", "Gagal memuat detail pengiriman");
                    console.log(prosesData.message);
                    setLoading(false);
                    return;
                }

                try {
                    if (prosesData.data) {
                        setLocationId(prosesData.data.location_id);

                        const driver = userData.data.find(d => d.profile_id === prosesData.data.profile_id);

                        if (driver) {
                            setSelectedDriver(driver);
                            setPlatMobil(driver.no_kendaraan || '');
                        }

                        setCustomerName(prosesData.data.customer || '');

                        if (prosesData.data.location) {
                            setAlamatText(prosesData.data.location.alamat || '');
                            const lat = parseFloat(prosesData.data.location.latitude) || -6.2088;
                            const lng = parseFloat(prosesData.data.location.longitude) || 106.8456;
                            setCoords({ lat, lng });
                            setCoordInputText(`${lat}, ${lng}`);

                            setTimeout(() => {
                                webViewRef.current?.injectJavaScript(`
                                if (typeof map !== 'undefined') {
                                    map.setView([${lat}, ${lng}], 16);
                                }
                                true;
                            `);
                            }, 500);
                        }

                        if (prosesData.data.tgl_penggiriman) {
                            setTanggal(new Date(prosesData.data.tgl_penggiriman));
                        }

                        if (prosesData.data.proses_item) {
                            const loadedItems = prosesData.data.proses_item.map((item, idx) => ({
                                id: idx + 1,
                                itemName: item.nama || '',
                                qty: item.qty != null ? String(item.qty) : '',
                                pack: item.pack != null ? String(item.pack) : '',
                                harga: item.harga != null ? String(item.harga) : ''
                            }));
                            setItems(loadedItems.length > 0 ? loadedItems : [{ id: Date.now(), itemName: '', qty: '', pack: '', harga: '' }]);
                        }
                    }
                    setLoading(false);
                } catch (error) {
                    console.log(error);
                }
            } else {
                const nextOrder = await generateNextOrderNumber();
                setOrderNumber(nextOrder);
            }
        }

        fetchDriversAndDetails();
    }, [editId]);

    const handleTambahItem = () => {
        setItems([
            ...items,
            { id: Date.now(), itemName: '', qty: '', pack: '', harga: '' }
        ]);
    };

    const handleHapusItem = (id) => {
        if (items.length === 1) {
            alert("Minimal harus ada 1 item pengiriman.");
            return;
        }

        const filteredItems = items.filter(item => item.id !== id);
        setItems(filteredItems);
    };

    const handleInputChange = (index, field, value) => {
        const newItems = [...items];
        newItems[index][field] = value;
        setItems(newItems);
    };

    const handleMapMessage = (event) => {
        try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === 'MANUAL_MOVE') {
                setCoords({ lat: data.lat, lng: data.lng });
                setCoordInputText(`${data.lat.toFixed(6)}, ${data.lng.toFixed(6)}`);
            }
        } catch (e) {

        }
    };

    const applyCoordsFromInput = () => {
        if (!coordInputText) {
            Alert.alert("Error", "Mohon masukkan titik koordinat terlebih dahulu.");
            return;
        }

        const parts = coordInputText.split(',');
        if (parts.length !== 2) {
            Alert.alert("Format Salah", "Format koordinat harus 'latitude, longitude' (contoh: -6.2088, 106.8456)");
            return;
        }

        const lat = parseFloat(parts[0].trim());
        const lng = parseFloat(parts[1].trim());

        if (isNaN(lat) || isNaN(lng)) {
            Alert.alert("Format Salah", "Titik koordinat harus berupa angka valid.");
            return;
        }

        setCoords({ lat, lng });

        const injectScript = `
            if (typeof map !== 'undefined') {
                map.setView([${lat}, ${lng}], 16);
            }
            true;
        `;
        webViewRef.current?.injectJavaScript(injectScript);
    };

    const handleBuatPengiriman = async () => {
        if (!selectedDriver) {
            alert('Mohon pilih driver terlebih dahulu.');
            return;
        }
        if (!customerName || !alamatText || !tanggal) {
            alert('Mohon lengkapi data Customer, Alamat, dan Tanggal Pengiriman.');
            return;
        }

        setLoading(true);
        const tglKirimFormatted = tanggal instanceof Date
            ? tanggal.toISOString().split('T')[0]
            : new Date(tanggal).toISOString().split('T')[0];

        const locationData = {
            alamat: alamatText,
            latitude: coords.lat,
            longitude: coords.lng
        };

        let currentProsesId = editId;

        if (editId) {
            // Update lokasi eksisting
            const locRes = await updateLocation(locationId, locationData);
            if (locRes.error) {
                Alert.alert("Terjadi kesalahan", "Gagal memperbarui lokasi");
                console.log(locRes.message);
                setLoading(false);
                return;
            }

            const updateProsesData = {
                profile_id: selectedDriver.profile_id,
                customer: customerName,
                tgl_penggiriman: tglKirimFormatted,
            };

            const prosesUpdateRes = await updateProses(updateProsesData, editId);
            if (prosesUpdateRes.error) {
                Alert.alert("Terjadi kesalahan", "Gagal memperbarui proses");
                console.log(prosesUpdateRes.message);
                setLoading(false);
                return;
            }

            // Hapus item proses lama
            const deletePIRes = await deleteProsesItemsByProsesId(editId);
            if (deletePIRes.error) {
                Alert.alert("Terjadi kesalahan", "Gagal menghapus item lama");
                console.log(deletePIRes.message);
                setLoading(false);
                return;
            }

            setLoading(false);
        } else {
            const location = await insertLocations(locationData);
            if (location.error) {
                Alert.alert("Terjadi kesalahan", "Gagal menyimpan lokasi");
                console.log(location.messsage);
                setLoading(false);
                return;
            }

            // Buat proses baru
            const createProsesData = {
                profile_id: selectedDriver.profile_id,
                customer: customerName,
                tgl_penggiriman: tglKirimFormatted,
                status: 'Siap',
                location_id: location.data.insertId
            };

            const proses = await insertProses(createProsesData);
            if (proses.error) {
                Alert.alert("Terjadi kesalahan", "Gagal membuat proses");
                console.log(proses.message);
                setLoading(false);
                return;
            }

            currentProsesId = proses.data.insertId;
        }

        // Simpan item pengiriman (untuk proses baru maupun edit)
        const itemData = items.map((item) => {
            return {
                proses_id: currentProsesId,
                nama: item.itemName || '',
                qty: parseFloat(item.qty) || 0,
                pack: parseInt(item.pack) || 0,
                harga: parseFloat(item.harga) || 0,
            };
        });

        const itemRes = await insertProsesItem(itemData);

        if (itemRes.error) {
            Alert.alert("Terjadi kesalahan", "Gagal menyimpan item pengiriman");
            console.log(itemRes.message);
            setLoading(false);
            return;
        }

        Alert.alert(
            "Berhasil",
            editId ? "Berhasil memperbarui pengiriman" : "Berhasil membuat proses baru"
        );
        setLoading(false);
        navigation.goBack();
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
            <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                <LoadingOverlay visible={loading} message={editId ? 'Menyimpan...' : 'Membuat...'} />

                {/* Dropdown Pemilihan Nama Driver */}
                <TouchableOpacity style={styles.dropdownInput} onPress={() => setShowDropdown(true)}>
                    <Text style={selectedDriver ? styles.dropdownText : styles.dropdownPlaceholder}>
                        {selectedDriver ? (selectedDriver.nama || selectedDriver.username || 'Driver Tanpa Nama') : 'Pilih Driver'}
                    </Text>
                    <Ionicons name="chevron-down" size={20} color="#666" />
                </TouchableOpacity>

                <TextInput style={styles.inputBar} placeholder="Customer" value={customerName} onChangeText={setCustomerName} />

                {/* Input Alamat + Tombol Cari */}
                <View style={styles.alamatSearchRow}>
                    <TextInput
                        style={[styles.inputBar, { flex: 1, marginBottom: 0 }]}
                        placeholder="Alamat"
                        value={alamatText}
                        onChangeText={setAlamatText}
                    />
                </View>

                {/* Row Input Item Spek Kecil */}
                {items.map((item, index) => (
                    <View key={item.id} style={[styles.itemRowWrapper, index > 0 && { marginTop: 10 }]}>

                        {/* Grid Input */}
                        <View style={styles.itemRowGrid}>
                            <View style={styles.gridCol}>
                                {index === 0 && <Text style={styles.gridLabel}>Nama Item :</Text>}
                                <TextInput
                                    style={styles.gridInput}
                                    value={item.itemName}
                                    onChangeText={(text) => handleInputChange(index, 'itemName', text)}
                                    placeholder="Item"
                                />
                            </View>

                            <View style={styles.gridCol}>
                                {index === 0 && <Text style={styles.gridLabel}>Qty (Kg) :</Text>}
                                <TextInput
                                    style={styles.gridInput}
                                    keyboardType="numeric"
                                    value={item.qty}
                                    onChangeText={(text) => handleInputChange(index, 'qty', text)}
                                    placeholder="0"
                                />
                            </View>

                            <View style={styles.gridCol}>
                                {index === 0 && <Text style={styles.gridLabel}>Pack :</Text>}
                                <TextInput
                                    style={styles.gridInput}
                                    keyboardType="numeric"
                                    value={item.pack}
                                    onChangeText={(text) => handleInputChange(index, 'pack', text)}
                                    placeholder="0"
                                />
                            </View>

                            <View style={styles.gridCol}>
                                {index === 0 && <Text style={styles.gridLabel}>Harga/kg :</Text>}
                                <TextInput
                                    style={styles.gridInput}
                                    keyboardType="numeric"
                                    value={item.harga}
                                    onChangeText={(text) => handleInputChange(index, 'harga', text)}
                                    placeholder="0"
                                />
                            </View>
                        </View>

                        {(items.length > 1) ? (
                            <TouchableOpacity
                                style={[styles.btnHapus, index === 0 && { marginTop: 15 }]}
                                onPress={() => handleHapusItem(item.id)}
                            >
                                <Ionicons name='remove-circle' size={20} color='#d33131' />
                            </TouchableOpacity>
                        ) : (
                            <></>
                        )}
                    </View>
                ))}

                {/* Tombol Tambahkan Item */}
                <TouchableOpacity style={styles.btnTambahItem} onPress={handleTambahItem}>
                    <Text style={styles.btnTambahItemText}>+ Tambahkan Item</Text>
                </TouchableOpacity>

                {/* Form Lanjutan */}
                <View style={styles.inputIconWrapper}>
                    <DatePicker label='Tanggal pengiriman' value={tanggal} onDateChange={(tgl) => setTanggal(tgl)} />
                </View>

                <TextInput
                    style={[styles.inputBar, { backgroundColor: '#EBEBEB', color: '#555555' }]}
                    placeholder="Plat Mobil (Otomatis terisi)"
                    value={platMobil}
                    editable={false}
                />

                {/* Input Koordinat Manual */}
                <View style={styles.coordInputRow}>
                    <TextInput
                        style={[styles.inputBar, { flex: 1, marginBottom: 0 }]}
                        placeholder="Koordinat (lat, lng)"
                        value={coordInputText}
                        onChangeText={setCoordInputText}
                    />
                    <TouchableOpacity style={styles.btnSetCoord} onPress={applyCoordsFromInput}>
                        <Text style={styles.btnSetCoordText}>Set Map</Text>
                    </TouchableOpacity>
                </View>

                {/* Komponen Kotak Peta (Map) */}
                <View style={styles.mapContainer}>
                    <WebView
                        ref={webViewRef}
                        originWhitelist={['*']}
                        source={{ html: MAP_HTML }}
                        onMessage={handleMapMessage}
                        style={{ flex: 1 }}
                        javaScriptEnabled={true}
                        domStorageEnabled={true}
                        onLoadEnd={() => {
                            if (coords) {
                                const injectScript = `
                                    if (typeof map !== 'undefined') {
                                        map.setView([${coords.lat}, ${coords.lng}], 16);
                                    }
                                    true;
                                `;
                                webViewRef.current?.injectJavaScript(injectScript);
                            }
                        }}
                    />
                </View>

                {/* Informasi Koordinat Terpilih */}
                <Text style={styles.txtKoordinat}>
                    Koordinat Terkunci: {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
                </Text>

                {/* Tombol Submit Utama */}
                <TouchableOpacity style={styles.btnSubmitUtama} onPress={handleBuatPengiriman}>
                    <Text style={styles.btnSubmitText}>{editId ? 'Simpan Perubahan' : 'Buat Pengiriman'}</Text>
                </TouchableOpacity>

            </ScrollView>

            {/* Modal Bottom Sheet Dropdown Driver */}
            <Modal
                visible={showDropdown}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowDropdown(false)}
            >
                <TouchableWithoutFeedback onPress={() => setShowDropdown(false)}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.modalContent}>
                                <View style={styles.modalHeader}>
                                    <Text style={styles.modalTitle}>Pilih Driver</Text>
                                    <TouchableOpacity onPress={() => setShowDropdown(false)}>
                                        <Ionicons name="close" size={24} color="#333" />
                                    </TouchableOpacity>
                                </View>

                                {loadingDrivers ? (
                                    <ActivityIndicator size="large" color="#1D68E4" style={{ marginVertical: 20 }} />
                                ) : drivers.length === 0 ? (
                                    <Text style={styles.emptyText}>Tidak ada driver terdaftar</Text>
                                ) : (
                                    <FlatList
                                        data={drivers}
                                        keyExtractor={(item, index) => index}
                                        renderItem={({ item }) => (
                                            <TouchableOpacity
                                                style={styles.driverItem}
                                                onPress={() => {
                                                    setSelectedDriver(item);
                                                    setPlatMobil(item.no_kendaraan || '');
                                                    setShowDropdown(false);
                                                }}
                                            >
                                                <View style={styles.driverAvatar}>
                                                    {/* <Text style={{ fontSize: 18 }}>👤</Text> */}
                                                    {item.avatar ? (
                                                        <Image style={{ width: 40, height: 40, borderRadius: 20 }} source={{ uri: item.avatar }} />
                                                    ) : (
                                                        <Ionicons name="person-outline" size={60} color="#7f8c8d" />
                                                    )}
                                                </View>
                                                <View style={styles.driverInfo}>
                                                    <Text style={styles.driverItemName}>{item.nama || item.username}</Text>
                                                    <Text style={styles.driverItemPlate}>Plat: {item.no_kendaraan || '-'}</Text>
                                                </View>
                                                {selectedDriver?.profile_id === item.profile_id && (
                                                    <Ionicons name="checkmark-circle" size={22} color="#1D68E4" />
                                                )}
                                            </TouchableOpacity>
                                        )}
                                        style={styles.driverList}
                                    />
                                )}
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollContainer: {
        padding: 20,
    },
    fieldLabel: {
        fontSize: 12,
        color: '#666666',
        fontWeight: '600',
        marginBottom: 6,
        marginLeft: 2,
    },
    inputBar: {
        backgroundColor: '#F0F0F0',
        borderWidth: 1,
        borderColor: '#CCCCCC',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        marginBottom: 15,
        color: '#333333',
    },
    dropdownInput: {
        backgroundColor: '#F0F0F0',
        borderWidth: 1,
        borderColor: '#CCCCCC',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        marginBottom: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dropdownText: {
        fontSize: 14,
        color: '#333333',
        fontWeight: '500',
    },
    dropdownPlaceholder: {
        fontSize: 14,
        color: '#888888',
    },
    alamatSearchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
    },
    btnCariMap: {
        backgroundColor: '#1D68E4',
        paddingHorizontal: 16,
        paddingVertical: 11,
        borderRadius: 8,
        marginLeft: 8,
    },
    btnCariText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 14,
    },
    coordInputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
    },
    btnSetCoord: {
        backgroundColor: '#1D68E4',
        paddingHorizontal: 16,
        paddingVertical: 11,
        borderRadius: 8,
        marginLeft: 8,
    },
    btnSetCoordText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 14,
    },
    itemRowWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 15
    },
    itemRowGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '90%',
    },
    gridCol: {
        width: '23%',
    },
    gridLabel: {
        fontSize: 10,
        color: '#666666',
        marginBottom: 4,
    },
    gridInput: {
        backgroundColor: '#F0F0F0',
        borderWidth: 1,
        borderColor: '#CCCCCC',
        borderRadius: 8,
        padding: 8,
        textAlign: 'center',
        fontSize: 12,
    },
    btnHapus: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    btnTambahItem: {
        backgroundColor: '#F5F5F5',
        borderWidth: 1,
        borderColor: '#CCCCCC',
        borderRadius: 8,
        paddingVertical: 10,
        paddingHorizontal: 12,
        alignSelf: 'flex-start',
        marginBottom: 20,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 1,
    },
    btnTambahItemText: {
        fontSize: 13,
        color: '#333',
        fontWeight: '500',
    },
    inputIconWrapper: {
        marginBottom: 15,
    },
    mapContainer: {
        height: 200,
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#CCCCCC',
        backgroundColor: '#EAEAEA',
        marginTop: 10,
    },
    mapLoader: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255,255,255,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    txtKoordinat: {
        fontSize: 11,
        color: '#888888',
        textAlign: 'center',
        marginTop: 6,
        marginBottom: 20,
    },
    btnSubmitUtama: {
        backgroundColor: '#2264F6',
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
    },
    btnSubmitText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    // Styles for dropdown Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        maxHeight: '60%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#EEEEEE',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333333',
    },
    driverList: {
        marginBottom: 10,
    },
    driverItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    driverAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#EAEAEA',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    driverInfo: {
        flex: 1,
    },
    driverItemName: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#333333',
    },
    driverItemPlate: {
        fontSize: 12,
        color: '#666666',
        marginTop: 2,
    },
    emptyText: {
        textAlign: 'center',
        color: '#888888',
        marginVertical: 20,
        fontSize: 14,
    },
});