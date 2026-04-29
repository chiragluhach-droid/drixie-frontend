import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, StatusBar, ScrollView, TouchableOpacity, Linking, Image, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { queryService, categoryService } from '@/src/features';
import { logger } from '@/src/shared/services';
import { useAuth } from '@/contexts/AuthContext';
import { Fonts } from '@/constants/Fonts';
import type { FetchTrackResponse } from '@/src/shared/types';
import AttachmentPreviewModal from '@/components/AttachmentPreviewModal';

export default function TrackRequestDetailsScreen() {
  const router = useRouter(); 
  const { quid } = useLocalSearchParams<{ quid: string }>();
  const { user } = useAuth();
  type AttachmentType = string | { id: string; [key: string]: any };
  type TrackingDataType = Omit<FetchTrackResponse['data'], 'attachments'> & {
    attachments?: AttachmentType[];
  };
  const [trackingData, setTrackingData] = useState<TrackingDataType | null>(null);
  const [queryMeta, setQueryMeta] = useState<{
    categoryName?: string;
    description?: string;
    queryNo?: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attachmentLoadingId, setAttachmentLoadingId] = useState<string | null>(null);
  
  // Preview Modal State
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewFileType, setPreviewFileType] = useState<string | null>(null);
  const [previewFileName, setPreviewFileName] = useState<string>('Attachment');

  useEffect(() => {
    const fetchTrackingDetails = async () => {
      if (!quid) {
        setError('No query ID provided');
        setIsLoading(false);
        return;
      }

      try {
        logger.info('Fetching tracking details');
        const result = await queryService.fetchTrack(quid);
        
        if (result.success && result.data?.data) {
          logger.info('Tracking details fetched successfully');
          setTrackingData(result.data.data);
        } else {
          logger.error('Failed to fetch tracking details', { message: result.message });
          setError(result.message || 'Failed to fetch tracking details');
        }
      } catch (err) {
        logger.error('Error fetching tracking details', err);
        setError('An error occurred while fetching tracking details');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTrackingDetails();
  }, [quid]);

  useEffect(() => {
    const fetchQueryMeta = async () => {
      if (!quid) return;

      try {
        const [queriesResult, categoriesResult] = await Promise.all([
          queryService.fetchAllQueries(),
          categoryService.fetchCategories(),
        ]);

        let categoryMap: Record<string, string> = {};
        if (categoriesResult.success && categoriesResult.data?.data) {
          categoriesResult.data.data.forEach((cat: any) => {
            const key = String(cat.id || cat.catagoryid || cat.categoryId || '');
            const name = cat.title || cat.name || cat.catagoryname || '';
            if (key && name) {
              categoryMap[key] = name;
            }
          });
        }

        if (queriesResult.success && queriesResult.data?.data) {
          const payload = queriesResult.data.data as any;
          const list = Array.isArray(payload)
            ? payload
            : Array.isArray(payload?.data)
              ? payload.data
              : payload?.querys || payload?.queries || [];

          const normalized = list.map((item: any) => ({
            id: item.id || item.queryid || item.queid,
            descrip: item.descrip || item.description || '',
            categoryId: item.categoryId || item.catagoryid || '',
            queryno: item.queryno,
          }));

          const match = normalized.find((q: any) => q.id === quid || q.queryno === quid);
          if (match) {
            setQueryMeta({
              categoryName: categoryMap[String(match.categoryId)] || undefined,
              description: match.descrip || undefined,
              queryNo: match.queryno || undefined,
            });
          }
        }
      } catch (err) {
        logger.error('Failed to fetch query meta', err);
      }
    };

    fetchQueryMeta();
  }, [quid]);

  const getTeacherName = (tid: string): string => {
    const teacher = trackingData?.teachers.find(t => t.tchid === tid);
    return teacher?.tchnam || 'Unknown';
  };

  const handleAttachmentPress = async (attachmentId: string, attachmentIndex: number) => {
    if (!quid) {
      Alert.alert('Error', 'Missing query ID.');
      return;
    }

    // Try both the string id, numeric index+1, and all values in attachments[]
    // Try all possible forms: string, number, and id property if object
    const tryAtids = [];
    if (/^\d+$/.test(attachmentId)) tryAtids.push(attachmentId);
    tryAtids.push(String(attachmentIndex + 1));
      if (trackingData?.attachments) {
        for (const att of trackingData.attachments) {
          if (!tryAtids.includes(att)) tryAtids.push(att);
          if (att && typeof att === 'object' && 'id' in att && att.id && !tryAtids.includes(att.id)) {
            tryAtids.push(att.id);
          }
        }
    }

    // Note: We don't use cached URL immediately anymore because we need file type info
    // which might not be cached if we only cached the URL string.
    // If we want to optimize, we should cache the whole object {url, type}.
    
    let lastError = null;
    for (const atid of tryAtids) {
      try {
        setAttachmentLoadingId(attachmentId);
        logger.info('Trying fetchAttachmentSign');
        const atidStr = typeof atid === 'string' ? atid : (atid && typeof atid === 'object' && 'id' in atid ? String(atid.id) : String(atid));
        const result = await queryService.fetchAttachmentSign(atidStr, quid);
        if (result.success && result.data) {
          const data = result.data as any;
          const url = data?.previewUrl || data?.url || data?.signedUrl;
          // Look for file type in response as per user requirement
          const fileType = data?.filetype || data?.fileType || data?.mimeType || data?.type;
          
          if (url) {
            setAttachmentLoadingId(null);
            
            // Determine if we can preview
            const lowerUrl = url.toLowerCase();
            const lowerType = fileType?.toLowerCase() || '';
            
            const isImage = lowerType.startsWith('image/') || 
              ['.jpg', '.jpeg', '.png', '.gif', '.webp'].some(ext => lowerUrl.includes(ext));
            
            const isPdf = lowerType === 'application/pdf' || 
              lowerType === 'pdf' || 
              lowerUrl.includes('.pdf');

            if (isImage || isPdf) {
              setPreviewUrl(url);
              setPreviewFileType(fileType || (isPdf ? 'application/pdf' : 'image/jpeg'));
              setPreviewFileName(`Attachment ${attachmentIndex + 1}`);
              setPreviewVisible(true);
            } else {
              // For all other files (DOC, etc.), download directly using WebBrowser for better compatibility
              try {
                await WebBrowser.openBrowserAsync(url);
              } catch {
                Linking.openURL(url);
              }
            }
            return;
          }
        }
        lastError = result.message || 'Unable to open attachment.';
      } catch (err) {
        logger.error('Failed to fetch attachment URL', err);
        lastError = 'Unable to open attachment. Please try again.';
      }
    }
    setAttachmentLoadingId(null);
    Alert.alert('Error', lastError || 'Unable to open attachment.');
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
      default: return normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1);
    }
  };

  const getStatusColor = (status: string): string => {
    const normalizedStatus = status?.toLowerCase() || 'pending';
    switch (normalizedStatus) {
      case 'pending': return '#F39C12';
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

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#B22B2D" barStyle="light-content" />

      <View style={styles.topRedBar} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={28} color="#0A4595" />
        </TouchableOpacity>
        <Image source={require('../../../assets/images/logo_Colour.png')} style={styles.logoImage} />
      </View>

      <View style={styles.blueLine} />

      <View style={styles.titleContainer}>
        <Text style={styles.headerTitle}>Request Details</Text>
      </View>

      <View style={styles.blueLine} />

      <ScrollView contentContainerStyle={styles.content}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#B22B2D" />
            <Text style={styles.loadingText}>Loading details...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={64} color="#B22B2D" />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => router.back()}>
              <Text style={styles.retryButtonText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        ) : trackingData ? (
          <View style={styles.detailsCard}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryBlock}>
                <Text style={styles.summaryLabel}>Request ID</Text>
                <Text style={styles.summaryValue} numberOfLines={1} ellipsizeMode="tail">
                  {queryMeta?.queryNo || quid}
                </Text>
              </View>
            </View>

            <View style={styles.metaGrid}>
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Student Name</Text>
                <Text style={styles.metaValue}>{user?.name || 'N/A'}</Text>
              </View>
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Student ID</Text>
                <Text style={styles.metaValue}>{user?.studentId || 'N/A'}</Text>
              </View>
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Category</Text>
                <Text style={styles.metaValue}>{queryMeta?.categoryName || 'Not available'}</Text>
              </View>
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Description</Text>
                <Text style={styles.metaValue}>{queryMeta?.description || 'Not available'}</Text>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Tracking History</Text>
              {trackingData.records && trackingData.records.length > 0 ? (
                trackingData.records.map((record) => (
                  <View key={record.frtid} style={styles.timelineRow}>
                    <View style={[styles.timelineDot, { backgroundColor: getStatusColor(record.status) }]} />
                    <View style={styles.timelineContent}>
                      <Text style={styles.timelineTitle}>{formatStatus(record.status)}</Text>
                      <Text style={styles.timelineSubtitle}>Handled by {getTeacherName(record.tid)}</Text>
                    </View>
                  </View>
                ))
              ) : (
                <Text style={styles.emptySectionText}>No tracking records available</Text>
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Attachments</Text>
              {trackingData.attachments && trackingData.attachments.length > 0 ? (
                trackingData.attachments.map((attachmentId, index) => {
                  const attachmentKey =
                    typeof attachmentId === 'string'
                      ? attachmentId
                      : (attachmentId && typeof attachmentId === 'object' && 'id' in attachmentId)
                        ? String(attachmentId.id)
                        : String(index + 1);
                  return (
                    <TouchableOpacity
                      key={attachmentKey}
                      style={styles.attachmentChip}
                      onPress={() => handleAttachmentPress(attachmentKey, index)}
                    >
                      <Ionicons name="attach-outline" size={14} color="#0A4595" />
                      <Text style={styles.attachmentText}>
                        {attachmentLoadingId === attachmentKey ? 'Opening...' : `Attachment ${index + 1}`}
                      </Text>
                    </TouchableOpacity>
                  );
                })
              ) : (
                <Text style={styles.emptySectionText}>No attachments</Text>
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Involved Faculty</Text>
              {trackingData.teachers && trackingData.teachers.length > 0 ? (
                trackingData.teachers.map((teacher) => (
                  <View key={teacher.tchid} style={styles.facultyRow}>
                    <Ionicons name="person-circle-outline" size={16} color="#0A4595" />
                    <Text style={styles.facultyName}>{teacher.tchnam}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.emptySectionText}>No faculty assigned</Text>
              )}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <AttachmentPreviewModal
        visible={previewVisible}
        onClose={() => setPreviewVisible(false)}
        url={previewUrl}
        fileType={previewFileType}
        fileName={previewFileName}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  topRedBar: {
    height: 25,
    backgroundColor: '#B22B2D',
  },

  header: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 12,
  },

  logoImage: {
    width: 35,
    height: 35,
    resizeMode: 'contain',
  },

  blueLine: {
    height: 2,
    backgroundColor: '#0A4595',
  },

  titleContainer: {
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#fff',
  },

  headerTitle: {
    color: '#B22B2D',
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: Fonts.heading.fontFamily,
  },

  content: { padding: 15 },

  detailsCard: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 15,
    backgroundColor: '#fff',
    marginTop: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryBlock: {
    flex: 1,
    marginRight: 10,
  },
  summaryLabel: {
    color: '#666',
    fontSize: 12,
    marginBottom: 4,
    fontFamily: Fonts.body.fontFamily,
  },
  summaryValue: {
    color: '#0A4595',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: Fonts.heading.fontFamily,
  },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: Fonts.body.fontFamily,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  metaItem: {
    minWidth: '46%',
  },
  metaLabel: {
    color: '#666',
    fontSize: 12,
    marginBottom: 2,
    fontFamily: Fonts.body.fontFamily,
  },
  metaValue: {
    color: '#222',
    fontSize: 14,
    fontFamily: Fonts.body.fontFamily,
  },
  section: {
    marginTop: 12,
  },
  sectionTitle: {
    marginBottom: 10,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0A4595',
    fontFamily: Fonts.heading.fontFamily,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  timelineContent: {
    flex: 1,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#222',
    fontFamily: Fonts.body.fontFamily,
  },
  timelineSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
    fontFamily: Fonts.body.fontFamily,
  },
  attachmentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D6E0F0',
    backgroundColor: '#F7FAFF',
    marginBottom: 8,
    gap: 6,
  },
  attachmentText: {
    color: '#0A4595',
    fontSize: 13,
    fontFamily: Fonts.body.fontFamily,
  },
  facultyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  facultyName: {
    color: '#222',
    fontSize: 14,
    fontFamily: Fonts.body.fontFamily,
  },
  emptySectionText: {
    color: '#888',
    fontSize: 13,
    fontFamily: Fonts.body.fontFamily,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 16,
    fontFamily: Fonts.body.fontFamily,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  errorText: {
    marginTop: 20,
    color: '#B22B2D',
    fontSize: 16,
    textAlign: 'center',
    fontFamily: Fonts.body.fontFamily,
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#B22B2D',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: Fonts.heading.fontFamily,
  },
  trackingItem: {
    marginBottom: 10,
    paddingLeft: 10,
  },
});
