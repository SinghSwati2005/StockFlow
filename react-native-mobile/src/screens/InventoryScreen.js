
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import {
  getInventory,
  getProducts,
  adjustInventory,
} from '../services/api';

export default function InventoryScreen() {
  const [inventory, setInventory] = useState([]);
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [adjustmentType, setAdjustmentType] = useState('ADD');
  const [quantity, setQuantity] = useState('');
  const [note, setNote] = useState('');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadData = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    setError('');

    try {
      const [inventoryResponse, productsResponse] = await Promise.all([
        getInventory(),
        getProducts(),
      ]);

      const inventoryData = inventoryResponse.data;
      const productData = productsResponse.data;

      const inventoryItems = Array.isArray(inventoryData)
        ? inventoryData
        : inventoryData.items || [];

      const movementData = Array.isArray(inventoryData)
        ? inventoryData.flatMap((item) => item.movements || [])
        : inventoryData.movements || [];

      setInventory(inventoryItems);
      setProducts(productData);

      setMovements(
        [...movementData].sort(
          (a, b) =>
            new Date(b.date || 0) - new Date(a.date || 0)
        )
      );

      if (selectedProduct) {
        const updatedProduct = productData.find(
          (p) => String(p.id) === String(selectedProduct.id)
        );

        setSelectedProduct(updatedProduct || null);
      }
    } catch (err) {
      setError('Unable to load inventory. Please try again.');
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

  const onRefresh = () => {
    setRefreshing(true);
    loadData(false);
  };

  // Read the actual stock field returned by the API.
  const getStock = (productId) => {
    const item = inventory.find(
      (i) => String(i.productId) === String(productId)
    );

    if (item) {
      return Number(
        item.availableStock ??
        item.availableQuantity ??
        item.quantity ??
        0
      );
    }

    const product = products.find(
      (p) => String(p.id) === String(productId)
    );

    return Number(
      product?.quantity ??
      product?.availableQuantity ??
      0
    );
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

  const lowStockCount = inventory.filter((item) => {
    const stock = Number(
      item.availableStock ??
      item.availableQuantity ??
      item.quantity ??
      0
    );

    return stock <= Number(item.lowStockThreshold ?? 10);
  }).length;

  // Add or reduce stock.
  const handleAdjustment = async () => {
    if (!selectedProduct) {
      Alert.alert('Select Product', 'Please select a product first.');
      return;
    }

    const amount = Number(quantity);

    if (
      quantity.trim() === '' ||
      !Number.isInteger(amount) ||
      amount <= 0
    ) {
      Alert.alert(
        'Invalid Quantity',
        'Enter a positive whole number.'
      );
      return;
    }

    const currentStock = getStock(selectedProduct.id);

    if (adjustmentType === 'REDUCE' && amount > currentStock) {
      Alert.alert(
        'Insufficient Stock',
        `Only ${currentStock} units are available.`
      );
      return;
    }

    try {
      setSaving(true);

      await adjustInventory({
        productId: selectedProduct.id,
        type: adjustmentType,
        quantity: amount,
        note: note.trim(),
      });

      setQuantity('');
      setNote('');

      await loadData(false);

      Alert.alert(
        'Success',
        `Stock ${adjustmentType === 'ADD' ? 'added' : 'reduced'} successfully.`
      );
    } catch (err) {
      Alert.alert(
        'Adjustment Failed',
        err.response?.data?.message ||
          'Unable to adjust stock. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Date unavailable';

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return 'Date unavailable';
    }

    return parsed.toLocaleString();
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.muted}>Loading inventory...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => loadData()}
        >
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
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
          onRefresh={onRefresh}
        />
      }
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.heading}>Inventory Management</Text>

      <Text style={styles.subtitle}>
        Monitor stock levels and manage inventory movements.
      </Text>

      {/* SUMMARY CARDS */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total Stock</Text>
          <Text style={styles.summaryValue}>{totalStock}</Text>
          <Text style={styles.summaryHint}>Units available</Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Products</Text>
          <Text style={styles.summaryValue}>{inventory.length}</Text>
          <Text style={styles.summaryHint}>Tracked items</Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Low Stock</Text>
          <Text style={[styles.summaryValue, styles.lowValue]}>
            {lowStockCount}
          </Text>
          <Text style={styles.summaryHint}>Need attention</Text>
        </View>
      </View>

      {/* STOCK ADJUSTMENT */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Adjust Stock</Text>

        <Text style={styles.label}>Select Product</Text>

        {products.length === 0 ? (
          <Text style={styles.muted}>No products available.</Text>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.productScroller}
          >
            {products.map((product) => (
              <TouchableOpacity
                key={product.id}
                style={[
                  styles.productChip,
                  String(selectedProduct?.id) === String(product.id) &&
                    styles.selectedChip,
                ]}
                onPress={() => setSelectedProduct(product)}
              >
                <Text
                  style={[
                    styles.productChipText,
                    String(selectedProduct?.id) === String(product.id) &&
                      styles.selectedChipText,
                  ]}
                >
                  {product.name}
                </Text>

                <Text
                  style={[
                    styles.chipStock,
                    String(selectedProduct?.id) === String(product.id) &&
                      styles.selectedChipText,
                  ]}
                >
                  Stock: {getStock(product.id)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {selectedProduct && (
          <View style={styles.selectedInfo}>
            <Text style={styles.selectedName}>
              {selectedProduct.name}
            </Text>

            <Text style={styles.muted}>
              SKU: {selectedProduct.sku}
            </Text>

            <Text style={styles.stockText}>
              Current Stock: {getStock(selectedProduct.id)} units
            </Text>
          </View>
        )}

        <Text style={styles.label}>Adjustment Type</Text>

        <View style={styles.typeContainer}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              adjustmentType === 'ADD' && styles.addSelected,
            ]}
            onPress={() => setAdjustmentType('ADD')}
          >
            <Text
              style={[
                styles.typeText,
                adjustmentType === 'ADD' && styles.typeSelectedText,
              ]}
            >
              + Add Stock
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeButton,
              adjustmentType === 'REDUCE' && styles.reduceSelected,
            ]}
            onPress={() => setAdjustmentType('REDUCE')}
          >
            <Text
              style={[
                styles.typeText,
                adjustmentType === 'REDUCE' && styles.typeSelectedText,
              ]}
            >
              - Reduce Stock
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Quantity</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter quantity"
          keyboardType="number-pad"
          value={quantity}
          onChangeText={setQuantity}
        />

        <Text style={styles.label}>Note (Optional)</Text>

        <TextInput
          style={[styles.input, styles.noteInput]}
          placeholder="Reason for stock adjustment"
          value={note}
          onChangeText={setNote}
          multiline
        />

        <TouchableOpacity
          style={[
            styles.submitButton,
            saving && styles.disabledButton,
          ]}
          onPress={handleAdjustment}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>
              Update Inventory
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* CURRENT STOCK */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current Stock</Text>

        {inventory.length === 0 ? (
          <Text style={styles.emptyText}>
            No inventory items found.
          </Text>
        ) : (
          inventory.map((item, index) => {
            const stock = Number(
              item.availableStock ??
              item.availableQuantity ??
              item.quantity ??
              0
            );

            const threshold = Number(
              item.lowStockThreshold ?? 10
            );

            const isLow = stock <= threshold;

            return (
              <TouchableOpacity
                key={item.productId ?? item.id ?? index}
                style={styles.stockCard}
                onPress={() => {
                  const product = products.find(
                    (p) =>
                      String(p.id) ===
                      String(item.productId ?? item.id)
                  );

                  if (product) setSelectedProduct(product);
                }}
              >
                <View style={styles.stockDetails}>
                  <Text style={styles.stockName}>
                    {item.productName || item.name || 'Product'}
                  </Text>

                  <Text style={styles.muted}>
                    SKU: {item.sku || 'N/A'}
                  </Text>
                </View>

                <View style={styles.stockRight}>
                  <Text style={styles.stockNumber}>
                    {stock} units
                  </Text>

                  <Text
                    style={[
                      styles.stockBadge,
                      isLow ? styles.lowBadge : styles.goodBadge,
                    ]}
                  >
                    {isLow ? 'LOW STOCK' : 'IN STOCK'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>

      {/* MOVEMENT HISTORY */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Movement History</Text>

        {movements.length === 0 ? (
          <Text style={styles.emptyText}>
            No inventory movements yet. Your stock adjustments will
            appear here.
          </Text>
        ) : (
          movements.map((movement, index) => {
            const productName =
              movement.productName ||
              products.find(
                (p) =>
                  String(p.id) === String(movement.productId)
              )?.name ||
              'Product';

            return (
              <View
                key={movement.id ?? index}
                style={styles.movementCard}
              >
                <View style={styles.movementTop}>
                  <Text style={styles.movementName}>
                    {productName}
                  </Text>

                  <Text
                    style={[
                      styles.movementType,
                      movement.type === 'ADD'
                        ? styles.addText
                        : styles.reduceText,
                    ]}
                  >
                    {movement.type === 'ADD' ? '+' : '-'}
                    {movement.quantity} units
                  </Text>
                </View>

                <Text style={styles.muted}>
                  {movement.type} • {formatDate(movement.date)}
                </Text>

                {movement.note ? (
                  <Text style={styles.noteText}>
                    Note: {movement.note}
                  </Text>
                ) : null}

                {movement.previousStock !== undefined &&
                movement.newStock !== undefined ? (
                  <Text style={styles.muted}>
                    {movement.previousStock} → {movement.newStock} units
                  </Text>
                ) : null}
              </View>
            );
          })
        )}
      </View>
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
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 20,
  },
  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  subtitle: {
    color: '#64748b',
    marginTop: 6,
    marginBottom: 20,
    fontSize: 13,
  },
  summaryContainer: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 22,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  summaryLabel: {
    fontSize: 11,
    color: '#64748b',
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0f172a',
    marginTop: 7,
  },
  summaryHint: {
    fontSize: 10,
    color: '#94a3b8',
    marginTop: 3,
  },
  lowValue: {
    color: '#dc2626',
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
    marginTop: 12,
  },
  productScroller: {
    flexGrow: 0,
  },
  productChip: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 9,
    padding: 11,
    marginRight: 9,
    minWidth: 115,
  },
  selectedChip: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  productChipText: {
    color: '#334155',
    fontWeight: '600',
    fontSize: 12,
  },
  chipStock: {
    color: '#64748b',
    fontSize: 11,
    marginTop: 5,
  },
  selectedChipText: {
    color: '#fff',
  },
  selectedInfo: {
    backgroundColor: '#eff6ff',
    padding: 13,
    borderRadius: 9,
    marginTop: 13,
  },
  selectedName: {
    fontWeight: 'bold',
    color: '#1e40af',
    fontSize: 15,
  },
  stockText: {
    color: '#1d4ed8',
    marginTop: 5,
    fontWeight: '600',
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  addSelected: {
    backgroundColor: '#16a34a',
    borderColor: '#16a34a',
  },
  reduceSelected: {
    backgroundColor: '#dc2626',
    borderColor: '#dc2626',
  },
  typeText: {
    color: '#334155',
    fontWeight: '600',
    fontSize: 12,
  },
  typeSelectedText: {
    color: '#fff',
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 9,
    padding: 12,
    fontSize: 14,
    backgroundColor: '#fff',
    color: '#0f172a',
  },
  noteInput: {
    minHeight: 65,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 18,
  },
  disabledButton: {
    opacity: 0.6,
  },
  submitText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  stockCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  stockDetails: {
    flex: 1,
    paddingRight: 8,
  },
  stockName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
  stockRight: {
    alignItems: 'flex-end',
  },
  stockNumber: {
    fontWeight: 'bold',
    color: '#0f172a',
  },
  stockBadge: {
    fontSize: 9,
    fontWeight: 'bold',
    paddingVertical: 4,
    paddingHorizontal: 7,
    borderRadius: 5,
    overflow: 'hidden',
    marginTop: 5,
  },
  lowBadge: {
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
  },
  goodBadge: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
  },
  movementCard: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  movementTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  movementName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
    flex: 1,
  },
  movementType: {
    fontWeight: 'bold',
    fontSize: 13,
  },
  addText: {
    color: '#16a34a',
  },
  reduceText: {
    color: '#dc2626',
  },
  noteText: {
    color: '#475569',
    fontSize: 12,
    marginTop: 5,
  },
  muted: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 4,
  },
  emptyText: {
    color: '#64748b',
    fontSize: 13,
    lineHeight: 20,
  },
  error: {
    color: '#dc2626',
    textAlign: 'center',
    marginBottom: 15,
  },
  retryButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
