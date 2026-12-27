import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { fetchMoganWeather, WeatherData } from '../services/weather';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../navigation/types';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  assignedToName: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  createdAt?: number;
  createdBy?: string;
  completedAt?: number | null;
  completedBy?: string | null;
}

type FilterType = 'all' | 'pending' | 'completed';

export default function TasksScreen() {
  const { profile } = useAuth();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null);

  useEffect(() => {
    fetchMoganWeather().then(setWeather);
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'tasks'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: TaskItem[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<TaskItem, 'id'>),
        }));
        setTasks(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  const isManager = profile?.role === 'manager';

  const toggleTask = async (task: TaskItem) => {
    const willComplete = !task.completed;
    try {
      await updateDoc(doc(db, 'tasks', task.id), {
        completed: willComplete,
        completedAt: willComplete ? Date.now() : null,
        completedBy: willComplete
          ? profile?.fullName ?? 'Personel'
          : null,
      });
    } catch (error) {
      Alert.alert('Hata', 'Görev durumu güncellenemedi.');
      console.error('Görev güncellenemedi:', error);
    }
  };

  const handleDeleteTask = (task: TaskItem) => {
    Alert.alert(
      'Görevi Sil',
      `"${task.title}" görevini silmek istediğinize emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'tasks', task.id));
              setSelectedTask(null);
            } catch {
              Alert.alert('Hata', 'Görev silinirken bir sorun oluştu.');
            }
          },
        },
      ]
    );
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.assignedToName.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;
      if (filter === 'pending') return !t.completed;
      if (filter === 'completed') return t.completed;
      return true;
    });
  }, [tasks, searchQuery, filter]);

  const getPriorityLabel = (priority: TaskItem['priority']) => {
    if (priority === 'high') return 'Acil';
    if (priority === 'medium') return 'Normal';
    return 'Düşük';
  };

  const getPriorityColor = (priority: TaskItem['priority']) => {
    if (priority === 'high') return '#C62828';
    if (priority === 'medium') return '#EF6C00';
    return '#2E7D32';
  };

  const formatTime = (timestamp?: number | null) => {
    if (!timestamp) return '-';
    const date = new Date(timestamp);
    return date.toLocaleString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <View style={styles.container}>
      {/* Üst Bilgi ve Hava Durumu Kartı */}
      <View style={styles.weatherCard}>
        <View>
          <Text style={styles.greeting}>
            Merhaba, {profile?.fullName ?? 'Personel'}
          </Text>
          <Text style={styles.branchText}>
            {profile?.storeName ?? 'Mogan Şubesi'} •{' '}
            {isManager ? 'Vardiya Müdürü' : 'Barista'}
          </Text>
        </View>
        {weather && (
          <View style={styles.weatherRight}>
            <Ionicons
              name={weather.icon as keyof typeof Ionicons.glyphMap}
              size={24}
              color={COLORS.white}
            />
            <Text style={styles.tempText}>{weather.temp}°C</Text>
          </View>
        )}
      </View>

      {/* Arama Çubuğu */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={COLORS.textLight} />
        <TextInput
          style={styles.searchInput}
          placeholder="Görev veya personel ara..."
          placeholderTextColor={COLORS.textLight}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Filtre Butonları */}
      <View style={styles.filterRow}>
        {(
          [
            { key: 'all', label: `Tümü (${tasks.length})` },
            {
              key: 'pending',
              label: `Bekleyen (${tasks.filter((t) => !t.completed).length})`,
            },
            {
              key: 'completed',
              label: `Biten (${tasks.filter((t) => t.completed).length})`,
            },
          ] as Array<{ key: FilterType; label: string }>
        ).map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[
              styles.filterBtn,
              filter === item.key && styles.filterBtnActive,
            ]}
            onPress={() => setFilter(item.key)}
          >
            <Text
              style={[
                styles.filterText,
                filter === item.key && styles.filterTextActive,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Görev Listesi */}
      {loading ? (
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
          style={{ marginTop: SPACING.xl }}
        />
      ) : (
        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 90 }}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              Henüz gösterilecek görev bulunmuyor.
            </Text>
          }
          renderItem={({ item }) => (
            <View
              style={[styles.taskCard, item.completed && styles.taskCardDone]}
            >
              <TouchableOpacity
                onPress={() => toggleTask(item)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons
                  name={item.completed ? 'checkbox' : 'square-outline'}
                  size={26}
                  color={item.completed ? COLORS.secondary : COLORS.primary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.taskContent}
                onPress={() => setSelectedTask(item)}
              >
                <Text
                  style={[
                    styles.taskTitle,
                    item.completed && styles.taskTitleDone,
                  ]}
                >
                  {item.title}
                </Text>
                <Text style={styles.taskMeta}>
                  Atanan: {item.assignedToName} •{' '}
                  <Text style={{ color: getPriorityColor(item.priority), fontWeight: '700' }}>
                    {getPriorityLabel(item.priority)}
                  </Text>
                </Text>
                {item.completed && item.completedBy && (
                  <Text style={styles.doneLog}>
                    ✓ {item.completedBy} ({formatTime(item.completedAt)})
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity onPress={() => setSelectedTask(item)}>
                <Ionicons
                  name="information-circle-outline"
                  size={22}
                  color={COLORS.textLight}
                />
              </TouchableOpacity>
            </View>
          )}
        />
      )}

      {/* Görev Detay Modalı */}
      <Modal
        visible={!!selectedTask}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedTask(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {selectedTask && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{selectedTask.title}</Text>
                  <TouchableOpacity onPress={() => setSelectedTask(null)}>
                    <Ionicons name="close" size={24} color={COLORS.text} />
                  </TouchableOpacity>
                </View>

                <Text style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Atanan: </Text>
                  {selectedTask.assignedToName}
                </Text>
                <Text style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Öncelik: </Text>
                  {getPriorityLabel(selectedTask.priority)}
                </Text>
                <Text style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Oluşturan: </Text>
                  {selectedTask.createdBy ?? 'Yönetici'} (
                  {formatTime(selectedTask.createdAt)})
                </Text>
                {selectedTask.completed && (
                  <Text style={[styles.detailRow, { color: '#2E7D32' }]}>
                    <Text style={styles.detailLabel}>Tamamlayan: </Text>
                    {selectedTask.completedBy ?? 'Personel'} (
                    {formatTime(selectedTask.completedAt)})
                  </Text>
                )}

                <View style={styles.descBox}>
                  <Text style={styles.detailLabel}>Açıklama / Not:</Text>
                  <Text style={styles.descText}>
                    {selectedTask.description?.trim() || 'Ek açıklama girilmemiş.'}
                  </Text>
                </View>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: COLORS.primary }]}
                    onPress={() => {
                      toggleTask(selectedTask);
                      setSelectedTask(null);
                    }}
                  >
                    <Text style={styles.actionBtnText}>
                      {selectedTask.completed
                        ? 'Tekrar Aç'
                        : 'Tamamlandı İşaretle'}
                    </Text>
                  </TouchableOpacity>

                  {isManager && (
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: '#C62828' }]}
                      onPress={() => handleDeleteTask(selectedTask)}
                    >
                      <Text style={styles.actionBtnText}>Görevi Sil</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Sadece Vardiya Müdürü Görür: + Görev Ata */}
      {isManager && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('AddTask')}
        >
          <Ionicons name="add" size={28} color={COLORS.white} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
  },
  weatherCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  greeting: {
    color: COLORS.white,
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
  },
  branchText: {
    color: COLORS.background,
    fontSize: FONT_SIZES.xs,
    marginTop: 2,
  },
  weatherRight: {
    alignItems: 'center',
  },
  tempText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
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
    paddingHorizontal: SPACING.sm,
    color: COLORS.text,
    fontSize: FONT_SIZES.sm,
  },
  filterRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  filterBtnActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  filterText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
    fontWeight: '600',
  },
  filterTextActive: {
    color: COLORS.white,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  taskCardDone: {
    opacity: 0.78,
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  taskTitleDone: {
    textDecorationLine: 'line-through',
    color: COLORS.textLight,
  },
  taskMeta: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
    marginTop: 2,
  },
  doneLog: {
    fontSize: 11,
    color: '#2E7D32',
    marginTop: 3,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textLight,
    marginTop: SPACING.xl,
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
    marginBottom: SPACING.md,
  },
  modalTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    flex: 1,
    paddingRight: SPACING.sm,
  },
  detailRow: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  detailLabel: {
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  descBox: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  descText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    marginTop: 4,
  },
  modalActions: {
    gap: SPACING.sm,
  },
  actionBtn: {
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
  },
  actionBtnText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: FONT_SIZES.sm,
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