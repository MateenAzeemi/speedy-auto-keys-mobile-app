import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header';
import { styles } from './styles';
import { SCREENS } from '../../../constants/constants';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { IMAGES } from '../../../constants/images';

export const EmptyCart = () => {
  const navigation = useNavigation<any>();

  const handleStartShopping = () => {
    navigation.navigate(SCREENS.BOTTOMTAB, {
      screen: SCREENS.HOME
    });
  };

  return (
    <View style={styles.container}>
      <Header showBackIcon showAppName showUserIcon />
      <View style={styles.emptyCartContainer}>
        <Image 
          source={IMAGES.SPLASH} 
          style={{ 
            width: 150, 
            height: 150, 
            marginBottom: 20, 
            opacity: 0.7 
          }} 
          resizeMode="contain" 
        />
        <Text style={styles.emptyCartText}>Your cart is feeling lonely</Text>
        <Text style={{
          textAlign: 'center', 
          marginBottom: 20, 
          color: '#666', 
          paddingHorizontal: 40
        }}>
          Looks like you haven't added any items to your cart yet.
        </Text>
        <TouchableOpacity 
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#f0f0f0',
            paddingVertical: 12,
            paddingHorizontal: 20,
            borderRadius: 8
          }}
          onPress={handleStartShopping}
        >
          <Icon name="shopping-cart" size={24} color="#333" style={{ marginRight: 10 }} />
          <Text style={{ 
            color: '#333', 
            fontWeight: 'bold',
            fontSize: 16
          }}>
            Start Shopping
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}; 