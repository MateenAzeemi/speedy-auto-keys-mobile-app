import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    ScrollView,
    TextInput,
    Alert,
    ActivityIndicator,
    StyleSheet,
    Image,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppSelector, useAppDispatch } from '../../../redux/hooks';
import { setUser, setToken } from '../../../redux/app/appAction';
import GoogleAuthService from '../../../utils/googleSevice';
import { COLORS, FONTS, THEME } from '../../../constants/constants';
import { Image as AnimatableImage } from 'react-native-animatable';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { SCREENS } from '../../../constants/constants';
import { Responsive } from '../../../components/responsive';
import LoginScreen from '../../Auth/Login/LoginScreen';
import SignupScreen from '../../Auth/Signup/SignupScreen';
import { setIsLoginModalVisible } from '../../../redux/handler/handlerAction';

// Define props interface
interface PartsVerificationProps {
    visible: boolean;
    onClose: () => void;
    productImages?: string[];
    makes: string[];
    models: string[];
    years: string[];
}

// Define form data interface
interface VerificationFormData {
    name: string;
    make: string;
    model: string;
    year: string;
    vin: string;
}

const PartsVerification: React.FC<PartsVerificationProps> = ({
    visible,
    onClose,
    productImages = [],
    makes = [],
    models = [],
    years = [],
}) => {
    const navigation = useNavigation<any>();
    const isFocused = useIsFocused();
    const dispatch = useAppDispatch();
    const isLoginModalVisible = useAppSelector((state) => state.handlerState.isLoginModalVisible);

    // Redux state for user and token
    const user = useAppSelector((state) => state.appState.user);
    const token = useAppSelector((state) => state.appState.token);

    const [isLoading, setIsLoading] = useState<boolean>(false);

    const handleVerificationLinkClick = () => {
        if (user && token) {
            console.log({makes, models, years});
            
            // Navigate to the verification form screen
            navigation.navigate(`${SCREENS.PARTSVERIFICATIONFORMSCREEN}`, {
                makes,
                models,
                years,
            });
            onClose(); // Close the modal
        } else {
            console.log('User not logged in, showing login modal');
            dispatch(setIsLoginModalVisible(true)); // Set login modal visibility in Redux
        }
    };
    // Render main verification modal
    if (!isLoginModalVisible) {
        return (
            <Modal
                visible={visible}
                transparent={true}
                animationType="slide"
                onRequestClose={onClose}
                statusBarTranslucent={true}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Parts Verification</Text>
                            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                                <Icon name="close" size={24} color={THEME.WHITE} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView contentContainerStyle={styles.contentContainer}>
                            <Text style={styles.warningText}>
                                It is ultimately the customer's responsibility to verify that their vehicle is
                                equipped with a keyless entry system and/or an immobilizer system with a chipped key, and that the selected product is
                                compatible with their vehicle.
                            </Text>

                            {productImages.length > 0 ? (
                                <View style={styles.imagesSection}>
                                    <Text style={styles.instructionText}>
                                        Match the part pictured here to your existing part. If none of
                                        the pictures match your existing part OR if more than one
                                        picture matches your part, click the VERIFICATION link.
                                    </Text>

                                    <View style={styles.imageGallery}>
                                        <AnimatableImage
                                            source={{ uri: productImages[0] }}
                                            style={{ width: '100%', height: '100%' }}
                                            resizeMode="contain"
                                            onLoadStart={() => setIsLoading(true)}
                                            onLoadEnd={() => setIsLoading(false)}
                                        />
                                    </View>
                                </View>
                            ) : null}

                            <Text style={styles.instructionText}>
                                If you have no existing part, and you cannot remember what it looked
                                like, or are unsure, click the VERIFICATION link.
                            </Text>

                            <TouchableOpacity
                                style={styles.verificationLink}
                                onPress={handleVerificationLinkClick}
                            >
                                <Text style={styles.verificationLinkText}>VERIFICATION LINK</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        );
    }

    // Render login modal
    return (
        <Modal
            visible={isLoginModalVisible}
            transparent={true}
            animationType="slide"
            onRequestClose={() => dispatch(setIsLoginModalVisible(false))}
        >
            <LoginScreen />
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContainer: {
        width: '90%',
        maxHeight: '80%',
        backgroundColor: COLORS.BACKGROUND.WHITE,
        borderRadius: 10,
        overflow: 'hidden',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: COLORS.PRIMARY.MAIN,
        paddingVertical: Responsive.getHeight(1),
        paddingHorizontal: Responsive.getWidth(4),
        borderBottomWidth: 1,
        borderBottomColor: THEME.SECONDARY,
    },
    modalTitle: {
        fontSize: 18,
        fontFamily: FONTS.BOLD2,
        color: THEME.WHITE,
    },
    closeButton: {
        padding: Responsive.getWidth(1),
    },
    contentContainer: {
        padding: Responsive.getWidth(4),
    },
    warningText: {
        fontSize: Responsive.getFontSize(12),
        fontFamily: FONTS.REGULAR2,
        color: COLORS.TEXT.ERROR,
        marginBottom: Responsive.getHeight(1),
        textAlign: 'center',
    },
    instructionText: {
        fontSize: Responsive.getFontSize(12),
        fontFamily: FONTS.REGULAR2,
        color: COLORS.TEXT.ERROR,
        marginBottom: Responsive.getHeight(1),
        textAlign: 'center',
    },
    imagesSection: {
        marginVertical: Responsive.getHeight(2),
    },
    imageGallery: {
        height: Responsive.getHeight(15),
        backgroundColor: COLORS.BACKGROUND.WHITE,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: Responsive.getHeight(2),
    },
    placeholderText: {
        color: COLORS.TEXT.SECONDARY,
        fontFamily: FONTS.REGULAR2,
    },
    verificationLink: {
        backgroundColor: COLORS.PRIMARY.MAIN,
        paddingVertical: Responsive.getHeight(1.5),
        paddingHorizontal: Responsive.getWidth(4),
        borderRadius: 8,
        alignItems: 'center',
        marginTop: Responsive.getHeight(3),
    },
    verificationLinkText: {
        color: COLORS.BACKGROUND.WHITE,
        fontFamily: FONTS.BOLD2,
        fontSize: 16,
    },
    formContainer: {
        zIndex: 20,
        padding: Responsive.getWidth(4),
    },
    formField: {
        marginBottom: Responsive.getHeight(2.5),
    },
    fieldLabel: {
        fontSize: 14,
        fontFamily: FONTS.REGULAR2,
        color: COLORS.TEXT.PRIMARY,
        marginBottom: Responsive.getHeight(0.8),
    },
    textInput: {
        height: Responsive.getHeight(5.5),
        borderWidth: 1,
        borderColor: THEME.BLACK,
        borderRadius: 8,
        paddingHorizontal: Responsive.getWidth(3),
        fontFamily: FONTS.REGULAR2,
        fontSize: 14,
        color: COLORS.TEXT.PRIMARY,
    },
    invalidInput: {
        borderColor: COLORS.TEXT.ERROR,
    },
    errorText: {
        color: COLORS.TEXT.ERROR,
        fontFamily: FONTS.REGULAR2,
        fontSize: 12,
        marginTop: Responsive.getHeight(0.5),
    },
    pickerContainer: {
        borderWidth: 1,
        borderColor: THEME.BLACK,
        borderRadius: 8,
        overflow: 'hidden',
    },
    picker: {
        height: Responsive.getHeight(5.5),
    },
    submitButton: {
        backgroundColor: COLORS.PRIMARY.DARK,
        paddingVertical: Responsive.getHeight(1.5),
        borderRadius: 8,
        alignItems: 'center',
        marginTop: Responsive.getHeight(3),
    },
    disabledButton: {
        backgroundColor: COLORS.BACKGROUND.PRIMARY,
    },
    submitButtonText: {
        color: COLORS.BACKGROUND.WHITE,
        fontFamily: FONTS.BOLD2,
        fontSize: 16,
    },
    noteText: {
        color: COLORS.TEXT.SECONDARY,
        fontFamily: FONTS.REGULAR2,
        fontSize: 12,
        marginTop: Responsive.getHeight(2),
        textAlign: 'center',
    },
});

export default PartsVerification;