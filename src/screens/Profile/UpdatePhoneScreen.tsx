import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { SafeAreaWrapper } from '../../components/wrapper';
import { COLORS, FONTS, THEME, SCREENS } from '../../constants/constants';
import { Responsive } from '../../components/responsive';
import ApiService from '../../utils/ApiService';
import Header from '../../components/Header';
import { setUser } from '../../redux/app/appAction';
import { useNavigation } from '@react-navigation/native';

const UpdatePhoneScreen = () => {
    const { user, token } = useAppSelector((state) => state.appState);
    const navigation = useNavigation<any>();
    const [formData, setFormData] = useState({
        phone_number: user?.phone_number || '',
        secondary_phone_number: user?.secondary_phone_number || '',
    });
    const [loading, setLoading] = useState(false);
    const dispatch = useAppDispatch();
    const handleSubmit = async () => {
        if (!formData.phone_number) {
            Alert.alert('Error', 'Primary phone number is required');
            return;
        }

        setLoading(true);
        try {
            const profileData = {
                phone_number: formData.phone_number,
                secondary_phone_number: formData.secondary_phone_number,
            };

            const response = await ApiService.UpdateProfile(profileData, token);
            if (response?.status === "success") {
                dispatch(setUser({
                    ...user,
                    phone_number: response?.data?.phone_number,
                    secondary_phone_number: response?.data?.secondary_phone_number,
                }));

                Alert.alert('Success', 'Phone numbers updated successfully');
                navigation.goBack();
            } else {
                Alert.alert('Error', response?.message || 'Failed to update phone numbers');
            }
        } catch (error: any) {
            const msg = error?.response?.data?.message || 'Failed to update phone numbers';
            Alert.alert('Error', msg);
        } finally {
            setLoading(false);
        }
    };

    if (!user || !token) {
        return (
            <View style={styles.container}>
                <Header
                    showBackIcon={true}
                    showAppName={true}
                    showUserIcon={true}
                    appName="Speedy Auto Keys"
                />
                <SafeAreaWrapper>
                    <View style={{ alignItems: 'center', justifyContent: 'center', flex: 1, marginHorizontal: Responsive.getWidth(5) }}>
                        {/* <Text style={styles.title}>Update Phone Numbers</Text> */}
                        <Text style={styles.logintxt}>You are not logged in, please login to update your phone numbers.</Text>
                        <TouchableOpacity
                            style={styles.button}
                            onPress={() => navigation.navigate(SCREENS.LOGIN)}
                        >
                            <Text style={styles.buttonText}>Go to Login</Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaWrapper>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Header
                showBackIcon={true}
                showAppName={true}
                showUserIcon={true}
                appName="Speedy Auto Keys"
            />
            <SafeAreaWrapper>
                <View style={styles.content}>
                    <Text style={styles.title}>Update Phone Numbers</Text>

                    <Text style={styles.label}>Primary Phone Number *</Text>
                    <TextInput
                        style={styles.input}
                        value={formData.phone_number}
                        onChangeText={(text) => setFormData({ ...formData, phone_number: text })}
                        placeholder="Enter primary phone number"
                        keyboardType="phone-pad"
                        placeholderTextColor={COLORS.SKELETON_GRAY}
                    />

                    <Text style={styles.label}>Secondary Phone Number (Optional)</Text>
                    <TextInput
                        style={styles.input}
                        value={formData.secondary_phone_number}
                        onChangeText={(text) => setFormData({ ...formData, secondary_phone_number: text })}
                        placeholder="Enter secondary phone number"
                        keyboardType="phone-pad"
                        placeholderTextColor={COLORS.SKELETON_GRAY}
                    />

                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        onPress={handleSubmit}
                        disabled={loading}
                    >
                        <Text style={styles.buttonText}>
                            {loading ? 'Updating...' : 'Update Phone Numbers'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaWrapper>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    content: {
        paddingHorizontal: Responsive.getWidth(5),
        paddingVertical: Responsive.getHeight(1),
    },
    title: {
        fontSize: Responsive.getFontSize(22),
        fontFamily: FONTS.BOLD2,
        marginBottom: Responsive.getHeight(1.5),
    },
    label: {
        fontFamily: FONTS.BOLD2,
        marginBottom: Responsive.getHeight(0.5),
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: Responsive.moderateScale(5),
        paddingHorizontal: Responsive.getWidth(2),
        paddingVertical: Responsive.getHeight(1),
        marginBottom: Responsive.getHeight(1.5),
        fontFamily: FONTS.REGULAR2,
    },
    logintxt:{
        fontSize: Responsive.getFontSize(18),
    fontFamily: FONTS.BOLD2,
    color: THEME.PRIMARY,
    textAlign: 'center',
    },
    button: {
        backgroundColor: THEME.PRIMARY,
        paddingHorizontal: Responsive.getWidth(2),
        paddingVertical: Responsive.getHeight(1),
        borderRadius: 10,
        alignItems: 'center',
        marginVertical: Responsive.getHeight(2),
    },
    buttonDisabled: {
        backgroundColor: '#ccc',
    },
    buttonText: {
        color: '#fff',
        fontFamily: FONTS.BOLD2,
        fontSize: Responsive.getFontSize(16),
    },
});

export default UpdatePhoneScreen;