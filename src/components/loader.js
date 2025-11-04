import React from 'react';
import { View, ActivityIndicator, StyleSheet, Dimensions } from 'react-native';

function Loading() {
    return (
        <View style={styles.overlay}>
            <ActivityIndicator size="large" color="#3b82f6" />
        </View>
    );
}

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
    overlay: {
        position: 'absolute',
        width,
        height,
        top: 0,
        left: 0,
        zIndex:9999,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden', 
    },
});

export default Loading;
