import {
  Modal,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import { THEME, FONTS } from '../../constants/constants';
import { Responsive } from '../responsive';

interface UpdateAddressModalProps {
  visble: boolean;
  close: () => void;
  addressFormData: {
    street: string;
    city: string;
    state: string;
    zip?: string;
    zipCode: string;
  };
  setAddressFormData: (data: {
    street: string;
    city: string;
    state: string;
    zip?: string;
    zipCode: string;
  }) => void;
  handleSubmitNewAddress: (newAddress: { street: any; city: any; state: any; zipCode: any; }) => void;
}

const UpdateAddressModal: React.FC<UpdateAddressModalProps> = ({
  visble,
  close,
  addressFormData,
  setAddressFormData,
  handleSubmitNewAddress,
}) => {
  // Keep a copy of the original address data
  const [tempAddressData, setTempAddressData] = useState(addressFormData);

  // Update temp data when modal becomes visible
  useEffect(() => {
    if (visble) {
      setTempAddressData(addressFormData);
    }
  }, [visble, addressFormData]);

  const handleSubmit = () => {
    // Validate ZIP code
    if (!tempAddressData.zipCode || tempAddressData.zipCode.length !== 5) {
      Alert.alert('Invalid ZIP Code', 'Please enter a valid 5-digit ZIP code');
      return;
    }

    // Check if ZIP code has changed
    const zipChanged = tempAddressData.zipCode !== addressFormData.zipCode;

    // Submit the new address
    handleSubmitNewAddress({
      street: tempAddressData.street,
      city: tempAddressData.city,
      state: tempAddressData.state,
      zipCode: tempAddressData.zipCode,
    });

    // If ZIP changed, show an alert about locksmith availability
    if (zipChanged) {
      Alert.alert(
        'ZIP Code Changed',
        'Your service area has been updated. Locksmith availability will be rechecked for your new location.',
        [{ text: 'OK' }]
      );
    }

    close();
  };

  const handleCancel = () => {
    // Reset temp data to original address
    setTempAddressData(addressFormData);
    // Reset form data to original address
    setAddressFormData(addressFormData);
    close();
  };

  return (
    <Modal
      visible={visble}
      transparent={true}
      animationType="slide"
      onRequestClose={handleCancel}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <ScrollView 
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
              >
                <Text style={styles.modalTitle}>Enter Service Address</Text>

                <Text style={styles.label}>Street Address *</Text>
                <TextInput
                  style={styles.input}
                  value={tempAddressData.street}
                  onChangeText={text =>
                    setTempAddressData({...tempAddressData, street: text})
                  }
                  placeholder="Enter street address"
                  placeholderTextColor={THEME.BLACK + '40'}
                />

                <Text style={styles.label}>City *</Text>
                <TextInput
                  style={styles.input}
                  value={tempAddressData.city}
                  onChangeText={text =>
                    setTempAddressData({...tempAddressData, city: text})
                  }
                  placeholder="Enter city"
                  placeholderTextColor={THEME.BLACK + '40'}
                />

                <Text style={styles.label}>State *</Text>
                <TextInput
                  style={styles.input}
                  value={tempAddressData.state}
                  onChangeText={text =>
                    setTempAddressData({...tempAddressData, state: text})
                  }
                  placeholder="Enter state"
                  placeholderTextColor={THEME.BLACK + '40'}
                />

                <Text style={styles.label}>ZIP Code *</Text>
                <TextInput
                  style={styles.input}
                  value={tempAddressData.zipCode}
                  onChangeText={text =>
                    setTempAddressData({...tempAddressData, zipCode: text})
                  }
                  placeholder="Enter ZIP code"
                  keyboardType="numeric"
                  placeholderTextColor={THEME.BLACK + '40'}
                />

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.submitButton]}
                    onPress={handleSubmit}>
                    <Text style={styles.submitButtonText}>Submit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={handleCancel}>
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Responsive.moderateScale(20),
  },
  modalContent: {
    backgroundColor: THEME.WHITE,
    borderRadius: Responsive.moderateScale(12),
    width: '100%',
    maxHeight: '80%',
  },
  scrollContent: {
    padding: Responsive.moderateScale(20),
  },
  modalTitle: {
    fontSize: Responsive.getFontSize(18),
    fontFamily: FONTS.BOLD2,
    color: THEME.BLACK,
    marginBottom: Responsive.getHeight(2),
    textAlign: 'center',
  },
  label: {
    fontSize: Responsive.getFontSize(14),
    fontFamily: FONTS.BOLD2,
    color: THEME.BLACK,
    marginBottom: Responsive.getHeight(0.5),
    marginTop: Responsive.getHeight(1),
  },
  input: {
    borderWidth: 1,
    borderColor: THEME.BLACK + '20',
    borderRadius: Responsive.moderateScale(8),
    padding: Responsive.moderateScale(12),
    fontSize: Responsive.getFontSize(14),
    fontFamily: FONTS.REGULAR2,
    color: THEME.BLACK,
    backgroundColor: THEME.WHITE,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Responsive.getHeight(3),
    gap: Responsive.getWidth(2),
  },
  modalButton: {
    flex: 1,
    padding: Responsive.moderateScale(12),
    borderRadius: Responsive.moderateScale(8),
    alignItems: 'center',
  },
  submitButton: {
    backgroundColor: THEME.PRIMARY,
  },
  cancelButton: {
    backgroundColor: THEME.ERROR,
  },
  submitButtonText: {
    color: THEME.WHITE,
    fontSize: Responsive.getFontSize(14),
    fontFamily: FONTS.BOLD2,
  },
  cancelButtonText: {
    color: THEME.WHITE,
    fontSize: Responsive.getFontSize(14),
    fontFamily: FONTS.BOLD2,
  },
});

export default UpdateAddressModal;
