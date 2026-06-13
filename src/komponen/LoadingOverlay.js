import React from 'react';
import { 
  StyleSheet, 
  View, 
  Modal, 
  ActivityIndicator, 
  Text 
} from 'react-native';

export default function LoadingOverlay({ visible, message = "Memuat..." }) {
  const isVisible = Boolean(visible);

  return (
    <Modal
      transparent={true}
      animationType="fade"
      visible={isVisible}
      onRequestClose={() => {}}
    >
      <View style={styles.container}>
        <View style={styles.loadingBox}>
          {/* Spinner: 'large' agar terlihat jelas */}
          <ActivityIndicator size="large" color="#3498db" />
          
          {/* Pesan loading (opsional) */}
          {!!message ? <Text style={styles.loadingText}>{message}</Text> : null}
        </View> 
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Efek gelap transparan
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingBox: {
    width: 150,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    // Shadow agar terlihat timbul
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
    textAlign: 'center'
  },
});