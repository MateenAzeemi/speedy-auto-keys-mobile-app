import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { API, COLORS } from '../../../../constants/constants';
import { styles } from './styles';
import { Order } from '../../types';

interface OrderCardProps {
    order: Order;
    onPress: () => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({ order, onPress }) => (
    <TouchableOpacity style={styles.orderCard} onPress={onPress}>
        <View style={styles.orderHeader}>
            <View style={styles.orderHeaderLeft}>
                <Text style={styles.orderId}>Order #{order.id}</Text>
                <View style={styles.statusContainer}>
                    <View style={styles.statusDot} />
                    <Text style={styles.statusText}>Confirmed</Text>
                </View>
            </View>
            <Text style={styles.orderDate}>
                {order.shipping_details?.shipping_date 
                    ? new Date(order.shipping_details.shipping_date).toLocaleDateString()
                    : new Date(order.created_at).toLocaleDateString()}
            </Text>
        </View>
        <View style={styles.orderContent}>
            <Image
                source={{ uri: `${API.BASE_URL}/${order.product.image}` }}
                style={styles.productImage}
                resizeMode="contain"
                defaultSource={require('../../../../assets/images/PNG/Original_Logo.png')}
            />
            <View style={styles.orderInfo}>
                <Text style={styles.productTitle} numberOfLines={2}>
                    {order.product.title}
                </Text>
                <Text style={styles.vehicleInfo}>
                    {order.product.vehicle_make} {order.product.vehicle_model} ({order.product.vehicle_year})
                </Text>
                <Text style={styles.quantity}>Quantity: {order.quantity}</Text>
                <View style={styles.priceContainer}>
                    <Text style={styles.totalPrice}>
                        ${parseFloat(order.total_price).toFixed(2)}
                    </Text>
                    {order.locksmith && (
                        <View style={styles.locksmithIndicator}>
                            <Icon name="construct" size={16} color={COLORS.PRIMARY.MAIN} />
                            <Text  style={styles.locksmithText} numberOfLines={1} ellipsizeMode='tail'>Includes Service</Text>
                        </View>
                    )}
                </View>
            </View>
        </View>
    </TouchableOpacity>
); 