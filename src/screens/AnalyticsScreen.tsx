import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../services/firebase';
import { STAFF_LIST, StaffMember } from '../constants/staff';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';

type ShiftType = 'morning' | 'evening' | 'full' | 'off';
type SortKey = 'completedTasks' | 'totalHours' | 'morningCount' | 'eveningCount';

interface TaskDoc {
  assignedToName?: string;
  completed?: boolean;
  completedBy?: string | null;
  priority?: 'low' | 'medium' | 'high';
}

interface StockDoc {
  quantity?: number;
  minThreshold?: number;
}

interface StaffAnalytics {
  member: StaffMember;
  morningCount: number;
  eveningCount: number;
  fullCount: number;
  offCount: number;
  totalHours: number;
  assignedTasks: number;
  completedTasks: number;
  pendingTasks: number;
  completionRate: number;
  urgentCompleted: number;
}

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

const SHIFT_HOURS: Record<ShiftType, number> = {
  morning: 8.5,
  evening: 9,
  full: 14,
  off: 0,
};

export default function AnalyticsScreen() {
  const [tasks, setTasks] = useState<TaskDoc[]>([]);
  const [shiftsData, setShiftsData] = useState<
    Record<string, Record<string, string>>
  >({});
  const [stocks, setStocks] = useState<StockDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('completedTasks');

  useEffect(() => {
    let loadedTasks = false;
    let loadedShifts = false;
    let loadedStocks = false;

    const checkDone = () => {
      if (loadedTasks && loadedShifts && loadedStocks) {
        setLoading(false);
      }
    };

    const unsubTasks = onSnapshot(collection(db, 'tasks'), (snap) => {
      setTasks(snap.docs.map((d) => d.data() as TaskDoc));
      loadedTasks = true;
      checkDone();
    });

    const unsubShifts = onSnapshot(collection(db, 'shifts'), (snap) => {
      const next: Record<string, Record<string, string>> = {};
      snap.docs.forEach((d) => {
        next[d.id] = d.data() as Record<string, string>;
      });
      setShiftsData(next);
      loadedShifts = true;
      checkDone();
    });

    const unsubStock = onSnapshot(collection(db, 'stock'), (snap) => {
      setStocks(snap.docs.map((d) => d.data() as StockDoc));
      loadedStocks = true;
      checkDone();
    });

    return () => {
      unsubTasks();
      unsubShifts();
      unsubStock();
    };
  }, []);

  // Personel bazlı metrik hesaplamaları
  const staffStats = useMemo<StaffAnalytics[]>(() => {
    return STAFF_LIST.map((member) => {
      let morningCount = 0;
      let eveningCount = 0;
      let fullCount = 0;
      let offCount = 0;
      let totalHours = 0;

      DAYS.forEach((day) => {
        const shift = (shiftsData[day]?.[member.id] as ShiftType) ?? 'off';
        if (shift === 'morning') morningCount += 1;
        else if (shift === 'evening') eveningCount += 1;
        else if (shift === 'full') fullCount += 1;
        else offCount += 1;

        totalHours += SHIFT_HOURS[shift] ?? 0;
      });

      const assignedList = tasks.filter(
        (t) =>
          t.assignedToName?.trim().toLowerCase() ===
          member.fullName.trim().toLowerCase()
      );
      const assignedTasks = assignedList.length;
      const completedTasks = assignedList.filter((t) => t.completed).length;
      const pendingTasks = assignedTasks - completedTasks;
      const urgentCompleted = assignedList.filter(
        (t) => t.completed && t.priority === 'high'
      ).length;
      const completionRate =
        assignedTasks > 0
          ? Math.round((completedTasks / assignedTasks) * 100)
          : 0;

      return {
        member,
        morningCount,
        eveningCount,
        fullCount,
        offCount,
        totalHours,
        assignedTasks,
        completedTasks,
        pendingTasks,
        completionRate,
        urgentCompleted,
      };
    });
  }, [tasks, shiftsData]);

  // Genel şube özeti
  const overview = useMemo(() => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.completed).length;
    const taskRate =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const totalHours = staffStats.reduce((sum, s) => sum + s.totalHours, 0);
    const criticalStock = stocks.filter(
      (s) => (s.quantity ?? 0) <= (s.minThreshold ?? 0)
    ).length;

    return { totalTasks, completedTasks, taskRate, totalHours, criticalStock };
  }, [tasks, staffStats, stocks]);

  // Liderler (en çok görev tamamlayan, en çok saat çalışan)
  const leaders = useMemo(() => {
    const byTasks = [...staffStats].sort(
      (a, b) => b.completedTasks - a.completedTasks
    )[0];
    const byHours = [...staffStats].sort(
      (a, b) => b.totalHours - a.totalHours
    )[0];
    const byOpening = [...staffStats].sort(
      (a, b) => b.morningCount - a.morningCount
    )[0];
    return { byTasks, byHours, byOpening };
  }, [staffStats]);

  // Filtrelenmiş ve sıralanmış liste
  const displayedStaff = useMemo(() => {
    return staffStats
      .filter((s) =>
        s.member.fullName.toLowerCase().includes(search.trim().toLowerCase())
      )
      .sort((a, b) => b[sortBy] - a[sortBy]);
  }, [staffStats, search, sortBy]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {/* Genel Şube KPI Kartları */}
      <View style={styles.kpiGrid}>
        <View style={styles.kpiCard}>
          <Ionicons name="checkmark-done-circle" size={22} color="#2E7D32" />
          <Text style={styles.kpiValue}>%{overview.taskRate}</Text>
          <Text style={styles.kpiLabel}>
            Görev ({overview.completedTasks}/{overview.totalTasks})
          </Text>
        </View>
        <View style={styles.kpiCard}>
          <Ionicons name="time" size={22} color="#1565C0" />
          <Text style={styles.kpiValue}>{overview.totalHours} sa</Text>
          <Text style={styles.kpiLabel}>Haftalık Mesai</Text>
        </View>
        <View style={styles.kpiCard}>
          <Ionicons name="alert-circle" size={22} color="#C62828" />
          <Text style={styles.kpiValue}>{overview.criticalStock}</Text>
          <Text style={styles.kpiLabel}>Kritik Stok</Text>
        </View>
      </View>

      {/* Haftanın Öne Çıkanları */}
      <View style={styles.leaderCard}>
        <View style={styles.leaderHeader}>
          <Ionicons name="trophy-outline" size={18} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>Haftanın Öne Çıkanları</Text>
        </View>
        <View style={styles.leaderRow}>
          <Text style={styles.leaderLabel}>En Çok Görev Biten:</Text>
          <Text style={styles.leaderValue}>
            {leaders.byTasks && leaders.byTasks.completedTasks > 0
              ? `${leaders.byTasks.member.fullName} (${leaders.byTasks.completedTasks})`
              : '-'}
          </Text>
        </View>
        <View style={styles.leaderRow}>
          <Text style={styles.leaderLabel}>En Yüksek Mesai:</Text>
          <Text style={styles.leaderValue}>
            {leaders.byHours && leaders.byHours.totalHours > 0
              ? `${leaders.byHours.member.fullName} (${leaders.byHours.totalHours} sa)`
              : '-'}
          </Text>
        </View>
        <View style={styles.leaderRow}>
          <Text style={styles.leaderLabel}>En Çok Açılış:</Text>
          <Text style={styles.leaderValue}>
            {leaders.byOpening && leaders.byOpening.morningCount > 0
              ? `${leaders.byOpening.member.fullName} (${leaders.byOpening.morningCount} gün)`
              : '-'}
          </Text>
        </View>
      </View>

      {/* Arama ve Sıralama */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={16} color={COLORS.textLight} />
        <TextInput
          style={styles.searchInput}
          placeholder="Personel ara..."
          placeholderTextColor={COLORS.textLight}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.sortScroll}
        contentContainerStyle={{ gap: SPACING.xs }}
      >
        {(
          [
            { key: 'completedTasks', label: 'Göreve Göre' },
            { key: 'totalHours', label: 'Saate Göre' },
            { key: 'morningCount', label: 'Açılışa Göre' },
            { key: 'eveningCount', label: 'Kapanışa Göre' },
          ] as Array<{ key: SortKey; label: string }>
        ).map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[
              styles.sortBtn,
              sortBy === item.key && styles.sortBtnActive,
            ]}
            onPress={() => setSortBy(item.key)}
          >
            <Text
              style={[
                styles.sortText,
                sortBy === item.key && styles.sortTextActive,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Personel Detay Kartları */}
      {displayedStaff.map((s) => (
        <View key={s.member.id} style={styles.staffCard}>
          <View style={styles.staffHeader}>
            <View>
              <Text style={styles.staffName}>{s.member.fullName}</Text>
              <Text style={styles.staffRole}>{s.member.title}</Text>
            </View>
            <View style={styles.hourBadge}>
              <Text style={styles.hourBadgeText}>{s.totalHours} sa</Text>
            </View>
          </View>

          {/* Vardiya Kırılımı */}
          <View style={styles.statGrid}>
            <View style={styles.statBox}>
              <Text style={[styles.statNum, { color: '#2E7D32' }]}>
                {s.morningCount}
              </Text>
              <Text style={styles.statLabel}>Açılış</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statNum, { color: '#1565C0' }]}>
                {s.eveningCount}
              </Text>
              <Text style={styles.statLabel}>Kapanış</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statNum, { color: '#E65100' }]}>
                {s.fullCount}
              </Text>
              <Text style={styles.statLabel}>Full</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statNum, { color: '#757575' }]}>
                {s.offCount}
              </Text>
              <Text style={styles.statLabel}>İzin</Text>
            </View>
          </View>

          {/* Görev Tamamlama Barı */}
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>
                Görev: {s.completedTasks}/{s.assignedTasks} tamamlandı
                {s.urgentCompleted > 0 ? ` (${s.urgentCompleted} acil)` : ''}
              </Text>
              <Text style={styles.progressPercent}>%{s.completionRate}</Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${s.completionRate}%` },
                ]}
              />
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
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
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  kpiGrid: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.sm + 2,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  kpiValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 4,
  },
  kpiLabel: {
    fontSize: 11,
    color: COLORS.textLight,
    marginTop: 2,
    textAlign: 'center',
  },
  leaderCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  leaderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  leaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  leaderLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
  },
  leaderValue: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.text,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xs,
  },
  searchInput: {
    flex: 1,
    paddingVertical: SPACING.xs + 2,
    paddingHorizontal: SPACING.xs,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  sortScroll: {
    marginBottom: SPACING.md,
  },
  sortBtn: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sortBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  sortText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
    fontWeight: '600',
  },
  sortTextActive: {
    color: COLORS.white,
  },
  staffCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
  },
  staffHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  staffName: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  staffRole: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
  },
  hourBadge: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  hourBadgeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  statGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    paddingVertical: SPACING.xs + 2,
    marginBottom: SPACING.sm,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statNum: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.textLight,
  },
  progressSection: {
    marginTop: 2,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  progressTitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
  },
  progressPercent: {
    fontSize: FONT_SIZES.xs,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  progressTrack: {
    height: 8,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: COLORS.border,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.secondary,
    borderRadius: RADIUS.full,
  },
});