import React from 'react';
import { View, Text, Platform, TouchableOpacity } from 'react-native';
import CheckBox from '@react-native-community/checkbox';
import { THEME, SCREENS } from '../../../constants/constants';
import { styles } from './styles';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAppSelector } from '../../../redux/hooks';
import { useNavigation } from '@react-navigation/native';

interface OrderSummaryProps {
  subtotal: number;
  tax: number;
  appointmentDeposits: number;
  shippingCost: number;
  serviceFees: number;
  remainingServiceFees: number;
  total: number;
  isAgreed: boolean;
  onAgreeChange: (agreed: boolean) => void;
  onCheckout: () => void;
  loading: boolean;
  estimatedShippingDate?: string;
}

export const OrderSummary = ({
  subtotal,
  tax,
  appointmentDeposits,
  shippingCost,
  serviceFees,
  remainingServiceFees,
  total,
  isAgreed,
  onAgreeChange,
  onCheckout,
  loading,
  estimatedShippingDate,
}: OrderSummaryProps) => {
  const appConstants = useAppSelector(state => state.handlerState.appConstants) as any;
  const navigation = useNavigation();

  return (
  <View style={styles.footer}>
    <View style={styles.summaryContainer}>
      <View style={styles.sectionHeaderContainer}>
        <Icon name="receipt" size={20} color={THEME.PRIMARY} style={styles.sectionHeaderIcon} />
        <Text style={styles.sectionTitle}>Order Summary</Text>
      </View>
      
      <View style={styles.summaryContent}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Products Subtotal</Text>
          <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Sales Tax ({(Number(appConstants?.sales_tax) || 8)}%)</Text>
          <Text style={styles.summaryValue}>${tax.toFixed(2)}</Text>
        </View>
        {shippingCost > 0 && (
          <View style={styles.summaryRow}>
            <View style={styles.summaryLabelContainer}>
              <Text style={styles.summaryLabel}>Shipping Cost</Text>
              {estimatedShippingDate && (
                <Text style={styles.summarySubLabel}>
                  Est. Delivery: {estimatedShippingDate}
                </Text>
              )}
            </View>
            <Text style={styles.summaryValue}>${shippingCost.toFixed(2)}</Text>
          </View>
        )}
        {appointmentDeposits > 0 && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Appointment Deposit</Text>
            <Text style={styles.summaryValue}>${appointmentDeposits.toFixed(2)}</Text>
          </View>
        )}
        {/* {remainingServiceFees > 0 && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Service Fee</Text>
            <Text style={styles.summaryValue}>${remainingServiceFees.toFixed(2)}</Text>
          </View>
        )} */}
        <View style={styles.divider} />
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Amount Due</Text>
          <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
        </View>
      </View>
    </View>

    <View style={styles.termsContainer}>
      <CheckBox
        value={isAgreed}
        onValueChange={onAgreeChange}
        tintColors={{ true: THEME.PRIMARY, false: THEME.PRIMARY }}
        style={styles.checkbox}
        {...(Platform.OS === 'ios'
          ? {
              boxType: 'square',
              onCheckColor: THEME.PRIMARY,
              onTintColor: THEME.PRIMARY,
              tintColor: THEME.PRIMARY,
              animationDuration: 0.1,
            }
          : {})}
      />
      <TouchableOpacity onPress={() => navigation.navigate(SCREENS.TERMSCONDITIONS as never)}>
        <Text style={styles.termsText}>
          I agree to the{' '}
          <Text style={styles.termsLink}>terms and conditions</Text>
        </Text>
      </TouchableOpacity>
    </View>
  </View>
  );
};