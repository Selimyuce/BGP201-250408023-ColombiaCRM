import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  increment,
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';

type StockCategory = 'Kahve' | 'Süt' | 'Şurup' | 'Ambalaj' | 'Diğer';

interface StockItem {
  id: string;
  name: string;
  category?: StockCategory;
  unit: string;
  quantity: number;
  minThreshold: number;
}

const CATEGORIES: Array<'Tümü' | StockCategory> = [
  'Tümü',
  'Kahve',
  'Süt',
  'Şurup',
  'Ambalaj',
  'Diğer',
];

const DEFAULT_STOCK_ITEMS: StockItem[] = [
  { id: 'espresso-bean', name: 'Espresso Çekirdeği', category: 'Kahve', unit: 'kg', quantity: 8, minThreshold: 3 },
  { id: 'oat-milk', name: 'Yulaf Sütü (Barista)', category: 'Süt', unit: 'lt', quantity: 10, minThreshold: 4 },
  { id: 'whole-milk', name: 'Tam Yağlı Süt', category: 'Süt', unit: 'lt', quantity: 18, minThreshold: 6 },
  { id: 'cup-medium', name: 'Karton Bardak (Orta)', category: 'Ambalaj', unit: 'paket', quantity: 6, minThreshold: 2 },
  { id: 'cup-large', name: 'Karton Bardak (Büyük)', category: 'Ambalaj', unit: 'paket', quantity: 4, minThreshold: 2 },
  { id: 'syrup-caramel', name: 'Karamel Şurubu', category: 'Şurup', unit: 'şişe', quantity: 2, minThreshold: 2 },
  { id: 'syrup-vanilla', name: 'Vanilya Şurubu', category: 'Şurup', unit: 'şişe', quantity: 3, minThreshold: 2 },
];

