import { useRouter } from 'expo-router';
import React from 'react';
import { Dimensions, Image, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fonts } from '@/constants/Fonts';
import { communityGroups } from '@/models/CommunityModel';
const { width: screenWidth } = Dimensions.get('window');

export default function CommunityScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const handleBackPress = () => {
    router.replace('/(app)/(tabs)');
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
          <Image source={require('../../../assets/images/back-arrow.png')} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Community</Text>
        <Image source={require('../../../assets/images/logo_Colour.png')} style={styles.logo} />
      </View>

      {/* Scrollable Content */}
      <ScrollView contentContainerStyle={{ padding: 10 }}>
        {communityGroups.map((group) => (
          <View key={group.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Image source={group.profileImage} style={styles.cardProfileImage} />
              <Text style={styles.cardTitle}>{group.title}</Text>
            </View>
            <Text style={styles.description}>{group.description}</Text>
            <Text style={styles.meta}>
              <Text style={styles.bold}>Current Members: </Text>
              <Text style={styles.redText}>{group.members}</Text>
            </Text>
            <Text style={styles.meta}>
              <Text style={styles.bold}>Openings: </Text>
              <Text style={styles.redText}>{group.openings}</Text>
            </Text>

            <TouchableOpacity style={styles.joinButton}>
              <Text style={styles.joinText}>Join</Text>
              <Image source={require('../../../assets/images/plus.png')} style={{ width: 16, height: 16, tintColor: '#fff' }} />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      {/* Floating + Button */}
      <TouchableOpacity style={styles.floatingButton}>
        <Image source={require('../../../assets/images/plus.png')} style={{ width: 30, height: 30, tintColor: '#fff' }} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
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
    fontFamily: "Montsrat-Bold",
    color: '#0A4595',
  },
  logo: {
    width: screenWidth * 0.045,
    height: screenWidth * 0.045,
    resizeMode: 'contain',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  communityTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#B22B2D',
    marginRight: 10,
  },
  redArrow: {
    marginLeft: 5,
  },
  logoRight: {
    width: 50,
    height: 50,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ccc',
    elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  cardProfileImage: { width: 32, height: 32, borderRadius: 16, marginRight: 10 },
  cardTitle: { fontSize: 14, fontFamily: Fonts.bodyBold.fontFamily, color: '#B22B2D', flex: 1 },
  description: { color: '#555', fontSize: 13, marginBottom: 8, fontFamily: Fonts.body.fontFamily },
  meta: { fontSize: 13, marginBottom: 4, fontFamily: Fonts.body.fontFamily },
  bold: { fontFamily: Fonts.bodyBold.fontFamily },
  redText: { color: '#B22B2D', fontFamily: Fonts.bodyBold.fontFamily },
  joinButton: {
    backgroundColor: '#B22B2D',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  joinText: { color: '#fff', fontFamily: Fonts.bodyBold.fontFamily, marginRight: 5 },
  floatingButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#B22B2D',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
});
