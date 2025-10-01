import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, Alert, Platform, Image } from 'react-native';
import { styles } from './ProdcutDetail.styles'; // Note: Typo in import, should be 'ProductDetail.styles'
import { Product } from '../../types/product';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import RNPrint from 'react-native-print';
import RNFS from 'react-native-fs';

interface ProgrammingInstructionsModalProps {
  visible: boolean;
  product: Product;
  onClose: () => void;
}

const ProgrammingInstructionsModal: React.FC<ProgrammingInstructionsModalProps> = ({
  visible,
  product,
  onClose,
}) => {
  const getDownloadPath = async () => {
    try {
      const basePath = Platform.select({
        ios: RNFS.DownloadDirectoryPath, // iOS: Points to Downloads, accessible via Files app
        android: RNFS.DownloadDirectoryPath, // Android: Should resolve to /storage/emulated/0/Download
      });

      const speedyFolderPath = `${basePath}/SpeedyAutoKey`;
      const exists = await RNFS.exists(speedyFolderPath);
      
      if (!exists) {
        await RNFS.mkdir(speedyFolderPath);
      }
      
      return speedyFolderPath;
    } catch (error) {
      console.error('Error creating directory:', error);
      Alert.alert('Error', 'Failed to create SpeedyAutoKey folder in Downloads');
      throw error;
    }
  };

  const getProgrammingInstructions = () => {
    return (
      <View>
        <Text style={styles.modalTitle}>{product.programming_type.name} Programming Instructions:</Text>
        <View>
          <Text>
            {product.programming_type.procedure}
          </Text>
          {product.programming_type.image && (
            <View style={styles.noImageContainer}>
              <Image
                source={{ uri: product.programming_type.image }}
                style={styles.productImage}
                resizeMode="contain"
              />
            </View>
          )}
          {product.programming_notes && (
            <Text>
              Note: {product.programming_notes}
            </Text>
          )}
        </View>
      </View>
    );
  };

  const generatePDF = async () => {
    try {
      const speedyFolderPath = await getDownloadPath();

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const sanitizedProductName = product.name.replace(/[^a-zA-Z0-9]/g, '_');
      const fileName = `${sanitizedProductName}_${product.programming_type.name}_${timestamp}`;

      const imageHtml = product.programming_type.image
        ? `<img src="${product.programming_type.image}" style="max-width: 100%; height: auto; margin: 20px 0; border-radius: 8px;" />`
        : '';

      const html = `
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              h1 { color: #1A3C5E; font-size: 24px; }
              .instructions { margin-top: 20px; }
              .note { color: #666; font-style: italic; margin-top: 10px; }
              .product-info { 
                background-color: #f5f5f5; 
                padding: 15px; 
                border-radius: 8px;
                margin: 20px 0;
              }
            </style>
          </head>
          <body>
            <h1>Programming Instructions for ${product.name}</h1>
            <div class="product-info">
              <p><strong>Product Name:</strong> ${product.name}</p>
              <p><strong>Programming Type:</strong> ${product.programming_type.name}</p>
              <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
            </div>
            <div class="instructions">
              <h2>${product.programming_type.name} Programming Instructions:</h2>
              <p>${product.programming_type.procedure}</p>
              ${imageHtml}
              ${product.programming_notes ? `<p class="note">Note: ${product.programming_notes}</p>` : ''}
            </div>
          </body>
        </html>
      `;

      const options = {
        html,
        fileName,
        directory: speedyFolderPath,
      };

      const file = await RNHTMLtoPDF.convert(options);
      return file.filePath;
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw error;
    }
  };

  const handlePrint = async () => {
    try {
      Alert.alert(
        'Print Options',
        'Choose an option:',
        [
          {
            text: 'Print',
            onPress: async () => {
              try {
                const filePath = await generatePDF();
                await RNPrint.print({ filePath });
                Alert.alert('Success', 'Printing started successfully');
              } catch (error) {
                Alert.alert('Error', 'Failed to print instructions');
              }
            },
          },
          {
            text: 'Cancel',
            style: 'cancel',
          },
        ],
        { cancelable: true }
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to process instructions');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={styles.modalContainer}>
        <Text style={styles.modalTitle}>Programming Instructions for {product.name}</Text>
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          {getProgrammingInstructions()}
        </ScrollView>
        <View>
          <TouchableOpacity onPress={handlePrint}>
            <Text style={styles.buttonText}>Print/Save Instructions</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.buttonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default ProgrammingInstructionsModal;