import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function RequestSuccessScreen() {
  const router = useRouter();

  const handleReturn = () => {
    router.replace('/'); // Ensures no back button return
  };

  return (
    <View style={styles.container}>
      <View style={styles.circle}>
        <Text style={styles.checkmark}>✓</Text>
      </View>
      <Text style={styles.successText}>Request Submitted Successfully</Text>

      <TouchableOpacity style={styles.submitButton} onPress={handleReturn}>
        <Text style={styles.homeLink}>
          Go back to <Text style={styles.homeLinkUnderline}>Home</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#b22222',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  circle: {
    backgroundColor: '#fff',
    borderRadius: 35,
    width: 70,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkmark: {
    fontSize: 36,
    color: '#b22222',
    fontWeight: 'bold',
  },
  successText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  submitButton: {
    marginTop: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#8b0000',
    borderRadius: 8,
  },
  homeLink: {
    color: '#fff',
    fontSize: 15,
    fontStyle: 'italic',
  },
  homeLinkUnderline: {
    textDecorationLine: 'underline',
    fontStyle: 'normal',
  },
});
