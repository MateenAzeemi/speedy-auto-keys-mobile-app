import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { FONTS, THEME } from '../../../../constants/constants';
import { Responsive } from '../../../../components/responsive';
import Header from '../../../../components/Header';

export const TermsConditionsScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Header
        showBackIcon
        showAppName
        showUserIcon
        appName="Terms & Conditions"
      />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.termsText}>
          All products are eligible for a refund in the original unopened package only.
          {'\n\n'}
          If you are making an appointment, the locksmith will confirm you have the correct product. All products are eligible for return for exchange. If at some point, the locksmith determines that the product is the wrong one or in rare cases, defective, arrangements will be made with the locksmith for the return and exchange of the product. In this case, the locksmith will need to reschedule the appointment with you, allowing time for the product to be exchanged. This exchange will be expedited. The wrong or defective product is not grounds for cancellation and/or refund. Differences in product price will be credited/debited back to the original payment form automatically.
          {'\n\n'}
          The $19 appointment deposit is non-refundable unless the locksmith is unable to complete the job due to technical issues with their machinery or programmers. Speedy Auto Keys will confirm this with the locksmith and then process your request for a refund. Issues with the vehicle preventing the locksmith from programming your new product, such as low battery in the vehicle, or issues with the vehicle's computer, are not a reason for any refunds. Keep in mind that this may result in an additional charge for the return visit should you choose. Each locksmith has their own policies and procedures. Be sure to ask.
          {'\n\n'}
          Once the job is completed resulting in a properly functioning product, Speedy Auto Keys' responsibilities cease.
          {'\n\n'}
          All refunds are processed through the original form of payment.
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.WHITE,
  },
  content: {
    flex: 1,
    paddingHorizontal: Responsive.getWidth(4),
    paddingTop: Responsive.getHeight(2),
    marginHorizontal: Responsive.getWidth(1),
    
  },
  termsText: {
    fontSize: Responsive.getFontSize(14),
    // fontFamily: FONTS.REGULAR2,
    fontFamily: FONTS.REGULAR2,
    color: THEME.BLACK,
    lineHeight: Responsive.getFontSize(20),
    marginBottom: Responsive.getHeight(12),
    includeFontPadding: false,
  },
});
