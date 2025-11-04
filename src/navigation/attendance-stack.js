import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AttendanceScreen from "../pages/attendance"

const Stack = createNativeStackNavigator();

function AttendanceStack() { 
  return (
    <Stack.Navigator screenOptions={{
      headerShown:false
    }}>
      <Stack.Screen name="Attendacne" component={AttendanceScreen} />
    </Stack.Navigator>
  );
}

export default AttendanceStack