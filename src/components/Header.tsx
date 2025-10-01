import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, StatusBar, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FONTS, SCREENS, THEME } from '../constants/constants';
import Feather from 'react-native-vector-icons/Feather';
import { Responsive } from './responsive';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface CustomHeaderProps {
    showBackIcon?: boolean;
    showAppName?: boolean;
    showUserIcon?: boolean;
    appName?: string; // Optional: if you want to customize app name
    onBackPress?: () => void; // Optional: to customize the back button functionality
    rightComponent?: React.ReactNode; // Optional: custom component on the right side
}

const Header: React.FC<CustomHeaderProps> = ({
    showBackIcon = false,
    showAppName = true,
    showUserIcon = false,
    appName = 'Speedy Auto Keys',
    onBackPress,
    rightComponent,
}) => {
    const navigation = useNavigation<any>();

    // Default back button action
    const handleBackPress = onBackPress || (() => navigation.goBack());
    const insets = useSafeAreaInsets();

    // Cross-platform status bar height
    const statusBarHeight = Platform.OS === 'ios' ? insets.top : (StatusBar.currentHeight || 0);

    return (
        <View style={[styles.header, 
        { paddingTop: statusBarHeight }
        ]}>
            <StatusBar barStyle="light-content" />
            {showBackIcon && (
                <TouchableOpacity onPress={handleBackPress} style={styles.leftIcon}>
                    <Feather name="chevron-left" size={24} color={THEME.WHITE} />
                </TouchableOpacity>
            )}

            {showAppName && (
                <View style={[styles.appNameContainer, { top: statusBarHeight }]}>
                    <Text style={styles.appName}>{appName}</Text>
                </View>
            )}

            <View style={styles.rightContainer}>
                {showUserIcon && (
                    <TouchableOpacity style={styles.rightIcon} onPress={() => navigation.navigate(SCREENS.BOTTOMTAB, { screen: SCREENS.PROFILE })}>
                        <Image
                            source={require('../assets/images/PNG/Grayscale_Transparent-1.png')}
                            style={styles.userIcon}
                        />
                    </TouchableOpacity>
                )}
                {rightComponent && (
                    <View style={styles.rightComponentContainer}>
                        {rightComponent}
                    </View>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        // padding: Responsive.moderateScale(16),
        paddingHorizontal: Responsive.getWidth(3),
        paddingVertical: Responsive.getHeight(2.7),
        backgroundColor: THEME.PRIMARY,
        borderBottomEndRadius: Responsive.moderateScale(20),
        borderBottomStartRadius: Responsive.moderateScale(20),
    },
    leftIcon: {
        flex: 1,
        zIndex: 1000,
        justifyContent: 'center',
        alignItems: 'flex-start',
        // marginTop: Responsive.getHeight(0.1),
    },
    appNameContainer: {
        alignItems: 'center',
        position: 'absolute',
        left: 0,
        right: 0,
        justifyContent: 'center',
        bottom: Responsive.getHeight(2.5),
    },
    appName: {
        textAlign: 'center',
        fontSize: Responsive.getFontSize(14),
        fontFamily: FONTS.BOLD2,
        color: 'white',
    },
    rightContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rightIcon: {
        marginLeft: Responsive.getWidth(2),
        alignItems: 'flex-end',
        justifyContent: 'center',
    },
    userIcon: {
        width: Responsive.moderateScale(34),
        height: Responsive.moderateScale(34),
        borderRadius: Responsive.moderateScale(34),
    },
    rightComponentContainer: {
        marginLeft: Responsive.getWidth(2),
    },
});

export default Header;
