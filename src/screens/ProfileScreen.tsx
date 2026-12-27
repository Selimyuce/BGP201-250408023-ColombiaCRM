import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { STAFF_LIST } from '../constants/staff';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';

export default function ProfileScreen() {
  const { profile, firebaseUser, logout } = useAuth();

  const isManager = profile?.role === 'manager';

  const handleLogout = () => {
    Alert.alert('Çıkış Yap', 'Oturumu kapatmak istediğinize emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Çıkış Yap',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
          } catch (error) {
            const msg =
              error instanceof Error
                ? error.message
                : 'Çıkış yapılırken bir hata oluştu.';
            Alert.alert('Hata', msg);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {/* Kullanıcı Kartı */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={34} color={COLORS.white} />
        </View>
        <Text style={styles.name}>
          {profile?.fullName ?? 'İsmet Selim Yüce'}
        </Text>
        <Text style={styles.email}>
          {firebaseUser?.email ?? profile?.email ?? ''}
        </Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleBadgeText}>
            {isManager ? 'Yönetici / Vardiya Müdürü' : 'Barista'} •{' '}
            {profile?.storeName ?? 'Mogan Şubesi'}
          </Text>
        </View>
      </View>

      {/* Şube Kadrosu Özeti */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Ionicons name="people-outline" size={20} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>
            Mogan Şubesi Kadrosu ({STAFF_LIST.length} Kişi)
          </Text>
        </View>

        {STAFF_LIST.map((member) => (
          <View key={member.id} style={styles.staffRow}>
            <Text style={styles.staffName}>{member.fullName}</Text>
            <Text style={styles.staffTitle}>{member.title}</Text>
          </View>
        ))}
      </View>

      {/* Çıkış Butonu */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color={COLORS.white} />
        <Text style={styles.logoutText}>Çıkış Yap</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  name: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  email: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
    marginTop: 2,
  },
  roleBadge: {
    marginTop: SPACING.sm,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  roleBadgeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.primary,
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
    paddingBottom: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  staffRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs + 2,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
  },
  staffName: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  staffTitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
  },
  logoutBtn: {
    backgroundColor: '#C62828',
    borderRadius: RADIUS.sm,
    paddingVertical: SPACING.md - 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  logoutText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
  },
});