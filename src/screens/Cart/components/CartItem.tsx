import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, Alert, Modal } from 'react-native';
import { THEME, SCREENS } from '../../../constants/constants';
import { CartItem } from '../../../types/cart';
import { styles } from './styles';
import Icon from 'react-native-vector-icons/Feather';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import { useAppDispatch, useAppSelector } from '../../../redux/hooks';
import { updateCartItem } from '../../../redux/slices/Cart/CartSlice';
import moment from 'moment';
import { useNavigation } from '@react-navigation/native';


interface CartItemProps {
  item: CartItem;
  onEdit: (item: CartItem) => void;
  onIncrement: (id: number) => void;
  onDecrement: (id: number) => void;
}

export const CartItemComponent = ({ item, onEdit, onIncrement, onDecrement }: CartItemProps) => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();
  const [isExpanded, setIsExpanded] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const userLocation = useAppSelector(state => state.appState.userLocation);
  const appConstants = useAppSelector(state => state.handlerState.appConstants) as any;
  
  // Get values from Redux with fallback defaults - ensure they are numbers
  const TAX_RATE = (Number(appConstants?.sales_tax) || 8) / 100; // Convert percentage to decimal
  const APPOINTMENT_DEPOSIT = Number(appConstants?.deposit) || 19;

  // Calculate all the price components
  const unitPrice = parseFloat(item.product.price);
  const itemSubtotal = unitPrice * item.quantity;
  const itemTax = itemSubtotal * TAX_RATE;
  const appointmentFee = item.appointment ? APPOINTMENT_DEPOSIT : 0;
  const serviceFee = item.service_charge || 0;
  const amountDueToLocksmith = serviceFee - APPOINTMENT_DEPOSIT; // Full service fee without subtracting deposit
  const shippingCost = item.shipping_details?.shipping_option?.cost || 0;
  const itemTotal = itemSubtotal + itemTax + appointmentFee + shippingCost;

  const handleRemoveAppointment = (e?: any) => {
    if (e) e.stopPropagation();
    Alert.alert(
      'Remove Appointment',
      'Are you sure you want to remove this appointment?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            dispatch(updateCartItem({
              id: item.product.id,
              updates: {
                locksmith_id: null,
                appointment: undefined
              }
            }));
            setShowAppointmentModal(false);
          },
        },
      ],
    );
  };

  const handleEditAppointment = () => {
    if (!userLocation?.address?.zip) {
      Alert.alert(
        'Address Required',
        'Please complete your profile with a valid address to schedule an appointment.',
        [
          {
            text: 'Go to Profile',
            onPress: () => navigation.navigate(SCREENS.PROFILE)
          },
          {
            text: 'Cancel',
            style: 'cancel'
          }
        ]
      );
      return;
    }

    // Convert appointment time to the format expected by AppointmentScheduling
    const appointmentTime = item.appointment?.appointment_time || '';
    const [hours, minutes] = appointmentTime.split(':');
    const hour = parseInt(hours);
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    const formattedTime = `${displayHour}:${minutes} ${period}`;

    navigation.navigate(SCREENS.APPOINTMENTSCHEDULING, {
      item: {
        ...item,
        product: {
          ...item.product,
          vehicle_make: item.product.vehicle_make,
          vehicle_model: item.product.vehicle_model,
          vehicle_year: item.product.vehicle_year,
        },
        hasWorkingKey: item.hasWorkingKey || false,
        appointment: {
          ...item.appointment,
          appointment_time: formattedTime // Pass the formatted time
        }
      },
      product: {
        ...item.product,
        vehicle_make: item.product.vehicle_make,
        vehicle_model: item.product.vehicle_model,
        vehicle_year: item.product.vehicle_year,
      },
      hasWorkingKey: item.hasWorkingKey || false,
      isRescheduling: true // Flag to indicate this is a reschedule operation
    });
    setShowAppointmentModal(false);
  };

  const formatAppointmentDate = (dateStr: string) => {
    return moment(dateStr).format('MMM D, YYYY');
  };

  const formatAppointmentTime = (timeStr: string) => {
    // If the time is already in 12-hour format with AM/PM
    if (timeStr.includes('-')) return timeStr;
    
    // If the time is in 24-hour format (HH:mm:ss)
    if (timeStr.includes(':')) {
      const [hours, minutes] = timeStr.split(':');
      const hour = parseInt(hours);
      const period = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
      return `${displayHour}:${minutes} ${period}`;
    }
    
    return timeStr;
  };

  const formatFullDate = (dateStr: string) => {
    return moment(dateStr).format('MMMM D, YYYY');
  };

  return (
    <>
      <View style={styles.itemContainer}>
        <TouchableOpacity 
          style={styles.mainContent}
          onPress={() => setIsExpanded(!isExpanded)}
          activeOpacity={0.7}
        >
          <Image
            source={{ uri: item.product.image || 'https://via.placeholder.com/80' }}
            style={styles.itemImage}
            resizeMode="contain"
          />
          
          <View style={styles.contentContainer}>
            <View style={styles.headerRow}>
              <Text style={styles.itemName}>{item.product.name}</Text>
              <View style={styles.priceRow}>
                <Text style={styles.currentPrice}>${itemTotal.toFixed(2)}</Text>
                <Icon 
                  name={isExpanded ? "chevron-up" : "chevron-down"} 
                  size={16} 
                  color={THEME.PRIMARY}
                  style={styles.expandIcon}
                />
              </View>
            </View>

            <View style={styles.detailsRow}>
              <View style={styles.vehicleInfo}>
                <Text style={styles.vehicleText}>
                  {item.product.vehicle_make} {item.product.vehicle_model} {item.product.vehicle_year}
                </Text>
              </View>

              <View style={styles.quantityContainer}>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => onDecrement(item.product.id)}>
                  <Text style={styles.quantityButtonText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.quantityValue}>{item.quantity}</Text>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => onIncrement(item.product.id)}>
                  <Text style={styles.quantityButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            {item.appointment && (
              <TouchableOpacity 
                style={styles.badgeContainer}
                onPress={() => setShowAppointmentModal(true)}
              >
                <View style={styles.badge}>
                  <Icon name="calendar" size={12} color="#4CAF50" style={styles.calendarIcon} />
                  <View style={styles.badgeContent}>
                    <Text style={styles.badgeLabel}>Appointment</Text>
                    <Text style={styles.badgeText}>
                      {formatAppointmentDate(item.appointment.appointment_date)} • {formatAppointmentTime(item.appointment.appointment_time)}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.expandedContent}>
            <View style={styles.expandedTitleContainer}>
              <MaterialIcon 
                name="receipt" 
                size={20} 
                color={THEME.PRIMARY} 
                style={styles.expandedTitleIcon} 
              />
              <Text style={styles.expandedTitle}>Price Breakdown</Text>
            </View>
            
            {/* Unit Price */}
            <View style={styles.priceDetailRow}>
              <View style={styles.priceDetailLabelContainer}>
                <MaterialIcon 
                  name="attach-money" 
                  size={16} 
                  color={THEME.BLACK + '60'} 
                  style={styles.priceDetailIcon} 
                />
                <Text style={styles.priceDetailLabel}>Unit Price</Text>
              </View>
              <Text style={styles.priceDetailValue}>${unitPrice.toFixed(2)}</Text>
            </View>

            {/* Quantity */}
            <View style={styles.priceDetailRow}>
              <View style={styles.priceDetailLabelContainer}>
                <MaterialIcon 
                  name="format-list-numbered" 
                  size={16} 
                  color={THEME.BLACK + '60'} 
                  style={styles.priceDetailIcon} 
                />
                <Text style={styles.priceDetailLabel}>Quantity</Text>
              </View>
              <Text style={styles.priceDetailValue}>x{item.quantity}</Text>
            </View>

            {/* Subtotal */}
            <View style={styles.priceDetailRow}>
              <View style={styles.priceDetailLabelContainer}>
                <MaterialIcon 
                  name="subtitles" 
                  size={16} 
                  color={THEME.BLACK + '60'} 
                  style={styles.priceDetailIcon} 
                />
                <Text style={styles.priceDetailLabel}>Subtotal</Text>
              </View>
              <Text style={styles.priceDetailValue}>${itemSubtotal.toFixed(2)}</Text>
            </View>

            {/* Sales Tax */}
            <View style={styles.priceDetailRow}>
              <View style={styles.priceDetailLabelContainer}>
                <MaterialIcon 
                  name="percent" 
                  size={16} 
                  color={THEME.BLACK + '60'} 
                  style={styles.priceDetailIcon} 
                />
                <Text style={styles.priceDetailLabel}>Sales Tax ({(Number(appConstants?.sales_tax) || 8)}%)</Text>
              </View>
              <Text style={styles.priceDetailValue}>${itemTax.toFixed(2)}</Text>
            </View>

            {/* Shipping Cost */}
            {item.shipping_details?.shipping_option && (
              <View style={styles.priceDetailRow}>
                <View style={styles.priceDetailLabelContainer}>
                  <MaterialIcon 
                    name="local-shipping" 
                    size={16} 
                    color={THEME.BLACK + '60'} 
                    style={styles.priceDetailIcon} 
                  />
                  <View style={styles.shippingLabelContainer}>
                    <Text style={styles.priceDetailLabel}>Shipping</Text>
                    <Text style={styles.shippingTypeNote}>
                      {item.shipping_details.shipping_option.type}
                    </Text>
                  </View>
                </View>
                <View style={styles.shippingValueContainer}>
                  <Text style={styles.priceDetailValue}>${shippingCost.toFixed(2)}</Text>
                  {item.shipping_details.shipping_option.days > 0 && (
                    <Text style={styles.shippingDaysNote}>
                      {(() => {
                        const today = new Date();
                        const deliveryDate = new Date(today);
                        deliveryDate.setDate(today.getDate() + item.shipping_details.shipping_option.days);
                        return `Est. Delivery: ${deliveryDate.toLocaleDateString()}`;
                      })()}
                    </Text>
                  )}
                </View>
              </View>
            )}

            {/* Appointment Deposit if applicable */}
            {item.appointment && (
              <View style={styles.priceDetailRow}>
                <View style={styles.priceDetailLabelContainer}>
                  <MaterialIcon 
                    name="event" 
                    size={16} 
                    color={THEME.BLACK + '60'} 
                    style={styles.priceDetailIcon} 
                  />
                  <Text style={styles.priceDetailLabel}>Appointment Deposit</Text>
                </View>
                <Text style={styles.priceDetailValue}>${(APPOINTMENT_DEPOSIT || 0).toFixed(2)}</Text>
              </View>
            )}

            {/* Service Fee if applicable */}
            {serviceFee > 0 && (
              <View style={[styles.priceDetailRow, styles.serviceFeeRow]}>
                <View style={styles.priceDetailLabelContainer}>
                  <MaterialIcon 
                    name="work" 
                    size={16} 
                    color={THEME.BLACK + '60'} 
                    style={styles.priceDetailIcon} 
                  />
                  <Text style={styles.priceDetailLabel}>Locksmith Service Fee</Text>
                </View>
                <Text style={styles.priceDetailValue}>${amountDueToLocksmith.toFixed(2)}</Text>
              </View>
            )}

            {/* Total Due Now */}
            <View style={[styles.priceDetailRow, styles.totalRow]}>
              <View style={styles.priceDetailLabelContainer}>
                <MaterialIcon 
                  name="payment" 
                  size={16} 
                  color={THEME.PRIMARY} 
                  style={styles.priceDetailIcon} 
                />
                <Text style={styles.totalLabel}>Total Due Now</Text>
              </View>
              <Text style={styles.totalValue}>${itemTotal.toFixed(2)}</Text>
            </View>

            {/* Notes Section */}
            <View style={styles.notesSection}>
              {serviceFee > 0 && (
                <View style={styles.noteContainer}>
                  <MaterialIcon 
                    name="info-outline" 
                    size={14} 
                    color={THEME.PRIMARY} 
                    style={styles.noteIcon} 
                  />
                  <Text style={styles.serviceNote}>
                    The ${APPOINTMENT_DEPOSIT} deposit is prepaid towards the total service fee
                  </Text>
                </View>
              )}
              {item.shipping_details?.shipping_option && (
                <View style={styles.noteContainer}>
                  <MaterialIcon 
                    name="local-shipping" 
                    size={14} 
                    color={THEME.PRIMARY} 
                    style={styles.noteIcon} 
                  />
                  <Text style={styles.shippingNote}>
                    Shipping cost includes handling and packaging fees
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}
      </View>

      <Modal
        visible={showAppointmentModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowAppointmentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Appointment Details</Text>
              <TouchableOpacity 
                onPress={() => setShowAppointmentModal(false)}
              >
                <Icon name="x" size={20} color={THEME.BLACK} />
              </TouchableOpacity>
            </View>

            <View>
              <View style={styles.modalRow}>
                <Icon name="calendar" size={16} color={THEME.PRIMARY} />
                <Text style={styles.modalLabel}>Date:</Text>
                <Text style={styles.modalValue}>
                  {formatFullDate(item.appointment?.appointment_date || '')}
                </Text>
              </View>

              <View style={styles.modalRow}>
                <Icon name="clock" size={16} color={THEME.PRIMARY} />
                <Text style={styles.modalLabel}>Time:</Text>
                <Text style={styles.modalValue}>
                  {formatAppointmentTime(item.appointment?.appointment_time || '')}
                </Text>
              </View>

              <View style={styles.modalRow}>
                <Icon name="map-pin" size={16} color={THEME.PRIMARY} />
                <Text style={styles.modalLabel}>Location:</Text>
                <Text style={styles.modalValue}>
                  {item.appointment?.service_location || 'Location not specified'}
                </Text>
              </View>

              <View style={styles.modalButtonsContainer}>
                <TouchableOpacity
                  style={styles.modalEditButton}
                  onPress={handleEditAppointment}
                >
                  <Icon name="edit-2" size={16} color={THEME.WHITE} />
                  <Text style={styles.modalButtonText}>Reschedule</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalCancelButton}
                  onPress={handleRemoveAppointment}
                >
                  <Icon name="trash-2" size={16} color={THEME.WHITE} />
                  <Text style={styles.modalButtonText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}; 