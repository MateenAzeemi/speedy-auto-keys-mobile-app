import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SCREENS } from '../../../constants/constants';
import { Responsive } from '../../../components/responsive';
import { useNavigation } from '@react-navigation/native';

interface Product {
    id: number;
    name: string;
    title: string | null;
    vehicle_make: string;
    vehicle_model: string;
    vehicle_year: string;
    price: string;
    description?: string;
    image: string | null;
}

interface FilterData {
    selectedMake?: string;
    selectedModel?: string;
    selectedYear?: string;
}

interface ProductCardProps {
    product: Product;
    style?: any;
    onVerifyPress?: () => void;
    filterData?: FilterData;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, style, onVerifyPress, filterData }) => {

    const navigation = useNavigation<any>();
    const extractInfo = (description?: string) => {
        if (!description) return { oePart: '', fccId: '', upc: '' };

        const oePartMatch = description.match(/OE Part:\s*(.+?)(?:\\r\\n|$)/);
        const fccIdMatch = description.match(/FCC ID:\s*(.+?)(?:\\r\\n|$)/);
        const upcMatch = description.match(/UPC:\s*(.+?)(?:\\r\\n|$)/);

        return {
            oePart: oePartMatch ? oePartMatch[1] : '',
            fccId: fccIdMatch ? fccIdMatch[1] : '',
            upc: upcMatch ? upcMatch[1] : '',
        };
    };

    const handlePress = () => {
        navigation.navigate(`${SCREENS.PRODUCTDETAIL}`, { 
            product,
            filterData: filterData || {}
        })
    };

    const handleVerifyPress = (e: any) => {
        e.stopPropagation(); // Prevent navigation to product details
        if (onVerifyPress) {
            onVerifyPress();
        }
    };

    const { oePart, fccId, upc } = extractInfo(product.description);

    return (
        <TouchableOpacity
            style={[styles.card]}
            onPress={handlePress}
            activeOpacity={0.7}
        >
            <View style={styles.row}>
                {product.image && (
                    <Image source={{ uri: product.image }} style={styles.image} />
                )}

                <View style={styles.content}>
                    <Text style={styles.title}>{product.title}</Text>
                    <Text style={styles.details} numberOfLines={1}>
                        {product.vehicle_make} {product.vehicle_model} ({product.vehicle_year})
                    </Text>
                    <Text style={styles.sku} numberOfLines={1}>{product.name}</Text>
                    {oePart ? <Text style={styles.sku} numberOfLines={1}>OE Part: {oePart}</Text> : null}
                    {fccId ? <Text style={styles.sku} numberOfLines={1}>FCC ID: {fccId}</Text> : null}
                    {upc ? <Text style={styles.sku} numberOfLines={1}>UPC: {upc}</Text> : null}

                    <View style={styles.bottomRow}>
                        <Text style={styles.price}>${product.price}</Text>
                        <TouchableOpacity
                            style={styles.verifyButton}
                            onPress={handleVerifyPress}
                        >
                            <Text style={styles.verifyButtonText}>Verify Part</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        flex: 1,
        // top: Responsive.getHeight(0.2),
        backgroundColor: COLORS.BACKGROUND.WHITE,
        // padding: Responsive.moderateScale(20),
        paddingHorizontal: Responsive.getWidth(4.5),
        paddingVertical: Responsive.getHeight(3.5),
        marginBottom: Responsive.getHeight(1.5),
        borderRadius: Responsive.moderateScale(8),
        elevation: 2,
        minHeight: Responsive.getWidth(12),
        width: '100%',
    },

    row: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },

    image: {
        width: Responsive.getWidth(22), // approx 100 on standard screen
        // height: Responsive.getWidth(22),
        height: Responsive.getHeight(10),
        resizeMode: 'contain',
        marginRight: Responsive.getWidth(2.5),
    },

    content: {
        flex: 1,
        flexShrink: 1,
    },

    bottomRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: Responsive.getHeight(0.5),
    },

    title: {
        // fontSize: Responsive.moderateScale(12),
        fontSize: Responsive.getFontSize(12),
        fontFamily: FONTS.BOLD2,
        color: COLORS.TEXT.PRIMARY,
        marginBottom: Responsive.getHeight(0.3),
    },  

    details: {
        // fontSize: Responsive.moderateScale(11),
        fontSize: Responsive.getFontSize(11),
        color: COLORS.TEXT.SECONDARY,
    },

    sku: {
        // fontSize: Responsive.moderateScale(10),
        fontSize: Responsive.getFontSize(10),
        fontFamily: FONTS.REGULAR2,
        color: COLORS.TEXT.PRIMARY,
    },

    price: {
        // fontSize: Responsive.moderateScale(12),
        fontSize: Responsive.getFontSize(12),
        fontFamily: FONTS.BOLD2,
        color: COLORS.PRIMARY.DARK,
    },

    verifyButton: {
        backgroundColor: COLORS.PRIMARY.LIGHT,
        paddingVertical: Responsive.getHeight(0.6),
        paddingHorizontal: Responsive.getWidth(2.5),
        borderRadius: Responsive.moderateScale(5),
    },

    verifyButtonText: {
        // fontSize: Responsive.moderateScale(10),
        fontSize: Responsive.getFontSize(10),
        fontFamily: FONTS.REGULAR2,
        color: COLORS.PRIMARY.DARK,
    },
});

export default ProductCard;
