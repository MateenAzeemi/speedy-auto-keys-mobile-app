import { StyleSheet } from 'react-native';
import { COLORS, FONTS, THEME } from '../../constants/constants';
import { Responsive } from '../../components/responsive';

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: Responsive.moderateScale(2)
    },
    image: {
        width: Responsive.getWidth(50),
        height: Responsive.getHeight(23),
        marginBottom: Responsive.getHeight(10)
    },
    title: {
        fontSize: Responsive.getFontSize(20),
        fontFamily: FONTS.BOLD2,
        textAlign: 'center',
        marginBottom: Responsive.getHeight(2)
    },
    subtitle: {
        fontSize: Responsive.getFontSize(13),
        fontFamily: FONTS.REGULAR2,
        textAlign: 'center',
        marginBottom: Responsive.getHeight(2)
    },
    button: {
        position: 'absolute',
        bottom: Responsive.getHeight(5),
        backgroundColor: THEME.PRIMARY,
        padding: Responsive.moderateScale(12),
        borderRadius: 10,
        width: '95%',
        alignItems: 'center',
    },
    buttonText: {
        fontSize: Responsive.getFontSize(15),
        color: '#fff',
        fontFamily: FONTS.BOLD2,
    },
    label: {
        fontWeight: 'bold',
        marginVertical: 5
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 10,
        borderRadius: 5,
        marginBottom: 10,
    },
    typeContainer: {
        flexDirection: 'row',
        marginVertical: 10
    },
    typeButton: {
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 10,
        borderRadius: 5,
        marginRight: 10,
    },
    selectedType: {
        backgroundColor: '#FFD700'

    },
    map: {
        flex: 1
    },
    messageContainer: {
        position: 'absolute',
        top: 50,
        left: 20,
        right: 20,
        backgroundColor: '#FFD700',
        padding: 10,
        borderRadius: 10,
    },
    message: {
        textAlign: 'center',
        color: '#000'
    },

});