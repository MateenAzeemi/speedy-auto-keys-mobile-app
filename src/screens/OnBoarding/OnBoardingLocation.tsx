import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch } from '../../redux/hooks';
import { SafeAreaWrapper } from '../../components/wrapper';
import { FONTS, SCREENS, THEME } from '../../constants/constants';
import { Responsive } from '../../components/responsive';
import { setUserLocation } from '../../redux/app/appAction';

const OnBoardingLocation = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const [zipCode, setZipCode] = useState('');

  const handleSubmit = () => {
    if (!zipCode || zipCode.length !== 5) {
      Alert.alert('Error', 'Please enter a valid 5-digit ZIP code');
      return;
    }

    dispatch(setUserLocation({
      address: {
        postcode: zipCode
      }
    }));

    navigation.navigate(SCREENS.STACKNAVIGATOR);
  };

  return (
    <SafeAreaWrapper>
      <View style={styles.container}>
        <Text style={styles.title}>Enter Your ZIP Code</Text>
        <Text style={styles.subtitle}>
          We'll use this to find locksmiths in your area
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Enter ZIP Code"
          value={zipCode}
          onChangeText={setZipCode}
          keyboardType="numeric"
          maxLength={5}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleSubmit}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Responsive.moderateScale(16),
    backgroundColor: '#fff',
  },
  title: {
    fontSize: Responsive.moderateScale(24),
    fontFamily: FONTS.BOLD2,
    marginBottom: Responsive.moderateScale(8),
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Responsive.moderateScale(16),
    fontFamily: FONTS.REGULAR2,
    color: '#666',
    marginBottom: Responsive.moderateScale(24),
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: Responsive.moderateScale(15),
    fontSize: Responsive.moderateScale(16),
    fontFamily: FONTS.REGULAR2,
    marginBottom: Responsive.moderateScale(24),
  },
  button: {
    backgroundColor: THEME.PRIMARY,
    padding: Responsive.moderateScale(15),
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontFamily: FONTS.BOLD2,
    fontSize: Responsive.moderateScale(16),
  },
});

export default OnBoardingLocation;