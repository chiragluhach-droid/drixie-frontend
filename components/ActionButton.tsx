
import React from 'react';
import { Dimensions, GestureResponderEvent, Image, ImageSourcePropType, StyleSheet, Text, TouchableOpacity } from 'react-native';

interface ActionButtonProps {
  icon: ImageSourcePropType;
  text: string;
  onPress: (event: GestureResponderEvent) => void;
}
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const ActionButton: React.FC<ActionButtonProps> = ({ icon, text, onPress }) => {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <Image source={icon} style={styles.icon} resizeMode="contain" />
      <Text style={styles.text}>{text}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({

  button: {
    width: screenWidth * 0.35, // Fixed width for consistent sizing
    height: screenWidth * 0.35, // Fixed height to maintain square aspect

    backgroundColor: '#0A4595', // Blue background
    borderRadius: 25,
    paddingVertical: screenHeight * 0.02,
    paddingHorizontal: screenWidth * 0.02,
    alignItems: 'center',
    justifyContent: 'center',
    //marginBottom: 15, // Space between rows
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  icon: {
    width: screenWidth * 0.1, // Fixed width for consistent sizing
    height: screenWidth * 0.1, // Fixed height to maintain square aspect
    tintColor: '#fff', // White icon
    marginHorizontal: screenWidth * 0.025,
    marginVertical: screenWidth * 0.025,
  },
  text: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff', // White text
    textAlign: 'center',
  },

});

export default ActionButton;
