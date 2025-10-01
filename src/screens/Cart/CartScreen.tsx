import React, { useState } from 'react';
import { View, Alert, FlatList, Text, TouchableOpacity, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { API, SCREENS, THEME } from '../../constants/constants';
import Header from '../../components/Header';
import {
  clearCart,
  decrementQuantity,
  incrementQuantity,
  removeFromCart,
} from '../../redux/slices/Cart/CartSlice';
import { styles } from './CartScreen.styles';
import { useStripe } from '@stripe/stripe-react-native';
import axios from 'axios';
import { setIsLoginModalVisible } from '../../redux/handler/handlerAction';
import { CartItem } from '../../types/cart';
import { CartItemComponent } from './components/CartItem';
import { OrderSummary } from './components/OrderSummary';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Responsive } from '../../components/responsive';

const CartScreen = () => {
  const cartItems = useAppSelector(state => state.cartState.items) as CartItem[];
  const { token, user, userLocation } = useAppSelector(state => state.appState);
  const appConstants = useAppSelector(state => state.handlerState.appConstants) as any;
  
  // Get values from Redux with fallback defaults - ensure they are numbers
  const TAX_RATE = (Number(appConstants?.sales_tax) || 8) / 100; // Convert percentage to decimal
  const APPOINTMENT_DEPOSIT = Number(appConstants?.deposit) || 19;
  const [loading, setLoading] = useState(false);
  const [isAgreed, setIsAgreed] = useState(false);

  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();
  const { initPaymentSheet, presentPaymentSheet } = useStripe();

  const productSubtotal = cartItems.reduce(
    (total, item) => total + parseFloat(item.product.price) * item.quantity,
    0,
  );

  const appointmentDeposits = cartItems.reduce(
    (total, item) => total + (item.appointment ? APPOINTMENT_DEPOSIT : 0),
    0,
  );

  const serviceFees = cartItems.reduce(
    (total, item) => total + (item.service_charge || 0),
    0,
  );

  const shippingCost = cartItems.reduce(
    (total, item) => total + (item.shipping_details?.shipping_option?.cost || 0),
    0,
  );

  const estimatedShippingDate = cartItems.length > 0 
    ? cartItems.reduce((latestDate, item) => {
        const itemShippingOption = item.shipping_details?.shipping_option;
        if (!itemShippingOption) return latestDate;

        const today = new Date();
        const itemDeliveryDate = new Date(today);
        itemDeliveryDate.setDate(today.getDate() + itemShippingOption.days);
        
        return itemDeliveryDate > latestDate ? itemDeliveryDate : latestDate;
      }, new Date(0)).toLocaleDateString()
    : undefined;

  const estimatedTax = productSubtotal * TAX_RATE;
  const totalAmount = productSubtotal + estimatedTax + appointmentDeposits + shippingCost;

  const handleCheckout = async () => {
    if (!userLocation?.address?.zip) {
      Alert.alert(
        'Profile Required',
        'Please complete your profile with a mailing address before proceeding to checkout.',
        [
          {
            text: 'Complete Profile',
            onPress: () => navigation.navigate(SCREENS.PROFILE),
          },
          {
            text: 'Cancel',
            style: 'cancel',
          },
        ],
      );
      return;
    }

    if (cartItems.length === 0) {
      Alert.alert(
        'No Items Selected',
        'Please add items to your cart before proceeding to checkout.',
      );
      return;
    }

    if (!user || !token) {
      dispatch(setIsLoginModalVisible(true));
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API.BASE_URL2}${API.ENDPOINTS.CRAETE_PAYMENT_INTENT}`,
        {
          amount: totalAmount, // Send directly in dollars
          currency: 'usd',
          payment_method_type: 'card',
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const { clientSecret, ephemeralKey, customerId } = response.data;

      const initSheet = await initPaymentSheet({
        merchantDisplayName: 'Speedy Mobile Auto Keys',
        paymentIntentClientSecret: clientSecret,
        customerId,
        customerEphemeralKeySecret: ephemeralKey,
      });

      if (initSheet.error) {
        Alert.alert('Payment Sheet Error', initSheet.error.message);
        return;
      }

      const paymentResult = await presentPaymentSheet();

      if (paymentResult?.error) {
        Alert.alert('Payment Failed', paymentResult.error.message);
      } else {
        // Format orders data according to the required structure
        const formattedOrders = cartItems.map(item => {
          const itemTax = parseFloat(item.product.price) * item.quantity * TAX_RATE;
          const itemShippingCost = item.shipping_details?.shipping_option?.cost || 0;
          const itemAppointmentDeposit = item.appointment ? APPOINTMENT_DEPOSIT : 0;
          const itemTotalPrice = (
            parseFloat(item.product.price) * item.quantity +
            itemTax +
            itemShippingCost +
            itemAppointmentDeposit
          );

          const baseOrder = {
            product_id: item.product.id,
            quantity: item.quantity,
            locksmith_id: item.locksmith_id || 5, // Default to 5 as in the example
            total_price: itemTotalPrice,
            service_charge: item.service_charge || 123, // Default to 123 as in the example
            shipping_details: {
              delivery_address: {
                street: userLocation?.address?.street || "Hdbdbdbx",
                city: userLocation?.address?.city || "Fffd",
                state: userLocation?.address?.state || "Fffgf",
                zipCode: userLocation?.address?.zip || "12345"
              },
              shipping_option: item.shipping_details?.shipping_option || {
                id: 2,
                type: "FREE Standard",
                cost: 0,
                days: 7
              },
              shipping_date: (() => {
                const today = new Date();
                const shippingDays = item.shipping_details?.shipping_option?.days || 7;
                const shippingDate = new Date(today);
                shippingDate.setDate(today.getDate() + shippingDays);
                return shippingDate.toISOString().split('T')[0]; // Format as YYYY-MM-DD
              })()
            }
          };

          // Add appointment details if they exist
          if (item.appointment) {
            return {
              ...baseOrder,
              appointment: {
                appointment_date: item.appointment.appointment_date || "2025-06-21",
                appointment_time: item.appointment.appointment_time || "15:00",
                location: item.appointment.service_location || "Main Street 123",
                notes: item.appointment.notes || "Bring tools"
              }
            };
          }

          return baseOrder;
        });
        console.log("formattedOrders", formattedOrders);
        console.log("token", token);
        const ordersResponse = await axios.post(
          `${API.BASE_URL2}${API.ENDPOINTS.ORDER_CREATE}`,
          { orders: formattedOrders },
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        console.log("ordersResponse", ordersResponse.data);

        Alert.alert(
          'Success',
          'Payment complete! Your order has been processed successfully.',
        );
        dispatch(clearCart());
      }
    } catch (err: any) {

      console.log("err", err);
      Alert.alert(
        'Error',
        err.message || 'Checkout failed. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleIncreaseQuantity = (id: number) => {
    dispatch(incrementQuantity(id));
  };

  const handleDecreaseQuantity = (id: number) => {
    const item = cartItems.find(item => item.product.id === id);
    if (item && item.quantity === 1) {
      Alert.alert(
        'Remove Item',
        'Are you sure you want to remove this item from your cart?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Remove',
            onPress: () => dispatch(removeFromCart(id)),
          },
        ],
      );
    } else {
      dispatch(decrementQuantity(id));
    }
  };

  const handleEditProduct = (item: CartItem) => {
    // Navigate to finalize order screen with full item details for editing
    navigation.navigate(SCREENS.FINALIZEORDER, { 
      item: item,
      shipping_details: item.shipping_details,
      locksmith: {
        id: item.locksmith_id || 0,
        pricing_config: {
          default_flat_charge: item.service_charge?.toString() || '0',
          akl_upcharge: '0' // You might want to add this to the cart item if needed
        }
      },
      appointment_details: item.appointment ? {
        date: item.appointment.appointment_date,
        time: item.appointment.appointment_time,
        service_location: item.appointment.service_location,
        service_fee: item.appointment.service_fee
      } : undefined,
      isRescheduling: true
    });
  };

  const handleClearCart = () => {
    Alert.alert(
      'Clear Cart',
      'Are you sure you want to remove all items from your cart?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => dispatch(clearCart()),
        },
      ],
    );
  };

  if (!cartItems.length) {
    return (
      <View style={styles.container}>
        <Header 
          showBackIcon 
          showAppName 
          showUserIcon 
          appName="My Cart" 
        />
        <View style={styles.emptyCartContainer}>
          <Text style={styles.emptyCartText}>Your cart is empty</Text>
          <TouchableOpacity
            style={styles.startShoppingButton}
            onPress={() => navigation.navigate(SCREENS.BOTTOMTAB, {
              screen: SCREENS.HOME
            })}>
            <Text style={styles.startShoppingButtonText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const keyExtractor = (item: CartItem) => item.product.id.toString();

  const renderItem = ({ item }: { item: CartItem }) => (
    <CartItemComponent
      item={item}
      onEdit={handleEditProduct}
      onIncrement={handleIncreaseQuantity}
      onDecrement={handleDecreaseQuantity}
    />
  );

  const renderFooter = () => (
    <View style={styles.summaryWrapper}>
      <OrderSummary
        subtotal={productSubtotal}
        tax={estimatedTax}
        appointmentDeposits={appointmentDeposits}
        shippingCost={shippingCost}
        serviceFees={serviceFees}
        remainingServiceFees={serviceFees}
        total={totalAmount}
        isAgreed={isAgreed}
        onAgreeChange={setIsAgreed}
        onCheckout={handleCheckout}
        loading={loading}
        estimatedShippingDate={estimatedShippingDate}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <Header
        showBackIcon
        showAppName
        showUserIcon
        appName="My Cart"
      />
      {cartItems.length > 0 && (
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: Responsive.moderateScale(15),
          paddingTop: Responsive.moderateScale(10),
          paddingBottom: Responsive.moderateScale(5),
        }}>
          <Text style={{
            fontSize: Responsive.getFontSize(16),
            fontFamily: 'System',
            fontWeight: 'bold',
            color: THEME.BLACK
          }}>
            {cartItems.length} Item{cartItems.length !== 1 ? 's' : ''}
          </Text>
          <TouchableOpacity 
            onPress={handleClearCart}
            style={{ 
              flexDirection: 'row', 
              alignItems: 'center',
              backgroundColor: THEME.ERROR + '20',
              paddingHorizontal: Responsive.moderateScale(10),
              paddingVertical: Responsive.moderateScale(5),
              borderRadius: 6
            }}
          >
            <Icon 
              name="delete-outline" 
              size={20} 
              color={THEME.ERROR} 
              style={{ marginRight: 5 }} 
            />
            <Text style={{ 
              color: THEME.ERROR, 
              fontFamily: 'System', 
              fontWeight: 'bold' 
            }}>
              Clear Cart
            </Text>
          </TouchableOpacity>
        </View>
      )}
      <FlatList
        data={cartItems}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListFooterComponent={renderFooter}
        showsVerticalScrollIndicator={false}
      />
      <View style={styles.checkoutButtonWrapper}>
        <TouchableOpacity
          style={[
            styles.checkoutButton,
            (loading || !isAgreed) && styles.checkoutButtonDisabled,
          ]}
          onPress={handleCheckout}
          disabled={loading || !isAgreed}>
          <Text style={[
            styles.checkoutButtonText, 
            (loading || !isAgreed) && styles.checkoutButtonTextDisabled
          ]}>
            {loading ? 'Processing...' : 'Proceed to Checkout'}
          </Text>
          <Text style={[
            styles.checkoutAmount, 
            (loading || !isAgreed) && styles.checkoutAmountDisabled
          ]}>
            ${totalAmount.toFixed(2)}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default CartScreen;
