import { StyleSheet } from 'react-native';
import { COLORS, FONTS, THEME } from '../../constants/constants';
import { Responsive } from '../../components/responsive';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.BACKGROUND.WHITE,
    },
    container: {
        flex: 1,
        paddingHorizontal: Responsive.getWidth(4),
        paddingVertical: Responsive.getHeight(2),
        backgroundColor: '#f5f5f5',
    },
    addressList: {
        paddingBottom: Responsive.getHeight(10),
    },
    addressItem: {
        backgroundColor: COLORS.BACKGROUND.WHITE,
        borderRadius: Responsive.moderateScale(12),
        paddingHorizontal: Responsive.getWidth(4),
        paddingVertical: Responsive.getHeight(2),
        marginBottom: Responsive.getHeight(1),
        borderWidth: 1,
        borderColor: '#00000022',
    },
    addressName: {
        fontFamily: FONTS.BOLD2,
        fontSize: Responsive.getFontSize(16),
        color: COLORS.BLACK,
        marginBottom: Responsive.getHeight(1),
    },
    editableInput: {
        fontFamily: FONTS.REGULAR2,
        fontSize: Responsive.getFontSize(14),
        color: COLORS.BLACK,
        borderBottomWidth: 1,
        borderColor: '#ccc',
        marginBottom: Responsive.getHeight(1),
    },
    saveButton: {
        backgroundColor: COLORS.PRIMARY.MAIN,
        paddingHorizontal: Responsive.getWidth(4),
        paddingVertical: Responsive.getHeight(2),
        borderRadius: Responsive.moderateScale(10),
        alignItems: 'center',
    },
    saveButtonDisabled: {
        backgroundColor: '#ccc',
    },
    saveButtonText: {
        color: THEME.WHITE,
        fontSize: Responsive.getFontSize(16),
        fontFamily: FONTS.BOLD2,
    },
    logintxt:{
        fontSize: Responsive.getFontSize(18),
    fontFamily: FONTS.BOLD2,
    color: THEME.PRIMARY,
    marginBottom: Responsive.getHeight(2),
    textAlign: 'center',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        fontFamily: FONTS.REGULAR2,
        fontSize: Responsive.getFontSize(16),
        color: COLORS.BLACK,
    },
    debugContainer: {
        backgroundColor: '#f0f0f0',
        padding: Responsive.getWidth(2),
        marginVertical: Responsive.getHeight(1),
        borderRadius: Responsive.moderateScale(8),
        borderWidth: 1,
        borderColor: '#ccc',
    },
    debugTitle: {
        fontFamily: FONTS.BOLD2,
        fontSize: Responsive.getFontSize(14),
        color: COLORS.BLACK,
        marginBottom: Responsive.getHeight(0.5),
    },
    debugText: {
        fontFamily: FONTS.REGULAR2,
        fontSize: Responsive.getFontSize(10),
        color: COLORS.BLACK,
    },
});
