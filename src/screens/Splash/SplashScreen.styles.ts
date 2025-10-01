import { StyleSheet } from "react-native";
import { THEME } from "../../constants/constants";
import { Responsive } from "../../components/responsive";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor: THEME.TRANSPARENT
    backgroundColor:"#ffffff"
  },
  logo: {
    // aspectRatio: 2,
    width:Responsive.moderateScale(160),
    height:Responsive.moderateScale(160),
    
  },
});

export default styles;