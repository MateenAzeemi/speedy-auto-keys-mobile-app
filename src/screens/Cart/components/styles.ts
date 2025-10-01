import { StyleSheet, Platform } from 'react-native';
import { FONTS, THEME } from '../../../constants/constants';
import { Responsive } from '../../../components/responsive';

export const styles = StyleSheet.create({
  // Global Container Styles
  container: {
    flex: 1,
    backgroundColor: THEME.WHITE,
  },
  
  // Empty Cart Styles
  emptyCartContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Responsive.getWidth(4),
  },
  emptyCartText: {
    fontSize: Responsive.getFontSize(16),
    fontFamily: FONTS.BOLD2,
    color: THEME.PRIMARY,
    marginBottom: Responsive.getHeight(2),
    textAlign: 'center',
  },
  
  // Cart Item Styles
  itemContainer: {
    marginHorizontal: Responsive.getWidth(3),
    marginVertical: Responsive.getHeight(1),
    borderRadius: Responsive.moderateScale(10),
    backgroundColor: THEME.WHITE,
    elevation: 2,
    shadowColor: THEME.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  mainContent: {
    flexDirection: 'row',
    padding: Responsive.moderateScale(15),
    paddingHorizontal: Responsive.getWidth(3),
    paddingVertical: Responsive.getHeight(1.5),
    alignItems: 'center',
  },
  itemImage: {
    width: Responsive.getWidth(22),
    height: Responsive.getHeight(22),
    borderRadius: Responsive.moderateScale(8),
    backgroundColor: THEME.BLACK + '05',
    marginRight: Responsive.getWidth(3),
  },
  contentContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Responsive.getHeight(0.5),
  },
  itemName: {
    flex: 1,
    fontSize: Responsive.getFontSize(15),
    fontFamily: FONTS.BOLD2,
    color: THEME.BLACK,
    marginRight: Responsive.getWidth(2),
  },
  currentPrice: {
    fontSize: Responsive.getFontSize(16),
    fontFamily: FONTS.BOLD2,
    color: THEME.PRIMARY,
  },
  
  // Quantity Styles
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.BLACK + '05',
    borderRadius: Responsive.moderateScale(20),
    // paddingVertical: Responsive.moderateScale(4),
    // paddingHorizontal: Responsive.moderateScale(8),
    paddingVertical: Responsive.getHeight(0.5),
    paddingHorizontal: Responsive.getWidth(1.8),
    // backgroundColor: 'red',
  },
  quantityButton: {
    width: Responsive.getWidth(8),
    height: Responsive.getWidth(8),
    borderRadius: Responsive.getWidth(4),
    backgroundColor: THEME.WHITE,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 1,
    shadowColor: THEME.BLACK,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  quantityButtonText: {
    fontSize: Responsive.getFontSize(18),
    color: THEME.PRIMARY,
    fontFamily: FONTS.BOLD2,
  },
  quantityValue: {
    marginHorizontal: Responsive.getWidth(3),
    fontSize: Responsive.getFontSize(14),
    fontFamily: FONTS.BOLD2,
    color: THEME.BLACK,
    minWidth: Responsive.getWidth(6),
    textAlign: 'center',
  },
  
  // Expanded Content Styles
  expandedContent: {
    backgroundColor: '#F9FAFB', // Lighter background for better readability
    // padding: Responsive.moderateScale(15),
    paddingHorizontal: Responsive.getWidth(3),
    paddingVertical: Responsive.getHeight(1.5),
    // backgroundColor: 'red',
    borderTopWidth: 1,
    borderTopColor: THEME.BLACK + '10',
    borderBottomLeftRadius: Responsive.moderateScale(10),
    borderBottomRightRadius: Responsive.moderateScale(10),
    // backgroundColor: 'red',
  },
  expandedTitle: {
    fontSize: Responsive.getFontSize(15),
    fontFamily: FONTS.BOLD2,
    color: THEME.BLACK,
    marginBottom: Responsive.getHeight(1.5),
    borderBottomWidth: 1,
    borderBottomColor: THEME.BLACK + '10',
    paddingBottom: Responsive.getHeight(1),
  },
  priceDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Responsive.getHeight(1),
    paddingVertical: Responsive.getHeight(0.5),
    borderBottomWidth: 1,
    borderBottomColor: THEME.BLACK + '05',
  },
  priceDetailLabel: {
    fontSize: Responsive.getFontSize(13),
    fontFamily: FONTS.REGULAR2,
    color: THEME.BLACK + '80',
    flex: 1,
  },
  priceDetailValue: {
    fontSize: Responsive.getFontSize(13),
    fontFamily: FONTS.BOLD2,
    color: THEME.BLACK,
    textAlign: 'right',
  },
  shippingHeader: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  shippingNote: {
    fontSize: Responsive.getFontSize(11),
    fontFamily: FONTS.REGULAR2,
    color: THEME.PRIMARY,
    marginLeft: Responsive.getWidth(2),
  },
  serviceFeeRow: {
    marginTop: Responsive.getHeight(1),
    paddingTop: Responsive.getHeight(1),
    borderTopWidth: 1,
    borderTopColor: THEME.BLACK + '10',
  },
  
  // Order Summary Styles
  summaryContainer: {
    marginHorizontal: Responsive.getWidth(3),
    marginVertical: Responsive.getHeight(1),
    borderRadius: Responsive.moderateScale(10),
    backgroundColor: THEME.WHITE,
    elevation: 2,
    shadowColor: THEME.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: Responsive.getFontSize(15),
    fontFamily: FONTS.BOLD2,
    color: THEME.BLACK,
    // padding: Responsive.moderateScale(15),
    paddingHorizontal: Responsive.getWidth(3),
    paddingVertical: Responsive.getHeight(1.5),
    borderBottomWidth: 1,
    borderBottomColor: THEME.BLACK + '10',
  },
  summaryContent: {
    // padding: Responsive.moderateScale(15),
    paddingHorizontal: Responsive.getWidth(4),
    paddingVertical: Responsive.getHeight(1.5),
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Responsive.getHeight(0.8),
  },
  summaryLabel: {
    fontSize: Responsive.getFontSize(13),
    fontFamily: FONTS.REGULAR2,
    color: THEME.BLACK + '80',
  },
  summaryValue: {
    fontSize: Responsive.getFontSize(13),
    fontFamily: FONTS.BOLD2,
    color: THEME.BLACK,
  },
  
  // Total Row Styles
  totalRow: {
    marginTop: Responsive.getHeight(1),
    paddingTop: Responsive.getHeight(1),
    borderTopWidth: 1,
    borderTopColor: THEME.BLACK + '10',
  },
  totalLabel: {
    fontSize: Responsive.getFontSize(14),
    fontFamily: FONTS.BOLD2,
    color: THEME.BLACK,
  },
  totalValue: {
    fontSize: Responsive.getFontSize(16),
    fontFamily: FONTS.BOLD2,
    color: THEME.PRIMARY,
  },
  notesSection: {
    marginTop: Responsive.getHeight(1.5),
    paddingTop: Responsive.getHeight(1),
    borderTopWidth: 1,
    borderTopColor: THEME.BLACK + '10',
    // paddingHorizontal: Responsive.moderateScale(15), // Add horizontal padding
    paddingHorizontal: Responsive.getWidth(3),
    // backgroundColor:"red",
    paddingBottom: Responsive.getHeight(1), // Add bottom padding
  },
  serviceNote: {
    fontSize: Responsive.getFontSize(11),
    fontFamily: FONTS.REGULAR2,
    color: THEME.BLACK + '60',
    fontStyle: 'italic',
    marginBottom: Responsive.getHeight(0.5),
    flexWrap: 'wrap', // Ensure text wraps
  },
  deliveryNote: {
    fontSize: Responsive.getFontSize(11),
    fontFamily: FONTS.REGULAR2,
    color: THEME.PRIMARY,
    marginTop: Responsive.getHeight(0.5),
    textAlign: 'right',
    flexWrap: 'wrap', // Ensure text wraps
  },
  
  // Terms and Conditions Styles
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Responsive.getWidth(3),
    marginVertical: Responsive.getHeight(1),
    backgroundColor: THEME.BLACK + '05',
    // padding: Responsive.moderateScale(12),
    paddingHorizontal: Responsive.getWidth(3),
    paddingVertical: Responsive.getHeight(1),
    borderRadius: Responsive.moderateScale(8),
  },
  checkbox: {
    marginRight: Responsive.getWidth(2),
    transform: [{ scale: Platform.OS === 'ios' ? 0.8 : 1 }],
  },
  termsText: {
    flex: 1,
    marginTop: Platform.OS === 'android' ? Responsive.getHeight(0.9) : Responsive.getHeight(0.5),
    fontSize: Responsive.getFontSize(12),
    fontFamily: FONTS.REGULAR2,
    color: THEME.BLACK + '80',
    textDecorationLine: 'underline',
    includeFontPadding: false,
  },
  termsLink: {
    color: THEME.PRIMARY,
    textDecorationLine: 'underline',
    fontFamily: FONTS.BOLD2,
    includeFontPadding: false,
  },
  
  // Appointment Badge Styles
  badgeContainer: {
    marginTop: Responsive.getHeight(1),
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: Responsive.getWidth(2),
    paddingVertical: Responsive.getHeight(0.8),
    borderRadius: Responsive.moderateScale(6),
  },
  badgeLabel: {
    fontSize: Responsive.getFontSize(10),
    fontFamily: FONTS.BOLD2,
    color: '#4CAF50',
    // marginBottom: 2,
    marginBottom: Responsive.getHeight(0.2),
  },
  badgeText: {
    fontSize: Responsive.getFontSize(12),
    fontFamily: FONTS.REGULAR2,
    color: '#4CAF50',
  },
  
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    backgroundColor: THEME.WHITE,
    borderRadius: Responsive.moderateScale(12),
    // padding: Responsive.moderateScale(15),
    paddingHorizontal: Responsive.getWidth(3),
    paddingVertical: Responsive.getHeight(1.5),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Responsive.getHeight(2),
  },
  modalTitle: {
    fontSize: Responsive.getFontSize(16),
    fontFamily: FONTS.BOLD2,
    color: THEME.BLACK,
  },
  modalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Responsive.getHeight(1.5),
  },
  modalLabel: {
    fontSize: Responsive.getFontSize(14),
    fontFamily: FONTS.BOLD2,
    color: THEME.BLACK + '80',
    marginLeft: Responsive.getWidth(2),
    minWidth: Responsive.getWidth(20),
  },
  modalValue: {
    flex: 1,
    fontSize: Responsive.getFontSize(14),
    fontFamily: FONTS.REGULAR2,
    color: THEME.BLACK,
  },
  modalButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Responsive.getHeight(2),
  },
  modalEditButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.PRIMARY,
    paddingVertical: Responsive.getHeight(1.2),
    borderRadius: Responsive.moderateScale(8),
    marginRight: Responsive.getWidth(2),
  },
  modalCancelButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.ERROR,
    paddingVertical: Responsive.getHeight(1.2),
    borderRadius: Responsive.moderateScale(8),
  },
  modalButtonText: {
    fontSize: Responsive.getFontSize(14),
    fontFamily: FONTS.BOLD2,
    color: THEME.WHITE,
    marginLeft: Responsive.getWidth(2),
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  expandIcon: {
    marginLeft: Responsive.getWidth(1),
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Responsive.getHeight(1),
    marginTop: Responsive.getHeight(0.5),
  },
  vehicleInfo: {
    flex: 1,
    marginRight: Responsive.getWidth(2),
  },
  vehicleText: {
    fontSize: Responsive.getFontSize(12),
    fontFamily: FONTS.REGULAR2,
    color: THEME.BLACK + '80',
  },
  calendarIcon: {
    width: Responsive.moderateScale(12),
    height: Responsive.moderateScale(12),
  },
  badgeContent: {
    flex: 1,
  },
  expandedTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Responsive.getHeight(1.5),
    borderBottomWidth: 1,
    borderBottomColor: THEME.BLACK + '10',
    paddingBottom: Responsive.getHeight(1),
  },
  expandedTitleIcon: {
    marginRight: Responsive.getWidth(2),
  },
  priceDetailLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  priceDetailIcon: {
    marginRight: Responsive.getWidth(2),
  },
  shippingLabelContainer: {
    flex: 1,
  },
  shippingTypeNote: {
    fontSize: Responsive.getFontSize(11),
    fontFamily: FONTS.REGULAR2,
    color: THEME.BLACK + '60',
  },
  shippingValueContainer: {
    alignItems: 'flex-end',
  },
  shippingDaysNote: {
    fontSize: Responsive.getFontSize(11),
    fontFamily: FONTS.REGULAR2,
    color: THEME.PRIMARY,
    marginTop: Responsive.getHeight(0.5),
  },
  noteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Responsive.getHeight(0.5),
  },
  noteIcon: {
    marginRight: Responsive.getWidth(2),
  },
  // Section Header Styles
  sectionHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    // padding: Responsive.moderateScale(15),
    paddingHorizontal: Responsive.getWidth(3),
    paddingVertical: Responsive.getHeight(1.5),
    borderBottomWidth: 1,
    borderBottomColor: THEME.BLACK + '10',
  },
  sectionHeaderIcon: {
    // marginRight: Responsive.moderateScale(10),
    marginRight: Responsive.getWidth(1),
  },
  
  // Summary Label Container
  summaryLabelContainer: {
    flex: 1,
    flexDirection: 'column',
  },
  summarySubLabel: {
    fontSize: Responsive.getFontSize(11),
    fontFamily: FONTS.REGULAR2,
    color: THEME.BLACK + '60',
    marginTop: Responsive.getHeight(0.5),
  },
  
  // Divider
  divider: {
    // height: 1,
    height: Responsive.getHeight(0.1),
    backgroundColor: THEME.BLACK + '10',
    marginVertical: Responsive.getHeight(1),
  },
  
  // Footer
  footer: {
    marginBottom: Responsive.getHeight(2),
  },
}); 