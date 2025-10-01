import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppSelector } from '../../redux/hooks';
import { API, SCREENS, COLORS } from '../../constants/constants';
import Header from '../../components/Header';
import axios from 'axios';
import { styles } from './OrderHistoryScreen.styles';
import { OrderDetailsModal } from './components/OrderDetailsModal/OrderDetailsModal';
import { OrderCard } from './components/OrderCard/OrderCard';
import { Order } from './types';

const OrderHistoryScreen = () => {
    const token = useAppSelector((state) => state.appState.token);
    const navigation = useNavigation<any>();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [modalVisible, setModalVisible] = useState<boolean>(false);
    const [unauthorized, setUnauthorized] = useState<boolean>(false);

    useEffect(() => {
        if (token) {
            setUnauthorized(false);
            fetchOrderHistory();
        } else {
            setUnauthorized(true);
            setError(null);
            setLoading(false);
        }
    }, [token]);

    const fetchOrderHistory = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await axios.get(`${API.BASE_URL2}${API.ENDPOINTS.ORDERHISTORY}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.data.success) {
                console.log(response.data.orders);
                const confirmedOrders = response.data.orders.filter(
                    (order: Order) => order.status === 'confirmed'
                );
                setOrders(confirmedOrders);
            } else {
                throw new Error('Failed to fetch order history');
            }
        } catch (err: any) {
            const status = err?.response?.status;
            if (status === 401) {
                // Treat as not logged in; don't show alert
                setUnauthorized(true);
                setError(null);
                setOrders([]);
            } else {
                setError(err.message || 'Failed to fetch order history');
                Alert.alert('Error', err.message || 'Failed to fetch order history');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleOrderPress = (order: Order) => {
        setSelectedOrder(order);
        setModalVisible(true);
    };

    if (loading) {
        return (
            <View style={styles.safeArea}>
                <Header
                    showBackIcon={true}
                    showAppName={true}
                    showUserIcon={true}
                    appName="Order History"
                />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.PRIMARY.MAIN} />
                </View>
            </View>
        );
    }

    if (error || !orders.length || unauthorized) {
        return (
            <View style={styles.safeArea}>
                <Header
                    showBackIcon={true}
                    showAppName={true}
                    showUserIcon={true}
                    appName="Order History"
                />
                <View style={styles.emptyContainer}>
                    {(unauthorized) ? (
                        <>
                            <Text style={styles.logintxt}>You are not logged in, please login to view your orders.</Text>
                            <TouchableOpacity
                                style={styles.startShoppingButton}
                                onPress={() => navigation.navigate(SCREENS.LOGIN)}>
                                <Text style={styles.startShoppingButtonText}>Go to Login</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <Text style={styles.emptyText}>
                                {error || 'No confirmed orders found.'}
                            </Text>
                            <TouchableOpacity
                                style={styles.startShoppingButton}
                                onPress={() => navigation.navigate(SCREENS.BOTTOMTAB, {
                                    screen: SCREENS.HOME
                                })}>
                                <Text style={styles.startShoppingButtonText}>Start Shopping</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </View>
        );
    }

    return (
        <View style={styles.safeArea}>
            <Header
                showBackIcon={true}
                showAppName={true}
                showUserIcon={true}
                appName="Order History"
            />
            <View style={styles.container}>
                <FlatList
                    data={orders}
                    renderItem={({ item }) => (
                        <OrderCard 
                            order={item} 
                            onPress={() => handleOrderPress(item)}
                        />
                    )}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.container}
                    showsVerticalScrollIndicator={false}
                />
            </View>
            <OrderDetailsModal
                visible={modalVisible}
                order={selectedOrder}
                onClose={() => setModalVisible(false)}
            />
        </View>
    );
};

export default OrderHistoryScreen;