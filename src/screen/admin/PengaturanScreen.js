import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState, useCallback } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    FlatList,
    StatusBar,
    ActivityIndicator,
    RefreshControl,
    Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../AuthProvider';

export default function PengaturanScreen({ navigation }) {
  const menuItems = [
    { id: '1', title: 'Driver', icon: '👤' },
    { id: '2', title: 'Daftarkan driver', icon: '➕' },
    { id: '3', title: 'Keluar', icon: '🚪' },
  ];
  const { logout } = useAuth();

  const handleLogout = async () => {
      await logout();
  }

  return (
    <SafeAreaView style={styles.settingContainer}>
      {/* Judul Halaman di Atas Tengah */}
      <Text style={styles.settingScreenHeader}>Pengaturan</Text>
      
      {/* Bungkus Menu Box agar presisi ke tengah layar */}
      <View style={styles.menuWrapper}>
        <TouchableOpacity style={styles.menuBarButton} onPress={() => { navigation.navigate('listDriver') }}>
            {/* Sisi Kiri: Ikon */}
            <View style={styles.menuIconWrapper}>
              <Text style={styles.menuIconText}>
                <Ionicons name="person-outline" size={24} color="black" />
              </Text>
            </View>
            
            {/* Sisi Kanan: Teks Menu */}
            <Text style={styles.menuTitleText}>Driver</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuBarButton} onPress={() => { navigation.navigate('daftarDriver') }}>
            {/* Sisi Kiri: Ikon */}
            <View style={styles.menuIconWrapper}>
              <Text style={styles.menuIconText}>
                <Ionicons name="add" size={24} color="black" />
              </Text>
            </View>
            
            {/* Sisi Kanan: Teks Menu */}
            <Text style={styles.menuTitleText}>Daftarkan Driver</Text>
        </TouchableOpacity>

    <TouchableOpacity style={styles.menuBarButton} onPress={handleLogout}>
            {/* Sisi Kiri: Ikon */}
            <View style={styles.menuIconWrapper}>
              <Text style={styles.menuIconText}>
                <Ionicons name="exit-outline" size={24} color="black" />
              </Text>
            </View>
            
            {/* Sisi Kanan: Teks Menu */}
            <Text style={styles.menuTitleText}>Keluar</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // ... Style halaman lain (status, form, riwayat) biarkan saja ...

  // Style Khusus Halaman Pengaturan
  settingContainer: { 
    flex: 1, 
    backgroundColor: '#FFFFFF' 
  },
  settingScreenHeader: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    color: '#000000', 
    textAlign: 'center', 
    marginTop: 25,
    marginBottom: 10 
  },
  menuWrapper: { 
    paddingHorizontal: 24, 
    paddingTop: 10 
  },
  menuBarButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1.5,          // Ketebalan garis border hitam luar
    borderColor: '#000000',    // Warna border hitam solid sesuai gambar
    borderRadius: 14,          // Sudut bulat melengkung (rounded) halus
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    marginBottom: 14, 
    backgroundColor: '#FFFFFF',
    // Efek shadow/bayangan halus di bawah tombol
    elevation: 2, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, 
    shadowRadius: 3 
  },
  menuIconWrapper: {
    width: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuIconText: { 
    fontSize: 18, 
    color: '#000000' 
  },
  menuTitleText: { 
    fontSize: 15, 
    fontWeight: '600',        // Teks agak tebal medium beralur tegas
    color: '#000000',
    textAlign: 'left' 
  }
});