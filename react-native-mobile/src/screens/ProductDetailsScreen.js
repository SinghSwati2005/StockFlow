
import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  ActivityIndicator, TouchableOpacity, Image, Alert
} from 'react-native';

import { getProduct, getCategories } from '../services/api';

export default function ProductDetailsScreen({ route, navigation }) {
  const { productId } = route.params;

  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDetails();
  }, [productId]);

  const loadDetails = async () => {
    try {
      const [productRes, categoryRes] = await Promise.all([
        getProduct(productId),
        getCategories()
      ]);

      setProduct(productRes.data);
      setCategories(categoryRes.data);
    } catch (error) {
      Alert.alert('Error', 'Unable to load product details.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.muted}>Loading product...</Text>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text>Product not found.</Text>
      </View>
    );
  }

  const category = categories.find(
    item => String(item.id) === String(product.categoryId)
  );

  const Detail = ({ label, value }) => (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{String(value ?? 'N/A')}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {product.image ? (
        <Image
          source={{ uri: product.image }}
          style={styles.image}
          resizeMode="contain"
        />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.placeholderText}>No Product Image</Text>
        </View>
      )}

      <Text style={styles.heading}>{product.name}</Text>
      <Text style={styles.sku}>SKU: {product.sku}</Text>

      <View style={styles.card}>
        <Detail label="Category" value={category?.name || 'Uncategorized'} />
        <Detail label="Price" value={`₹${product.price}`} />
        <Detail label="Available Quantity" value={product.quantity} />
        <Detail label="Status" value={product.status || 'ACTIVE'} />
        <Detail label="Description" value={product.description || 'No description'} />
        <Detail label="Product ID" value={product.id} />
      </View>

      <TouchableOpacity
        style={styles.editButton}
        onPress={() => navigation.navigate('ProductForm', {
          productId: product.id
        })}
      >
        <Text style={styles.buttonText}>Edit Product</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backText}>Back to Products</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 18, paddingBottom: 35 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  muted: { color: '#64748b', marginTop: 10 },
  image: { width: '100%', height: 200, backgroundColor: '#fff', borderRadius: 12 },
  imagePlaceholder: {
    height: 160, backgroundColor: '#e2e8f0',
    justifyContent: 'center', alignItems: 'center', borderRadius: 12
  },
  placeholderText: { color: '#64748b' },
  heading: { fontSize: 24, fontWeight: 'bold', color: '#172554', marginTop: 20 },
  sku: { color: '#64748b', marginTop: 6, marginBottom: 18 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, elevation: 2 },
  detailRow: { paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  detailLabel: { color: '#64748b', fontSize: 13 },
  detailValue: { color: '#172554', fontWeight: '600', fontSize: 16, marginTop: 5 },
  editButton: {
    backgroundColor: '#2563eb', padding: 15,
    alignItems: 'center', borderRadius: 9, marginTop: 22
  },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  backButton: { padding: 14, alignItems: 'center', marginTop: 8 },
  backText: { color: '#64748b', fontWeight: '600' }
});
