import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LengkapiDataScreen from "../screen/driver/LengkapiDataScreen";
import UploadFotoProfileScreen from "../screen/driver/UploadFotoProfileScreen";

const Stack = createNativeStackNavigator();

export default function CompleteProfileNavigator() {
    return (
        <Stack.Navigator>
            <Stack.Screen name='lengkapiData' component={LengkapiDataScreen} />
            <Stack.Screen name='uploadFoto' component={UploadFotoProfileScreen} />
        </Stack.Navigator>
    )
}