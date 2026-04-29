import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useRouter, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { handleSubmit1 } from '@/app/(app)/views/NewRequestView'

import {
  ActivityIndicator,
  Dimensions,
  Image,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const { width: screenWidth } = Dimensions.get('window');

type RequestFormProps = {
  category: string;
};

export default function RequestForm({ category }: RequestFormProps) {
  const router = useRouter();
  const { categoryid } = useLocalSearchParams();

  const [description, setDescription] = useState('');
  const [fileAsset, setFileAsset] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [errors, setErrors] = useState<{ description?: string }>({});
  const [showFullScreen, setShowFullScreen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);


  // Manage status bar when modal opens/closes
  useEffect(() => {
    if (showFullScreen) {
      StatusBar.setBarStyle('light-content');
      StatusBar.setBackgroundColor('#000000');
    } else {
      StatusBar.setBarStyle('light-content');
      StatusBar.setBackgroundColor('#B22B2D'); // Your red status bar color
    }
  }, [showFullScreen]);

  const validateForm = () => {
    const newErrors: { description?: string } = {};

    if (!description || description.trim() === '') {
      newErrors.description = 'Please enter a description';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileUpload = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: [
        'image/jpeg',
        'image/jpg',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ],
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (!result.canceled && result.assets?.length > 0) {
      const asset = result.assets[0];
      if ((asset.size || 0) > 10 * 1024 * 1024) {
        alert('File size is too large. Please upload up to 10 MB.');
        return;
      }
      setFileAsset(asset);
    }
  };

  const handleRemoveFile = () => {
    setFileAsset(null);
  };

  const getFileKind = (asset: DocumentPicker.DocumentPickerAsset) => {
    const name = asset.name?.toLowerCase() || '';
    if (asset.mimeType?.startsWith('image/')) return 'image';
    if (asset.mimeType === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
    if (name.endsWith('.doc') || name.endsWith('.docx')) return 'doc';
    return 'file';
  };
  const handleSubmit = async () => {
    if (validateForm()) {
      try {
        if (!categoryid) {
          alert('Missing category information. Please go back and try again.');
          return;
        }
        setIsSubmitting(true); // show loader
        
        let attachment = undefined;
        if (fileAsset) {
          // Prepare attachment object with strict type checking for Android
          const name = fileAsset.name || 'attachment';
          let type = fileAsset.mimeType;
          
          // Fallback type inference if mimeType is missing or generic
          if (!type || type === 'application/octet-stream') {
             const ext = name.split('.').pop()?.toLowerCase();
             if (ext === 'jpg' || ext === 'jpeg') type = 'image/jpeg';
             else if (ext === 'png') type = 'image/png';
             else if (ext === 'pdf') type = 'application/pdf';
             else if (ext === 'doc') type = 'application/msword';
             else if (ext === 'docx') type = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
             else type = 'application/octet-stream';
          }

          attachment = {
            uri: fileAsset.uri,
            name: name,
            type: type,
            file: Platform.OS === 'web' ? (fileAsset as any)?.file : undefined,
          };
        }

        const response = await handleSubmit1(
          description,
          categoryid.toString(),
          attachment
        );

        // Check if API returned success
        if (response?.success && response?.data?.txn === true) {
          // Redirect to success screen
          router.push('/screens/RequestSuccessScreen');
        } else {
          // Show the actual error message from the API
          alert(response?.message || "Something went wrong. Please try again.");
        }
      }
      catch (error: any) {
        alert(error?.message || "Server error occurred!");
      }
      finally {
        setIsSubmitting(false); // hide loader
      }
    }
  };


  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#B22B2D" />
      <ScrollView contentContainerStyle={styles.container}>

        {/* White Header Section */}
        <View style={[styles.header, { zIndex: 100 }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#0A4595" />
          </TouchableOpacity>
          <Image source={require('../assets/images/logo_Colour.png')} style={styles.logoImage} />
        </View>

        {/* Blue Line */}
        <View style={styles.blueLine} />


        <Text style={styles.title}>{category} Request</Text>

        {/* Description */}
        <TextInput
          style={[styles.input, styles.textArea, errors.description && styles.inputError]}
          placeholder="Write your request details"
          placeholderTextColor="#999"
          value={description}
          onChangeText={(text) => {
            setDescription(text);
            if (errors.description) {
              setErrors(prev => ({ ...prev, description: undefined }));
            }
          }}
          multiline
          textAlignVertical="top"
        />

        {errors.description && (
          <Text style={styles.errorText}>{errors.description}</Text>
        )}
        <View />

        {/* Upload */}
        <TouchableOpacity style={styles.uploadButton} onPress={handleFileUpload}>
          <Text style={styles.uploadText}>Upload file</Text>
        </TouchableOpacity>

        <Text style={styles.note}>JPG, JPEG, PDF, DOC, or DOCX (up to 10 MB)</Text>

        <Text style={styles.previewLabel}>Preview</Text>
        {fileAsset ? (
          <View style={styles.previewList}>
            <View style={styles.previewRow}>
              {getFileKind(fileAsset) === 'image' ? (
                <Image source={{ uri: fileAsset.uri }} style={styles.previewThumb} />
              ) : (
                <View style={styles.previewIcon}>
                  <Ionicons
                    name={getFileKind(fileAsset) === 'pdf' ? 'document-text-outline' : 'document-outline'}
                    size={18}
                    color="#0A4595"
                  />
                </View>
              )}
              <View style={styles.previewMeta}>
                <Text style={styles.previewName} numberOfLines={1}>
                  {fileAsset.name || 'document'}
                </Text>
                <Text style={styles.previewType}>
                  {getFileKind(fileAsset).toUpperCase()}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.removeButton}
                onPress={handleRemoveFile}
                accessibilityLabel={`Remove ${fileAsset.name || 'file'}`}
              >
                <Ionicons name="trash-outline" size={18} color="#B22B2D" />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.previewImage} />
        )}

        {/* Full Screen Modal */}
        <Modal
          visible={showFullScreen}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowFullScreen(false)}
        >
          <View style={styles.modalContainer}>
            <TouchableOpacity
              style={styles.modalCloseArea}
              onPress={() => setShowFullScreen(false)}
            >
              <View style={styles.modalContent}>
                {fileAsset && getFileKind(fileAsset) === 'image' ? (
                  <Image
                    source={{ uri: fileAsset.uri }}
                    style={styles.fullScreenImage}
                    resizeMode="contain"
                  />
                ) : (
                  <Text style={styles.pdfFullScreen}>
                    File: {fileAsset?.name || 'document'}
                    {'\n\n'}Tap anywhere to close
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          </View>
        </Modal>

        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}
          disabled={isSubmitting} // prevent multiple clicks
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>Submit</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
    previewList: {
      gap: 10,
    },
    previewRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 10,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#D6E0F0',
      backgroundColor: '#F7FAFF',
      gap: 10,
    },
    previewThumb: {
      width: 44,
      height: 44,
      borderRadius: 6,
    },
    previewIcon: {
      width: 44,
      height: 44,
      borderRadius: 6,
      backgroundColor: '#EAF1FF',
      alignItems: 'center',
      justifyContent: 'center',
    },
    previewMeta: {
      flex: 1,
    },
    previewName: {
      fontSize: 13,
      color: '#0A4595',
    },
    previewType: {
      fontSize: 11,
      color: '#666',
      marginTop: 2,
    },
    removeButton: {
      padding: 6,
    },
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    //paddingTop: 60,
  },
  statusbar: {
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
  blueLine: {
    height: 2,
    backgroundColor: '#0A4595',
    width: screenWidth,
    marginHorizontal: -20,
  },
  logoImage: {
    width: 35,
    height: 35,
    resizeMode: 'contain',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#B22B2D',
    alignSelf: 'center',
    marginVertical: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#0A4595',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    justifyContent: 'center',
  },
  textArea: {
    minHeight: 140,
  },
  inputError: {
    borderColor: '#ff4444',
    borderWidth: 1,
  },
  errorText: {
    color: '#ff4444',
    fontSize: 12,
    marginTop: -10,
    marginBottom: 15,
    marginLeft: 4,
  },
  uploadButton: {
    backgroundColor: '#0A4595',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
  },
  uploadText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  note: {
    fontSize: 12,
    color: '#555',
    marginVertical: 5,
    textAlign: 'center',
  },
  previewLabel: {
    marginTop: 30,
    fontSize: 16,
    color: '#a52a2a',
    fontWeight: 'bold',
  },
  previewImage: {
    height: 200,
    width: '100%',
    backgroundColor: '#ccc',
    borderRadius: 20,
    marginTop: 10,
  },
  pdfPreview: {
    marginTop: 10,
    fontStyle: 'italic',
    color: '#555',
  },
  submitButton: {
    backgroundColor: '#b22222',
    marginTop: 30,
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
  },
  submitText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseArea: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    height: '80%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenImage: {
    width: '100%',
    height: '100%',
  },
  pdfFullScreen: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    padding: 20,
  },

});
