
import React, { useCallback, useState } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert, RefreshControl
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import {
  getProducts,
  getCategories,
  deleteProduct
} from '../services/api';

export default function ProductsScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      setError('');
      const [productRes, categoryRes] = await Promise.all([
        getProducts(),
        getCategories()
      ]);
      setProducts(productRes.data);
      setCategories(categoryRes.data);
    } catch (err) {
      setError('Unable to load products. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' ||
      String(product.categoryId) === String(selectedCategory);

    return matchesSearch && matchesCategory;
  });

  const handleDelete = (product) => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete ${product.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteProduct(product.id);
              Alert.alert('Success', 'Product deleted successfully.');
              loadData();
            } catch (err) {
              Alert.alert('Error', 'Unable to delete this product.');
            }
          }
        }
      ]
    );
  };

  const renderProduct = ({ item }) => {
    const category = categories.find(
      cat => String(cat.id) === String(item.categoryId)
    );

    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.productName}>{item.name}</Text>
            <Text style={styles.sku}>SKU: {item.sku}</Text>
          </View>
          <Text style={[
            styles.status,
            item.status === 'ACTIVE' ? styles.active : styles.inactive
          ]}>
            {item.status || 'ACTIVE'}
          </Text>
        </View>

        <Text style={styles.category}>
          Category: {category?.name || 'Uncategorized'}
        </Text>

        <View style={styles.infoRow}>
          <Text style={styles.info}>₹{item.price}</Text>
          <Text style={styles.info}>Stock: {item.quantity}</Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.viewButton}
            onPress={() => navigation.navigate('ProductDetails', {
              productId: item.id
            })}
          >
            <Text style={styles.buttonText}>View</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.navigate('ProductForm', {
              productId: item.id
            })}
          >
            <Text style={styles.buttonText}>Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDelete(item)}
          >
            <Text style={styles.buttonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.muted}>Loading products...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>Products</Text>
          <Text style={styles.muted}>{products.length} products available</Text>
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('ProductForm')}
        >
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Search products by name..."
        value={search}
        onChangeText={setSearch}
      />

      <Text style={styles.filterLabel}>Filter by category</Text>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryList}
        data={[{ id: 'All', name: 'All' }, ...categories]}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.categoryChip,
              String(selectedCategory) === String(item.id) &&
                styles.selectedChip
            ]}
            onPress={() => setSelectedCategory(String(item.id))}
          >
            <Text style={[
              styles.chipText,
              String(selectedCategory) === String(item.id) &&
                styles.selectedChipText
            ]}>
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
      />

      {error ? (
        <TouchableOpacity onPress={loadData} style={styles.errorBox}>
          <Text style={styles.errorText}>{error} Tap to retry.</Text>
        </TouchableOpacity>
      ) : null}

      <FlatList
        data={filteredProducts}
        keyExtractor={item => String(item.id)}
        renderItem={renderProduct}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
          />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>No matching products found.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f8fafc' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 16
  },
  heading: { fontSize: 25, fontWeight: 'bold', color: '#172554' },
  muted: { color: '#64748b', marginTop: 4 },
  addButton: {
    backgroundColor: '#2563eb', padding: 12,
    borderRadius: 9, paddingHorizontal: 18
  },
  addButtonText: { color: '#fff', fontWeight: 'bold' },
  search: {
    backgroundColor: '#fff', borderWidth: 1,
    borderColor: '#cbd5e1', padding: 13,
    borderRadius: 9, marginBottom: 15
  },
  filterLabel: { fontWeight: '600', color: '#334155', marginBottom: 9 },
  categoryList: { maxHeight: 42, marginBottom: 12 },
  categoryChip: {
    backgroundColor: '#e2e8f0', paddingHorizontal: 15,
    paddingVertical: 9, borderRadius: 20, marginRight: 8
  },
  selectedChip: { backgroundColor: '#2563eb' },
  chipText: { color: '#334155', fontWeight: '600' },
  selectedChipText: { color: '#fff' },
  listContent: { paddingBottom: 30 },
  card: {
    backgroundColor: '#fff', padding: 16,
    borderRadius: 12, marginBottom: 12, elevation: 2
  },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  productName: { fontSize: 17, fontWeight: 'bold', color: '#172554' },
  sku: { color: '#64748b', fontSize: 12, marginTop: 5 },
  status: { fontSize: 10, fontWeight: 'bold', padding: 7, borderRadius: 6 },
  active: { backgroundColor: '#dcfce7', color: '#15803d' },
  inactive: { backgroundColor: '#fee2e2', color: '#b91c1c' },
  category: { color: '#64748b', marginTop: 12 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  info: { fontWeight: '600', color: '#334155' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 15 },
  viewButton: { backgroundColor: '#2563eb', padding: 10, borderRadius: 7, flex: 1, alignItems: 'center' },
  editButton: { backgroundColor: '#d97706', padding: 10, borderRadius: 7, flex: 1, alignItems: 'center' },
  deleteButton: { backgroundColor: '#dc2626', padding: 10, borderRadius: 7, flex: 1, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  empty: { textAlign: 'center', color: '#64748b', padding: 25 },
  errorBox: { backgroundColor: '#fee2e2', padding: 12, borderRadius: 8 },
  errorText: { color: '#b91c1c' }
});
