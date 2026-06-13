import * as ImagePicker from 'expo-image-picker';

export const imagePicker = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
        Alert.alert('Izin diperlukan', 'Izin untuk mengakses galeri diperlukan untuk memilih gambar.');
        return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.5
    });

    if (result.canceled) {
        return null;
    }

    return result.assets[0].uri;
}

export const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (!permissionResult.granted) {
        Alert.alert('Izin diperlukan', 'Izin untuk mengakses kamera diperlukan untuk mengambil gambar.');
        return null;
    }

    let result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.5
    });

    if (result.canceled) {
        return null;
    }

    return result.assets[0].uri;
}