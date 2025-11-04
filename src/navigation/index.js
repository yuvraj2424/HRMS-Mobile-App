
import NavigationDrawer from "./navigation-drawer";
import { MD2DarkTheme, MD2LightTheme, PaperProvider } from "react-native-paper";
import {
  NavigationContainer,
  DarkTheme as NavigationDarkTheme,
  DefaultTheme as NavigationDefaultTheme,
} from '@react-navigation/native';
import { COLORS } from "../utility/constants";
import AuthenticationStack from "./authentication-stack"
import { useAuth } from "../contexts/AuthContext";

const CombinedDefaultTheme = {
  ...MD2LightTheme,
  ...NavigationDefaultTheme,
  colors: {
    ...MD2LightTheme.colors,
    ...NavigationDefaultTheme.colors,
    primary:COLORS.primary
  },
};
const CombinedDarkTheme = {
  ...MD2DarkTheme,
  ...NavigationDarkTheme,
  colors: {
    ...MD2DarkTheme.colors,
    ...NavigationDarkTheme.colors,
  },
};

function RootNav() {
  const {isAuthenticated} = useAuth()

    return (
        <PaperProvider theme={CombinedDefaultTheme}>
            <NavigationContainer theme={CombinedDefaultTheme}>
               {isAuthenticated ? <NavigationDrawer /> : <AuthenticationStack/>} 
                
            </NavigationContainer>
        </PaperProvider>
    );
}

export default RootNav;