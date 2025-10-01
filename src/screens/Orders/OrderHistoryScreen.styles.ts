import { StyleSheet, Dimensions } from "react-native";
import { COLORS, FONTS, THEME } from "../../constants/constants";
import { Responsive } from "../../components/responsive";
const { width } = Dimensions.get('window');

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.BACKGROUND.WHITE,
    },
    container: {
        flex: 1,
        paddingHorizontal: Responsive.getWidth(2),
        paddingVertical: Responsive.getHeight(2),
        backgroundColor: '#f5f5f5',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: THEME.TRANSPARENT,
        
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        // padding: 20,
        paddingHorizontal: Responsive.getWidth(5),
        paddingVertical: Responsive.getHeight(1),
        backgroundColor: THEME.TRANSPARENT,
    },
    emptyText: {
        fontFamily: FONTS.REGULAR2,
        fontSize: Responsive.getFontSize(14),
        color: THEME.BLACK,
        textAlign: 'center',
    },
    logintxt:{
        fontSize: Responsive.getFontSize(18),
    fontFamily: FONTS.BOLD2,
    color: THEME.PRIMARY,
    marginBottom: Responsive.getHeight(2),
    textAlign: 'center',
    },
    startShoppingButton: {
        backgroundColor: THEME.PRIMARY,
        paddingVertical: Responsive.getHeight(1),
        paddingHorizontal: Responsive.getWidth(5),
        borderRadius: Responsive.moderateScale(12),
        marginTop: Responsive.getHeight(2),
        shadowColor: THEME.PRIMARY,
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    startShoppingButtonText: {
        fontFamily: FONTS.BOLD2,
        fontSize: Responsive.getFontSize(14),
        color: THEME.WHITE,
        textAlign: 'center',
    },
});