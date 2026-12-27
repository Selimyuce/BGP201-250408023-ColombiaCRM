import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { STAFF_LIST } from '../constants/staff';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';

type ShiftType = 'morning' | 'evening' | 'full' | 'off';

interface ShiftOption {
  key: ShiftType;
  label: string;
  time: string;
  hours: number;
  color: string;
}

const SHIFT_OPTIONS: ShiftOption[] = [
  { key: 'morning', label: 'Sabah', time: '07:30 - 16:00', hours: 8.5, color: '#2E7D32' },
  { key: 'evening', label: 'Akşam', time: '14:00 - 23:00', hours: 9, color: '#1565C0' },
  { key: 'full', label: 'Full', time: '08:00 - 22:00', hours: 14, color: '#E65100' },
  { key: 'off', label: 'İzinli', time: 'Off', hours: 0, color: '#757575' },
];

const DAYS = [
  { key: 'mon', label: 'Pzt' },
  { key: 'tue', label: 'Sal' },
  { key: 'wed', label: 'Çar' },
  { key: 'thu', label: 'Per' },
  { key: 'fri', label: 'Cum' },
  { key: 'sat', label: 'Cmt' },
  { key: 'sun', label: 'Paz' },
];

export default function ShiftsScreen() {
  const { profile } = useAuth();
  const isManager = profile?.role === 'manager';

  const [selectedDay, setSelectedDay] = useState<string>('mon');
  const [allDaysData, setAllDaysData] = useState<
    Record<string, Record<string, string>>
  >({});
  const [loading, setLoading] = useState<boolean>(true);
  const [noteInput, setNoteInput] = useState<string>('');
  const [savingNote, setSavingNote] = useState<boolean>(false);

  // Tüm haftayı tek seferde canlı dinle (haftalık saat hesabı için)
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'shifts'),
      (snapshot) => {
        const next: Record<string, Record<string, string>> = {};
        snapshot.docs.forEach((d) => {
          next[d.id] = d.data() as Record<string, string>;
        });
        setAllDaysData(next);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  // Seçili günün notunu input'a yükle
  useEffect(() => {
    const dayDoc = allDaysData[selectedDay];
    setNoteInput(typeof dayDoc?.note === 'string' ? dayDoc.note : '');
  }, [selectedDay, allDaysData]);

  const currentDayMap = allDaysData[selectedDay] ?? {};

  const cycleShift = async (staffId: string, staffName: string) => {
    if (!isManager) {
      Alert.alert(
        'Yetkisiz İşlem',
        'Vardiya programını yalnızca şube veya vardiya müdürü düzenleyebilir.'
      );
      return;
    }

    const current = (currentDayMap[staffId] as ShiftType) ?? 'off';
    const order: ShiftType[] = ['morning', 'evening', 'full', 'off'];
    const nextIndex = (order.indexOf(current) + 1) % order.length;
    const nextShift = order[nextIndex];

    try {
      await setDoc(
        doc(db, 'shifts', selectedDay),
        { [staffId]: nextShift },
        { merge: true }
      );
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : `${staffName} için vardiya güncellenemedi.`;
      Alert.alert('Hata', msg);
    }
  };

  const saveDayNote = async () => {
    if (!isManager) return;
    setSavingNote(true);
    try {
      await setDoc(
        doc(db, 'shifts', selectedDay),
        { note: noteInput.trim() },
        { merge: true }
      );
      Alert.alert('Kaydedildi', 'Günlük vardiya notu güncellendi.');
    } catch {
      Alert.alert('Hata', 'Not kaydedilirken bir sorun oluştu.');
    } finally {
      setSavingNote(false);
    }
  };

  const getShiftInfo = (type: ShiftType): ShiftOption => {
    return (
      SHIFT_OPTIONS.find((item) => item.key === type) ?? SHIFT_OPTIONS[3]
    );
  };

  // Personel bazlı haftalık toplam saat hesabı
  const weeklyHoursMap = useMemo(() => {
    const map: Record<string, number> = {};
    STAFF_LIST.forEach((member) => {
      let total = 0;
      DAYS.forEach((day) => {
        const shift = (allDaysData[day.key]?.[member.id] as ShiftType) ?? 'off';
        total += getShiftInfo(shift).hours;
      });
      map[member.id] = total;
    });
    return map;
  }, [allDaysData]);

  // Seçili gün için özet sayılar
  const daySummary = useMemo(() => {
    const counts = { morning: 0, evening: 0, full: 0, off: 0 };
    STAFF_LIST.forEach((member) => {
      const shift = (currentDayMap[member.id] as ShiftType) ?? 'off';
      if (shift in counts) counts[shift] += 1;
    });
    return counts;
  }, [currentDayMap]);

  return (
    <View style={styles.container}>
      {/* Gün Seçici */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.daysScroll}
        contentContainerStyle={styles.daysContainer}
      >
        {DAYS.map((day) => {
          const active = selectedDay === day.key;
          return (
            <TouchableOpacity
              key={day.key}
              style={[styles.dayBtn, active && styles.dayBtnActive]}
              onPress={() => setSelectedDay(day.key)}
            >
              <Text style={[styles.dayText, active && styles.dayTextActive]}>
                {day.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Günlük Özet Çubuğu */}
      <View style={styles.summaryRow}>
        <Text style={[styles.summaryPill, { color: '#2E7D32' }]}>
          Sabah: {daySummary.morning}
        </Text>
        <Text style={[styles.summaryPill, { color: '#1565C0' }]}>
          Akşam: {daySummary.evening}
        </Text>
        <Text style={[styles.summaryPill, { color: '#E65100' }]}>
          Full: {daySummary.full}
        </Text>
        <Text style={[styles.summaryPill, { color: '#757575' }]}>
          İzin: {daySummary.off}
        </Text>
      </View>

      {/* Günlük Vardiya Notu */}
      <View style={styles.noteCard}>
        <View style={styles.noteHeader}>
          <Ionicons name="document-text-outline" size={16} color={COLORS.primary} />
          <Text style={styles.noteLabel}>Günlük Vardiya Notu</Text>
        </View>
        {isManager ? (
          <View style={styles.noteInputRow}>
            <TextInput
              style={styles.noteInput}
              placeholder="Örn: Akşam yoğunluk bekleniyor..."
              placeholderTextColor={COLORS.textLight}
              value={noteInput}
              onChangeText={setNoteInput}
            />
            <TouchableOpacity
              style={styles.noteSaveBtn}
              onPress={saveDayNote}
              disabled={savingNote}
            >
              <Text style={styles.noteSaveText}>
                {savingNote ? '...' : 'Kaydet'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={styles.noteReadOnly}>
            {noteInput.trim() || 'Bu gün için eklenmiş not bulunmuyor.'}
          </Text>
        )}
      </View>

      {/* Personel Listesi */}
      {loading ? (
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
          style={{ marginTop: SPACING.xl }}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {STAFF_LIST.map((member) => {
            const shiftType = (currentDayMap[member.id] as ShiftType) ?? 'off';
            const info = getShiftInfo(shiftType);
            const totalHours = weeklyHoursMap[member.id] ?? 0;

            return (
              <TouchableOpacity
                key={member.id}
                style={styles.card}
                activeOpacity={isManager ? 0.7 : 1}
                onPress={() => cycleShift(member.id, member.fullName)}
              >
                <View>
                  <Text style={styles.name}>{member.fullName}</Text>
                  <Text style={styles.role}>
                    {member.title} • Haftalık: {totalHours} sa
                  </Text>
                </View>

                <View style={[styles.badge, { backgroundColor: info.color }]}>
                  <Text style={styles.badgeTitle}>{info.label}</Text>
                  <Text style={styles.badgeTime}>{info.time}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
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
  daysScroll: {
    maxHeight: 48,
    marginBottom: SPACING.sm,
  },
  daysContainer: {
    gap: SPACING.xs,
    alignItems: 'center',
  },
  dayBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dayBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  dayTextActive: {
    color: COLORS.white,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
  },
  summaryPill: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  noteCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  noteLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primary,
  },
  noteInputRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    alignItems: 'center',
  },
  noteInput: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
  },
  noteSaveBtn: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
  },
  noteSaveText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.xs,
    fontWeight: 'bold',
  },
  noteReadOnly: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
  },
  list: {
    paddingBottom: SPACING.xl,
    gap: SPACING.sm,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  role: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    minWidth: 108,
  },
  badgeTitle: {
    color: COLORS.white,
    fontSize: FONT_SIZES.sm,
    fontWeight: 'bold',
  },
  badgeTime: {
    color: COLORS.white,
    fontSize: 10,
    opacity: 0.9,
  },
});