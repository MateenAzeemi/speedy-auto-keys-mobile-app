import React from 'react';
import { View, Text, ScrollView, StyleSheet, Platform, StatusBar, SafeAreaView } from 'react-native';
import { FONTS, THEME } from '../../constants/constants';
import { Responsive } from '../../components/responsive';
import Header from '../../components/Header';

export const PrivacyPolicyScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Header
        showBackIcon
        showAppName
        showUserIcon
        appName="Privacy Policy"
      />
      
      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Purpose</Text>
        <Text style={styles.policyText}>
          The purpose of this privacy policy (this "Privacy Policy") is to inform users of our Site of the following:
          {'\n\n'}
          • The personal data we will collect;{'\n'}
          • Use of collected data;{'\n'}
          • Who has access to the data collected; and{'\n'}
          • The rights of Site users.
          {'\n\n'}
          This Privacy Policy applies in addition to the terms and conditions of our Site.
        </Text>

        <Text style={styles.sectionTitle}>Consent</Text>
        <Text style={styles.policyText}>
          By using our Site users agree that they consent to:
          {'\n\n'}
          • The conditions set out in this Privacy Policy; and{'\n'}
          • The collection, use, and retention of the data listed in this Privacy Policy.
        </Text>

        <Text style={styles.sectionTitle}>How We Use Personal Data</Text>
        <Text style={styles.policyText}>
          Data collected on our Site will only be used for the purposes specified in this Privacy Policy or indicated on the relevant pages of our Site. We will not use your data beyond what we disclose in this Privacy Policy.
        </Text>

        <Text style={styles.sectionTitle}>Who We Share Personal Data With</Text>
        <Text style={styles.policyText}>
          <Text style={styles.subTitle}>Employees</Text>
          {'\n'}
          We may disclose user data to any member of our organization who reasonably needs access to user data to achieve the purposes set out in this Privacy Policy.
          {'\n\n'}
          <Text style={styles.subTitle}>Other Disclosures</Text>
          {'\n'}
          We will not sell or share your data with other third parties, except in the following cases:
          {'\n\n'}
          • If the law requires it;{'\n'}
          • If it is required for any legal proceeding;{'\n'}
          • To prove or protect our legal rights; and{'\n'}
          • To buyers or potential buyers of this company in the event that we seek to sell the company.
          {'\n\n'}
          If you follow hyperlinks from our Site to another Site, please note that we are not responsible for and have no control over their privacy policies and practices.
        </Text>

        <Text style={styles.sectionTitle}>How Long We Store Personal Data</Text>
        <Text style={styles.policyText}>
          User data will be stored until the purpose the data was collected for has been achieved.
          {'\n\n'}
          You will be notified if your data is kept for longer than this period.
        </Text>

        <Text style={styles.sectionTitle}>How We Protect Your Personal Data</Text>
        <Text style={styles.policyText}>
          In order to protect your security, we use the strongest available browser encryption and store all of our data on servers in secure facilities. All data is only accessible to our employees. Our employees are bound by strict confidentiality agreements and a breach of this agreement would result in the employee's termination.
          {'\n\n'}
          While we take all reasonable precautions to ensure that user data is secure and that users are protected, there always remains the risk of harm. The Internet as a whole can be insecure at times and therefore we are unable to guarantee the security of user data beyond what is reasonably practical.
        </Text>

        <Text style={styles.sectionTitle}>Children</Text>
        <Text style={styles.policyText}>
          We do not knowingly collect or use personal data from children under 13 years of age. If we learn that we have collected personal data from a child under 13 years of age, the personal data will be deleted as soon as possible. If a child under 13 years of age has provided us with personal data their parent or guardian may contact our privacy officer.
        </Text>

        <Text style={styles.sectionTitle}>How to Access, Modify, Delete, or Challenge the Data Collected</Text>
        <Text style={styles.policyText}>
          If you would like to know if we have collected your personal data, how we have used your personal data, if we have disclosed your personal data and to who we disclosed your personal data, or if you would like your data to be deleted or modified in any way, please contact our privacy officer here:
          {'\n\n'}
          <Text style={styles.contactInfo}>Kevin Hurne</Text>
          <Text style={styles.contactInfo}>(843) 235-2366</Text>
        </Text>

        <Text style={styles.sectionTitle}>How to Opt-Out of Data Collection, Use or Disclosure</Text>
        <Text style={styles.policyText}>
          In addition to the method(s) described in the How to Access, Modify, Delete, or Challenge the Data Collected section, we provide the following specific opt-out methods for the forms of collection, use, or disclosure of your personal data specified below:
          {'\n\n'}
          You can opt-out of the use of your personal phone number for texting. You can opt-out by clicking "STOP" in the body of each text.
        </Text>

        <Text style={styles.sectionTitle}>Modifications</Text>
        <Text style={styles.policyText}>
          This Privacy Policy may be amended from time to time in order to maintain compliance with the law and to reflect any changes to our data collection process. When we amend this Privacy Policy we will update the "Effective Date" at the top of this Privacy Policy. We recommend that our users periodically review our Privacy Policy to ensure that they are notified of any updates. If necessary, we may notify users by email of changes to this Privacy Policy.
        </Text>

        <Text style={styles.sectionTitle}>Contact Information</Text>
        <Text style={styles.policyText}>
          If you have any questions, concerns or complaints, you can contact our privacy officer, Kevin Hurne, at:
          {'\n\n'}
          <Text style={styles.contactInfo}>(843) 235-2366</Text>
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
    marginHorizontal: Responsive.getWidth(1)
  },
  contentContainer: {
    // paddingBottom: Platform.OS === 'android' ? 100 : 40,
    paddingBottom: Responsive.getHeight(10),
  },
  sectionTitle: {
    fontSize: Responsive.getFontSize(18),
    fontFamily: FONTS.BOLD2,
    color: THEME.BLACK,
    marginTop: Responsive.getHeight(3),
    marginBottom: Responsive.getHeight(1),
    includeFontPadding: false,
  },
  subTitle: {
    fontSize: Responsive.getFontSize(16),
    fontFamily: FONTS.BOLD2,
    color: THEME.BLACK,
    includeFontPadding: false,
  },
  policyText: {
    fontSize: Responsive.getFontSize(14),
    fontFamily: FONTS.REGULAR2,
    color: THEME.BLACK,
    lineHeight: Responsive.getFontSize(20),
    marginBottom: Responsive.getHeight(2),
    includeFontPadding: false,
  },
  contactInfo: {
    fontSize: Responsive.getFontSize(14),
    fontFamily: FONTS.BOLD2,
    color: THEME.PRIMARY,
    textAlign: 'center',
    includeFontPadding: false,
  },
});
