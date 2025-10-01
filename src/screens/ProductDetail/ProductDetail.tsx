import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
  Alert,
  StyleSheet,
} from 'react-native';
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from '@react-navigation/native';
import Header from '../../components/Header';
import {styles} from './ProdcutDetail.styles';
import {SafeAreaWrapper} from '../../components/wrapper';
import {useAppDispatch, useAppSelector} from '../../redux/hooks';
import {addToCart, clearCart} from '../../redux/slices/Cart/CartSlice';
import {API, SCREENS} from '../../constants/constants';
import {Product} from '../../types/product';
import {CartItem, ShippingOption} from '../../types/cart';
import {Responsive} from '../../components/responsive';
import {FONTS, THEME} from '../../constants/constants';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

interface FilterData {
  selectedMake?: string;
  selectedModel?: string;
  selectedYear?: string;
}

interface ProductDetailScreenProps {
  route: {params: {product: Product; filterData?: FilterData}};
}

const parseDescription = (description: string) => {
  const fccIdMatch = description?.match(/FCC ID: (\w+)/);
  const oePartMatch = description?.match(/OE Part: ([\w, ]+)/);
  const upcMatch = description?.match(/UPC: (\d+)/);

  return {
    fccId: fccIdMatch ? fccIdMatch[1] : 'N/A',
    oePart: oePartMatch ? oePartMatch[1].trim() : 'N/A',
    upc: upcMatch ? upcMatch[1] : 'N/A',
  };
};

