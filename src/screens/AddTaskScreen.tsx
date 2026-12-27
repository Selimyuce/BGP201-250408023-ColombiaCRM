import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { STAFF_LIST } from '../constants/staff';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';

type Priority = 'low' | 'medium' | 'high';

export default function AddTaskScreen() {
  const navigation = useNavigation();
  const { profile } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedToName, setAssignedToName] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [submitting, setSubmitting] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Eksik Bilgi', 'Lütfen görev başlığını girin.');
      return;
    }
    if (!assignedToName.trim()) {
      Alert.alert('Eksik Bilgi', 'Lütfen listeden bir personel seçin.');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'tasks'), {
        title: title.trim(),
        description: description.trim(),
        assignedToName: assignedToName.trim(),
        priority,
        completed: false,
        createdAt: Date.now(),
        createdBy: profile?.fullName ?? 'Yönetici',
      });
      navigation.goBack();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Görev kaydedilirken bir hata oluştu.';
      Alert.alert('Hata', message);
    } finally {
      setSubmitting(false);
    }
  };

  const priorities: Array<{ key: Priority; label: string }> = [
    { key: 'low', label: 'Düşük' },
    { key: 'medium', label: 'Normal' },
    { key: 'high', label: 'Acil' },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.label}>Görev Başlığı *</Text>
          <TextInput
            style={styles.input}
            placeholder="Örn: Espresso makinesi backflush temizliği"
            placeholderTextColor={COLORS.textLight}
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Atanan Personel *</Text>
          <View style={styles.staffWrap}>
            {STAFF_LIST.map((member) => {
              const isSelected = assignedToName === member.fullName;
              return (
                <TouchableOpacity
                  key={member.id}
                  style={[
                    styles.staffChip,
                    isSelected && styles.staffChipActive,
                  ]}
                  onPress={() => setAssignedToName(member.fullName)}
                >
                  <Text
                    style={[
                      styles.staffChipText,
                      isSelected && styles.staffChipTextActive,
                    ]}
                  >
                    {member.fullName}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Öncelik Seviyesi</Text>
          <View style={styles.priorityRow}>
            {priorities.map((item) => (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.priorityBtn,
                  priority === item.key && styles.priorityBtnActive,
                ]}
                onPress={() => setPriority(item.key)}
              >
                <Text
                  style={[
                    styles.priorityText,
                    priority === item.key && styles.priorityTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Açıklama / Not (Opsiyonel)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Varsa ek detayları yazabilirsiniz..."
            placeholderTextColor={COLORS.textLight}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleSave}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.submitBtnText}>Görevi Kaydet ve Ata</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: SPACING.md },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
    marginTop: SPACING.md,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  textArea: {
    minHeight: 90,
  },
  staffWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  staffChip: {
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  staffChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  staffChipText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
    fontWeight: '600',
  },
  staffChipTextActive: {
    color: COLORS.white,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  priorityBtn: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  priorityBtnActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  priorityText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  priorityTextActive: {
    color: COLORS.white,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    paddingVertical: SPACING.md - 2,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  submitBtnText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
  },
});