import { StyleSheet } from 'react-native';
import { COLORS, FONTS, THEME } from '../../../../constants/constants';
import { Responsive } from '../../../../components/responsive';

export const styles = StyleSheet.create({
    orderCard: {
        
        backgroundColor: THEME.WHITE,
        borderRadius: Responsive.moderateScale(16),
        paddingHorizontal: Responsive.getWidth(5),
        paddingVertical: Responsive.getHeight(1),
        marginBottom: Responsive.getHeight(1.6),
        shadowColor: THEME.BLACK,
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
        borderWidth: Responsive.getWidth(0.3),
        borderColor: `${THEME.PRIMARY}15`,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Responsive.getHeight(1.6),
        paddingBottom: Responsive.getHeight(1.2),
        borderBottomWidth: Responsive.getWidth(0.3),
        borderBottomColor: `${THEME.PRIMARY}20`,
    },
    orderHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    orderId: {
        fontFamily: FONTS.BOLD2,
        fontSize: Responsive.getFontSize(14),
        color: THEME.BLACK,
    },
    orderDate: {
        fontFamily: FONTS.REGULAR2,
        fontSize: Responsive.getFontSize(12),
        color: THEME.PRIMARY_DARK,
        backgroundColor: `${THEME.PRIMARY}15`,
        paddingHorizontal: Responsive.getWidth(1),
        paddingVertical: Responsive.getHeight(0.4),
        borderRadius: Responsive.moderateScale(12),
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: Responsive.getWidth(1.2),
        backgroundColor: `${THEME.SECONDARY}15`,
        paddingHorizontal: Responsive.getWidth(1),
        paddingVertical: Responsive.getHeight(0.4),
        borderRadius: Responsive.moderateScale(12),
    },
    statusDot: {
        width: Responsive.moderateScale(8),
        height: Responsive.moderateScale(8),
        borderRadius: Responsive.moderateScale(4),
        backgroundColor: THEME.SECONDARY,
        marginRight: Responsive.getWidth(0.6),
    },
    statusText: {
        fontFamily: FONTS.BOLD2,
        fontSize: Responsive.getFontSize(12),
        color: THEME.SECONDARY_DARK,
    },
    orderContent: {
        flexDirection: 'row',
    },
    productImage: {
        width:Responsive.getWidth(24),
        height: Responsive.getHeight(15),
        borderRadius: Responsive.moderateScale(12),
        marginRight: Responsive.getWidth(2),
        backgroundColor: `${THEME.BLACK}05`,
    },
    orderInfo: {
        flex: 1,
        justifyContent: 'space-between',
    },
    productTitle: {
        fontFamily: FONTS.BOLD2,
        fontSize:Responsive.getFontSize(14),
        color: THEME.BLACK,
        marginBottom:Responsive.getHeight(0.8),
        lineHeight:Responsive.getHeight(2.5)
    },
    vehicleInfo: {
        fontFamily: FONTS.REGULAR2,
        fontSize:Responsive.getFontSize(12),
        color: THEME.PRIMARY_DARK,
        marginBottom:   Responsive.getHeight(1),
        lineHeight: Responsive.getHeight(2.5)
    },
    quantity: {
        fontFamily: FONTS.REGULAR2,
        fontSize: Responsive.getFontSize(12),
        color: THEME.SECONDARY_DARK,
        marginBottom: Responsive.getHeight(1),
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: Responsive.getWidth(1),
    },
    totalPrice: {
        fontFamily: FONTS.BOLD2,
        fontSize: Responsive.getFontSize(16),
        color: THEME.PRIMARY,
        flexShrink: 0,
    },
    locksmithIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: `${THEME.PRIMARY}15`,
        paddingHorizontal: Responsive.getWidth(1.5),
        paddingVertical: Responsive.getHeight(0.8),
        borderRadius: Responsive.moderateScale(20),
        flexShrink: 1,
        minWidth: 0,
    },
    locksmithText: {
        fontFamily: FONTS.BOLD2,
        fontSize: Responsive.getFontSize(10),
        color: THEME.PRIMARY,
        marginLeft: Responsive.getWidth(0.8),
        flexShrink: 1,
        minWidth: 0,
    },
}); 