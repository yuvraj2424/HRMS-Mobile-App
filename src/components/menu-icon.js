import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { useNavigation } from "@react-navigation/native";
import React from "react";
import { TouchableOpacity } from "react-native";

function MenuIcon({color='black'}) {
    const navigation = useNavigation()
    
    return (
        <TouchableOpacity
            onPress={() => navigation.openDrawer()}
        >
            <MaterialDesignIcons name="menu" size={28} color={color}/>
        </TouchableOpacity>
    );
}

export default React.memo(MenuIcon,(prevProps,nextProps)=>{
    return prevProps.color === nextProps.color
});