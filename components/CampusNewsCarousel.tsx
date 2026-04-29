// app/components/CampusNewsCarousel.js (or CampusNewsCarousel.tsx)
// This is a 'View' component for the auto-moving news carousel.

import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions, // Text is still needed for the 'No news available' message
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent, // Make sure Image is imported from 'react-native'
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { logger } from '@/src/shared/services';

const { width: screenWidth } = Dimensions.get('window');

// Constants to reduce redundancy
const CAROUSEL_HEIGHT = 350;
const HORIZONTAL_MARGIN = 20;
const BORDER_RADIUS = 12;

/**
 * @typedef {object} NewsItem
 * @property {string} id
 * @property {string} text // This prop will no longer be used for rendering text
 * @property {ImageSourcePropType} imageUrl - Corrected type: now expects a direct image source (number or require result)
 * @property {string} buttonText // This prop will no longer be used for rendering a button
 * @property {string} link // This prop will no longer be used for rendering a button
 */

/**
 * Props for the CampusNewsCarousel component.
 * @typedef {object} CampusNewsCarouselProps
 * @property {NewsItem[]} newsItems - Array of news items to display.
 */

/**
 * CampusNewsCarousel component responsible for rendering a scrollable news carousel.
 * @param {CampusNewsCarouselProps} props
 */
const CampusNewsCarousel = ({ newsItems }: { newsItems: any[] }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const isSingleItem = newsItems.length <= 1;

  // For infinite scroll: [last, ...newsItems, first]
  const data = isSingleItem
    ? newsItems
    : [newsItems[newsItems.length - 1], ...newsItems, newsItems[0]];

  // Set initial scroll position to the first real item
  useEffect(() => {
    if (!isSingleItem) {
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ x: screenWidth, animated: false });
        setActiveIndex(0);
      }, 0);
    }
  }, [isSingleItem, newsItems.length]);

  // Auto-scroll effect
  useEffect(() => {
    if (isSingleItem) return;

    const interval = setInterval(() => {
      setActiveIndex((prevIndex) => {
        // Always scroll to the next index (including the duplicated items)
        const nextIndex = prevIndex + 1;
        scrollViewRef.current?.scrollTo({ x: (nextIndex + 1) * screenWidth, animated: true });
        return nextIndex % newsItems.length;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [isSingleItem, newsItems.length]);

  // Handle scroll end for infinite effect
  const handleMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (isSingleItem) return;

    const contentOffsetX = event.nativeEvent.contentOffset.x;
    let index = Math.round(contentOffsetX / screenWidth);

    if (index === 0) {
      // Jump to last real item (no animation)
      scrollViewRef.current?.scrollTo({ x: newsItems.length * screenWidth, animated: false });
      setActiveIndex(newsItems.length - 1);
    } else if (index === newsItems.length + 1) {
      // Jump to first real item (no animation)
      scrollViewRef.current?.scrollTo({ x: screenWidth, animated: false });
      setActiveIndex(0);
    } else {
      setActiveIndex(index - 1);
    }
  };

  const handleNewsCardPress = (link: string) => {
    logger.info('News card pressed, link:', link);
    // Linking.openURL(link) or router.push(link) would go here
  };

  // Add this function inside your component, before the return statement
  const getDotStyle = (index: number) => {
    return index === activeIndex ? styles.activeDot : styles.inactiveDot;
  };

  if (newsItems.length === 0) {
    return (
      <View style={styles.noNewsContainer}>
        <Text style={styles.noNewsText}>No new campus updates available.</Text>
      </View>
    );
  }

  return (
    <View style={styles.carouselContainer}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        scrollEventThrottle={16}
      >
        {data.map((item: any, i: number) => (
          <TouchableOpacity
            key={String(item.id) + i}
            style={styles.newsCard}
            onPress={() => handleNewsCardPress(item.link)}
            activeOpacity={0.9}
          >
            {item.imageUrl && <Image source={item.imageUrl} style={styles.newsImage} />}
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.paginationDots}>
        {newsItems.map((_: any, index: number) => (
          <View key={index} style={[styles.dot, getDotStyle(index)]} />
        ))}
      </View>
    </View>
  );
};


const styles = StyleSheet.create({
  carouselContainer: {
    height: CAROUSEL_HEIGHT,
    marginBottom: 15,
  },
  noNewsContainer: {
    height: CAROUSEL_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: HORIZONTAL_MARGIN,
    backgroundColor: '#f0f0f0',
    borderRadius: BORDER_RADIUS,
  },
  noNewsText: {
    fontSize: 16,
    color: '#666',
  },
  newsCard: {
    width: screenWidth - (2 * HORIZONTAL_MARGIN),
    height: CAROUSEL_HEIGHT,
    marginHorizontal: HORIZONTAL_MARGIN,
    backgroundColor: '#fff',
    borderRadius: BORDER_RADIUS,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  newsImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    
    // Simplified positioning - when position is absolute and width/height are 100%,
    // top: 0, left: 0, right: 0, bottom: 0 are redundant
  },
  // Removed newsContent, newsText, newsButton, newsButtonText styles as they are no longer used
  paginationDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#B22B2D',
  },
  inactiveDot: {
    backgroundColor: '#ccc',
  },
});

export default CampusNewsCarousel;
