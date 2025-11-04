
import {
    SafeAreaProvider,
} from 'react-native-safe-area-context';
import RootNav from "./src/navigation"
import { AuthProvider } from './src/contexts/AuthContext';
import { StatusBar } from 'react-native';

function App() {

    return (
        <SafeAreaProvider>
              <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
            <AuthProvider>
                <RootNav />
            </AuthProvider>
        </SafeAreaProvider>
    );
}

export default App;
