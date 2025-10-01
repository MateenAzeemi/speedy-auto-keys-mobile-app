import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { FONTS, THEME } from '../../../constants/constants';
import { Responsive } from '../../../components/responsive';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmitEditing?: () => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ value, onChangeText, onSubmitEditing }) => {
  return (
    <View style={styles.container}>
      <Icon name="search" size={20} color="#666" style={styles.icon} />
      <TextInput
        style={styles.input}
        placeholder="Search by FCC ID or OEM Part#"
        placeholderTextColor="#666"
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        returnKeyType="search"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: Responsive.moderateScale(10),
    paddingHorizontal: Responsive.moderateScale(10),
    marginHorizontal: Responsive.moderateScale(16),
    marginVertical: Responsive.moderateScale(8),
  },
  icon: {
    marginRight: Responsive.getWidth(0.8),
  },
  input: {
    flex: 1,
    height: Responsive.getHeight(7),
    fontFamily: FONTS.REGULAR2,
    color: '#000',
  },
});

export default SearchBar;