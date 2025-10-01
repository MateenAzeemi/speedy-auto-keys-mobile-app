import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Icon2 from 'react-native-vector-icons/Ionicons';
import Icon3 from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { styles } from './AppointmentScheduling.styles';
import Header from '../../components/Header';
import { useAppSelector } from '../../redux/hooks';
import { Platform } from 'react-native';
import { Keyboard } from 'react-native';
import { API, SCREENS, THEME, FONTS } from '../../constants/constants';
import { IMAGES } from '../../constants/images';
import UpdateAddressModal from '../../components/UpdateAddressModal/UpdateAddressModal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Locksmith,
  ShippingOption,
} from './types';
import { CartItem, ShippingDetails, OrderDetails } from '../../types/cart';
import { Product } from '../../types/product';
import { Calendar } from 'react-native-calendars';
import moment from 'moment';
import {
  generateTimeWindows,
  getNextAvailableDates,
} from './utils/timeSlotService';
import { Responsive } from '../../components/responsive';
// import {setUser, setUserLocation} from '../../redux/app/appAction';

interface TimeSlot {
  start: string;
  end: string;
  period: 'morning' | 'afternoon' | 'evening';
}

interface AppointmentSchedulingScreenProps {
  route: {
    params: {
      item: CartItem;
      product: Product;
      hasWorkingKey: boolean;
      isRescheduling?: boolean;
    };
  };
}

