
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Dimensions, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View, ActivityIndicator, Alert } from 'react-native';
import ActionButton from '@/components/ActionButton';
import { Fonts } from '@/constants/Fonts';
import { logger } from '@/src/shared/services';
import { queryService, categoryService } from '@/src/features';
import type { CategoryItem } from '@/src/shared/types';

// Import a single icon to be used for all categories, preserving your original UI.
import categoryIcon from '../../../assets/images/profile-avatar.png';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const findQueryIdInPayload = (payload: any): string | undefined => {
  if (!payload) return undefined;
  if (typeof payload === 'string') return payload;

  if (typeof payload === 'object') {
    const directKeys = ['queid', 'quid', 'queryid', 'queryId', 'id', 'qid', 'requestId', 'requestid'];
    for (const key of directKeys) {
      const value = payload[key];
      if (typeof value === 'string' && value.trim().length > 0) {
        return value;
      }
    }

    for (const value of Object.values(payload)) {
      if (Array.isArray(value)) {
        for (const entry of value) {
          const found = findQueryIdInPayload(entry);
          if (found) return found;
        }
      } else if (typeof value === 'object') {
        const found = findQueryIdInPayload(value);
        if (found) return found;
      }
    }
  }

  return undefined;
};

export const handleSubmit1 = async (
  description: string,
  categoryId: string,
  attachment?: { uri: string; name: string; type: string; file?: File | Blob }
) => {
  logger.info('Creating new request');
  try {
    const result = await queryService.createQuery(description, categoryId);
    
    if (result.success) {
      const responseData = (result.data as any)?.data ?? result.data;
      let queryId = findQueryIdInPayload(responseData);

      if (!queryId) {
        const fallback = await queryService.fetchAllQueries();
        const fallbackPayload = fallback.data?.data as any;
        const fallbackList = Array.isArray(fallbackPayload)
          ? fallbackPayload
          : Array.isArray(fallbackPayload?.data)
            ? fallbackPayload.data
            : [];

        if (fallback.success && fallbackList.length) {
          const sorted = [...fallbackList].sort((a, b) => {
            const aDate = new Date((a as any).createdAt || (a as any).createdat || 0).getTime();
            const bDate = new Date((b as any).createdAt || (b as any).createdat || 0).getTime();
            return bDate - aDate;
          });

          const match = sorted.find((item) => {
            const itemCategory = (item as any).categoryId || (item as any).catagoryid;
            return String(itemCategory) === String(categoryId);
          });

          queryId = findQueryIdInPayload(match) || findQueryIdInPayload(sorted[0]);
        }
      }

      if (attachment) {
        if (!queryId) {
          return { success: false, message: 'Request created, but missing query ID for attachment upload.' };
        }

        const uploadResult = await queryService.uploadAttachment(attachment, String(queryId));
        if (!uploadResult.success) {
          logger.error('Attachment upload failed');
          return { success: false, message: uploadResult.message || 'Attachment upload failed' };
        }
      }

      logger.info('Request created successfully');
      return { success: true, data: result.data, message: result.message };
    } else {
      logger.error('Failed to create request', result.message);
      return { success: false, message: result.message || 'Failed to create request' };
    }
  } catch (error: any) {
    logger.error('API Error creating request', error);
    return { success: false, message: error?.message || 'An error occurred while creating the request' };
  }
};

const NewRequestView = () => {
  const router = useRouter();

  // State to hold the categories fetched from the API
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  // State to show a loading spinner while data is being fetched
  const [isLoading, setIsLoading] = useState(true);

  // This `useEffect` hook runs once when the screen loads to fetch data
  useEffect(() => {
    const fetchCategories = async () => {
      logger.info('Fetching categories...');
      try {
        const result = await categoryService.fetchCategories();

        if (result.success && result.data?.data) {
          logger.info('Categories fetched successfully');
          setCategories(result.data.data);
        } else {
          logger.error('Failed to fetch categories', result.message);
          Alert.alert('Error', result.message || 'Failed to load categories.');
        }
      } catch (err: any) {
        logger.error('Failed to fetch categories', err);
        const errorMessage = err?.response?.data?.msg || err?.data?.msg || err?.message || 'An error occurred while fetching categories. Please try again.';
        Alert.alert('Error', errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handleCategoryPress = (categoryId: number, categoryTitle: string) => {
    router.push({
      pathname: '/requestForm/[category]',
      params: {
        categoryid: categoryId,
        category: categoryTitle,
      },
    });
  };

  // const handleCategoryPress = (category: string) => {
  //   // Navigate to the form, passing the category title
  //   router.push(`/requestForm/${category}`);
  // };

  // This function now dynamically renders the grid using the data from the 'categories' state
    const renderCategoryGrid = () => {
    const rows = [];
    for (let i = 0; i < categories.length; i += 2) {
      const rowItems = categories.slice(i, i + 2);
      rows.push(
        <View key={`row-${i}`} style={styles.categoryRow}>
          {rowItems.map((item) => (
            <View key={item._id || item.id} style={styles.categoryButtonWrapper}>
              <ActionButton
                icon={categoryIcon}      // Use your single, consistent icon
                text={item.title}       // Use the 'title' from the API response
                onPress={() => handleCategoryPress(item._id || item.id, item.title)}
              />
            </View>
          ))}
          {/* This empty view ensures the last item is aligned correctly if there's an odd number */}
          {rowItems.length === 1 && <View style={styles.categoryButtonWrapper} />}
        </View>
      );
    }
    return rows;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.titleContainer}>
        <Text style={styles.title}>New Request</Text>
      </View>

      <View style={styles.mainContent}>
        {isLoading ? (
          // Show a loading spinner in the center while the API call is in progress
          <View style={styles.centeredContent}>
            <ActivityIndicator size="large" color="#B22B2D" />
          </View>
        ) : (
          // Once loaded, show the scrollable grid of categories
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollViewContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.categoriesGrid}>
              {renderCategoryGrid()}
            </View>
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
};

// --- YOUR ORIGINAL STYLES (UNCHANGED) ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  titleContainer: {
    paddingHorizontal: screenWidth * 0.05,
    paddingVertical: screenHeight * 0.02,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f8f8',
  },
  title: {
    fontSize: screenWidth * 0.055,
    fontWeight: 'bold',
    color: '#B22B2D',
    textAlign: 'center',
    fontFamily: Fonts.heading.fontFamily,
    letterSpacing: 0.5,
  },
  mainContent: {
    flex: 1,
    backgroundColor: '#f8f8f8',
    paddingBottom: screenHeight * 0.02,
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
    paddingBottom: screenHeight * 0.03,
  },
  categoriesGrid: {
    paddingHorizontal: screenWidth * 0.05,
    paddingTop: screenHeight * 0.025,
    alignItems: 'center',
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: screenHeight * 0.02,
  },
  categoryButtonWrapper: {
    width: screenWidth * 0.35,
    height: screenWidth * 0.35,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: screenWidth * 0.025,
  },
  centeredContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }
});

export default NewRequestView;
