import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Platform, Dimensions, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { logger } from '@/src/shared/services';

interface AttachmentPreviewModalProps {
  visible: boolean;
  onClose: () => void;
  url: string | null;
  fileType: string | null;
  fileName?: string;
}

export default function AttachmentPreviewModal({
  visible,
  onClose,
  url,
  fileType,
  fileName = 'Attachment',
}: AttachmentPreviewModalProps) {
  const [PdfComponent, setPdfComponent] = React.useState<any | null>(null);
  const safeUrl = url ?? '';

  const isImage = 
    fileType?.startsWith('image/') || 
    ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(fileType?.toLowerCase() || '');
  
  const isPdf = 
    fileType === 'application/pdf' || 
    fileType === 'pdf' || 
    safeUrl.toLowerCase().includes('.pdf');

  React.useEffect(() => {
    if (!isPdf || Platform.OS === 'web') {
      return;
    }
    let mounted = true;
    import('react-native-pdf')
      .then((mod) => {
        if (mounted) {
          setPdfComponent(mod?.default ?? mod);
        }
      })
      .catch(() => {
        if (mounted) {
          setPdfComponent(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, [isPdf]);

  if (!url) return null;

  const renderContent = () => {
    if (isImage) {
      return (
        <Image
          source={{ uri: url }}
          style={styles.image}
          contentFit="contain"
          transition={200}
        />
      );
    }

    if (isPdf) {
      if (Platform.OS === 'web') {
        return (
          <View style={styles.centerContent}>
            <Text style={styles.unsupportedText}>PDF preview not supported on web directly.</Text>
            <TouchableOpacity style={styles.downloadButton} onPress={() => Linking.openURL(url)}>
              <Text style={styles.downloadButtonText}>Open PDF</Text>
            </TouchableOpacity>
          </View>
        );
      }

      if (PdfComponent === null) {
        return (
          <View style={styles.centerContent}>
            <ActivityIndicator size="large" color="#B22B2D" />
          </View>
        );
      }

      if (PdfComponent === false) {
        return (
          <View style={styles.centerContent}>
            <Text style={styles.unsupportedText}>PDF viewer not available. Please open the file externally.</Text>
            <TouchableOpacity style={styles.downloadButton} onPress={() => Linking.openURL(url)}>
              <Text style={styles.downloadButtonText}>Open PDF</Text>
            </TouchableOpacity>
          </View>
        );
      }

      return (
        <PdfComponent
          source={{ uri: url, cache: true }}
          style={styles.pdf}
          onLoadComplete={() => {
            logger.debug('PDF loaded');
          }}
          onPageChanged={() => {
            logger.debug('PDF page changed');
          }}
          onError={(error: any) => {
            logger.error('PDF render error', error);
          }}
          onPressLink={(uri: string) => {
            logger.info('PDF link pressed');
            Linking.openURL(uri);
          }}
          trustAllCerts={false}
        />
      );
    }

    // Fallback for unsupported types
    return (
      <View style={styles.centerContent}>
        <Ionicons name="document-text-outline" size={64} color="#666" />
        <Text style={styles.unsupportedText}>Preview not available for this file type</Text>
        <TouchableOpacity style={styles.downloadButton} onPress={() => Linking.openURL(url)}>
          <Text style={styles.downloadButtonText}>Download File</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color="#000" />
          </TouchableOpacity>
          <Text style={styles.title} numberOfLines={1}>
            {fileName}
          </Text>
          <View style={{ width: 28 }} /> 
        </View>
        <View style={styles.content}>
          {renderContent()}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  closeButton: {
    padding: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  content: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  image: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  pdf: {
    flex: 1,
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
    backgroundColor: '#f5f5f5',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  unsupportedText: {
    marginTop: 16,
    marginBottom: 24,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  downloadButton: {
    backgroundColor: '#B22B2D',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  downloadButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
