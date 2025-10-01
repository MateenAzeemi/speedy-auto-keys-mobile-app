import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { API, FONTS } from '../../constants/constants';
import * as Animatable from 'react-native-animatable';
import { SafeAreaWrapper } from '../../components/wrapper';
import styles from './SplashScreen.styles';
import { useAppDispatch } from '../../redux/hooks';
import { setAllProductMakes, setAppConstants, setProducts } from '../../redux/handler/handlerAction';
import { Responsive } from '../../components/responsive';
interface SplashScreenProps {
  onSplashEnd: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onSplashEnd }) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const fetchdata = async () => {
      try {
        await fetchProductData();
        await fetchMakes();
        await fetchAppConstants();
      }
      catch (error) {
        console.error('Error fetching product data:', error);
      }
    }
    fetchdata();
    const timer = setTimeout(() => {
      onSplashEnd();
    }, 8000);

    return () => clearTimeout(timer);
  }, [onSplashEnd]);

  const fetchProductData = async () => {
    try {
      const response = await fetch(
        `${API.BASE_URL2}${API.ENDPOINTS.PRODUCTS}`,
      );
      const json = await response.json();

      if (json.success) {
        const products = json?.data?.data || [];
        const currentPage = json?.data?.current_page || 0;
        const totalPages = json?.data?.last_page || 0;

        dispatch(setProducts({
          currentPage,
          totalPages,
          items: products,
        }));
      }
      else {
        console.error('Error fetching products:', json.message);
      }
    } catch (error) {
      console.error('Fetch error:', error);
    }
  };

  const fetchMakes = async () => {
    try {
      const response = await fetch(
        `${API.BASE_URL2}${API.ENDPOINTS.MAKES}`,
      );
      const json = await response.json();

      if (json.success) {
        const makes = json?.data?.data || [];
        const currentPage = json?.data?.current_page || 0;
        const totalPages = json?.data?.last_page || 0;

        dispatch(setAllProductMakes({
          currentPage,
          totalPages,
          items: makes,
        }));
      }
      else {
        console.error('Error fetching makes:', json.message);
      }
    } catch (error) {
      console.error('Fetch error:', error);
    }
  }

  const fetchAppConstants = async () => {
    try {
      const response = await fetch(
        `${API.BASE_URL2}${API.ENDPOINTS.GET_APP_CONSTANTS}`,
        {
          method: 'GET',
        },
      );
      const json = await response.json();
      console.log("constants: ", json);
      if (json.status === 'success') {
        dispatch(setAppConstants(json.data));
      }
    } catch (error) {
      console.error('Fetch error:', error);
    }
  }
  return (
    <SafeAreaWrapper containerStyle={styles.container}>
      <View style={styles.container}>
        <Animatable.View animation="fadeInUp" duration={600} style={{ alignItems: 'center' }}>
          <Animatable.Image
            source={require('../../assets/images/PNG/Grayscale_Transparent-1.png')}
            style={styles.logo}
          />
          <Text
            style={{
              fontFamily: FONTS.BOLD2,
              fontSize: Responsive.getFontSize(9),
              color: '#888',
              textAlign: 'center',
              fontWeight: 'bold',
              letterSpacing: 1,
            }}
          >
            {/* BETA RELEASE 1.0 */}
          </Text>
        </Animatable.View>
      </View>
    </SafeAreaWrapper>
  );
};

export default SplashScreen;