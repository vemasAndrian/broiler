import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import LengkapiDataScreen from "../screen/driver/LengkapiDataScreen";
import UploadFotoProfileScreen from "../screen/driver/UploadFotoProfileScreen";
import BuatProsesScreen from "../screen/admin/BuatProsesScreen";
import DetailProsesScreen from "../screen/driver/DetailProsesScreen";
import DetailRiwayatScreen from "../screen/driver/DetailRiwayatScreen";
import DashboardScreen from "../screen/driver/DahsboardScreen";
import RiwayatScreen from "../screen/driver/RiwayatScreen";
import ProfileScreen from "../screen/driver/ProfileScreen";
import StatusScreen from "../screen/admin/StatusScreen";
import PengaturanScreen from "../screen/admin/PengaturanScreen";
import DaftarDriverScreen from "../screen/admin/DaftarDriverScreen";
import ListDriverScreen from "../screen/admin/ListDriverScreen";
import DetailDriverScreen from "../screen/admin/DetailDriverScreen";
import LaporanScreen from "../screen/admin/LaporanScreen";

const Stack = createNativeStackNavigator()
const Tab = createBottomTabNavigator()

function TabMenu() {
    return (
        <Tab.Navigator detachInactiveScreens={false}
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: '#1a1a1a',
                tabBarInactiveTintColor: '#95a5a6',
                tabBarIcon: ({ focused, size, color }) => {
                    let iconName = 'help-circle';

                    // Atur nama ikon berdasarkan nama rute
                    if (route.name === 'Home') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'Status') {
                        iconName = focused ? 'time' : 'time-outline';
                    } else if (route.name === 'Settings') {
                        iconName = focused ? 'cog' : 'cog-outline';
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
            }
            )}>

            <Tab.Screen name="Home" component={LaporanScreen} />
            <Tab.Screen name="Status" component={StatusScreen} />
            <Tab.Screen name="Settings" component={PengaturanScreen} />
        </Tab.Navigator>
    )
}

export default function DriverNavigator() {
    return (
        <Stack.Navigator>
            <Stack.Screen name='mainApp' component={TabMenu} options={{ headerShown: false }} />
            <Stack.Screen name='buatProses' component={BuatProsesScreen} options={{ title: 'Buat Proses Baru' }} />
            <Stack.Screen name='detailProses' component={DetailProsesScreen} options={{ title: 'Detail Proses' }} />
            <Stack.Screen name='detailRiwayat' component={DetailRiwayatScreen} options={{ title: 'Detail Riwayat' }} />
            <Stack.Screen name='daftarDriver' component={DaftarDriverScreen} options={{ title: 'Tambah Driver' }} />
            <Stack.Screen name='listDriver' component={ListDriverScreen} options={{ title: 'Daftar Driver' }} />
            <Stack.Screen name='detailDriver' component={DetailDriverScreen} options={{ title: 'Detail Driver' }} />
        </Stack.Navigator>
    )
}