const AppointmentScheduling: React.FC<AppointmentSchedulingScreenProps> = ({
  route,
}) => {
  const insets = useSafeAreaInsets();
  const { item, product, hasWorkingKey, isRescheduling = false } = route.params;
  const userLocation = useAppSelector(state => state.appState.userLocation);
  const appConstants = useAppSelector(state => state.handlerState.appConstants) as any;
  const [shippingMessage, setShippingMessage] = useState<string | null>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const navigation = useNavigation<any>();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  // Pre-fill shipping option if rescheduling
  const [selectedShipping, setSelectedShipping] = useState<ShippingOption | null>(
    isRescheduling && item.shipping_details?.shipping_option 
      ? item.shipping_details.shipping_option 
      : null
  );
  
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  
  // Pre-fill date if rescheduling
  const [selectedDate, setSelectedDate] = useState<string | null>(
    isRescheduling ? item.appointment?.appointment_date || null : null
  );

  // Pre-fill time window if rescheduling
  const [selectedTimeWindow, setSelectedTimeWindow] = useState<string | null>(
    isRescheduling ? item.appointment?.appointment_time || null : null
  );

  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [timeWindows, setTimeWindows] = useState<any[]>([]);
  const [locksmith, setLocksmith] = useState<Locksmith | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Extract service location from appointment if rescheduling
  const getInitialAddress = () => {
    if (isRescheduling && item.appointment?.service_location) {
      try {
        // First try to use shipping details if available
        if (item.shipping_details?.delivery_address) {
          return {
            street: item.shipping_details.delivery_address.street || '',
            city: item.shipping_details.delivery_address.city || '',
            state: item.shipping_details.delivery_address.state || '',
            zipCode: item.shipping_details.delivery_address.zipCode || ''
          };
        }

        // If no shipping details, parse from service_location
        const serviceLocation = item.appointment.service_location;
        const lastCommaIndex = serviceLocation.lastIndexOf(',');
        if (lastCommaIndex === -1) {
          throw new Error('Invalid address format');
        }

        // Split the address at the last comma
        const addressPart = serviceLocation.substring(0, lastCommaIndex).trim();
        const stateZipPart = serviceLocation.substring(lastCommaIndex + 1).trim();

        // Find the last comma in the address part for city
        const cityCommaIndex = addressPart.lastIndexOf(',');
        const street = cityCommaIndex === -1 ? addressPart : addressPart.substring(0, cityCommaIndex).trim();
        const city = cityCommaIndex === -1 ? '' : addressPart.substring(cityCommaIndex + 1).trim();

        // Split state and zip
        const stateZipMatch = stateZipPart.match(/([A-Z]{2})\s+(\d{5})/);
        if (!stateZipMatch) {
          throw new Error('Invalid state/zip format');
        }

        return {
          street: street,
          city: city,
          state: stateZipMatch[1],
          zipCode: stateZipMatch[2]
        };
      } catch (error) {
        // If parsing fails, fall back to shipping details or user location
        return {
          street: item.shipping_details?.delivery_address?.street || userLocation?.address?.street || '',
          city: item.shipping_details?.delivery_address?.city || userLocation?.address?.city || '',
          state: item.shipping_details?.delivery_address?.state || userLocation?.address?.state || '',
          zipCode: item.shipping_details?.delivery_address?.zipCode || userLocation?.address?.zip || ''
        };
      }
    }

    // Default to user location if not rescheduling
    return {
      street: userLocation?.address?.street || '',
      city: userLocation?.address?.city || '',
      state: userLocation?.address?.state || '',
      zipCode: userLocation?.address?.zip || ''
    };
  };

  // Pre-fill address if rescheduling
  const [addressFormData, setAddressFormData] = useState(getInitialAddress());

  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const handleEditAddress = () => {
    setShowAddressModal(true);
  };

  const handleSubmitNewAddress = (newAddress: { street: string; city: string; state: string; zipCode: string; }) => {
    setAddressFormData(newAddress);
    setShowAddressModal(false);
    
    // Clear previous selections if zip code changes
    if (newAddress.zipCode !== addressFormData.zipCode) {
      setSelectedDate(null);
      setSelectedTimeWindow(null);
      setLocksmith(null);
      setError(null);
      
      // Show loading state
      setLoading(true);
      
      // Fetch new locksmith data for the new zip code
      fetchLocksmithData()
        .then(() => {
          // If no locksmith found, show an alert
          if (!locksmith) {
            Alert.alert(
              'No Service Available',
              `Currently there are no locksmiths available in ZIP code ${newAddress.zipCode} for ${product.vehicle_make} vehicles. Please try a different location or contact support for assistance.`,
              [{ text: 'OK' }]
            );
          }
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSubscription = Keyboard.addListener(showEvent, event => {
      setKeyboardHeight(event.endCoordinates.height);
    });

    const hideSubscription = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    const checkLogin = async () => {
      const loggedIn =
        (await AsyncStorage.getItem('isLoggedIn')) === 'true' ||
        (await AsyncStorage.getItem('isSessionLoggedIn')) === 'true';
      setIsLoggedIn(loggedIn);
    };
    checkLogin();
    fetchLocksmithData();
    fetchShippingOptions();
  }, []);

  useEffect(() => {
    if (selectedDate && shippingOptions.length > 0) {
      const appointmentDate = new Date(selectedDate);
      const today = new Date();
      const daysDiff = Math.ceil(
        (appointmentDate.getTime() - today.getTime()) / (1000 * 3600 * 24),
      );

      // Only show warning message if selected date requires faster shipping
      if (selectedShipping && daysDiff < selectedShipping.days) {
        // Find the minimum shipping option required for this date
        const requiredShipping = shippingOptions.find(
          option => daysDiff <= option.days,
        );
        if (requiredShipping) {
          setShippingMessage(
            `${requiredShipping.type} shipping is required for this date at a shipping cost of $${requiredShipping.cost} – Click Reject to pick another date.`,
          );
        }
      } else {
        setShippingMessage(null);
      }
    } else {
      setShippingMessage(null);
    }
  }, [selectedDate, shippingOptions, selectedShipping]);

  const fetchShippingOptions = async () => {
    try {
      const response = await fetch(`${API.BASE_URL2}/shippings`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      const json = await response.json();

      if (json.success && json.data) {
        const sortedOptions = [...json.data].sort(
          (a: ShippingOption, b: ShippingOption) => {
            if (a.type.toLowerCase().includes('free standard')) return -1;
            if (b.type.toLowerCase().includes('free standard')) return 1;
            if (a.type.toLowerCase().includes('overnight')) return 1;
            if (b.type.toLowerCase().includes('overnight')) return -1;
            return 0;
          },
        ).map(option => ({
          ...option,
          id: Number(option.id),
          cost: Number(option.cost),
          days: Number(option.days)
        }));

        setShippingOptions(sortedOptions);
        
        // If rescheduling, find and set the matching shipping option
        if (isRescheduling && item.shipping_details?.shipping_option) {
          const matchingOption = sortedOptions.find(
            option => option.type === item.shipping_details?.shipping_option.type
          );
          if (matchingOption) {
            setSelectedShipping(matchingOption);
          } else {
            setSelectedShipping(sortedOptions[0]);
          }
        } else if (sortedOptions.length > 0) {
          setSelectedShipping(sortedOptions[0]);
        }
      } else {
        console.error('Failed to fetch shipping options');
      }
    } catch (err) {
      console.error('Error fetching shipping options:', err);
    }
  };

  const fetchLocksmithData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `${API.BASE_URL2}/locksmiths/by-zip?zip_code=${addressFormData.zipCode}&make=${product.vehicle_make}`,
        {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        },
      );
      const json = await response.json();

      if (json.success && json.data.length > 0) {
        const locksmithData = json.data[0];
        setLocksmith(locksmithData);

        // Get available dates and filter them
        const dates = getNextAvailableDates(
          locksmithData.availability_schedule,
        );
        const today = moment();
        const minAvailableDate = today.add(2, 'days').startOf('day');
        const filteredDates = dates.filter(date =>
          moment(date).isSameOrAfter(minAvailableDate),
        );

        setAvailableDates(filteredDates);

        if (locksmithData.availability_schedule?.[0]) {
          const schedule = locksmithData.availability_schedule[0];
          const windows = generateTimeWindows(schedule.start, schedule.end);
          setTimeWindows(windows);
        }
      } else {
        setError(`No locksmiths available in ZIP code ${addressFormData.zipCode} for ${product.vehicle_make} vehicles`);
        setLocksmith(null);
        setAvailableDates([]);
        setTimeWindows([]);
      }
    } catch (err) {
      setError('Failed to fetch locksmith data. Please try again later.');
      setLocksmith(null);
      setAvailableDates([]);
      setTimeWindows([]);
    } finally {
      setLoading(false);
    }
  };

  const getServiceFee = () => {
    if (!locksmith || !locksmith.pricing_config) return 0;

    const { pricing_config } = locksmith;
    let baseFee = 0;

    if (pricing_config.exceptions && Array.isArray(pricing_config.exceptions)) {
      const exception = pricing_config.exceptions.find(
        (ex: { make?: string; price: string; exclude?: string }) =>
          ex.make &&
          product.vehicle_make &&
          ex.make.toLowerCase() === product.vehicle_make.toLowerCase() &&
          !ex.exclude,
      );

      if (exception) {
        baseFee = parseFloat(exception.price);
      }
    }

    if (!baseFee) {
      const programmingTypeName = product.programming_type?.name || '';

      if (programmingTypeName === 'OBP1') {
        baseFee = 94; // Increased base fee to include additional charge
      } else if (programmingTypeName === 'OBP2') {
        baseFee = 104; // Increased base fee to include additional charge
      } else if (programmingTypeName === 'OBDII') {
        baseFee = 118; // Increased base fee to include additional charge
      } else {
        baseFee = parseFloat(pricing_config.default_flat_charge || '0');
      }
    }

    if (!hasWorkingKey) {
      const aklCharge = parseFloat(pricing_config.akl_upcharge || '50');
      baseFee += aklCharge;
    }

    return baseFee;
  };

  const calculateEstimatedDelivery = (shippingOption: ShippingOption) => {
    const today = new Date();
    const deliveryDate = new Date(today);
    deliveryDate.setDate(today.getDate() + shippingOption.days);
    return deliveryDate.toISOString().split('T')[0];
  };

  const handleBookAppointment = () => {
    if (!selectedDate || !selectedTimeWindow || !locksmith) {
      Alert.alert('Error', 'Please select all required appointment details');
      return;
    }

    const formattedDate = moment(selectedDate).format('YYYY-MM-DD');
    const serviceFee = getServiceFee(); // This now includes the $${appConstants?.deposit || 19} deposit

    const currentShippingDetails: ShippingDetails = {
      shipping_option: selectedShipping || {
        id: 0,
        cost: 0,
        days: 0,
        type: 'Standard'
      },
      delivery_address: {
        street: addressFormData.street,
        city: addressFormData.city,
        state: addressFormData.state,
        zipCode: addressFormData.zipCode
      },
      estimated_delivery_date: selectedShipping ? calculateEstimatedDelivery(selectedShipping) : ''
    };

    const navigationParams: OrderDetails = {
      item: {
        ...item,
        product_id: Number(product.id),
        quantity: isRescheduling ? item.quantity : 1,
        hasWorkingKey,
        locksmith_id: locksmith.id,
        total_price: Number(product.price),
        service_charge: serviceFee,
        product: {
          ...product,
          id: Number(product.id),
          programming_type: {
            name: (product.programming_type.name || 'OBDII') as 'OBP1' | 'OBP2' | 'OBDII'
          }
        },
        shipping_details: currentShippingDetails
      },
      shipping_details: currentShippingDetails,
      locksmith: {
        id: locksmith.id,
        business_name: locksmith.business_name,
        business_phone: locksmith.business_phone,
        contact_name: locksmith.contact_name,
        rating: locksmith.rating,
        user_id: locksmith.user_id,
        pricing_config: locksmith.pricing_config
      },
      appointment_details: {
        date: formattedDate,
        time: selectedTimeWindow,
        service_location: `${addressFormData.street}, ${addressFormData.city}, ${addressFormData.state} ${addressFormData.zipCode}`,
        service_fee: serviceFee,
        locksmith: {
          business_name: locksmith.business_name,
          business_phone: locksmith.business_phone,
          contact_name: locksmith.contact_name,
          rating: locksmith.rating,
          user_id: locksmith.user_id
        }
      },
      isRescheduling
    };

    navigation.navigate(SCREENS.FINALIZEORDER, navigationParams);
  };

  const handleRejectShipping = () => {
    setSelectedDate(null);
    setSelectedTimeWindow(null);
    setShippingMessage(null);
    if (shippingOptions.length > 0) {
      setSelectedShipping(shippingOptions[0]);
    }
  };

  const today = moment();
  const minAvailableDate = selectedShipping
    ? today.clone().add(selectedShipping.days, 'days').startOf('day')
    : today.clone().add(2, 'days').startOf('day');

  // Generate all dates for the next 30 days
  const allDates = Array.from({ length: 30 }, (_, i) =>
    today.clone().add(i, 'days').format('YYYY-MM-DD'),
  );

  // Create marked dates object
  const markedDates = allDates.reduce((acc, date) => {
    const momentDate = moment(date);
    const isBeforeMin = momentDate.isBefore(minAvailableDate);
    const isAvailable = availableDates.includes(date);
    const isSelected = date === selectedDate;

    acc[date] = {
      marked: true,
      selected: isSelected,
      selectedColor: isSelected ? THEME.PRIMARY : undefined,
      dotColor: isBeforeMin ? '#CCCCCC' : (isAvailable ? '#4CAF50' : '#F44336'),
      disabled: isBeforeMin || !isAvailable,
      disableTouchEvent: isBeforeMin || !isAvailable,
    };
    return acc;
  }, {} as any);

  if (loading) {
    return (
      <View style={styles.container}>
        <Header
          showBackIcon={true}
          showAppName={true}
          showUserIcon={true}
          appName="Speedy Auto Keys"
        />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Loading locksmith data...</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Header
          showBackIcon={true}
          showAppName={true}
          showUserIcon={true}
          appName="Speedy Auto Keys"
        />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.bookButton}
            onPress={() => navigation.navigate('Home')}>
            <Text style={styles.buttonText}>Return to Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingBottom: keyboardHeight }]}>
      <Header
        showBackIcon={true}
        showAppName={true}
        showUserIcon={true}
        appName="Speedy Auto Keys"
      />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Total Job Cost Section */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Icon3 name="cash-multiple" size={24} color={THEME.PRIMARY} />
            <Text style={styles.sectionTitle}>Total Job Cost</Text>
          </View>
          <View style={styles.costBreakdown}>
            <Text style={styles.costBreakdownTitle}>Cost Breakdown:</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Product Price</Text>
              <Text style={styles.infoValue}>${parseFloat(item.product.price).toFixed(2)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Service Fee</Text>
              <Text style={styles.infoValue}>
                ${(
                  Number(locksmith?.pricing_config.default_flat_charge || '0')
                ).toFixed(2)}
              </Text>
            </View>
            {!hasWorkingKey && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Additional Key Labor</Text>
                <Text style={styles.infoValue}>${Number(locksmith?.pricing_config.akl_upcharge || '0').toFixed(2)}</Text>
              </View>
            )}
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Sales Tax ({(Number(appConstants?.sales_tax) || 8)}%)</Text>
              <Text style={styles.infoValue}>
                ${(parseFloat(item.product.price) * ((Number(appConstants?.sales_tax) || 8) / 100)).toFixed(2)}
              </Text>
            </View>
            <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
              <Text style={[styles.infoLabel, { fontFamily: FONTS.BOLD2 }]}>Total Job Cost</Text>
              <Text style={[styles.infoValue, { color: THEME.PRIMARY }]}>
                ${(
                  parseFloat(item.product.price) + 
                  getServiceFee() + 
                  (parseFloat(item.product.price) * 0.08)
                ).toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        {/* Product Delivery Section */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Icon3 name="truck-delivery" size={24} color={THEME.PRIMARY} />
            <Text style={styles.sectionTitle}>Product Delivery</Text>
          </View>
          <Text style={styles.infoText}>Select shipping option for product delivery:</Text>
          {shippingMessage && (
            <View style={styles.shippingMessageContainer}>
              <Text style={styles.shippingMessage}>{shippingMessage}</Text>
              <TouchableOpacity
                style={styles.rejectButton}
                onPress={handleRejectShipping}>
                <Text style={styles.rejectButtonText}>Reject</Text>
              </TouchableOpacity>
            </View>
          )}
          {shippingOptions.map(option => {
            const deliveryDate = new Date();
            deliveryDate.setDate(deliveryDate.getDate() + option.days);
            return (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.optionButton,
                  selectedShipping?.id === option.id && styles.selectedOption,
                ]}
                onPress={() => {
                  if (!shippingMessage) {
                    setSelectedShipping(option);
                    // Reset calendar selections when shipping changes
                    setSelectedDate(null);
                    setSelectedTimeWindow(null);
                  }
                }}
                disabled={!!shippingMessage}>
                <View>
                  <Text style={styles.optionText}>{option.type} Shipping</Text>
                  <Text style={styles.optionSubText}>
                    Estimated Delivery: {deliveryDate.toLocaleDateString()}
                  </Text>
                </View>
                <Text style={styles.optionCost}>${option.cost}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Locksmith Appointment Section */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Icon3 name="calendar-clock" size={24} color={THEME.PRIMARY} />
            <Text style={styles.sectionTitle}>Locksmith Appointment</Text>
          </View>
          <Text style={styles.infoText}>
            Please select your preferred appointment date. Dates are shown based on locksmith availability and your selected shipping method.
          </Text>
          <View style={styles.calendarContainer}>
            <Calendar
              markedDates={markedDates}
              minDate={minAvailableDate.format('YYYY-MM-DD')}
              maxDate={today.clone().add(30, 'days').format('YYYY-MM-DD')}
              onDayPress={day => {
                const selectedMoment = moment(day.dateString);
                if (
                  availableDates.includes(day.dateString) &&
                  selectedMoment.isSameOrAfter(minAvailableDate)
                ) {
                  setSelectedDate(day.dateString);
                  setSelectedTimeWindow(null); // Reset time window when date changes
                }
              }}
              theme={{
                selectedDayBackgroundColor: THEME.PRIMARY,
                selectedDayTextColor: '#FFFFFF',
                todayTextColor: THEME.PRIMARY,
                arrowColor: THEME.PRIMARY,
                dotColor: '#4CAF50',
                textDisabledColor: '#D3D3D3',
                monthTextColor: '#212121',
                dayTextColor: '#212121',
                textMonthFontFamily: FONTS.BOLD2,
                textDayFontFamily: FONTS.REGULAR2,
                textDayHeaderFontFamily: FONTS.BOLD2,
                textDayFontSize: Responsive.getFontSize(14),
                textMonthFontSize: Responsive.getFontSize(16),
                textDayHeaderFontSize: Responsive.getFontSize(12),
                calendarBackground: '#FFFFFF',
                selectedDotColor: '#FFFFFF',
                textSectionTitleColor: '#212121',
                textSectionTitleDisabledColor: '#D3D3D3',
              }}
            />
          </View>

          <View style={styles.calendarLegend}>
            <Text style={styles.legendTitle}>Date Availability Guide:</Text>
            <View style={styles.legendContent}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#4CAF50' }]} />
                <Text style={styles.legendText}>Available for Booking</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#F44336' }]} />
                <Text style={styles.legendText}>Not Available</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#CCCCCC' }]} />
                <Text style={styles.legendText}>Before Delivery Date</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: THEME.PRIMARY }]} />
                <Text style={styles.legendText}>Selected Date</Text>
              </View>
            </View>
          </View>

          {selectedDate && (
            <View style={styles.selectedDateInfo}>
              <Text style={styles.selectedDateTitle}>Selected Date:</Text>
              <Text style={styles.selectedDateText}>
                {moment(selectedDate).format('dddd, MMMM D, YYYY')}
              </Text>
            </View>
          )}
        </View>

        {/* Time Selection */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Select Time Window</Text>
          {selectedDate ? (
            timeWindows.map((window, windowIndex) => (
              <View key={windowIndex} style={styles.timeWindowSection}>
                <Text style={styles.periodTitle}>
                  {window.period.charAt(0).toUpperCase() + window.period.slice(1)}
                </Text>
                {window.slots.map((slot: any, slotIndex: number) => {
                  const timeValue = `${slot.start} - ${slot.end}`;
                  const isSelected = selectedTimeWindow === timeValue;
                  return (
                    <TouchableOpacity
                      key={`${windowIndex}-${slotIndex}`}
                      style={[
                        styles.timeButton,
                        isSelected && styles.selectedTime,
                      ]}
                      onPress={() => setSelectedTimeWindow(timeValue)}>
                      <Text style={styles.timeText}>{timeValue}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))
          ) : (
            <Text style={styles.infoText}>Please select a date first</Text>
          )}
        </View>

        {/* Delivery Address Section */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Icon3 name="map-marker-radius" size={24} color={THEME.PRIMARY} />
            <Text style={styles.sectionTitle}>Service Address</Text>
          </View>
          <View style={styles.addressContainer}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Street</Text>
              <Text style={styles.infoValue}>{addressFormData.street}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>City</Text>
              <Text style={styles.infoValue}>{addressFormData.city}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>State</Text>
              <Text style={styles.infoValue}>{addressFormData.state}</Text>
            </View>
            <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.infoLabel}>ZIP Code</Text>
              <Text style={styles.infoValue}>{addressFormData.zipCode}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.editButton}
            onPress={handleEditAddress}>
            <Text style={styles.editButtonText}>Edit Address</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.bookButton, { marginBottom: insets.bottom }]}
          onPress={handleBookAppointment}
          disabled={loading}>
          <Text style={styles.buttonText}>
            {loading ? 'Processing...' : 'Continue to Review'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <UpdateAddressModal
        visble={showAddressModal}
        close={() => setShowAddressModal(false)}
        addressFormData={addressFormData}
        setAddressFormData={setAddressFormData}
        handleSubmitNewAddress={handleSubmitNewAddress}
      />
    </View>
  );
};

export default AppointmentScheduling;
