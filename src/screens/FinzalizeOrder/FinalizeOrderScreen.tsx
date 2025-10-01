import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
  Alert,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { styles } from './FinalizeOrderScreen.styles';
import Header from '../../components/Header';
import { API, SCREENS, THEME, FONTS, COLORS } from '../../constants/constants';
import { IMAGES } from '../../constants/images';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { addToCart, updateCartItem } from '../../redux/slices/Cart/CartSlice';
import { setShippingAddress } from '../../redux/app/appAction';
import ApiService from '../../utils/ApiService';
import { CartItem, OrderDetails, AppointmentDetails, LocksmithDetails, ShippingOption } from '../../types/cart';
import { Responsive } from '../../components/responsive';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Address {
  road: string;
  city: string;
  city_district: string;
  postcode: string;
}

interface LocksmithInfo {
  business_name: string;
  business_phone: string;
  contact_name: string;
  rating: string;
}

interface FinalizeScreenProps {
  route: {
    params: OrderDetails;
  };
}

interface OrderSummary {
  productSubtotal: number;
  serviceFee: number;
  shippingCost: number;
  total: number;
}

const FinalizeOrder: React.FC<FinalizeScreenProps> = ({ route }) => {
  const insets = useSafeAreaInsets();
  const { item, shipping_details, locksmith, appointment_details, isRescheduling } = route.params;
  const navigation = useNavigation<any>();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [editedAddress, setEditedAddress] = useState({
    street: '',
    city: '',
    state: '',
    zip: ''
  });
  const { user, token } = useAppSelector(state => state.appState);
  const userLocation = useAppSelector(state => state.appState.userLocation);
  const shippingAddress = useAppSelector(state => state.appState.shippingAddress);
  const appConstants = useAppSelector(state => state.handlerState.appConstants) as any;

  // Get values from Redux with fallback defaults - ensure they are numbers
  const TAX_RATE = (Number(appConstants?.sales_tax) || 8) / 100; // Convert percentage to decimal
  const appointmentDeposit = Number(appConstants?.deposit) || 19;

  useEffect(() => {
    console.log('FONTS:', FONTS);
    console.log('THEME:', THEME);
  }, []);

  useEffect(() => {
    console.log('Shipping Address from Redux:', shippingAddress);
    console.log('User Location from Redux:', userLocation);
  }, [shippingAddress, userLocation]);

  // Initialize edited address when shippingAddress changes
  useEffect(() => {
    if (shippingAddress?.address) {
      setEditedAddress({
        street: shippingAddress.address.street || shippingAddress.address.street_number || '',
        city: shippingAddress.address.city || '',
        state: shippingAddress.address.state || shippingAddress.address.country || '',
        zip: shippingAddress.address.zip || ''
      });
    }
  }, [shippingAddress]);

  useEffect(() => {
    const checkLogin = async () => {
      const loggedIn =
        (await AsyncStorage.getItem('isLoggedIn')) === 'true' ||
        (await AsyncStorage.getItem('isSessionLoggedIn')) === 'true';
      setIsLoggedIn(loggedIn);
    };
    checkLogin();
  }, []);

  const productSubtotal = Number(parseFloat(item.product.price || '0').toFixed(2));
  const baseServiceFee = Number(locksmith.pricing_config.default_flat_charge || '0');
  const aklCharge = !item.hasWorkingKey ? Number(locksmith.pricing_config.akl_upcharge) : 0;
  const totalServiceFee = baseServiceFee + aklCharge; // Remove deposit deduction here
  const remainingServiceFee = totalServiceFee - (appointmentDeposit || 0); // Calculate remaining fee after deposit
  const shippingCost = shipping_details.shipping_option ? Number(shipping_details.shipping_option.cost.toFixed(2)) : 0;
  const salesTax = Number((productSubtotal * TAX_RATE).toFixed(2));
  const safeAppointmentDeposit = Number(appointmentDeposit || 0);
  const inAppTotal = Number((productSubtotal + safeAppointmentDeposit + shippingCost + salesTax).toFixed(2));

  const calculateEstimatedDelivery = (shippingOption: ShippingOption) => {
    const today = new Date();
    const deliveryDate = new Date(today);
    deliveryDate.setDate(today.getDate() + shippingOption.days);
    return deliveryDate.toISOString().split('T')[0];
  };

  // Add shipping date calculation and validation
  const shippingDate = shipping_details.shipping_option 
    ? calculateEstimatedDelivery(shipping_details.shipping_option) 
    : null;

  // Determine shipping message based on delivery timing
  const [shippingMessage, setShippingMessage] = useState<string | null>(() => {
    if (!shipping_details.shipping_option) return null;

    const today = new Date();
    const appointmentDate = appointment_details?.date 
      ? new Date(appointment_details.date) 
      : null;
    
    if (appointmentDate && shipping_details.shipping_option) {
      const daysDiff = Math.ceil(
        (appointmentDate.getTime() - today.getTime()) / (1000 * 3600 * 24)
      );

      if (daysDiff < shipping_details.shipping_option.days) {
        return `${shipping_details.shipping_option.type} shipping is required for this appointment date at a shipping cost of $${shipping_details.shipping_option.cost.toFixed(2)} – Consider adjusting your shipping or appointment date.`;
      }
    }

    return null;
  });

  const handleEditAddress = () => {
    setIsEditingAddress(true);
  };

  const handleSaveAddress = async () => {
    setLoading(true);
    try {
      // Update the shipping address in Redux
      dispatch(setShippingAddress({ 
        address: {
          street: editedAddress.street,
          city: editedAddress.city,
          state: editedAddress.state,
          zip: editedAddress.zip
        }
      }));

      // Call API to update address if user is logged in
      if (user?.email && token) {
        const updateData = {
          email: user.email,
          role: 'user',
          shipping_address_street: editedAddress.street,
          shipping_address_city: editedAddress.city,
          shipping_address_state: editedAddress.state,
          shipping_address_zip: editedAddress.zip,
        };

        const response = await ApiService.UpdateAddress(updateData, token);
        if (response?.success) {
          console.log('Address updated successfully');
        } else {
          console.log('Failed to update address:', response?.message);
        }
      }

      setIsEditingAddress(false);
      Alert.alert('Success', 'Shipping address updated successfully');
    } catch (error: any) {
      const msg = error?.response?.data?.message || 'Failed to update address';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    // Reset edited address to original values
    if (shippingAddress?.address) {
      setEditedAddress({
        street: shippingAddress.address.street || shippingAddress.address.street_number || '',
        city: shippingAddress.address.city || '',
        state: shippingAddress.address.state || shippingAddress.address.country || '',
        zip: shippingAddress.address.zip || ''
      });
    }
    setIsEditingAddress(false);
  };

  const handleSubmitOrder = () => {
    // Use the selected appointment date instead of calculating a new one
    const formattedDate = appointment_details?.date || '';

    const timeRange = appointment_details?.time || '';
    const [time, modifier] = timeRange.split(' - ')[0].split(' ');
    let [hoursStr, minutes] = time.split(':');
    let hours = parseInt(hoursStr, 10);
    if (modifier === 'PM' && hours !== 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;
    const formattedTime = `${hours.toString().padStart(2, '0')}:${minutes}:00`;

    const newItem: CartItem = {
      ...item,
      quantity: 1, // Ensure quantity is reset
      service_charge: totalServiceFee,
      total_price: inAppTotal,
      shipping_details: shipping_details, // Add shipping details
      appointment: {
        appointment_date: formattedDate,
        appointment_time: formattedTime,
        service_location: appointment_details?.service_location || '',
        notes: '',
        locksmith_id: Number(locksmith.id),
        service_fee: totalServiceFee
      },
      product: {
        ...item.product,
        programming_type: {
          name: (item.product.programming_type?.name || 'OBDII') as 'OBP1' | 'OBP2' | 'OBDII',
        },
      },
    };

    //beautify the log on dev tools
    console.log('newItem', JSON.stringify(newItem, null, 2));

    if (isRescheduling) {
      // Update the existing cart item completely
      dispatch(addToCart(newItem));

      Alert.alert(
        'Appointment Updated',
        'Your appointment has been successfully rescheduled.',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate(SCREENS.BOTTOMTAB, {
              screen: SCREENS.CARTSCREEN
            })
          }
        ]
      );
    } else {
      // Add new item to cart (which will replace if already exists)
      dispatch(addToCart(newItem));

      navigation.reset({
        index: 0,
        routes: [
          {
            name: SCREENS.BOTTOMTAB,
            state: {
              routes: [
                {
                  name: SCREENS.CARTSCREEN,
                },
              ],
            },
          },
        ],
      });
    }
  };

  return (
    <View style={styles.container}>
      <Header
        showBackIcon={true}
        showAppName={true}
        showUserIcon={true}
        appName={isRescheduling ? "Reschedule Appointment" : "Speedy Auto Keys"}
      />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Order Details */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Icon 
              name="shopping-cart" 
              size={24} 
              color={THEME.PRIMARY} 
              style={styles.sectionIcon} 
            />
            <Text style={styles.sectionTitle}>Product</Text>
          </View>
          <View style={styles.productContainer}>
            {item.product.image ? (
              <Image
                source={{ uri: item.product.image }}
                style={styles.productImage}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.placeholderImage}>
                <Text style={styles.placeholderText}>No Image Available</Text>
              </View>
            )}
            <View style={styles.productDetails}>
              <Text style={styles.productTitle}>
                {item.product.title || item.product.name}
              </Text>
              <Text style={styles.productInfo}>
                {item.product.vehicle_make} {item.product.vehicle_model} {item.product.vehicle_year}
              </Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Product Price</Text>
            <Text style={styles.infoValue}>${productSubtotal.toFixed(2)}</Text>
          </View>
        </View>

        {/* Service Address */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Icon 
              name="location-on" 
              size={24} 
              color={THEME.PRIMARY} 
              style={styles.sectionIcon} 
            />
            <Text style={styles.sectionTitle}>Service Address</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Street</Text>
            <Text style={styles.infoValue}>{shipping_details.delivery_address.street}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>City</Text>
            <Text style={styles.infoValue}>{shipping_details.delivery_address.city}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>State</Text>
            <Text style={styles.infoValue}>{shipping_details.delivery_address.state}</Text>
          </View>
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Text style={styles.infoLabel}>ZIP Code</Text>
            <Text style={styles.infoValue}>{shipping_details.delivery_address.zipCode}</Text>
          </View>
        </View>

        {/* Shipping Address */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Icon 
              name="local-shipping" 
              size={24} 
              color={THEME.PRIMARY} 
              style={styles.sectionIcon} 
            />
            <Text style={styles.sectionTitle}>Shipping Address</Text>
          </View>
          
          {isEditingAddress ? (
            // Editable Form
            <>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Street</Text>
                <TextInput
                  style={styles.addressInput}
                  value={editedAddress.street}
                  onChangeText={(text: string) => setEditedAddress(prev => ({ ...prev, street: text }))}
                  placeholder="Enter street address"
                  placeholderTextColor={COLORS.SKELETON_GRAY}
                />
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>City</Text>
                <TextInput
                  style={styles.addressInput}
                  value={editedAddress.city}
                  onChangeText={(text: string) => setEditedAddress(prev => ({ ...prev, city: text }))}
                  placeholder="Enter city"
                  placeholderTextColor={COLORS.SKELETON_GRAY}
                />
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>State</Text>
                <TextInput
                  style={styles.addressInput}
                  value={editedAddress.state}
                  onChangeText={(text: string) => setEditedAddress(prev => ({ ...prev, state: text }))}
                  placeholder="Enter state"
                  placeholderTextColor={COLORS.SKELETON_GRAY}
                />
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>ZIP Code</Text>
                <TextInput
                  style={styles.addressInput}
                  value={editedAddress.zip}
                  onChangeText={(text: string) => {
                    const sanitized = text.replace(/\D/g, '').slice(0, 5);
                    setEditedAddress(prev => ({ ...prev, zip: sanitized }));
                  }}
                  placeholder="Enter ZIP code"
                  placeholderTextColor={COLORS.SKELETON_GRAY}
                  keyboardType="numeric"
                />
              </View>
              
              {/* Action Buttons */}
              <View style={styles.addressActionButtons}>
                <TouchableOpacity 
                  style={[styles.addressActionButton, styles.cancelButton]}
                  onPress={handleCancelEdit}
                  disabled={loading}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.addressActionButton, styles.saveButton]}
                  onPress={handleSaveAddress}
                  disabled={loading}
                >
                  <Text style={styles.saveButtonText}>
                    {loading ? 'Saving...' : 'Save Address'}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            // Read-only View
            <>
              {shippingAddress?.address && Object.keys(shippingAddress.address).length > 0 ? (
                <>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Street</Text>
                    <Text style={styles.infoValue}>
                      {shippingAddress.address.street || shippingAddress.address.street_number || 'Not provided'}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>City</Text>
                    <Text style={styles.infoValue}>
                      {shippingAddress.address.city || 'Not provided'}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>State</Text>
                    <Text style={styles.infoValue}>
                      {shippingAddress.address.state || shippingAddress.address.country || 'Not provided'}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>ZIP Code</Text>
                    <Text style={styles.infoValue}>
                      {shippingAddress.address.zip || 'Not provided'}
                    </Text>
                  </View>
                  <TouchableOpacity 
                    style={styles.editAddressButton}
                    onPress={handleEditAddress}
                  >
                    <Text style={styles.editAddressButtonText}>Edit Address</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoValue}>No shipping address configured</Text>
                  </View>
                  <TouchableOpacity 
                    style={styles.editAddressButton}
                    onPress={handleEditAddress}
                  >
                    <Text style={styles.editAddressButtonText}>Add Address</Text>
                  </TouchableOpacity>
                </>
              )}
            </>
          )}
        </View>

        {/* Shipping Details */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Icon 
              name="local-shipping" 
              size={24} 
              color={THEME.PRIMARY} 
              style={styles.sectionIcon} 
            />
            <Text style={styles.sectionTitle}>Shipping Details</Text>
          </View>
          {/* {shippingMessage && (
            <View style={styles.shippingMessageContainer}>
              <Text style={styles.shippingMessage}>{shippingMessage}</Text>
            </View>
          )} */}
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Shipping Method</Text>
            <Text style={styles.infoValue}>{shipping_details.shipping_option.type}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Shipping Cost</Text>
            <Text style={styles.infoValue}>${shippingCost.toFixed(2)}</Text>
          </View>
          {shippingDate && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Estimated Delivery Date</Text>
              <Text style={styles.infoValue}>{shippingDate}</Text>
            </View>
          )}
          {shipping_details.shipping_option.estimated_delivery && (
            <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.infoLabel}>Estimated Delivery</Text>
              <Text style={styles.infoValue}>{shipping_details.shipping_option.estimated_delivery}</Text>
            </View>
          )}
        </View>

        {/* Appointment Details */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Icon 
              name="event" 
              size={24} 
              color={THEME.PRIMARY} 
              style={styles.sectionIcon} 
            />
            <Text style={styles.sectionTitle}>Appointment Details</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Appointment Date</Text>
            <Text style={styles.infoValue}>{appointment_details?.date || 'Not set'}</Text>
          </View>
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Text style={styles.infoLabel}>Appointment Time</Text>
            <Text style={styles.infoValue}>{appointment_details?.time || 'Not set'}</Text>
          </View>
        </View>

        {/* Appointment Deposit Info Box */}
        <View style={styles.depositInfoBox}>
            <Text style={styles.depositTitle}>APPOINTMENT DEPOSIT</Text>
            <Text style={styles.depositText}>
              An advance deposit is collected now in order
              to guarantee the appointment. It DOES NOTadd 
              to the job, it simply reduces the amount
              due to the locksmith as shown below.
            </Text>
          </View>
        {/* Due Now */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Icon 
              name="receipt" 
              size={24} 
              color={THEME.PRIMARY} 
              style={styles.sectionIcon} 
            />
            <Text style={styles.sectionTitle}>Due Now</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Product Price</Text>
            <Text style={styles.infoValue}>${productSubtotal.toFixed(2)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Sales Tax ({(Number(appConstants?.sales_tax) || 8)}%)</Text>
            <Text style={styles.infoValue}>${salesTax.toFixed(2)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Appointment Deposit</Text>
            <Text style={styles.infoValue}>${(appointmentDeposit || 0).toFixed(2)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Shipping Cost</Text>
            <Text style={styles.infoValue}>${shippingCost.toFixed(2)}</Text>
          </View>
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Text style={[styles.infoLabel, { fontFamily: FONTS?.BOLD2 || 'System' }]}>Total Due Now</Text>
            <Text style={[styles.infoValue, { color: THEME?.PRIMARY || '#000' }]}>${inAppTotal.toFixed(2)}</Text>
          </View>

          
          <View style={styles.totalRow} />

          {/* <Text style={styles.sectionSubtitle}>
            Total due to locksmith upon the completion of your job
            {!item.hasWorkingKey ? ' (includes AKL charges):' : ''}
          </Text> */}

          <View style={styles.sectionHeader}>
            <Icon 
              name="receipt" 
              size={24} 
              color={THEME.PRIMARY} 
              style={styles.sectionIcon} 
            />
            <View style={styles.titleContainer}>
              <Text style={styles.sectionTitle}>Total Due to Locksmith</Text>
              <Text style={styles.sectionTitleLCK}>(Upon the completion of job)</Text>
            </View>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Service Fee:</Text>
            <Text style={styles.summaryValue}>${(totalServiceFee || 0).toFixed(2)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Deposit Paid:</Text>
            <Text style={styles.summaryValue}>-${(appointmentDeposit || 0).toFixed(2)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Remaining Balance:</Text>
            <Text style={styles.summaryValue}>${(remainingServiceFee || 0).toFixed(2)}</Text>
          </View>
        </View>

        {/* Finalize Button */}
        <TouchableOpacity
          style={[styles.finalizeButton, { marginBottom: insets.bottom }]}
          onPress={handleSubmitOrder}
          disabled={loading}>
          <Text style={styles.buttonText}>
            {loading ? 'Submitting...' : isRescheduling ? 'Confirm Reschedule' : 'Finalize & Add to cart'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default FinalizeOrder;

