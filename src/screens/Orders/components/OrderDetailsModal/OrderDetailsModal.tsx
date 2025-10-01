import React from 'react';
import { View, Text, Modal, TouchableOpacity, Image, ScrollView, ImageBackground } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../../../constants/constants';
import { API } from '../../../../constants/constants';
import { styles } from './styles';
import { Order } from '../../types';
import { IMAGES } from '../../../../constants/images';
import { useAppSelector } from '../../../../redux/hooks';

interface OrderDetailsModalProps {
    visible: boolean;
    order: Order | null;
    onClose: () => void;
}

export const OrderDetailsModal = ({ visible, order, onClose }: OrderDetailsModalProps) => {
    if (!order) return null;

    const appConstants = useAppSelector(state => state.handlerState.appConstants) as any;
    
    // Get values from Redux with fallback defaults - ensure they are numbers
    const TAX_RATE = (Number(appConstants?.sales_tax) || 8) / 100; // Convert percentage to decimal
    const appointmentDeposit = Number(appConstants?.deposit) || 19;

    const imageUrl = order.product.image.startsWith('http')
        ? order.product.image
        : `${API.BASE_URL}/${order.product.image}`;

    const formatPrice = (price: string | number) => {
        const numPrice = typeof price === 'string' ? parseFloat(price) : price;
        return `$${numPrice.toFixed(2)}`;
    };

    const formatDate = (date: string) => new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long', 
        day: 'numeric'
    });

    // Calculate all the charges
    const totalPaid = Number(parseFloat(order.total_price || '0').toFixed(2));
    const productSubtotal = Number(parseFloat(order.product.price || '0').toFixed(2));
    const serviceCharge = Number(parseFloat(order.service_charge || '0').toFixed(2));
    const remainingServiceFee = Math.max(0, serviceCharge - (appointmentDeposit || 0));
    const salesTax = Number((productSubtotal * TAX_RATE).toFixed(2));

    // Calculate additional charges as the remainder
    const knownCharges = productSubtotal + salesTax + (appointmentDeposit || 0);
    const additionalCharges = Number((totalPaid - knownCharges).toFixed(2));

    // Shipping Information Section
    const renderShippingInfo = () => {
        if (!order.shipping_details) return null;

        const { delivery_address, shipping_option, shipping_date } = order.shipping_details;

        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <MaterialIcon 
                        name="truck-delivery"
                        size={24}
                        color={COLORS.PRIMARY.MAIN}
                        style={styles.cardIcon}
                    />
                    <Text style={styles.cardTitle}>Shipping Details</Text>
                </View>
                <View style={styles.shippingInfo}>
                    {delivery_address && (
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Delivery Address</Text>
                            <Text style={styles.infoValue} numberOfLines={2}>
                                {`${delivery_address.street}, ${delivery_address.city}, ${delivery_address.state} ${delivery_address.zipCode}`}
                            </Text>
                        </View>
                    )}  
                    {shipping_option && (
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Shipping Method</Text>
                            <Text style={styles.infoValue}>
                                {shipping_option.type}
                            </Text>
                        </View>
                    )}
                    {shipping_date && (
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Shipping Date</Text>
                            <Text style={styles.infoValue}>
                                {formatDate(shipping_date)}
                            </Text>
                        </View>
                    )}
                </View>
            </View>
        );
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
            statusBarTranslucent={true}
        >
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                            <Icon name="close" size={24} color={COLORS.TEXT.SECONDARY} />
                        </TouchableOpacity>
                        <Text style={styles.modalTitle}>Order Details</Text>
                        <View style={styles.orderStatus}>
                            <View style={styles.statusDot} />
                            <Text style={styles.statusText}>Confirmed</Text>
                        </View>
                    </View>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        bounces={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        {/* Order Summary Card */}
                        <View style={styles.card}>
                            <View style={styles.cardHeader}>
                                <MaterialIcon
                                    name="file-document-outline"
                                    size={24}
                                    color={COLORS.PRIMARY.MAIN}
                                    style={styles.cardIcon}
                                />
                                <Text style={styles.cardTitle}>Order Summary</Text>
                            </View>
                            <View style={styles.orderInfo}>
                                <Text style={styles.orderNumber}>Order #{order.id}</Text>
                                <Text style={styles.orderDate}>
                                    {formatDate(order.created_at)}
                                </Text>
                            </View>
                        </View>

                        {/* Product Details Card */}
                        <View style={styles.card}>
                            <View style={styles.cardHeader}>
                                <MaterialIcon
                                    name="key-outline"
                                    size={24}
                                    color={COLORS.PRIMARY.MAIN}
                                    style={styles.cardIcon}
                                />
                                <Text style={styles.cardTitle}>Product Details</Text>
                            </View>
                            <View style={styles.productContainer}>
                                <Image
                                    source={{ uri: imageUrl }}
                                    style={styles.productImage}
                                    resizeMode="contain"
                                    defaultSource={require('../../../../assets/images/PNG/Original_Logo.png')}
                                />
                                <View style={styles.productInfo}>
                                    <Text style={styles.productTitle} numberOfLines={2}>
                                        {order.product.title}
                                    </Text>
                                    <Text style={styles.vehicleInfo}>
                                        {`${order.product.vehicle_make} ${order.product.vehicle_model} (${order.product.vehicle_year})`}
                                    </Text>
                                    <Text style={styles.quantity}>Quantity: {order.quantity}</Text>
                                    <Text style={styles.price}>
                                        {formatPrice(productSubtotal)}
                                    </Text>
                                </View>
                            </View>
                            {order.product.description && (
                                <Text style={styles.description}>
                                    {order.product.description}
                                </Text>
                            )}
                        </View>

                        {/* Service Charges Card */}
                        {order.locksmith && (
                            <View style={styles.chargesCard}>
                                <View style={styles.chargesHeader}>
                                    <MaterialIcon
                                        name="tools"
                                        size={24}
                                        color={COLORS.BACKGROUND.WHITE}
                                        style={styles.chargesIcon}
                                    />
                                    <Text style={styles.chargesTitle}>Service Day Charges</Text>
                                </View>

                                <Text style={styles.chargesDescription}>
                                    The ${appointmentDeposit} deposit you paid will be deducted from the total service fee. 
                                    The remaining balance will be collected by the locksmith on the day of service.
                                </Text>

                                <View style={styles.chargesBreakdown}>
                                    <View style={styles.chargeRow}>
                                        <Text style={styles.chargeLabel}>Total Service Fee</Text>
                                        <Text style={styles.chargeValue}>
                                            {formatPrice(serviceCharge)}
                                        </Text>
                                    </View>

                                    <View style={styles.chargeRow}>
                                        <Text style={styles.chargeLabel}>Deposit Paid (Deducted)</Text>
                                        <Text style={styles.chargeValue}>
                                            -{formatPrice(appointmentDeposit)}
                                        </Text>
                                    </View>

                                    <View style={styles.chargeDivider} />

                                    <View style={styles.chargeRow}>
                                        <Text style={styles.chargeLabel}>Remaining Balance Due</Text>
                                        <Text style={styles.chargeValue}>
                                            {formatPrice(remainingServiceFee)}
                                        </Text>
                                    </View>

                                    <Text style={styles.chargeNote}>
                                        * The remaining balance will be collected by the locksmith upon service completion
                                    </Text>
                                </View>

                                <View style={styles.paymentDueContainer}>
                                    <Text style={styles.paymentDueTitle}>Payment Information</Text>
                                    <Text style={styles.paymentDueText}>
                                        Your ${appointmentDeposit} deposit has been applied to guarantee your appointment slot.
                                        This deposit is deducted from the total service fee.
                                    </Text>
                                </View>
                            </View>
                        )}

                        {/* Final Price Breakdown */}
                        <ImageBackground
                            source={IMAGES.PAID_ICON}
                            style={styles.card}
                            resizeMode="contain"
                            imageStyle={styles.paidIconImage}
                        >
                            {/* <Image
                                source={IMAGES.PAID_ICON}
                                style={styles.paidIconBackground}
                                resizeMode="contain"
                            /> */}
                            <View style={styles.cardHeader}>
                                <MaterialIcon
                                    name="cash-multiple"
                                    size={24}
                                    color={COLORS.PRIMARY.MAIN}
                                    style={styles.cardIcon}
                                />
                                <Text style={styles.cardTitle}>Amount Paid</Text>
                            </View>
                            <View style={styles.priceBreakdown}>
                                <View style={styles.priceRow}>
                                    <Text style={styles.priceLabel}>Product Price</Text>
                                    <Text style={styles.priceValue}>
                                        {formatPrice(productSubtotal)}
                                    </Text>
                                </View>
                                <View style={styles.priceRow}>
                                    <Text style={styles.priceLabel}>Sales Tax ({(Number(appConstants?.sales_tax) || 8)}%)</Text>
                                    <Text style={styles.priceValue}>
                                        {formatPrice(salesTax)}
                                    </Text>
                                </View>
                                <View style={styles.priceRow}>
                                    <Text style={styles.priceLabel}>Appointment Deposit</Text>
                                    <Text style={styles.priceValue}>
                                        {formatPrice(appointmentDeposit)}
                                    </Text>
                                </View>
                                {additionalCharges !== 0 && (
                                    <View style={styles.priceRow}>
                                        <Text style={styles.priceLabel}>Shipping Fee</Text>
                                        <Text style={styles.priceValue}>
                                            {formatPrice(additionalCharges)}
                                        </Text>
                                    </View>
                                )}
                                <View style={[styles.priceRow, styles.totalRow]}>
                                    <Text style={styles.totalLabel}>Total Amount Paid</Text>
                                    <Text style={styles.totalValue}>
                                        {formatPrice(totalPaid)}
                                    </Text>
                                </View>
                            </View>
                        </ImageBackground>

                        {renderShippingInfo()}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}; 