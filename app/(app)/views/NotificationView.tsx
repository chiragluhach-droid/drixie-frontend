import { useRouter } from 'expo-router';
import React from 'react';
import { Dimensions, FlatList, Image, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Notification } from '@/models/NotificationModel';
import { Fonts } from '@/constants/Fonts';

interface NotificationViewProps {
  notifications: Notification[];
  onClearAll: () => void;
}

const { height: screenHeight } = Dimensions.get('window');

const iconMap = {
  confirmation: require('../../../assets/images/success-checkmark.png'),
  error: require('../../../assets/images/red-close-icon.png'),
  warning: require('../../../assets/images/warning-icon.png'),
};

const NotificationView: React.FC<NotificationViewProps> = ({ notifications, onClearAll }) => {
  const router = useRouter();

  const handleBackPress = () => {
    router.back();
  };

  const renderItem = ({ item }: { item: Notification }) => (
    <View style={styles.notificationItem}>
      <Image source={iconMap[item.type]} style={styles.icon} />
      <View style={styles.textContainer}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.message}>{item.message}</Text>
      </View>
      <Text style={styles.arrow}>&#8250;</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      
      {/* Header - Matching HelpdeskContact style */}
      <View style={[styles.header]}>
        <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
          <Image source={require('../../../assets/images/back-arrow.png')} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { fontFamily: Fonts.heading.fontFamily }]}>Notifications</Text>
        <Image source={require('../../../assets/images/logo_Colour.png')} style={styles.logo} />
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        ListFooterComponent={
          <TouchableOpacity style={styles.clearButton} onPress={onClearAll}>
            <Text style={styles.clearButtonText}>Clear All Notifications</Text>
          </TouchableOpacity>
        }
      />
    </View>
  );
};

export default NotificationView;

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
    paddingVertical: screenHeight * 0.015,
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
  list: {
    flexGrow: 0,
  },
  listContent: {
    padding: 20,
    paddingTop: 30,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomColor: '#ddd',
    borderBottomWidth: 1,
  },
  icon: {
    width: 24,
    height: 24,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontWeight: 'bold',
    color: '#b22222',
    marginBottom: 4,
  },
  message: {
    color: '#555',
  },
  arrow: {
    fontSize: 24,
    color: '#ccc',
  },
  clearButton: {
    marginTop: 24,
    backgroundColor: '#b22222',
    paddingVertical: 12,
    borderRadius: 4,
    alignItems: 'center',
  },
  clearButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
