import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import Header from '../../../components/Header';
import { SafeAreaWrapper } from '../../../components/wrapper';
import { COLORS } from '../../../constants/constants';
import { Responsive } from '../../../components/responsive';

const SkeletonSelection: React.FC = () => {
  // Animation for skeleton loading effect
  const fadeAnim = React.useRef(new Animated.Value(0.4)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0.4,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [fadeAnim]);

  return (
    <View style={styles.container}>
      <SafeAreaWrapper containerStyle={{ flex: 1 }}>
        {/* Skeleton Search Bar */}
        <Animated.View style={[styles.searchBox, { backgroundColor: COLORS.SKELETON_GRAY, opacity: fadeAnim }]} />

        {/* Skeleton Buttons */}
        <View style={styles.list}>
          {Array(5).fill(0).map((_, index) => (
            <Animated.View
              key={`skeleton-button-${index}`}
              style={[styles.button, { backgroundColor: COLORS.SKELETON_GRAY, opacity: fadeAnim }]}
            />
          ))}
        </View>
      </SafeAreaWrapper>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND.WHITE,
  },
  searchBox: {
    height: Responsive.getHeight(5),
    borderRadius: 30,
    marginTop: Responsive.getHeight(2),
    width: Responsive.getWidth(95),
    alignSelf: 'center',
  },
  title: {
    borderRadius: Responsive.moderateScale(4),
    marginVertical: Responsive.getHeight(3),
  },
  list: {
    top: 10,
    paddingHorizontal: Responsive.getWidth(3),
  },
  button: {
    height: Responsive.getHeight(5),
    borderRadius: Responsive.moderateScale(15),
    marginBottom: Responsive.getHeight(1.5),
  },
});

export default SkeletonSelection;