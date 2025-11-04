import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DashboardScreen from '../pages/dashboard';

const Stack = createNativeStackNavigator();

function DashboardStack() { 
  return (
    <Stack.Navigator screenOptions={{
      headerShown:false
    }}>
      <Stack.Screen name="Home" component={DashboardScreen} />
    </Stack.Navigator>
  );
}

export default DashboardStack