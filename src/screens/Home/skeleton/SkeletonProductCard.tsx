import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../../../constants/constants';
import { Responsive } from '../../../components/responsive';

const SkeletonProductCard: React.FC = () => {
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
    <View style={styles.card}>
      <View style={styles.row}>
        {/* Skeleton Image */}
        <Animated.View style={[styles.image, { backgroundColor: COLORS.SKELETON_GRAY, opacity: fadeAnim }]} />

        <View style={styles.content}>
          {/* Skeleton Title */}
          <Animated.View
            style={[styles.title, { backgroundColor: COLORS.SKELETON_GRAY, height: Responsive.moderateScale(16), opacity: fadeAnim }]}
          />
          {/* Skeleton Details */}
          <Animated.View
            style={[styles.details, { backgroundColor: COLORS.SKELETON_GRAY, height: Responsive.moderateScale(14), marginTop: Responsive.getHeight(0.3), opacity: fadeAnim }]}
          />
          {/* Skeleton SKU Lines (e.g., name, OE Part, FCC ID, UPC) */}
          <Animated.View
            style={[styles.sku, { backgroundColor: COLORS.SKELETON_GRAY, height: Responsive.moderateScale(12), marginTop: Responsive.getHeight(0.3), opacity: fadeAnim }]}
          />
          <Animated.View
            style={[styles.sku, { backgroundColor: COLORS.SKELETON_GRAY, height: Responsive.moderateScale(12), marginTop: Responsive.getHeight(0.3), opacity: fadeAnim }]}
          />
          <Animated.View
            style={[styles.sku, { backgroundColor: COLORS.SKELETON_GRAY, height: Responsive.moderateScale(12), marginTop: Responsive.getHeight(0.3), opacity: fadeAnim }]}
          />

          <View style={styles.bottomRow}>
            {/* Skeleton Price */}
            <Animated.View
              style={[styles.price, { backgroundColor: COLORS.SKELETON_GRAY, height: Responsive.moderateScale(16), width: Responsive.getWidth(20), opacity: fadeAnim }]}
            />
            {/* Skeleton Verify Button */}
            <Animated.View
              style={[styles.verifyButton, { backgroundColor: COLORS.SKELETON_GRAY, opacity: fadeAnim }]}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    top: Responsive.getHeight(0.2),
    backgroundColor: COLORS.BACKGROUND.WHITE,
    padding: Responsive.moderateScale(20),
    marginBottom: Responsive.getHeight(3.5),
    borderRadius: Responsive.moderateScale(8),
    elevation: 2,
    minHeight: Responsive.getWidth(12),
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  image: {
    width: Responsive.getWidth(22),
    height: Responsive.getWidth(22),
    borderRadius: Responsive.moderateScale(4),
    marginRight: Responsive.getWidth(2.5),
  },
  content: {
    flex: 1,
    flexShrink: 1,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Responsive.getHeight(0.5),
  },
  title: {
    borderRadius: Responsive.moderateScale(4),
    width: '80%',
  },
  details: {
    borderRadius: Responsive.moderateScale(4),
    width: '60%',
  },
  sku: {
    borderRadius: Responsive.moderateScale(4),
    width: '70%',
  },
  price: {
    borderRadius: Responsive.moderateScale(4),
  },
  verifyButton: {
    paddingVertical: Responsive.getHeight(0.6),
    paddingHorizontal: Responsive.getWidth(2.5),
    borderRadius: Responsive.moderateScale(5),
    width: Responsive.getWidth(20),
    height: Responsive.getHeight(2.2),
  },
});

export default SkeletonProductCard;