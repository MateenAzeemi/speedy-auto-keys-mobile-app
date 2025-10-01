import { StyleSheet } from 'react-native';
import { FONTS, THEME } from '../../constants/constants';
import { Responsive } from '../../components/responsive';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.WHITE,
  },
  content: {
    flex: 1,
    paddingHorizontal: Responsive.getWidth(4),
  },
  title: {
    fontSize: Responsive.getFontSize(30),
    fontFamily: FONTS.BOLD2,
    color: THEME.BLACK,
    includeFontPadding: false,
    textAlign: 'center',
    marginTop: Responsive.getHeight(1.8),
  },
  keysImage: {
    alignSelf: 'center',
    height: Responsive.getHeight(20),
    width: '100%',
  },
  stepsContainer: {
    alignItems: 'center',
  },
  stepBold: {
    fontSize: Responsive.getFontSize(35),
    fontFamily: FONTS.BOLD2,
    includeFontPadding: false,
    color: "#b15f26"
  },
  stepSmall: {
    fontSize: Responsive.getFontSize(16),
    fontFamily: FONTS.REGULAR2,
    color: "#040304",
    includeFontPadding: false,
  },
  card: {
    marginTop: Responsive.getHeight(2),
    paddingVertical: Responsive.getHeight(2),
    paddingHorizontal: Responsive.getWidth(4),
    borderRadius: Responsive.moderateScale(34),
    borderWidth: 4.3,
    borderColor: "#ac622c",
    alignSelf: 'center',
    width: '75%',
    backgroundColor: "#f8caad"
  },
  input: {
    marginTop: Responsive.getHeight(1.5),
    borderRadius: Responsive.moderateScale(8),
    paddingHorizontal: Responsive.getWidth(3),
    paddingVertical: Responsive.getHeight(1.2),
    fontFamily: FONTS.REGULAR2,
    color: THEME.BLACK,
    borderWidth: 4.2,
    borderColor: "#ac622c",
    backgroundColor:"#fefefe",
    marginHorizontal:Responsive.getWidth(3),
  },
  zipcodetxt: { 
    textAlign: 'center', 
    color: "#ab6035", 
    fontSize: Responsive.getFontSize(18), 
    includeFontPadding: false,
    fontFamily:FONTS.BOLD2
  },
  enterButton: {
    marginTop: Responsive.getHeight(2),
    backgroundColor: "#af5f26",
    borderRadius: Responsive.moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Responsive.getHeight(1.6),
    marginHorizontal:Responsive.getWidth(12)
  },
  enterText: {
    color: "black",
    fontFamily: FONTS.BOLD2,
    fontSize: Responsive.getFontSize(20),
    includeFontPadding: false
  },
});

export default styles;
