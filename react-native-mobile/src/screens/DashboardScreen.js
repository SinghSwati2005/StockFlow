
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

import {
  getProducts,
  getCategories,
  getInventory,
} from '../services/api';

export default function DashboardScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [inventory, setInventory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadDashboard = async (showLoader = false) => {
    if (showLoader) setLoading(true);

    try {
      setError('');

      const [productRes, categoryRes, inventoryRes] =
        await Promise.all([
          getProducts(),
          getCategories(),
          getInventory(),
        ]);

      const productData = Array.isArray(productRes.data)
        ? productRes.data
        : [];

      const categoryData = Array.isArray(categoryRes.data)
        ? categoryRes.data
        : [];

      const inventoryResponse = inventoryRes.data;

      const inventoryData = Array.isArray(inventoryResponse)
        ? inventoryResponse
        : inventoryResponse.items || [];

      setProducts(productData);
      setCategories(categoryData);
      setInventory(inventoryData);
    } catch (err) {
      console.log('Dashboard API error:', err.response?.data || err.message);
      setError('Unable to load dashboard. Check your API connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadDashboard(true);
    }, [])
  );

  // Always read stock from the inventory API's availableStock field.
  const getStock = (productId) => {
    const inventoryItem = inventory.find(
      (item) => String(item.productId) === String(productId)
    );

    if (inventoryItem) {
      return Number(
        inventoryItem.availableStock ??
        inventoryItem.availableQuantity ??
        inventoryItem.quantity ??
        0
      );
    }

    const product = products.find(
      (item) => String(item.id) === String(productId)
    );

    return Number(product?.quantity ?? product?.availableQuantity ?? 0);
  };

  const totalStock = inventory.reduce(
    (sum, item) =>
      sum +
      Number(
        item.availableStock ??
        item.availableQuantity ??
        item.quantity ??
        0
      ),
    0
  );

  const lowStockItems = inventory.filter((item) => {
    const stock = Number(
      item.availableStock ??
      item.availableQuantity ??
      item.quantity ??
      0
    );

    return stock <= Number(item.lowStockThreshold ?? 10);
  });

  const recentProducts = [...products].slice(-5).reverse();

  const stats = [
    {
      label: 'Total Products',
      value: products.length,
      color: '#2563eb',
    },
    {
      label: 'Categories',
      value: categories.length,
      color: '#7c3aed',
    },
    {
      label: 'Stock Units',
      value: totalStock,
      color: '#059669',
    },
    {
      label: 'Low Stock',
      value: lowStockItems.length,
      color: '#dc2626',
    },
  ];

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.muted}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadDashboard();
          }}
        />
      }
    >
      <Text style={styles.heading}>Overview</Text>
      <Text style={styles.subtitle}>
        Your inventory at a glance
      </Text>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={() => loadDashboard(true)}>
            <Text style={styles.retry}>Tap to retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* SUMMARY CARDS */}
      <View style={styles.statsGrid}>
        {stats.map((stat) => (
          <View key={stat.label} style={styles.statCard}>
            <Text style={[styles.statValue, { color: stat.color }]}>
              {stat.value}
            </Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* QUICK ACTIONS */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Products')}
        >
          <Text style={styles.actionText}>View Products</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Categories')}
        >
          <Text style={styles.actionText}>Categories</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Inventory')}
        >
          <Text style={styles.actionText}>Manage Stock</Text>
        </TouchableOpacity>
      </View>

      {/* RECENT PRODUCTS */}
      <Text style={styles.sectionTitle}>Recent Products</Text>

      {recentProducts.length === 0 ? (
        <Text style={styles.empty}>No products available.</Text>
      ) : (
        recentProducts.map((product) => (
          <View key={product.id} style={styles.productCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.productName}>{product.name}</Text>
              <Text style={styles.productSku}>{product.sku}</Text>
            </View>

            <Text style={styles.quantity}>
              Qty: {getStock(product.id)}
            </Text>
          </View>
        ))
      )}

      {/* LOW STOCK ALERTS */}
      <Text style={styles.sectionTitle}>Low Stock Alerts</Text>

      {lowStockItems.length === 0 ? (
        <Text style={styles.empty}>No low-stock products.</Text>
      ) : (
        lowStockItems.map((item) => (
          <View
            key={item.productId}
            style={styles.alertCard}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.productName}>
                {item.productName}
              </Text>
              <Text style={styles.productSku}>{item.sku}</Text>
            </View>

            <Text style={styles.lowQuantity}>
              {getStock(item.productId)} left
            </Text>
          </View>
        ))
      )}

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={() => navigation.replace('Login')}
      >
        <Text style={styles.logoutText}>Logout</Text>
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
    padding: 18,
    paddingBottom: 35,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  muted: {
    color: '#64748b',
    marginTop: 10,
  },
  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#172554',
  },
  subtitle: {
    color: '#64748b',
    marginTop: 5,
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 12,
    elevation: 2,
  },
  statValue: {
    fontSize: 27,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#64748b',
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172554',
    marginTop: 25,
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  actionButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 9,
  },
  actionText: {
    color: '#fff',
    fontWeight: '600',
  },
  productCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 9,
    flexDirection: 'row',
    alignItems: 'center',
  },
  productName: {
    fontWeight: 'bold',
    color: '#1e293b',
    fontSize: 15,
  },
  productSku: {
    color: '#64748b',
    marginTop: 4,
    fontSize: 12,
  },
  quantity: {
    color: '#334155',
    fontWeight: '600',
  },
  alertCard: {
    backgroundColor: '#fff7ed',
    borderWidth: 1,
    borderColor: '#fed7aa',
    padding: 15,
    borderRadius: 10,
    marginBottom: 9,
    flexDirection: 'row',
    alignItems: 'center',
  },
  lowQuantity: {
    color: '#dc2626',
    fontWeight: 'bold',
  },
  empty: {
    color: '#64748b',
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 9,
  },
  errorBox: {
    backgroundColor: '#fee2e2',
    padding: 14,
    borderRadius: 9,
  },
  errorText: {
    color: '#b91c1c',
  },
  retry: {
    color: '#1d4ed8',
    fontWeight: 'bold',
    marginTop: 8,
  },
  logoutButton: {
    marginTop: 30,
    borderWidth: 1,
    borderColor: '#dc2626',
    padding: 13,
    borderRadius: 9,
    alignItems: 'center',
  },
  logoutText: {
    color: '#dc2626',
    fontWeight: 'bold',
  },
});
