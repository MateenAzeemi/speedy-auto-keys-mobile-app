import { Dimensions, PixelRatio } from 'react-native';

const { height, width } = Dimensions.get('window');

// Based on iPhone 5s's scale
const scale = width / (width < 450 ? 320 : 450);

export const Responsive = {
  /**
   * Get height in percentage as per device total height
   * @param {number} h - height percentage
   * @returns {number} - calculated height
   */
  getHeight: (h: number): number => {
    const screenHeight = width < height ? height : width;
    return PixelRatio.roundToNearestPixel(screenHeight * (h / 100));
  },

  /**
   * Get width in percentage as per device total width
   * @param {number} w - width percentage
   * @returns {number} - calculated width
   */
  getWidth: (w: number): number => {
    const screenWidth = width < height ? width : height;
    return PixelRatio.roundToNearestPixel(screenWidth * (w / 100));
  },

  /**
   * Manage font size as per the scale of device size
   * @param {number} size - font size
   * @returns {number} - calculated font size
   */
  getFontSize: (size: number): number => {
    const newSize = size * scale;
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  },

  /**
   * Moderately scale values for UI components like padding, margin, borderRadius, etc.
   * @param {number} size - base size
   * @param {number} factor - scaling factor (default is 0.5 for slight scaling)
   * @returns {number} - scaled size
   */
  moderateScale: (size: number, factor: number = 0.5): number => {
    const newSize = size + (Responsive.getFontSize(size) - size) * factor;
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  },
};



// import { Dimensions, PixelRatio, Platform } from 'react-native';

// const { height, width } = Dimensions.get('window');

// // Base scale calculation
// const guidelineBaseWidth = 375; // iPhone X width
// const guidelineBaseHeight = 812; // iPhone X height

// const horizontalScale = width / guidelineBaseWidth;
// const verticalScale = height / guidelineBaseHeight;
// const moderateScaleFactor = (horizontalScale + verticalScale) / 2;

// export const Responsive = {
//   /**
//    * Get height in percentage as per device total height
//    * @param {number} h - height percentage
//    * @returns {number} - calculated height
//    */
//   getHeight: (h: number): number => {
//     return PixelRatio.roundToNearestPixel(height * (h / 100));
//   },

//   /**
//    * Get width in percentage as per device total width
//    * @param {number} w - width percentage
//    * @returns {number} - calculated width
//    */
//   getWidth: (w: number): number => {
//     return PixelRatio.roundToNearestPixel(width * (w / 100));
//   },

//   /**
//    * Scale font size based on screen width
//    * @param {number} size - font size
//    * @returns {number} - scaled font size
//    */
//   getFontSize: (size: number): number => {
//     return Math.round(PixelRatio.roundToNearestPixel(size * moderateScaleFactor));
//   },

//   /**
//    * Moderately scale values for UI components like padding, margin, borderRadius, etc.
//    * @param {number} size - base size
//    * @param {number} factor - scaling factor (default is 0.5)
//    * @returns {number} - scaled size
//    */
//   moderateScale: (size: number, factor: number = 0.5): number => {
//     return Math.round(PixelRatio.roundToNearestPixel(size + (size * (moderateScaleFactor - 1) * factor)));
//   },

//   /**
//    * Maintain aspect ratio for images and other elements
//    * @param {number} originalWidth - original width
//    * @param {number} originalHeight - original height
//    * @returns {number} - calculated height to maintain aspect ratio
//    */
//   getAspectRatio: (originalWidth: number, originalHeight: number): number => {
//     return (originalHeight / originalWidth) * width;
//   },

//   /**
//    * Dynamic padding adjustment based on screen size
//    * @param {number} padding - base padding size
//    * @returns {number} - adjusted padding size
//    */
//   getDynamicPadding: (padding: number): number => {
//     return Math.round(padding * moderateScaleFactor);
//   },

//   /**
//    * Dynamic margin adjustment based on screen size
//    * @param {number} margin - base margin size
//    * @returns {number} - adjusted margin size
//    */
//   getDynamicMargin: (margin: number): number => {
//     return Math.round(margin * moderateScaleFactor);
//   },

//   /**
//    * Check if the device is small (width < 360)
//    * @returns {boolean} - true if the device is small
//    */
//   isSmallDevice: (): boolean => {
//     return width < 360;
//   },

//   /**
//    * Check if the device is large (width > 768)
//    * @returns {boolean} - true if the device is large
//    */
//   isLargeDevice: (): boolean => {
//     return width > 768;
//   },

//   /**
//    * Check if the device is iOS
//    * @returns {boolean} - true if the device is running iOS
//    */
//   isIOS: (): boolean => {
//     return Platform.OS === 'ios';
//   },

//   /**
//    * Check if the device is Android
//    * @returns {boolean} - true if the device is running Android
//    */
//   isAndroid: (): boolean => {
//     return Platform.OS === 'android';
//   },
// };