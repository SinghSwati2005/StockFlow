
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';

import {
  getCategories,
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
} from '../services/api';

export default function ProductFormScreen({ navigation, route }) {
  const productId = route.params?.productId;
  const isEditing = Boolean(productId);

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditing);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [image, setImage] = useState('');
  const [status, setStatus] = useState('ACTIVE');

  useEffect(() => {
    loadFormData();
  }, []);

  const loadFormData = async () => {
    try {
      const categoryResponse = await getCategories();
      setCategories(categoryResponse.data);

      if (isEditing) {
        const response = await getProduct(productId);
        const product = response.data;

        setName(product.name || '');
        setSku(product.sku || '');
        setCategory(
          String(product.categoryId || product.category || '')
        );
        setDescription(product.description || '');
        setPrice(String(product.price ?? ''));

        // Read the canonical stock field used by the database.
        setQuantity(
          String(product.quantity ?? product.availableQuantity ?? '')
        );

        setImage(product.image || '');
        setStatus(product.status || 'ACTIVE');
      } else if (categoryResponse.data.length > 0) {
        setCategory(String(categoryResponse.data[0].id));
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to load product details.');
    } finally {
      setInitialLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission required',
          'Please allow gallery access to select a product image.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
        base64: true,
      });

      if (!result.canceled && result.assets?.length > 0) {
        const selectedImage = result.assets[0];

        if (selectedImage.base64) {
          const mimeType = selectedImage.mimeType || 'image/jpeg';
          setImage(`data:${mimeType};base64,${selectedImage.base64}`);
        } else {
          Alert.alert('Error', 'Could not read the selected image.');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to select image.');
    }
  };

  const validateForm = async () => {
    if (!name.trim() || !sku.trim() || !category) {
      Alert.alert(
        'Validation Error',
        'Name, SKU and category are required.'
      );
      return false;
    }

    const parsedPrice = Number(price);
    const parsedQuantity = Number(quantity);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      Alert.alert(
        'Validation Error',
        'Price must be greater than zero.'
      );
      return false;
    }

    if (
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 0 ||
      quantity.trim() === ''
    ) {
      Alert.alert(
        'Validation Error',
        'Quantity must be a non-negative whole number.'
      );
      return false;
    }

    const productsResponse = await getProducts();

    const duplicate = productsResponse.data.find(
      (product) =>
        product.sku?.toLowerCase() === sku.trim().toLowerCase() &&
        String(product.id) !== String(productId || '')
    );

    if (duplicate) {
      Alert.alert('Validation Error', 'This SKU already exists.');
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    try {
      if (!(await validateForm())) return;

      setLoading(true);

      const productData = {
        name: name.trim(),
        sku: sku.trim(),
        categoryId: Number(category),
        description: description.trim(),
        price: Number(price),

        // IMPORTANT: server.js and db.json use quantity.
        quantity: Number(quantity),

        image,
        status,
      };

      if (isEditing) {
        await updateProduct(productId, productData);
        Alert.alert('Success', 'Product updated successfully.');
      } else {
        await createProduct(productData);
        Alert.alert('Success', 'Product added successfully.');
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Unable to save product.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.muted}>Loading product...</Text>
      </View>
    );
  }

  const Field = ({ label, children }) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.heading}>
        {isEditing ? 'Edit Product' : 'Add Product'}
      </Text>

      <Field label="Product Name *">
        <TextInput
          style={styles.input}
          placeholder="Enter product name"
          value={name}
          onChangeText={setName}
        />
      </Field>

      <Field label="SKU *">
        <TextInput
          style={styles.input}
          placeholder="Enter unique SKU"
          value={sku}
          onChangeText={setSku}
          autoCapitalize="characters"
        />
      </Field>

      <Field label="Category *">
        <View style={styles.categoryContainer}>
          {categories.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.categoryChip,
                String(item.id) === category && styles.selectedChip,
              ]}
              onPress={() => setCategory(String(item.id))}
            >
              <Text
                style={[
                  styles.categoryText,
                  String(item.id) === category &&
                    styles.selectedChipText,
                ]}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Field>

      <Field label="Description">
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Enter product description"
          value={description}
          onChangeText={setDescription}
          multiline
        />
      </Field>

      <Field label="Price (₹) *">
        <TextInput
          style={styles.input}
          placeholder="Enter price"
          value={price}
          onChangeText={setPrice}
          keyboardType="decimal-pad"
        />
      </Field>

      <Field label="Available Quantity *">
        <TextInput
          style={styles.input}
          placeholder="Enter quantity"
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="number-pad"
        />
      </Field>

      <Field label="Product Image">
        <TouchableOpacity
          style={styles.uploadButton}
          onPress={pickImage}
        >
          <Text style={styles.uploadButtonText}>
            {image ? 'Change Image' : 'Choose Image from Gallery'}
          </Text>
        </TouchableOpacity>

        {image ? (
          <View style={styles.previewContainer}>
            <Image
              source={{ uri: image }}
              style={styles.preview}
              resizeMode="cover"
            />

            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => setImage('')}
            >
              <Text style={styles.removeButtonText}>Remove Image</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={styles.helperText}>No image selected.</Text>
        )}
      </Field>

      <Field label="Status">
        <View style={styles.categoryContainer}>
          {['ACTIVE', 'INACTIVE'].map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.categoryChip,
                status === item && styles.selectedChip,
              ]}
              onPress={() => setStatus(item)}
            >
              <Text
                style={[
                  styles.categoryText,
                  status === item && styles.selectedChipText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Field>

      <TouchableOpacity
        style={[styles.saveButton, loading && styles.disabledButton]}
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.saveButtonText}>
            {isEditing ? 'Update Product' : 'Save Product'}
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 22,
  },
  field: {
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 9,
    padding: 13,
    fontSize: 15,
    color: '#0f172a',
  },
  textArea: {
    height: 90,
    textAlignVertical: 'top',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  categoryChip: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 20,
    paddingVertical: 9,
    paddingHorizontal: 14,
    backgroundColor: '#fff',
  },
  selectedChip: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  categoryText: {
    color: '#334155',
    fontWeight: '500',
  },
  selectedChipText: {
    color: '#fff',
  },
  uploadButton: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#93c5fd',
    borderRadius: 9,
    padding: 14,
    alignItems: 'center',
  },
  uploadButtonText: {
    color: '#1d4ed8',
    fontWeight: '600',
  },
  previewContainer: {
    marginTop: 14,
    alignItems: 'flex-start',
  },
  preview: {
    width: 150,
    height: 150,
    borderRadius: 10,
    backgroundColor: '#e2e8f0',
  },
  removeButton: {
    marginTop: 9,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#fee2e2',
    borderRadius: 7,
  },
  removeButtonText: {
    color: '#b91c1c',
    fontWeight: '600',
  },
  helperText: {
    color: '#64748b',
    marginTop: 8,
    fontSize: 13,
  },
  saveButton: {
    backgroundColor: '#2563eb',
    borderRadius: 9,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  muted: {
    color: '#64748b',
    marginTop: 10,
  },
});
