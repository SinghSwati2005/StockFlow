
import React, { useCallback, useState } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import {
  getCategories,
  getProducts,
  createCategory,
  updateCategory,
  deleteCategory
} from '../services/api';

export default function CategoriesScreen() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [categoryRes, productRes] = await Promise.all([
        getCategories(),
        getProducts()
      ]);
      setCategories(categoryRes.data);
      setProducts(productRes.data);
    } catch (error) {
      Alert.alert('Error', 'Unable to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleSave = async () => {
    const name = categoryName.trim();

    if (!name) {
      Alert.alert('Validation', 'Category name is required.');
      return;
    }

    const duplicate = categories.some(category =>
      category.name.toLowerCase() === name.toLowerCase() &&
      String(category.id) !== String(editingId || '')
    );

    if (duplicate) {
      Alert.alert('Validation', 'This category already exists.');
      return;
    }

    try {
      if (editingId) {
        const existing = categories.find(
          item => String(item.id) === String(editingId)
        );
        await updateCategory(editingId, { ...existing, name });
      } else {
        await createCategory({ name, status: 'ACTIVE' });
      }

      setCategoryName('');
      setEditingId(null);
      Alert.alert('Success', 'Category saved successfully.');
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Unable to save category.');
    }
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setCategoryName(category.name);
  };

  const handleDelete = (category) => {
    const used = products.some(
      product => String(product.categoryId) === String(category.id)
    );

    if (used) {
      Alert.alert(
        'Cannot Delete',
        'This category is assigned to products. Reassign those products first.'
      );
      return;
    }

    Alert.alert(
      'Delete Category',
      `Delete ${category.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCategory(category.id);
              Alert.alert('Success', 'Category deleted.');
              loadData();
            } catch (error) {
              Alert.alert('Error', 'Unable to delete category.');
            }
          }
        }
      ]
    );
  };

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(search.toLowerCase())
  );

  const renderCategory = ({ item }) => {
    const count = products.filter(
      product => String(product.categoryId) === String(item.id)
    ).length;

    return (
      <View style={styles.card}>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.count}>{count} products</Text>
          <Text style={styles.status}>{item.status || 'ACTIVE'}</Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => handleEdit(item)}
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
        <Text>Loading categories...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Categories</Text>
      <Text style={styles.subtitle}>
        Manage your product categories
      </Text>

      <View style={styles.formCard}>
        <Text style={styles.formTitle}>
          {editingId ? 'Edit Category' : 'Add New Category'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Enter category name"
          value={categoryName}
          onChangeText={setCategoryName}
        />

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveText}>
            {editingId ? 'Update Category' : 'Add Category'}
          </Text>
        </TouchableOpacity>

        {editingId && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => {
              setEditingId(null);
              setCategoryName('');
            }}
          >
            <Text style={styles.cancelText}>Cancel Edit</Text>
          </TouchableOpacity>
        )}
      </View>

      <TextInput
        style={styles.search}
        placeholder="Search categories..."
        value={search}
        onChangeText={setSearch}
      />

      <FlatList
        data={filteredCategories}
        keyExtractor={item => String(item.id)}
        renderItem={renderCategory}
        contentContainerStyle={{ paddingBottom: 30 }}
        ListEmptyComponent={
          <Text style={styles.empty}>No categories found.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f8fafc' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  heading: { fontSize: 25, fontWeight: 'bold', color: '#172554' },
  subtitle: { color: '#64748b', marginTop: 5, marginBottom: 16 },
  formCard: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 16, elevation: 2 },
  formTitle: { fontSize: 17, fontWeight: 'bold', color: '#172554', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 9, padding: 12, backgroundColor: '#fff' },
  saveButton: { backgroundColor: '#2563eb', padding: 13, borderRadius: 9, marginTop: 12, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: 'bold' },
  cancelButton: { padding: 10, alignItems: 'center' },
  cancelText: { color: '#64748b' },
  search: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 9, padding: 12, marginBottom: 14 },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  name: { fontSize: 16, fontWeight: 'bold', color: '#172554' },
  count: { color: '#64748b', marginTop: 5 },
  status: { color: '#15803d', fontSize: 11, marginTop: 5, fontWeight: 'bold' },
  actions: { gap: 7 },
  editButton: { backgroundColor: '#d97706', padding: 9, borderRadius: 7, alignItems: 'center' },
  deleteButton: { backgroundColor: '#dc2626', padding: 9, borderRadius: 7, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  empty: { textAlign: 'center', color: '#64748b', padding: 20 }
});
