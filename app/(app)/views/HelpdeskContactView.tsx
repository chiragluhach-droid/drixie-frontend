import { useRouter } from 'expo-router';
import React from 'react';
import { Dimensions, Image, Linking, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Fonts } from '@/constants/Fonts';
const { height: screenHeight } = Dimensions.get('window');

export default function HelpdeskContactView() {
  const router = useRouter();

  const handleBackPress = () => {
    router.back();
  };

  

  const handleEmailPress = () => {
    Linking.openURL('mailto:deanstudents@mru.edu.in');
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      
      {/* Header */}
      <View style={[styles.header]}>
        <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
          <Image source={require('../../../assets/images/back-arrow.png')} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { fontFamily: Fonts.heading.fontFamily }]}>Help Desk</Text>
        <Image source={require('../../../assets/images/logo_Colour.png')} style={styles.logo} />
      </View>

      <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.contactCard}>
          <Text style={[styles.contactTitle, { fontFamily: Fonts.heading.fontFamily }]}>
            Need Assistance?
          </Text>
          
          <Text style={[styles.contactText, { fontFamily: Fonts.body.fontFamily }]}>
            If you have any query or need assistance, please contact:
          </Text>
          
          <View style={styles.contactInfo}>
            <Text style={[styles.contactLabel, { fontFamily: Fonts.bodyBold.fontFamily }]}>
              Dean Student Welfare:
            </Text>
            <Text style={[styles.contactName, { fontFamily: Fonts.heading.fontFamily }]}>
              Prof. Dr. Yogita Sharma
            </Text>
            <TouchableOpacity onPress={handleEmailPress}>
              <Text style={[styles.contactEmail, { fontFamily: Fonts.body.fontFamily }]}>
                deanstudents@mru.edu.in
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
 header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical:  screenHeight * 0.015,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    }},
  backButton: {
    padding: 8,
  },
  backIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0A4595',
  },
  logo: {
    width: 36,
    height: 36,
    resizeMode: 'contain',
  },
  contentContainer: {
    padding: 20,
    paddingTop: 30,
  },
  contactCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 25,
    borderWidth: 1,
    borderColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  contactTitle: {
    fontSize: 24,
    color: '#B22B2D',
    marginBottom: 15,
    textAlign: 'center',
  },
  contactText: {
    fontSize: 16,
    color: '#555',
    lineHeight: 24,
    marginBottom: 20,
    textAlign: 'center',
  },
  contactInfo: {
    alignItems: 'center',
    paddingTop: 10,
  },
  contactLabel: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
  contactName: {
    fontSize: 20,
    color: '#0A4595',
    marginBottom: 8,
  },
  contactEmail: {
    fontSize: 16,
    color: '#B22B2D',
    textDecorationLine: 'underline',
  },
});
