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
import EditProfileScreen from "../screen/driver/EditProfileScreen";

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
                    } else if (route.name === 'History') {
                        iconName = focused ? 'time' : 'time-outline';
                    } else if (route.name === 'Profile') {
                        iconName = focused ? 'person' : 'person-outline';
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
            }
            )}>

            <Tab.Screen name="Home" component={DashboardScreen} />
            <Tab.Screen name="History" component={RiwayatScreen} />
            <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
    )
}

export default function DriverNavigator() {
    return (
        <Stack.Navigator>
            <Stack.Screen name='mainApp' component={TabMenu} options={{ headerShown: false }} />
            {/* <Stack.Screen name='biodata' component={LengkapiDataScreen} /> */}
            {/* <Stack.Screen name='uploadProfile' component={UploadFotoProfileScreen} options={{ title: "" }} /> */}
            {/* <Stack.Screen name='buatProses' component={BuatProsesScreen} /> */}
            <Stack.Screen name='detailProses' component={DetailProsesScreen} />
            <Stack.Screen name='detailRiwayat' component={DetailRiwayatScreen} />
            <Stack.Screen name='editProfile' component={EditProfileScreen} options={{ headerShown: false }}/>
        </Stack.Navigator>
    )
}