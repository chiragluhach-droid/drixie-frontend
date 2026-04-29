import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import CustomTabBar from '@/components/CustomTabBar';
import DashboardHeader from '@/components/DashboardHeader';
import { Fonts } from '@/constants/Fonts';
import { logger } from '@/src/shared/services';
import { queryService, categoryService } from '@/src/features';
import type { Query } from '@/src/shared/types';
import { useAuth } from '@/contexts/AuthContext';

export default function TrackRequestsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [queries, setQueries] = useState<Query[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [categoryMap, setCategoryMap] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchData = async () => {
      // Fetch categories first
      try {
        const categoriesResult = await categoryService.fetchCategories();
        if (categoriesResult.success && categoriesResult.data?.data) {
          const categories = categoriesResult.data.data;
          const map: Record<string, string> = {};
          categories.forEach((cat: any) => {
            map[cat.id || cat.catagoryid] = cat.name || cat.catagoryname || cat.title;
          });
          setCategoryMap(map);
          logger.info('Categories mapped');
        }
      } catch (error) {
        logger.error('Error fetching categories', error);
      }

      // Fetch queries
      await fetchQueries();
    };

    fetchData();
  }, []);

  const fetchQueries = async () => {
    try {
      logger.info('Fetching all queries');
      const result = await queryService.fetchAllQueries();
      
      if (result.success && result.data?.data) {
        const payload = result.data.data as any;
        let queryList: Query[] = [];

        if (Array.isArray(payload)) {
          queryList = payload;
        } else if (Array.isArray(payload?.data)) {
          queryList = payload.data;
        } else if (typeof payload === 'object') {
          queryList = payload.querys || payload.queries || [];
        }

        const normalized = queryList.map((item) => ({
          id: (item as any).id || (item as any).queryid || (item as any).queid,
          descrip: (item as any).descrip || (item as any).description || '',
          categoryId: (item as any).categoryId || (item as any).catagoryid || '',
          queryno: (item as any).queryno,
          status: (item as any).status || 'pending',
          createdAt: (item as any).createdAt || (item as any).createdat || new Date().toISOString(),
          updatedAt: (item as any).updatedAt || (item as any).updatedat || (item as any).createdAt || new Date().toISOString(),
        }));

        logger.info('Queries fetched successfully');
        setQueries(normalized);
      } else {
        logger.error('Failed to fetch queries', result.message);
        setQueries([]);
      }
    } catch (error) {
      logger.error('Error fetching queries', error);
      setQueries([]);
    } finally {
      setIsLoading(false);
    }
  };

  const onNotificationPress = () => {
    router.push('/screens/NotificationScreen');
  };

  const getStatusStep = (status: string): number => {
    const normalizedStatus = status?.toLowerCase() || 'pending';
    switch (normalizedStatus) {
      case 'pending': return 0;
      case 'in-progress': 
      case 'in progress':
      case 'processing': return 1;
      case 'approved': return 2;
      case 'resolved': 
      case 'completed':
      case 'closed': return 3;
      default: return 0;
    }
  };

  const formatStatus = (status: string): string => {
    const normalizedStatus = status?.toLowerCase() || 'pending';
    switch (normalizedStatus) {
      case 'pending': return 'Pending';
      case 'in-progress': 
      case 'in progress':
      case 'processing': return 'In Progress';
      case 'approved': return 'Approved';
      case 'resolved': return 'Resolved';
      case 'completed': return 'Completed';
      case 'closed': return 'Closed';
      default: return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  const getStatusColor = (status: string): string => {
    const normalizedStatus = status?.toLowerCase() || 'pending';
    switch (normalizedStatus) {
      case 'pending': return '#FFA500';
      case 'in-progress':
      case 'in progress':
      case 'processing': return '#0A4595';
      case 'approved': return '#4CAF50';
      case 'resolved':
      case 'completed':
      case 'closed': return '#317035';
      default: return '#666';
    }
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#B22B2D" barStyle="light-content" />

      {/* Dashboard Header */}
      <DashboardHeader username={user?.name || 'User'} onSidebarPress={() => {}} onNotificationPress={onNotificationPress} />

      {/* Title below header */}
      <Text style={styles.pageTitle}>Track Requests</Text>

      {/* Scrollable Content */}
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 90 }]}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#B22B2D" />
            <Text style={styles.loadingText}>Loading requests...</Text>
          </View>
        ) : queries.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No requests found</Text>
            <Text style={styles.emptySubtext}>Create a new request to get started</Text>
          </View>
        ) : (
          queries.map((query, index) => {
            const steps = ['Request Issued', 'Approved by HOD', 'Approved by Dean', 'Issue Resolved'];
            const currentStep = getStatusStep(query.status);
            const createdDate = formatDate(query.createdAt);
            const updatedDate = formatDate(query.updatedAt);
            
            return (
              <View key={query.id} style={styles.card}>
                {/* Header Row with Request ID and Status Badge */}
                <View style={styles.cardHeader}>
                  <Text style={styles.requestId}>
                    {query.queryno || `REQ-${query.id?.substring(0, 8).toUpperCase()}`}
                  </Text>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(query.status) }]}>
                    <Text style={styles.statusText}>{formatStatus(query.status)}</Text>
                  </View>
                </View>

                {/* Date Information */}
                <View style={styles.dateRow}>
                  <View style={styles.dateItem}>
                    <Ionicons name="calendar-outline" size={14} color="#666" />
                    <Text style={styles.dateLabel}>  Created: </Text>
                    <Text style={styles.dateValue}>{createdDate}</Text>
                  </View>
                  {query.updatedAt !== query.createdAt && (
                    <View style={styles.dateItem}>
                      <Ionicons name="time-outline" size={14} color="#666" />
                      <Text style={styles.dateLabel}>  Updated: </Text>
                      <Text style={styles.dateValue}>{updatedDate}</Text>
                    </View>
                  )}
                </View>

                {/* Category */}
                {query.categoryId && categoryMap[query.categoryId] && (
                  <View style={styles.infoRow}>
                    <Ionicons name="folder-outline" size={16} color="#0A4595" />
                    <Text style={styles.category}>
                      {categoryMap[query.categoryId]}
                    </Text>
                  </View>
                )}

                {/* Description */}
                {query.descrip && (
                  <View style={styles.descriptionContainer}>
                    <Text style={styles.descriptionLabel}>Description</Text>
                    <Text style={styles.description} numberOfLines={2}>
                      {query.descrip}
                    </Text>
                  </View>
                )}

                {/* Progress Bar */}
                <View style={styles.progressWrapper}>
                  <View style={styles.baseLine} />
                  <View
                    style={[
                      styles.activeLine,
                      { width: `${(currentStep / (steps.length - 1)) * 100}%` },
                    ]}
                  />
                  <View style={styles.progressContainer}>
                    {steps.map((step, i) => (
                      <View key={i} style={styles.stepWrapper}>
                        <View
                          style={[
                            styles.circle,
                            i <= currentStep ? styles.circleActive : styles.circleInactive,
                          ]}
                        />
                        <Text style={styles.stepLabel}>{step}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                {/* Buttons */}
                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={[styles.button, { backgroundColor: '#0A4595' }]}
                    onPress={() => router.push({
                      pathname: '/screens/Details',
                      params: { quid: query.id }
                    })}
                  >
                    <Text style={styles.buttonText}>Details</Text>
                    <Ionicons name="chevron-forward" size={16} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.button, { backgroundColor: '#B22B2D' }]}
                    onPress={() => router.push('/screens/HelpdeskContactScreen')}
                  >
                    <Text style={styles.buttonText}>Helpdesk</Text>
                    <Ionicons name="chevron-forward" size={16} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Custom Tab Bar */}
      <CustomTabBar/>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  pageTitle: {
    color: '#B22B2D',
    fontSize: 20,
    fontWeight: 'bold',
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginTop: 10,
   textAlign: 'center',
   fontFamily: Fonts.heading.fontFamily,
  },

  navBar: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  navTitle: {
    color: '#B22B2D',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    flex: 1,
  },
  rightIcons: { flexDirection: 'row', alignItems: 'center' },

  menuIcon: { width: 24, height: 24 },
  profileImageNav: { width: 28, height: 28, borderRadius: 14, marginHorizontal: 8 },
  bellIcon: { width: 24, height: 24, marginHorizontal: 8 },
  logoImage: { width: 28, height: 28, marginLeft: 8 },

  content: { padding: 10 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ccc',
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  requestId: { 
    fontWeight: 'bold', 
    color: '#0A4595', 
    fontSize: 16,
    fontFamily: Fonts.heading.fontFamily,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: Fonts.body.fontFamily,
  },
  link: { 
    textDecorationLine: 'underline',
    fontFamily: Fonts.body.fontFamily,
  },
  date: { 
    color: '#666', 
    marginBottom: 5,
    fontFamily: Fonts.body.fontFamily,
  },
  dateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 8,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateValue: {
    color: '#666',
    fontSize: 12,
    fontFamily: Fonts.body.fontFamily,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  category: {
    color: '#0A4595',
    fontSize: 14,
    fontFamily: Fonts.body.fontFamily,
  },
  descriptionContainer: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  descriptionLabel: {
    color: '#444',
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: Fonts.body.fontFamily,
  },
  description: {
    flex: 1,
    color: '#444',
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
    fontFamily: Fonts.body.fontFamily,
  },

  progressWrapper: { marginVertical: 20, position: 'relative' },
  baseLine: { position: 'absolute', height: 2, backgroundColor: '#ccc', top: 10, left: 20, right: 20 },
  activeLine: { position: 'absolute', height: 2, backgroundColor: '#317035', top: 10, left: 20 },
  progressContainer: { flexDirection: 'row', justifyContent: 'space-between' },
  stepWrapper: { alignItems: 'center', flex: 1 },
  circle: { width: 18, height: 18, borderRadius: 9, marginBottom: 6, zIndex: 2 },
  circleActive: { backgroundColor: '#317035' },
  circleInactive: { backgroundColor: '#ccc' },
  stepLabel: { 
    fontSize: 10, 
    textAlign: 'center',
    fontFamily: Fonts.body.fontFamily,
  },
  dateLabel: { 
    fontSize: 12, 
    color: '#888', 
    textAlign: 'center',
    fontFamily: Fonts.body.fontFamily,
  },

  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 6,
    width: '45%',
    justifyContent: 'center',
  },
  buttonText: { 
    color: '#fff', 
    fontWeight: 'bold', 
    marginRight: 5,
    fontFamily: Fonts.body.fontFamily,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 16,
    fontFamily: Fonts.body.fontFamily,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    marginTop: 20,
    color: '#666',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: Fonts.heading.fontFamily,
  },
  emptySubtext: {
    marginTop: 8,
    color: '#999',
    fontSize: 14,
    fontFamily: Fonts.body.fontFamily,
  },
  status: {
    color: '#666',
    fontSize: 14,
    marginBottom: 5,
    fontFamily: Fonts.body.fontFamily,
  },
});
