import { StyleSheet } from "react-native";
import { Responsive } from "../../../components/responsive";
import { COLORS, FONTS, THEME } from "../../../constants/constants";

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: Responsive.getWidth(5),
        backgroundColor: THEME.WHITE,
    },
    welcomeContainer: {
        marginBottom: Responsive.getHeight(5),
        alignItems: 'center',
    },
    welcomeText: {
        fontSize: Responsive.getFontSize(26),
        fontFamily: FONTS.BOLD2,
        marginBottom: Responsive.getHeight(0.5),
        color: COLORS.PRIMARY.DARK
    },
    subText: {
        fontSize: Responsive.getFontSize(14),
        fontFamily: FONTS.REGULAR2,
        color: COLORS.PRIMARY.LIGHT
    },
    logoContainer: {
        marginBottom: Responsive.getHeight(8),
    },
    logo: {
        width: Responsive.getWidth(60),
        height: Responsive.getHeight(25),
    },
    loginButton: {
        width: Responsive.getWidth(85),
        borderColor: '#ccc',
        borderRadius: Responsive.moderateScale(10),
        paddingVertical: Responsive.getHeight(1.5),
        paddingHorizontal: Responsive.getWidth(4),
        backgroundColor: 'rgb(219, 140, 83)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
        marginBottom: Responsive.getHeight(3),
    },
    appleloginButton: {
        width: Responsive.getWidth(85),
        borderColor: '#ccc',
        borderRadius: Responsive.moderateScale(10),
        paddingVertical: Responsive.getHeight(1.5),
        paddingHorizontal: Responsive.getWidth(4),
        backgroundColor: 'rgb(219, 140, 83)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
        marginBottom: Responsive.getHeight(3),
    },

    loginContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    googleLogo: {
        width: Responsive.getWidth(5),
        height: Responsive.getHeight(3),
        marginRight: Responsive.getWidth(3),
    },
    appleLogo: {
        width: Responsive.getWidth(5.8),
        height: Responsive.getHeight(3.3),
        marginRight: Responsive.getWidth(1),
    },
    loginText: {
        fontSize: Responsive.getFontSize(14),
        fontFamily: FONTS.BOLD2,
        color: '#fff',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        marginVertical: Responsive.getHeight(2),
    },
    divider: {
        flex: 1,
        height: Responsive.getHeight(0.1),
        backgroundColor: '#ccc',
    },
    dividerText: {
        marginHorizontal: Responsive.getWidth(2),
        fontSize: Responsive.getFontSize(12),
        color: '#999',
        fontFamily: FONTS.REGULAR,
    },
    signupContainer: {
        // position: 'absolute',
        // bottom: Responsive.getHeight(5),
    },
    signupText: {
        fontSize: Responsive.getFontSize(12),
        color: '#7E7E7E',
        fontFamily: FONTS.REGULAR,
    },
    signupLink: {
        color: COLORS.PRIMARY.DARK,
        fontFamily: FONTS.BOLD2,
    },
    termsFooter: {
        marginBottom: Responsive.getHeight(4),
        paddingHorizontal: Responsive.getWidth(5),
    },
    termsText: {
        fontSize: Responsive.getFontSize(12),
        color: '#666',
        fontFamily: FONTS.REGULAR2,
        textAlign: 'center',
        lineHeight: Responsive.getHeight(1.8),
    },
    termsLink: {
        color: COLORS.PRIMARY.DARK,
        fontFamily: FONTS.BOLD2,
        textDecorationLine: 'underline',
    },
})

export default styles;