import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AttendanceScreen from "../pages/attendance"
import Login from '../pages/login';

const Stack = createNativeStackNavigator();

function AuthenticationStack() { 
  return (
    <Stack.Navigator screenOptions={{
      headerShown:false
    }}>
      <Stack.Screen name="login" component={Login} />
    </Stack.Navigator>
  );
}

export default AuthenticationStack