const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({route}) => {
  const insets = useSafeAreaInsets();
  const {product, filterData} = route.params;
  const navigation = useNavigation<any>();

  const [isInstructionsModalVisible, setInstructionsModalVisible] =
    useState(false);
  const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);
  const [isDisclaimerModalVisible, setIsDisclaimerModalVisible] =
    useState(false);
  const [loading, setLoading] = useState(false);
  const [appointmentResponse, setAppointmentResponse] = useState<
    'yes' | 'no' | null
  >(null);
  const [hasWorkingKey, setHasWorkingKey] = useState<boolean | null>(true);
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.appState.user);
  const token = useAppSelector(state => state.appState.token);
  const userLocation = useAppSelector(state => state.appState.userLocation);
  const guestZipcode = useAppSelector(state => state.appState.guestZipcode);
  const {fccId, oePart, upc} = parseDescription(product.description);
  const [checkLocksmithData, setCheckLocksmithData] = useState<any[]>([]);
  const [buttonText, setButtonText] = useState('Add to Cart');
  const [isDisabled, setIsDisabled] = useState(false);
  const [isShippingModalVisible, setIsShippingModalVisible] = useState(false);
  const [isWorkingKeyModalVisible, setIsWorkingKeyModalVisible] = useState(false);
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [selectedShipping, setSelectedShipping] =
    useState<ShippingOption | null>(null);

  const cartItems = useAppSelector(state => state.cartState.items);

  console.log('PRODUCT: ', product.programming_type);
  console.log('FILTER DATA from HomeScreen: ', filterData);
  console.log('CART ITEMS: ', cartItems);
  console.log('LOCKSMITH DATA: ', checkLocksmithData);

  const isProgrammingTypeEligible = () => {
    return ['OBDII', 'OBP2'].includes(product.programming_type.name);
  };

  const showWorkingKeyQuestion = isProgrammingTypeEligible();

  // Update disabled state and message when dependencies change
  useEffect(() => {
    let shouldDisable = false;

    // Check if loading
    if (loading) {
      shouldDisable = true;
    }
    // First check appointment response if locksmith is available
    else if (checkLocksmithData.length > 0 && appointmentResponse === null) {
      shouldDisable = true;
    }
    // Then check working key question only if appointment is yes and it's required
    else if (
      appointmentResponse === 'yes' &&
      showWorkingKeyQuestion &&
      hasWorkingKey === null
    ) {
      shouldDisable = true;
    }

    setIsDisabled(shouldDisable);
  }, [
    loading,
    showWorkingKeyQuestion,
    hasWorkingKey,
    checkLocksmithData.length,
    appointmentResponse,
  ]);

  useFocusEffect(
    React.useCallback(() => {
      checkLocksmithAvailability();
    }, [userLocation, product.vehicle_make, filterData]),
  );

  const checkLocksmithAvailability = async () => {
    const isLoggedIn = Boolean(token?.token) || Boolean(user);
    const zipToUse = isLoggedIn ? userLocation?.address?.zip : (guestZipcode || userLocation?.address?.zip);
    console.log("zip to use",zipToUse);
    if (!zipToUse) {
      setCheckLocksmithData([]);
      return null;
    }

    try {
      console.log("year",product);
      
      // Use filter data if available, otherwise fall back to product data
      const makeToUse = filterData?.selectedMake || product.vehicle_make;
      const modelToUse = filterData?.selectedModel || product.vehicle_model;
      const yearToUse = filterData?.selectedYear || product.vehicle_year;
      
      console.log("Using filter data for locksmith API:", {
        make: makeToUse,
        model: modelToUse,
        year: yearToUse
      });
      
      const response = await fetch(
        `${API.BASE_URL2}/locksmiths/by-zip?zip_code=${zipToUse}&make=${makeToUse}&model=${modelToUse}&year=${yearToUse}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        },
      );
      const json = await response.json();
      console.log("LockSmith Data Response", json);

      setCheckLocksmithData(Array.isArray(json.data) ? json.data : []);
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        return json.data[0];
      }
      return null;
    } catch (err) {
      console.error('Failed to check locksmith availability:', err);
      setCheckLocksmithData([]);
      return null;
    }
  };

  const fetchShippingOptions = async () => {
    try {
      const response = await fetch(`${API.BASE_URL2}/shippings`, {
        method: 'GET',
        headers: {'Content-Type': 'application/json'},
      });
      const json = await response.json();

      if (json.success && json.data) {
        const sortedOptions = [...json.data]
          .sort((a: ShippingOption, b: ShippingOption) => {
            if (a.type.toLowerCase().includes('free standard')) return -1;
            if (b.type.toLowerCase().includes('free standard')) return 1;
            if (a.type.toLowerCase().includes('overnight')) return 1;
            if (b.type.toLowerCase().includes('overnight')) return -1;
            return 0;
          })
          .map(option => ({
            ...option,
            id: Number(option.id),
            cost: Number(option.cost),
            days: Number(option.days),
          }));

        setShippingOptions(sortedOptions);
        if (sortedOptions.length > 0) {
          setSelectedShipping(sortedOptions[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching shipping options:', err);
    }
  };

  useEffect(() => {
    fetchShippingOptions();
  }, []);

  const handleAppointmentResponse = (response: 'yes' | 'no') => {
    setAppointmentResponse(response);
    // Reset working key selection when changing appointment response
    if (response === 'no') {
      setHasWorkingKey(true);
    }
    if (response === 'yes') {
      setButtonText('Schedule Appointment');
    } else {
      setButtonText('Add to Cart');
    }
  };

  const handleContinueToCart = async () => {
    if (!user) {
      navigation.navigate(SCREENS.LOGIN, { redirectScreen: SCREENS.PRODUCTDETAIL, product: product, filterData: filterData  });
      return;
    }

    // Validate appointment selection first
    if (checkLocksmithData.length > 0 && appointmentResponse === null) {
      Alert.alert(
        'Selection Required',
        'Please indicate whether you would like to schedule an appointment.',
        [{text: 'OK'}],
      );
      return;
    }

    // Validate working key selection only if appointment is yes and it's required
    if (
      appointmentResponse === 'yes' &&
      showWorkingKeyQuestion &&
      hasWorkingKey === null
    ) {
      Alert.alert(
        'Selection Required',
        'Please indicate whether you have a working key/FOB before proceeding.',
        [{text: 'OK'}],
      );
      return;
    }

    // If user chose appointment, proceed with appointment flow
    if (appointmentResponse === 'yes') {
      const locksmithData = await checkLocksmithAvailability();
      if (!locksmithData) {
        Alert.alert(
          'No Locksmith Available',
          'Sorry, there are no locksmiths available in your area at this time. Would you like to continue without an appointment?',
          [
            {
              text: 'Continue Without Appointment',
              onPress: () => {
                setAppointmentResponse('no');
                setHasWorkingKey(null); // Reset working key selection
                handleContinueToCart();
              },
            },
            {
              text: 'Cancel',
              style: 'cancel',
            },
          ],
        );
        return;
      }

      const cartItem: CartItem = {
        product: {
          ...product,
          id: Number(product.id),
          programming_type: {
            name: product.programming_type.name as 'OBP1' | 'OBP2' | 'OBDII',
            procedure: product.programming_type.procedure || '',
          },
          price: product.price,
          image: product.image,
          title: product.title,
          description: product.description || '',
          programming_notes: product.programming_notes,
          vehicle_make: product.vehicle_make,
          vehicle_model: product.vehicle_model,
          vehicle_year: product.vehicle_year,
          updated_at: product.updated_at || '',
          hasWorkingKey: hasWorkingKey ?? true,
        },
        product_id: Number(product.id),
        quantity: 1,
        hasWorkingKey: hasWorkingKey ?? true,
        locksmith_id: checkLocksmithData[0]?.id || null,
        total_price: Number(product.price),
        service_charge: 0,
      };

      navigation.navigate(SCREENS.APPOINTMENTSCHEDULING, {
        item: cartItem,
        product: cartItem.product,
        hasWorkingKey: hasWorkingKey ?? true,
      });
    } else {
      // If no appointment, show shipping modal
      setIsShippingModalVisible(true);
    }
  };

  const handleAddToCartWithShipping = async () => {
    try {
      setLoading(true);
      const estimatedDelivery = new Date();
      estimatedDelivery.setDate(
        estimatedDelivery.getDate() + (selectedShipping?.days || 0),
      );

      dispatch(
        addToCart({
          product: {
            ...product,
            id: Number(product.id),
            programming_type: {
              name: product.programming_type.name as 'OBP1' | 'OBP2' | 'OBDII',
              procedure: product.programming_type.procedure || '',
            },
            price: product.price,
            image: product.image,
            title: product.title,
            description: product.description || '',
            programming_notes: product.programming_notes,
            vehicle_make: product.vehicle_make,
            vehicle_model: product.vehicle_model,
            vehicle_year: product.vehicle_year,
            updated_at: product.updated_at || '',
            hasWorkingKey: hasWorkingKey ?? true,
          },
          product_id: Number(product.id),
          quantity: 1,
          hasWorkingKey: hasWorkingKey ?? true,
          locksmith_id: null,
          total_price: Number(product?.price),
          service_charge: 0,
          shipping_details: selectedShipping
            ? {
                shipping_option: {
                  ...selectedShipping,
                  id: Number(selectedShipping.id),
                  cost: Number(selectedShipping.cost),
                  days: Number(selectedShipping.days),
                },
                delivery_address: {
                  street: userLocation?.address?.street || '',
                  city: userLocation?.address?.city || '',
                  state: userLocation?.address?.state || '',
                  zipCode: userLocation?.address?.zip || '',
                },
                estimated_delivery_date: estimatedDelivery
                  .toISOString()
                  .split('T')[0],
              }
            : undefined,
        }),
      );
      setIsSuccessModalVisible(true);
      setIsShippingModalVisible(false);
    } catch (error: any) {
      console.error(
        'Failed to create order:',
        error?.response?.data || error.message,
      );
      Alert.alert('Error', 'Failed to add product to cart. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Removed automatic timeout for success modal
  // useEffect(() => {
  //   if (isSuccessModalVisible) {
  //     const timer = setTimeout(() => {
  //       setIsSuccessModalVisible(false);
  //     }, 3000);
  //     return () => clearTimeout(timer);
  //   }
  // }, [isSuccessModalVisible]);

  const renderLogicMessage = () => {
    if (!product) return null;

    const isDIYSupported = product.programming_type.procedure
      .toLowerCase()
      .includes('diy');

    return (
      <View style={styles.messageBox}>
        <Text style={styles.messageTitle}>
          {product.programming_type.name} Programming
        </Text>
        <Text style={styles.messageText}>
          {product.programming_type.procedure}
        </Text>

        {/* Show DIY option if supported */}
        {isDIYSupported && (
          <TouchableOpacity
            style={[styles.optionButton, {marginBottom: 10}]}
            onPress={() => setInstructionsModalVisible(true)}>
            <Text style={styles.optionButtonText}>
              Do It Yourself - View DIY Instructions
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  if (!product) {
    return (
      <View style={styles.container}>
        <Header
          showBackIcon={true}
          showAppName={true}
          showUserIcon={true}
          appName="Speedy Auto Keys"
        />
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Product Not Found</Text>
          <Text style={styles.errorText}>
            The product you are looking for doesn't exist.
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate('Search')}>
            <Text style={styles.buttonText}>Return to Search</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // for locksmith availability
  const isLoggedIn = Boolean(token?.token) || Boolean(user);
  const zipToUse = isLoggedIn ? userLocation?.address?.zip : (guestZipcode || userLocation?.address?.zip);
console.log("zipper", zipToUse)
  return (
    <View style={styles.container}>
      <Header
        showBackIcon={true}
        showAppName={true}
        showUserIcon={true}
        appName="Speedy Auto Keys"
      />
      <SafeAreaWrapper containerStyle={{flex: 1}}>
        <ScrollView
          style={styles.scrollContainer}
          showsVerticalScrollIndicator={false}>
          {/* Image Gallery Section */}
          <View style={styles.imageGalleryContainer}>
            <View style={styles.imageWrapper}>
              {product.image ? (
                <Image
                  source={{uri: product.image}}
                  style={styles.productImage}
                  resizeMode="contain"
                />
              ) : (
                <View style={styles.noImageContainer}>
                  <Text style={styles.noImageText}>No Image Available</Text>
                </View>
              )}
            </View>
          </View>

          {/* Main Content Container */}
          <View style={styles.mainContentContainer}>
            {/* Product Title & Basic Info */}
            <View style={styles.productHeaderSection}>
              <Text style={styles.productTitle}>
                {product.title || product.name}
              </Text>
              <Text style={styles.vehicleCompatibility}>
                Compatible with: {product.vehicle_make} {product.vehicle_model}{' '}
                ({product.vehicle_year})
              </Text>
              <View style={styles.priceSection}>
                <Text style={styles.priceLabel}>Price:</Text>
                <Text style={styles.price}>
                  ${parseFloat(product.price).toFixed(2)}
                </Text>
                <View style={styles.stockIndicator}>
                  <View style={styles.stockDot} />
                  <Text style={styles.stockText}>In Stock</Text>
                </View>
              </View>
            </View>

            {/* Product Details Cards */}
            <View style={styles.detailsSection}>
              <Text style={styles.sectionTitle}>Product Details</Text>
              <View style={styles.detailsGrid}>
                <View style={styles.detailCard}>
                  <Text style={styles.detailValue}>{product.description}</Text>
                </View>
              </View>
            </View>

            {/* Product Disclaimer Section */}
            <TouchableOpacity
              style={styles.qualityAssuranceCard}
              onPress={() => setIsDisclaimerModalVisible(true)}>
              <View style={styles.qualityAssuranceContent}>
                <Text style={styles.qualityAssuranceTitle}>
                  Quality Assurance
                </Text>
                <Text style={styles.qualityAssurancePreview}>
                  Made in USA • Premium Quality • Trusted Brand
                </Text>
                <Text style={styles.learnMore}>Learn More →</Text>
              </View>
            </TouchableOpacity>

            {/* Locksmith Availability Section */}
            <View style={styles.locksmithSection}>
              <Text style={styles.sectionTitle}>Locksmith Availability</Text>
              {zipToUse ? (
                <View style={styles.locksmithCard}>
                  <View style={styles.locksmithContent}>
                    <Text style={styles.locksmithTitle}>
                      Service Area: {zipToUse}
                    </Text>
                    <Text style={styles.locksmithDescription}>
                      {checkLocksmithData.length > 0
                        ? `A certified SAK technician is available in your ZIP code for ${product.vehicle_make} vehicles.`
                        // : `Currently no locksmiths available in ZIP code ${userLocation.address.zip} for ${product.vehicle_make} vehicles.`
                           :`Currently there are no SAK technicians available in your area to service a ${product.vehicle_make} ${product.vehicle_model} in your model year. Please seek out your local locksmith.`}
                    </Text>
                    <View style={styles.locksmithStatusContainer}>
                      <View
                        style={[
                          styles.statusDot,
                          {
                            backgroundColor:
                              checkLocksmithData.length > 0
                                ? '#4CAF50'
                                : '#F44336',
                          },
                        ]}
                      />
                      <Text
                        style={
                          checkLocksmithData.length > 0
                            ? styles.locksmithStatus
                            : styles.locksmithStatusNoLocksmiths
                        }>
                        {checkLocksmithData.length > 0
                          ? 'Available for Service'
                          : 'No Service Available'}
                      </Text>
                    </View>
                    {/* <Text style={extendedStyles.locksmithNote}>
                      * Locksmith availability is based on your ZIP code and
                      vehicle make. Changing your location will affect service
                      availability.
                    </Text> */}
                  </View>
                </View>
              ) : (
                <View style={styles.locksmithCard}>
                  <View style={styles.locksmithContent}>
                    <Text style={styles.locksmithTitle}>ZIP Code Required</Text>
                    <Text style={styles.locksmithDescription}>
                      Please update your location with a valid ZIP code to check
                      locksmith availability in your area.
                    </Text>
                    <TouchableOpacity
                      style={extendedStyles.updateLocationButton}
                      onPress={() => navigation.navigate(SCREENS.ADDRESS_MANAGEMENT)}>
                      <Text style={extendedStyles.updateLocationButtonText}>
                        Update Location
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            {/* Programming Type Status Section */}
            <View style={styles.programmingSection}>
              <Text style={styles.sectionTitle}>Programming Options</Text>
              <View style={styles.programmingTypeCard}>
                <View>
                  <Text style={styles.tapForDetails}>
                    {checkLocksmithData.length
                      ? product.programming_type.locksmith_available
                      : product.programming_type.not_available_notes}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: checkLocksmithData.length
                        ? '#4CAF50'
                        : '#F44336',
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      marginLeft: 10,
                    },
                  ]}
                />
              </View>
            </View>

            {/* Programming Procedure Section */}
            <View style={styles.programmingSection}>
              <Text style={styles.sectionTitle}>Programming Procedure</Text>
              <TouchableOpacity
                style={styles.programmingTypeCard}
                onPress={() => setInstructionsModalVisible(true)}>
                <View>
                  <Text style={styles.programmingType}>
                    {product.programming_type.name}
                  </Text>
                  <Text style={styles.tapForDetails}>
                    Tap for programming details
                  </Text>
                </View>
                <Text style={styles.arrowIcon}>→</Text>
              </TouchableOpacity>
            </View>

            {/* Appointment Question */}
            {checkLocksmithData.length > 0 && (
              <View style={styles.appointmentPromptContainer}>
                <Text style={styles.appointmentPromptText}>
                  Would you like to schedule an appointment with our certified SAK technician, and take advantage of special in-app service charge of
                </Text>
                <View style={styles.priceCenterContainer}>
                  <Text style={styles.appointmentPromptHighlight}>
                    just $
                    {(() => {
                      if (!checkLocksmithData[0]?.pricing_config) return '0';

                      const {pricing_config} = checkLocksmithData[0];
                      let baseFee = 0;

                      if (
                        pricing_config.exceptions &&
                        Array.isArray(pricing_config.exceptions)
                      ) {
                        const exception = pricing_config.exceptions.find(
                          (ex: {
                            make?: string;
                            model?: string;
                            year?: string;
                            price: string;
                            exclude?: boolean | string; // your backend has exclude: "1"
                          }) =>
                            ex.make &&
                            filterData?.selectedMake &&
                            filterData?.selectedModel &&
                            filterData?.selectedYear &&
                            ex.make.toLowerCase() === filterData.selectedMake.toLowerCase() &&
                            (ex.model?.toLowerCase() === 'all' ||
                              ex.model?.toLowerCase() === filterData.selectedModel.toLowerCase()) &&
                            (ex.year?.toLowerCase() === 'all' ||
                              ex.year?.toLowerCase() === filterData.selectedYear.toLowerCase()) &&
                            !Boolean(ex.exclude && ex.exclude !== '0')
                        );

                        if (exception) {
                          baseFee = parseFloat(exception.price);
                        }
                      }

                      if (!baseFee) {
                        const programmingTypeName =
                          product.programming_type?.name || '';

                        if (programmingTypeName === 'OBP1') {
                          baseFee = parseFloat(pricing_config.default_flat_charge || '0');
                          console.log('pricing 1', baseFee);
                        } else if (programmingTypeName === 'OBP2') {
                          baseFee = parseFloat(pricing_config.default_flat_charge || '0');
                          console.log('pricing 2', baseFee);
                        } else if (programmingTypeName === 'OBDII') {
                          baseFee = parseFloat(pricing_config.default_flat_charge || '0');
                          console.log('pricing 3', baseFee);
                        } else {
                          baseFee = parseFloat(pricing_config.default_flat_charge || '0');
                          console.log('pricing 4', baseFee);
                        }
                      }

                      if (!hasWorkingKey) {
                        const aklCharge = parseFloat(
                          pricing_config.akl_upcharge || '0',
                        );
                        baseFee += aklCharge;
                      }

                      return baseFee;
                    })()}
                  </Text>
                </View>
                <View style={styles.appointmentButtonsContainer}>
                  <TouchableOpacity
                    style={[
                      styles.appointmentButton,
                      appointmentResponse === 'yes'
                        ? styles.yesButtonSelected
                        : styles.yesButtonDefault,
                    ]}
                    onPress={() => handleAppointmentResponse('yes')}>
                    <Text
                      style={[
                        styles.appointmentButtonText,
                        {
                          color:
                            appointmentResponse === 'yes'
                              ? '#FFFFFF'
                              : '#212121',
                        },
                      ]}>
                      Yes
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.appointmentButton,
                      appointmentResponse === 'no'
                        ? styles.noButtonSelected
                        : styles.noButtonDefault,
                    ]}
                    onPress={() => handleAppointmentResponse('no')}>
                    <Text
                      style={[
                        styles.appointmentButtonText,
                        {
                          color:
                            appointmentResponse === 'no'
                              ? '#FFFFFF'
                              : '#212121',
                        },
                      ]}>
                      No
                    </Text>
                  </TouchableOpacity>
                </View>
                {appointmentResponse === null && (
                  <Text style={styles.errorMessage}>
                    * Please select if you want to schedule an appointment
                  </Text>
                )}
              </View>
            )}

            {/* Working Key/FOB Question - Only show if appointment is selected and programming type is eligible */}
            {showWorkingKeyQuestion && appointmentResponse === 'yes' && (
              <View style={styles.workingKeySection}>
                <Text style={styles.sectionTitle}>Working Key/FOB</Text>
                <Text style={styles.questionText}>
                  Do you have a working key/FOB and are able to start the
                  vehicle?
                </Text>
                <View style={styles.workingKeyButtonsContainer}>
                  <TouchableOpacity
                    style={[
                      styles.workingKeyButton,
                      hasWorkingKey === true && styles.selectedButton,
                    ]}
                    onPress={() => setHasWorkingKey(true)}>
                    <Text
                      style={[
                        styles.workingKeyButtonText,
                        hasWorkingKey === true && styles.selectedButtonText,
                      ]}>
                      Yes
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.workingKeyButton,
                      hasWorkingKey === false && styles.selectedButton,
                    ]}
                    onPress={() => {
                      setHasWorkingKey(false);
                      setIsWorkingKeyModalVisible(true);
                    }}>
                    <Text
                      style={[
                        styles.workingKeyButtonText,
                        hasWorkingKey === false && styles.selectedButtonText,
                      ]}>
                      No
                    </Text>
                  </TouchableOpacity>
                </View>
                {hasWorkingKey === null && (
                  <Text style={styles.errorMessage}>
                    * Please select if you have a working key
                  </Text>
                )}
              </View>
            )}

            {/* Add to Cart Button */}
            <TouchableOpacity
              style={[
                styles.addToCartButton,
                isDisabled && styles.buttonDisabled,
                {marginBottom: insets.bottom},
              ]}
              onPress={() => handleContinueToCart()}
              disabled={isDisabled}>
              <Text style={styles.addToCartText}>
                {loading
                  ? appointmentResponse === 'yes'
                    ? 'Scheduling Appointment'
                    : 'Adding to Cart'
                  : buttonText}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Programming Instructions Modal */}
        <Modal
          visible={isInstructionsModalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setInstructionsModalVisible(false)}
          statusBarTranslucent={true}>
          <View style={styles.modalContainer}>
            <View style={styles.shippingModalContent}>
              <View style={styles.modalDragIndicator} />
              <View style={styles.modalHeader}>
                <View style={styles.headerLeftContent}>
                  <Text style={styles.modalTitle}>
                    Programming Instructions
                  </Text>
                  <Text style={styles.modalSubtitle}>
                    Follow these steps carefully
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setInstructionsModalVisible(false)}>
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.shippingOptionsContainer}>
                <Text style={styles.deliveryTimeText}>
                  {product.programming_type.procedure}
                </Text>
                {product.programming_type.image && (
                  <Image 
                    resizeMode='contain' 
                    source={{uri: product.programming_type.image}} 
                    style={styles.programmingImage} 
                  />
                )}
              </ScrollView>
              <View style={styles.footerContainer}>
                <TouchableOpacity
                  style={styles.confirmButton}
                  onPress={() => setInstructionsModalVisible(false)}>
                  <Text style={styles.confirmButtonText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Product Disclaimer Modal */}
        <Modal
          visible={isDisclaimerModalVisible}
          animationType="slide"
          statusBarTranslucent={true}
          transparent={true}
          onRequestClose={() => setIsDisclaimerModalVisible(false)}>
          <View style={styles.modalContainer}>
            <View style={styles.shippingModalContent}>
              <View style={styles.modalDragIndicator} />
              <View style={styles.modalHeader}>
                <View style={styles.headerLeftContent}>
                  <Text style={styles.modalTitle}>Quality Assurance</Text>
                  <Text style={styles.modalSubtitle}>
                    Quality Assurance Information
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setIsDisclaimerModalVisible(false)}>
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.shippingOptionsContainer}>
                <Text style={styles.deliveryTimeText}>
                  Whenever available, we use quality products made in the USA.
                  Our certified technicians insist upon it. Buy with confidence
                  knowing you are getting value in a quality product that will
                  last for years.
                </Text>
              </ScrollView>
              <View style={styles.footerContainer}>
                <TouchableOpacity
                  style={styles.confirmButton}
                  onPress={() => setIsDisclaimerModalVisible(false)}>
                  <Text style={styles.confirmButtonText}>Got It</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Shipping Selection Modal */}
        <Modal
          visible={isShippingModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setIsShippingModalVisible(false)}
          statusBarTranslucent={true}>
          <View style={styles.modalContainer}>
            <View style={styles.shippingModalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Shipping Method</Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setIsShippingModalVisible(false)}>
                  <Text style={styles.closeButtonText}>×</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.shippingOptionsContainer}>
                {shippingOptions.map(option => {
                  const deliveryDate = new Date();
                  deliveryDate.setDate(deliveryDate.getDate() + option.days);
                  const isSelected = selectedShipping?.id === option.id;

                  return (
                    <TouchableOpacity
                      key={option.id}
                      style={[
                        styles.shippingOption,
                        isSelected && styles.selectedShippingOption,
                      ]}
                      onPress={() => setSelectedShipping(option)}>
                      <View style={styles.radioButton}>
                        <View
                          style={[
                            styles.radioOuter,
                            isSelected && styles.radioOuterSelected,
                          ]}>
                          {isSelected && <View style={styles.radioInner} />}
                        </View>
                      </View>

                      <View style={styles.optionDetails}>
                        <View style={styles.optionMainInfo}>
                          <Text style={styles.deliveryTypeText}>
                            {option.type}
                          </Text>
                          <Text style={styles.priceText}>
                            ${option.cost.toFixed(2)}
                          </Text>
                        </View>

                        <Text style={styles.deliveryTimeText}>
                          {option.days === 0
                            ? 'Delivery: Today'
                            : option.days === 1
                            ? 'Delivery: Tomorrow'
                            : `Delivery: ${deliveryDate.toLocaleDateString()}`}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <View style={styles.footerContainer}>
                <TouchableOpacity
                  style={[
                    styles.confirmButton,
                    !selectedShipping && styles.confirmButtonDisabled,
                  ]}
                  onPress={handleAddToCartWithShipping}
                  disabled={!selectedShipping || loading}>
                  <Text
                    style={[
                      styles.confirmButtonText,
                      !selectedShipping && styles.confirmButtonTextDisabled,
                    ]}>
                    {loading ? 'Processing...' : 'Continue'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Working Key Modal */}
        <Modal
          visible={isWorkingKeyModalVisible}
          transparent={true}
          animationType="slide"
          statusBarTranslucent={true}
          // transparent={true}
          onRequestClose={() => setIsWorkingKeyModalVisible(false)}>
          <View style={styles.modalContainerWorkingDay}>
            <View style={styles.WorkingDayModalContent}>
              <Text style={styles.successMessage}>
                Since there is no key to copy, <Text style={styles.successTitle}>$75</Text> has been added for the extra labor required to originate a new key.
              </Text>
              <TouchableOpacity
                style={styles.viewCartButton}
                onPress={() => setIsWorkingKeyModalVisible(false)}>
                <Text style={styles.viewCartText}>GOT IT</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Success Modal */}
        <Modal
          visible={isSuccessModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setIsSuccessModalVisible(false)}>
          <View style={styles.modalContainer}>
            <View style={styles.successModalContent}>
              <View style={styles.successIconContainer}>
                <Text style={styles.successIcon}>✓</Text>
              </View>
              <Text style={styles.successTitle}>Added to Cart</Text>
              <Text style={styles.successMessage}>
                Your item has been added to the cart successfully.
              </Text>
              <TouchableOpacity
                style={styles.viewCartButton}
                onPress={() => {
                  setIsSuccessModalVisible(false);
                  navigation.navigate(SCREENS.BOTTOMTAB, {
                    screen: SCREENS.CARTSCREEN,
                  });
                }}>
                <Text style={styles.viewCartText}>View Cart</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.continueShopping}
                onPress={() => setIsSuccessModalVisible(false)}>
                <Text style={styles.continueShoppingText}>
                  Continue Shopping
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* {isLoginModalVisible && (
          <Modal
            visible={isLoginModalVisible}
            transparent={true}
            animationType="slide"
            onRequestClose={() => dispatch(setIsLoginModalVisible(false))}
          >
            <LoginScreen />
          </Modal>
        )} */}
      </SafeAreaWrapper>
    </View>
  );
};

// Extend existing styles
const extendedStyles = StyleSheet.create({
  ...styles,
  locksmithNote: {
    fontSize: Responsive.getFontSize(12),
    fontFamily: FONTS.REGULAR2,
    color: '#666666',
    marginTop: Responsive.getHeight(1),
    paddingHorizontal: Responsive.getWidth(2),
    fontStyle: 'italic',
  },
  updateLocationButton: {
    backgroundColor: THEME.PRIMARY,
    paddingVertical: Responsive.getHeight(1),
    paddingHorizontal: Responsive.getWidth(4),
    borderRadius: Responsive.moderateScale(8),
    marginTop: Responsive.getHeight(2),
    alignSelf: 'flex-start',
  },
  updateLocationButtonText: {
    color: THEME.WHITE,
    fontSize: Responsive.getFontSize(14),
    fontFamily: FONTS.BOLD2,
  },
});

export default ProductDetailScreen;
