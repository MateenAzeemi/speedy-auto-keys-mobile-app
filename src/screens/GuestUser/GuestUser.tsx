import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Image, KeyboardAvoidingView, Platform } from 'react-native';
import Header from '../../components/Header';
import { FONTS, SCREENS, THEME } from '../../constants/constants';
import styles from './GuestUser.Styles';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch } from '../../redux/hooks';
import { setGuestZipcode } from '../../redux/app/appAction';
import { Responsive } from '../../components/responsive';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GuestUser: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const [zip, setZip] = useState<string>('');

  const onEnter = () => {
    // if (zip?.trim()) {
    //   dispatch(setGuestZipcode(zip.trim()));
    // }
    // navigation.navigate(SCREENS.MAKESELECTIONSCREEN);

    const trimmedZip = zip.trim();
    if (trimmedZip.length === 5) {
      dispatch(setGuestZipcode(trimmedZip));
      navigation.navigate(SCREENS.MAKESELECTIONSCREEN);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      // keyboardVerticalOffset={insets.top}
    >
      {/* Top Header */}
      <Header showBackIcon={false} showAppName showUserIcon appName="Speedy Auto Keys" />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Title */}
        <Text style={styles.title}>Vehicle keys {'\n'} made easy!</Text>

        {/* Vehicle keys image */}
        <Image
          source={require('../../assets/images/PNG/Grayscale_Transparent-1.png')} // add this image in assets
          style={styles.keysImage}
          resizeMode="contain"
        />

        {/* Search, Schedule, Save section */}
        <View style={styles.stepsContainer}>
          <Text style={styles.stepBold}>SEARCH</Text>
          <Text style={styles.stepSmall}>for your key product</Text>

          <Text style={styles.stepBold}>SCHEDULE</Text>
          <Text style={styles.stepSmall}>your appointment</Text>

          <Text style={styles.stepBold}>SAVE</Text>
          <Text style={styles.stepSmall}>up to 70% over dealer</Text>
        </View>

        {/* Zip code input card */}
        <View style={[styles.card,{marginBottom:insets.bottom + 4}]}>
          <Text style={styles.zipcodetxt}>
            Begin by providing your zip-code
          </Text>
          <TextInput
            keyboardType="number-pad"
            value={zip}
            onChangeText={setZip}
            style={styles.input}
            maxLength={5}
          />
          <TouchableOpacity 
          onPress={onEnter} style={styles.enterButton} activeOpacity={0.8}>
            <Text style={styles.enterText}>ENTER</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default GuestUser;
