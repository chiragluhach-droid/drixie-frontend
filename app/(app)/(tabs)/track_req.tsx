import React from 'react';
import { View, StyleSheet } from 'react-native';
import TrackRequestsScreen from '../screens/track_req';

export default function TrackReqTab() {
  return (
    <View style={styles.container}>
      <TrackRequestsScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
