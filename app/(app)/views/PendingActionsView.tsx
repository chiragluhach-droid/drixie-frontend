import { useRouter } from 'expo-router';
import React from 'react';
import { Dimensions, Image, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { PendingAction } from '@/models/PendingActionsModel';
import { Fonts } from '@/constants/Fonts';

const { height: screenHeight } = Dimensions.get('window');

interface PendingActionsViewProps {
  actions: PendingAction[];
  onActionPress?: (action: PendingAction) => void;
}

export default function PendingActionsView({ actions, onActionPress }: PendingActionsViewProps) {
  const router = useRouter();

  const handleBackPress = () => {
    router.back();
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#B22B2D';
      case 'medium': return '#FF8C00';
      case 'low': return '#28A745';
      default: return '#6c757d';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'overdue': return '#B22B2D';
      case 'pending': return '#0A4595';
      case 'in-progress': return '#FF8C00';
      default: return '#6c757d';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'approval': return require('../../../assets/images/success-checkmark.png');
      case 'review': return require('../../../assets/images/warning-icon.png');
      case 'submission': return require('../../../assets/images/plus.png');
      case 'verification': return require('../../../assets/images/request-status-icon.png');
      default: return require('../../../assets/images/notification-icon.png');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      
      {/* Header - Same as Helpdesk */}
      <View style={[styles.header]}>
        <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
          <Image source={require('../../../assets/images/back-arrow.png')} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { fontFamily: Fonts.heading.fontFamily }]}>Pending Actions</Text>
        <Image source={require('../../../assets/images/logo_Colour.png')} style={styles.logo} />
      </View>

      <ScrollView contentContainerStyle={styles.contentContainer}>
        {/* Summary Cards */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryNumber, { fontFamily: Fonts.heading.fontFamily }]}>{actions.length}</Text>
            <Text style={[styles.summaryLabel, { fontFamily: Fonts.body.fontFamily }]}>Total Actions</Text>
          </View>
          <View style={[styles.summaryCard, { borderColor: '#B22B2D' }]}>
            <Text style={[styles.summaryNumber, { color: '#B22B2D', fontFamily: Fonts.heading.fontFamily }]}>
              {actions.filter(a => a.status === 'overdue').length}
            </Text>
            <Text style={[styles.summaryLabel, { fontFamily: Fonts.body.fontFamily }]}>Overdue</Text>
          </View>
        </View>

        {/* Actions List */}
        <View style={styles.actionsContainer}>
          <Text style={[styles.sectionTitle, { fontFamily: Fonts.heading.fontFamily }]}>Your Action Items</Text>
          
          {actions.map((action) => (
            <TouchableOpacity 
              key={action.id} 
              style={styles.actionCard}
              onPress={() => onActionPress?.(action)}
            >
              <View style={styles.actionHeader}>
                <Image source={getTypeIcon(action.type)} style={styles.actionIcon} />
                <View style={styles.actionInfo}>
                  <Text style={[styles.actionTitle, { fontFamily: Fonts.heading.fontFamily }]}>
                    {action.title}
                  </Text>
                  <Text style={[styles.actionAssigned, { fontFamily: Fonts.body.fontFamily }]}>
                    Assigned by: {action.assignedBy}
                  </Text>
                </View>
                <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(action.priority) + '20' }]}>
                  <Text style={[styles.priorityText, { color: getPriorityColor(action.priority), fontFamily: Fonts.bodyBold.fontFamily }]}>
                    {action.priority.toUpperCase()}
                  </Text>
                </View>
              </View>
              
              <Text style={[styles.actionDescription, { fontFamily: Fonts.body.fontFamily }]}>
                {action.description}
              </Text>
              
              <View style={styles.actionFooter}>
                <Text style={[styles.dueDate, { fontFamily: Fonts.body.fontFamily }]}>
                  Due: {new Date(action.dueDate).toLocaleDateString()}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(action.status) + '20' }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(action.status), fontFamily: Fonts.bodyBold.fontFamily }]}>
                    {action.status.replace('-', ' ').toUpperCase()}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Empty State */}
        {actions.length === 0 && (
          <View style={styles.emptyState}>
            <Image source={require('../../../assets/images/success-checkmark.png')} style={styles.emptyIcon} />
            <Text style={[styles.emptyTitle, { fontFamily: Fonts.heading.fontFamily }]}>No Pending Actions</Text>
            <Text style={[styles.emptyDescription, { fontFamily: Fonts.body.fontFamily }]}>
              Great job! You have no pending actions at this time.
            </Text>
          </View>
        )}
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
    paddingTop: 10,
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: '#0A4595',
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 32,
    color: '#0A4595',
    marginBottom: 5,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  actionsContainer: {
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 22,
    color: '#0A4595',
    marginBottom: 15,
  },
  actionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  actionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  actionIcon: {
    width: 24,
    height: 24,
    marginRight: 10,
    marginTop: 2,
  },
  actionInfo: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 18,
    color: '#0A4595',
    marginBottom: 2,
  },
  actionAssigned: {
    fontSize: 14,
    color: '#666',
  },
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: 12,
  },
  actionDescription: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    marginBottom: 15,
  },
  actionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dueDate: {
    fontSize: 14,
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    marginBottom: 20,
    opacity: 0.5,
  },
  emptyTitle: {
    fontSize: 24,
    color: '#0A4595',
    marginBottom: 10,
  },
  emptyDescription: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
