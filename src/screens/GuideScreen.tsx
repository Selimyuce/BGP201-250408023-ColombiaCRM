import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  RECIPES,
  STORE_RULES,
  RecipeCategory,
  RecipeItem,
} from '../constants/recipes';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';

const CATEGORIES: RecipeCategory[] = [
  'Tümü',
  'Hot Drinks',
  'Ice Drinks',
  'Blended',
  'Freshes',
];

export default function GuideScreen() {
  const [activeTab, setActiveTab] = useState<'recipes' | 'rules'>('recipes');
  const [category, setCategory] = useState<RecipeCategory>('Tümü');
  const [search, setSearch] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeItem | null>(null);

  const filteredRecipes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return RECIPES.filter((item) => {
      const catMatch = category === 'Tümü' || item.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  return (
    <View style={styles.container}>
      {/* Üst Sekme: Reçeteler / Kurallar */}
      <View style={styles.segment}>
        <TouchableOpacity
          style={[
            styles.segmentBtn,
            activeTab === 'recipes' && styles.segmentBtnActive,
          ]}
          onPress={() => setActiveTab('recipes')}
        >
          <Ionicons
            name="book-outline"
            size={16}
            color={activeTab === 'recipes' ? COLORS.white : COLORS.primary}
          />
          <Text
            style={[
              styles.segmentText,
              activeTab === 'recipes' && styles.segmentTextActive,
            ]}
          >
            Reçeteler ({RECIPES.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.segmentBtn,
            activeTab === 'rules' && styles.segmentBtnActive,
          ]}
          onPress={() => setActiveTab('rules')}
        >
          <Ionicons
            name="shield-checkmark-outline"
            size={16}
            color={activeTab === 'rules' ? COLORS.white : COLORS.primary}
          />
          <Text
            style={[
              styles.segmentText,
              activeTab === 'rules' && styles.segmentTextActive,
            ]}
          >
            Kurallar ({STORE_RULES.length})
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'rules' ? (
        <ScrollView contentContainerStyle={styles.rulesList}>
          {STORE_RULES.map((rule, index) => (
            <View key={rule.id} style={styles.ruleCard}>
              <View style={styles.ruleHeader}>
                <View style={styles.ruleNum}>
                  <Text style={styles.ruleNumText}>{index + 1}</Text>
                </View>
                <Text style={styles.ruleTitle}>{rule.title}</Text>
              </View>
              <Text style={styles.ruleDetail}>{rule.detail}</Text>
            </View>
          ))}
        </ScrollView>
      ) : (
        <>
          {/* Arama */}
          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color={COLORS.textLight} />
            <TextInput
              style={styles.searchInput}
              placeholder="İçecek adı veya kodu ara (örn: Latte, CM)..."
              placeholderTextColor={COLORS.textLight}
              value={search}
              onChangeText={setSearch}
            />
          </View>

          {/* Kategori Filtresi */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.catScroll}
            contentContainerStyle={styles.catContainer}
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.catBtn, active && styles.catBtnActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text
                    style={[styles.catText, active && styles.catTextActive]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Reçete Listesi */}
          <FlatList
            data={filteredRecipes}
            keyExtractor={(item, idx) => `${item.category}-${item.code}-${idx}`}
            contentContainerStyle={{ paddingBottom: SPACING.xl }}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                Aramanızla eşleşen reçete bulunamadı.
              </Text>
            }
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.recipeCard}
                onPress={() => setSelectedRecipe(item)}
              >
                <View style={styles.codeBadge}>
                  <Text style={styles.codeText}>{item.code}</Text>
                </View>
                <View style={styles.recipeInfo}>
                  <Text style={styles.recipeName}>{item.name}</Text>
                  <Text style={styles.recipeCat}>{item.category}</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={COLORS.textLight}
                />
              </TouchableOpacity>
            )}
          />
        </>
      )}

      {/* Reçete Detay Modalı */}
      <Modal
        visible={!!selectedRecipe}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedRecipe(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {selectedRecipe && (
              <ScrollView>
                <View style={styles.modalHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalTitle}>
                      {selectedRecipe.name}
                    </Text>
                    <Text style={styles.modalSubtitle}>
                      Kod: {selectedRecipe.code} • {selectedRecipe.category}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedRecipe(null)}>
                    <Ionicons name="close" size={24} color={COLORS.text} />
                  </TouchableOpacity>
                </View>

                <Text style={styles.sectionLabel}>Ölçüler</Text>
                <View style={styles.box}>
                  {Object.entries(selectedRecipe.measurements).map(
                    ([size, val]) => (
                      <View key={size} style={styles.measureRow}>
                        <Text style={styles.sizeKey}>{size}:</Text>
                        <Text style={styles.sizeVal}>{val}</Text>
                      </View>
                    )
                  )}
                </View>

                <Text style={styles.sectionLabel}>Hazırlanış Adımları</Text>
                <View style={styles.box}>
                  {selectedRecipe.steps.map((step, i) => (
                    <Text key={i} style={styles.stepText}>
                      {i + 1}. {step}
                    </Text>
                  ))}
                </View>

                {selectedRecipe.notes.length > 0 && (
                  <>
                    <Text style={styles.sectionLabel}>
                      Dikkat Edilmesi Gerekenler
                    </Text>
                    <View style={styles.noteBox}>
                      {selectedRecipe.notes.map((n, i) => (
                        <Text key={i} style={styles.noteText}>
                          • {n}
                        </Text>
                      ))}
                    </View>
                  </>
                )}

                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setSelectedRecipe(null)}
                >
                  <Text style={styles.closeBtnText}>Kapat</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 3,
    marginBottom: SPACING.sm,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm - 2,
  },
  segmentBtnActive: {
    backgroundColor: COLORS.primary,
  },
  segmentText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  segmentTextActive: {
    color: COLORS.white,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs,
    color: COLORS.text,
    fontSize: FONT_SIZES.sm,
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
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  catText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  catTextActive: {
    color: COLORS.white,
  },
  recipeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.sm + 2,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xs + 2,
    gap: SPACING.sm,
  },
  codeBadge: {
    minWidth: 46,
    paddingHorizontal: 6,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  codeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  recipeInfo: {
    flex: 1,
  },
  recipeName: {
    fontSize: FONT_SIZES.sm,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  recipeCat: {
    fontSize: 11,
    color: COLORS.textLight,
    marginTop: 2,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textLight,
    marginTop: SPACING.xl,
  },
  rulesList: {
    paddingBottom: SPACING.xl,
    gap: SPACING.sm,
  },
  ruleCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  ruleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: 4,
  },
  ruleNum: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleNumText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.xs,
    fontWeight: 'bold',
  },
  ruleTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: 'bold',
    color: COLORS.text,
    flex: 1,
  },
  ruleDetail: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: SPACING.md,
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  modalTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  modalSubtitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  sectionLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: SPACING.sm,
    marginBottom: 4,
  },
  box: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  measureRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  sizeKey: {
    fontSize: FONT_SIZES.xs,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  sizeVal: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
    flex: 1,
  },
  stepText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
    lineHeight: 18,
  },
  noteBox: {
    backgroundColor: '#FFF8E1',
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: '#FFE082',
    gap: 3,
  },
  noteText: {
    fontSize: FONT_SIZES.xs,
    color: '#6D4C41',
    fontWeight: '600',
  },
  closeBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    paddingVertical: SPACING.sm + 2,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  closeBtnText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: FONT_SIZES.sm,
  },
});