export default function StockScreen() {
  const { profile } = useAuth();
  const isManager = profile?.role === 'manager';

  const [items, setItems] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'Tümü' | StockCategory>('Tümü');

  // Yeni Ürün Modal state'leri
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<StockCategory>('Diğer');
  const [newUnit, setNewUnit] = useState('adet');
  const [newQty, setNewQty] = useState('1');
  const [newMin, setNewMin] = useState('2');
  const [savingNew, setSavingNew] = useState(false);

  // Sipariş Listesi Modal state
  const [orderModalVisible, setOrderModalVisible] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'stock'),
      (snapshot) => {
        const list: StockItem[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<StockItem, 'id'>),
        }));
        setItems(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  const seedDefaults = async () => {
    setSeeding(true);
    try {
      await Promise.all(
        DEFAULT_STOCK_ITEMS.map((item) =>
          setDoc(doc(db, 'stock', item.id), {
            name: item.name,
            category: item.category ?? 'Diğer',
            unit: item.unit,
            quantity: item.quantity,
            minThreshold: item.minThreshold,
          })
        )
      );
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Başlangıç stoğu yüklenemedi.';
      Alert.alert('Hata', msg);
    } finally {
      setSeeding(false);
    }
  };

  const adjustQuantity = async (item: StockItem, delta: number) => {
    if (item.quantity + delta < 0) return;
    try {
      await updateDoc(doc(db, 'stock', item.id), {
        quantity: increment(delta),
      });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Stok güncellenemedi.';
      Alert.alert('Hata', msg);
    }
  };

  const handleAddItem = async () => {
    if (!newName.trim() || !newUnit.trim()) {
      Alert.alert('Eksik Bilgi', 'Lütfen ürün adı ve birimini girin.');
      return;
    }
    const qty = Number(newQty);
    const min = Number(newMin);
    if (Number.isNaN(qty) || qty < 0 || Number.isNaN(min) || min < 0) {
      Alert.alert('Geçersiz Değer', 'Miktar ve kritik sınır 0 veya büyük sayı olmalıdır.');
      return;
    }

    setSavingNew(true);
    try {
      await addDoc(collection(db, 'stock'), {
        name: newName.trim(),
        category: newCategory,
        unit: newUnit.trim(),
        quantity: qty,
        minThreshold: min,
      });
      setNewName('');
      setNewCategory('Diğer');
      setNewUnit('adet');
      setNewQty('1');
      setNewMin('2');
      setAddModalVisible(false);
    } catch {
      Alert.alert('Hata', 'Ürün eklenirken bir sorun oluştu.');
    } finally {
      setSavingNew(false);
    }
  };

  const handleDeleteItem = (item: StockItem) => {
    Alert.alert(
      'Ürünü Sil',
      `"${item.name}" ürününü stok listesinden silmek istediğinize emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'stock', item.id));
            } catch {
              Alert.alert('Hata', 'Ürün silinemedi.');
            }
          },
        },
      ]
    );
  };

  const handleShareOrderList = async () => {
    const lines = criticalItems.map((item) => {
      const rec = Math.max(item.minThreshold * 2 - item.quantity, 1);
      return `• ${item.name} (Mevcut: ${item.quantity}, Sipariş Önerisi: +${rec} ${item.unit})`;
    });
    try {
      await Share.share({
        message: `Mogan Şubesi - Kritik Stok Sipariş Listesi\n\n${lines.join('\n')}`,
      });
    } catch {
      Alert.alert('Hata', 'Sipariş listesi paylaşılamadı.');
    }
  };

  const criticalItems = useMemo(
    () => items.filter((i) => i.quantity <= i.minThreshold),
    [items]
  );

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'Tümü') return items;
    return items.filter((i) => (i.category ?? 'Diğer') === selectedCategory);
  }, [items, selectedCategory]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Kritik Stok Uyarısı + Sipariş Listesi */}
      {criticalItems.length > 0 && (
        <View style={styles.warningBanner}>
          <Ionicons name="warning-outline" size={20} color="#B71C1C" />
          <Text style={styles.warningText}>
            {criticalItems.length} ürün kritik seviyede.
          </Text>
          <TouchableOpacity
            style={styles.orderBtn}
            onPress={() => setOrderModalVisible(true)}
          >
            <Text style={styles.orderBtnText}>Sipariş Listesi</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Kategori Filtreleri */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.catScroll}
        contentContainerStyle={styles.catContainer}
      >
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <TouchableOpacity
              key={cat}
              style={[styles.catBtn, active && styles.catBtnActive]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.catText, active && styles.catTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Ürün Listesi */}
      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 90 }}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              {items.length === 0
                ? 'Henüz kayıtlı stok ürünü bulunmuyor.'
                : 'Bu kategoride ürün bulunmuyor.'}
            </Text>
            {items.length === 0 && (
              <TouchableOpacity
                style={styles.seedBtn}
                onPress={seedDefaults}
                disabled={seeding}
              >
                {seeding ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <Text style={styles.seedBtnText}>
                    + Varsayılan Ürünleri Yükle
                  </Text>
                )}
              </TouchableOpacity>
            )}
          </View>
        }
        renderItem={({ item }) => {
          const isLow = item.quantity <= item.minThreshold;
          return (
            <View style={[styles.card, isLow && styles.cardLow]}>
              <View style={styles.info}>
                <View style={styles.titleRow}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.catTag}>{item.category ?? 'Diğer'}</Text>
                </View>
                <Text style={[styles.meta, isLow && styles.metaLow]}>
                  Kritik Sınır: {item.minThreshold} {item.unit}
                  {isLow ? ' • Sipariş verilmeli' : ''}
                </Text>
              </View>

              <View style={styles.controls}>
                <TouchableOpacity
                  style={styles.ctrlBtn}
                  onPress={() => adjustQuantity(item, -1)}
                >
                  <Ionicons name="remove" size={18} color={COLORS.primary} />
                </TouchableOpacity>

                <Text style={[styles.qty, isLow && styles.qtyLow]}>
                  {item.quantity} {item.unit}
                </Text>

                <TouchableOpacity
                  style={styles.ctrlBtn}
                  onPress={() => adjustQuantity(item, 1)}
                >
                  <Ionicons name="add" size={18} color={COLORS.primary} />
                </TouchableOpacity>

                {isManager && (
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => handleDeleteItem(item)}
                  >
                    <Ionicons name="trash-outline" size={18} color="#C62828" />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        }}
      />

      {/* Yeni Ürün Ekleme Modalı */}
      <Modal
        visible={addModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Yeni Stok Ürünü Ekle</Text>
              <TouchableOpacity onPress={() => setAddModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Ürün Adı *</Text>
            <TextInput
              style={styles.input}
              placeholder="Örn: Filtre Kahve Çekirdeği"
              placeholderTextColor={COLORS.textLight}
              value={newName}
              onChangeText={setNewName}
            />

            <Text style={styles.label}>Kategori</Text>
            <View style={styles.chipWrap}>
              {(['Kahve', 'Süt', 'Şurup', 'Ambalaj', 'Diğer'] as StockCategory[]).map(
                (cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.chip,
                      newCategory === cat && styles.chipActive,
                    ]}
                    onPress={() => setNewCategory(cat)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        newCategory === cat && styles.chipTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                )
              )}
            </View>

            <View style={styles.rowInputs}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Birim</Text>
                <TextInput
                  style={styles.input}
                  placeholder="kg, lt, adet"
                  placeholderTextColor={COLORS.textLight}
                  value={newUnit}
                  onChangeText={setNewUnit}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Miktar</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={newQty}
                  onChangeText={setNewQty}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Kritik Sınır</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={newMin}
                  onChangeText={setNewMin}
                />
              </View>
            </View>

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleAddItem}
              disabled={savingNew}
            >
              {savingNew ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.saveBtnText}>Ürünü Kaydet</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Kritik Stok Sipariş Listesi Modalı */}
      <Modal
        visible={orderModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setOrderModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Kritik Sipariş Listesi</Text>
              <TouchableOpacity onPress={() => setOrderModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <Text style={styles.orderSubtitle}>
              Mogan Şubesi • Tedarik edilmesi gereken ürünler:
            </Text>
            {criticalItems.map((item) => {
              const recommended = Math.max(item.minThreshold * 2 - item.quantity, 1);
              return (
                <View key={item.id} style={styles.orderRow}>
                  <Text style={styles.orderItemName}>• {item.name}</Text>
                  <Text style={styles.orderItemQty}>
                    Mevcut: {item.quantity} | Öneri: +{recommended} {item.unit}
                  </Text>
                </View>
              );
            })}
            <TouchableOpacity
              style={[styles.saveBtn, styles.whatsappBtn]}
              onPress={handleShareOrderList}
            >
              <Ionicons name="logo-whatsapp" size={18} color={COLORS.white} />
              <Text style={styles.saveBtnText}>WhatsApp'ta Paylaş</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveBtn, { marginTop: SPACING.sm }]}
              onPress={() => setOrderModalVisible(false)}
            >
              <Text style={styles.saveBtnText}>Kapat</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Sadece Yönetici Görür: + Ürün Ekle */}
      {isManager && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setAddModalVisible(true)}
        >
          <Ionicons name="add" size={28} color={COLORS.white} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: '#FFEBEE',
    borderWidth: 1,
    borderColor: '#EF9A9A',
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  warningText: {
    color: '#B71C1C',
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    flex: 1,
  },
  orderBtn: {
    backgroundColor: '#C62828',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  orderBtnText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: 'bold',
  },
  catScroll: {
    maxHeight: 40,
    marginBottom: SPACING.sm,
  },
  catContainer: {
    gap: SPACING.xs,
    alignItems: 'center',
  },
  catBtn: {
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  catBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  catText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  catTextActive: {
    color: COLORS.white,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLow: {
    borderColor: '#E53935',
    backgroundColor: '#FFF8F8',
  },
  info: {
    flex: 1,
    paddingRight: SPACING.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  name: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  catTag: {
    fontSize: 10,
    color: COLORS.primary,
    backgroundColor: COLORS.background,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: RADIUS.full,
  },
  meta: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
    marginTop: 2,
  },
  metaLow: {
    color: '#C62828',
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ctrlBtn: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qty: {
    minWidth: 50,
    textAlign: 'center',
    fontSize: FONT_SIZES.xs,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  qtyLow: {
    color: '#C62828',
  },
  deleteBtn: {
    marginLeft: 4,
    padding: 4,
  },
  emptyBox: {
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  emptyText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.sm,
    marginBottom: SPACING.md,
  },
  seedBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.sm,
  },
  seedBtnText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: FONT_SIZES.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  modalTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  label: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SPACING.sm,
    marginBottom: 4,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 8,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
  },
  chipTextActive: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  rowInputs: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    paddingVertical: SPACING.sm + 2,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  whatsappBtn: {
    backgroundColor: '#25D366',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.md,
  },
  saveBtnText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: FONT_SIZES.sm,
  },
  orderSubtitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
    marginBottom: SPACING.sm,
  },
  orderRow: {
    paddingVertical: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
  },
  orderItemName: {
    fontSize: FONT_SIZES.sm,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  orderItemQty: {
    fontSize: FONT_SIZES.xs,
    color: '#C62828',
    marginTop: 2,
  },
  fab: {
    position: 'absolute',
    right: SPACING.lg,
    bottom: SPACING.lg,
    width: 56,
    height: 56,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
});