import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  addDoc,
  deleteDoc,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';

type OpsTab = 'checklist' | 'skt' | 'announcements' | 'zreport';

const OPENING_ITEMS = [
  'Espresso makinesi ısınma ve basınç kontrolü',
  'Değirmen kalibrasyonu (shot süresi testi)',
  'Günlük süt ve şurup SKT kontrolü',
  'Buz haznesi temizliği ve doluluk kontrolü',
  'Kasa açılış sayımı ve tezgah hazırlığı',
];

const CLOSING_ITEMS = [
  'Espresso makinesi backflush temizliği',
  'Buhar çubuğu ve özel salep bezi dezenfeksiyonu',
  'Sütlerin ve konsantrelerin dolaba kaldırılması',
  'Çöp, bulaşık ve tezgah genel temizliği',
  'Gün sonu kasa sayımı ve Z-Raporu girişi',
];

interface CheckState {
  done: boolean;
  by?: string;
  at?: string;
}

interface SktRecord {
  id: string;
  productName: string;
  hoursValid: number;
  openedAt: number;
  addedBy: string;
}

interface WasteRecord {
  id: string;
  itemName: string;
  amount: string;
  reason: string;
  createdBy: string;
  createdAt: number;
}

interface Announcement {
  id: string;
  title: string;
  message: string;
  createdBy: string;
  createdAt: number;
}

interface ShiftRequest {
  id: string;
  staffName: string;
  detail: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
}

interface ZReport {
  id: string;
  dateKey: string;
  cash: string;
  card: string;
  diff: string;
  note: string;
  createdBy: string;
  createdAt: number;
}

export default function OperationsScreen() {
  const { profile } = useAuth();
  const isManager = profile?.role === 'manager';
  const userName = profile?.fullName ?? 'Personel';
  const todayKey = new Date().toISOString().slice(0, 10);

  const [tab, setTab] = useState<OpsTab>('checklist');

  // Checklist
  const [checklistType, setChecklistType] = useState<'opening' | 'closing'>('opening');
  const [checks, setChecks] = useState<Record<string, CheckState>>({});

  // SKT & Zayi
  const [sktList, setSktList] = useState<SktRecord[]>([]);
  const [sktName, setSktName] = useState('');
  const [sktHours, setSktHours] = useState('24');
  const [wasteList, setWasteList] = useState<WasteRecord[]>([]);
  const [wasteName, setWasteName] = useState('');
  const [wasteAmount, setWasteAmount] = useState('');
  const [wasteReason, setWasteReason] = useState('');

  // Duyuru & İzin
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [annTitle, setAnnTitle] = useState('');
  const [annMsg, setAnnMsg] = useState('');
  const [requests, setRequests] = useState<ShiftRequest[]>([]);
  const [reqDetail, setReqDetail] = useState('');

  // Z-Raporu
  const [zReports, setZReports] = useState<ZReport[]>([]);
  const [cash, setCash] = useState('');
  const [card, setCard] = useState('');
  const [diff, setDiff] = useState('0');
  const [zNote, setZNote] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubCheck = onSnapshot(
      doc(db, 'checklists', `${todayKey}_${checklistType}`),
      (snap) => {
        setChecks(snap.exists() ? (snap.data() as Record<string, CheckState>) : {});
      }
    );
    return unsubCheck;
  }, [todayKey, checklistType]);

  useEffect(() => {
    const u1 = onSnapshot(
      query(collection(db, 'skt_records'), orderBy('openedAt', 'desc')),
      (snap) => setSktList(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SktRecord, 'id'>) })))
    );
    const u2 = onSnapshot(
      query(collection(db, 'waste_records'), orderBy('createdAt', 'desc')),
      (snap) => setWasteList(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WasteRecord, 'id'>) })))
    );
    const u3 = onSnapshot(
      query(collection(db, 'announcements'), orderBy('createdAt', 'desc')),
      (snap) => setAnnouncements(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Announcement, 'id'>) })))
    );
    const u4 = onSnapshot(
      query(collection(db, 'shift_requests'), orderBy('createdAt', 'desc')),
      (snap) => setRequests(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ShiftRequest, 'id'>) })))
    );
    const u5 = onSnapshot(
      query(collection(db, 'z_reports'), orderBy('createdAt', 'desc')),
      (snap) => setZReports(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ZReport, 'id'>) })))
    );
    return () => {
      u1(); u2(); u3(); u4(); u5();
    };
  }, []);

  const toggleCheck = async (index: number) => {
    const key = `item_${index}`;
    const current = checks[key]?.done ?? false;
    const nowTime = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    await setDoc(
      doc(db, 'checklists', `${todayKey}_${checklistType}`),
      { [key]: { done: !current, by: userName, at: nowTime } },
      { merge: true }
    );
  };

  const resetChecklist = async () => {
    if (!isManager) return;
    await setDoc(doc(db, 'checklists', `${todayKey}_${checklistType}`), {});
  };

  const addSkt = async () => {
    if (!sktName.trim()) return;
    await addDoc(collection(db, 'skt_records'), {
      productName: sktName.trim(),
      hoursValid: Number(sktHours) || 24,
      openedAt: Date.now(),
      addedBy: userName,
    });
    setSktName('');
  };

  const addWaste = async () => {
    if (!wasteName.trim() || !wasteAmount.trim()) return;
    await addDoc(collection(db, 'waste_records'), {
      itemName: wasteName.trim(),
      amount: wasteAmount.trim(),
      reason: wasteReason.trim() || 'Belirtilmedi',
      createdBy: userName,
      createdAt: Date.now(),
    });
    setWasteName('');
    setWasteAmount('');
    setWasteReason('');
  };

  const addAnnouncement = async () => {
    if (!isManager || !annTitle.trim() || !annMsg.trim()) return;
    await addDoc(collection(db, 'announcements'), {
      title: annTitle.trim(),
      message: annMsg.trim(),
      createdBy: userName,
      createdAt: Date.now(),
    });
    setAnnTitle('');
    setAnnMsg('');
  };

  const addShiftRequest = async () => {
    if (!reqDetail.trim()) return;
    await addDoc(collection(db, 'shift_requests'), {
      staffName: userName,
      detail: reqDetail.trim(),
      status: 'pending',
      createdAt: Date.now(),
    });
    setReqDetail('');
  };

  const updateRequestStatus = async (id: string, status: 'approved' | 'rejected') => {
    if (!isManager) return;
    await setDoc(doc(db, 'shift_requests', id), { status }, { merge: true });
  };

  const saveZReport = async () => {
    if (!isManager || (!cash.trim() && !card.trim())) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'z_reports'), {
        dateKey: todayKey,
        cash: cash.trim() || '0',
        card: card.trim() || '0',
        diff: diff.trim() || '0',
        note: zNote.trim(),
        createdBy: userName,
        createdAt: Date.now(),
      });
      setCash('');
      setCard('');
      setDiff('0');
      setZNote('');
      Alert.alert('Kaydedildi', 'Gün sonu Z-Raporu eklendi.');
    } finally {
      setLoading(false);
    }
  };

  const activeItems = checklistType === 'opening' ? OPENING_ITEMS : CLOSING_ITEMS;

  return (
    <View style={styles.container}>
      {/* Üst Sekmeler */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabScroll}
        contentContainerStyle={{ gap: 6 }}
      >
        {(
          [
            { key: 'checklist', label: 'Rutinler' },
            { key: 'skt', label: 'SKT & Zayi' },
            { key: 'announcements', label: 'Duyuru & İzin' },
            { key: 'zreport', label: 'Kasa / Z-Raporu' },
          ] as Array<{ key: OpsTab; label: string }>
        ).map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tabBtn, tab === t.key && styles.tabBtnActive]}
            onPress={() => setTab(t.key)}
          >
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.content}>
        {/* 1. AÇILIŞ / KAPANIŞ RUTİNİ */}
        {tab === 'checklist' && (
          <View>
            <View style={styles.rowGap}>
              <TouchableOpacity
                style={[styles.subBtn, checklistType === 'opening' && styles.subBtnActive]}
                onPress={() => setChecklistType('opening')}
              >
                <Text style={[styles.subText, checklistType === 'opening' && styles.subTextActive]}>
                  Açılış Rutini
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.subBtn, checklistType === 'closing' && styles.subBtnActive]}
                onPress={() => setChecklistType('closing')}
              >
                <Text style={[styles.subText, checklistType === 'closing' && styles.subTextActive]}>
                  Kapanış Rutini
                </Text>
              </TouchableOpacity>
            </View>

            {activeItems.map((label, idx) => {
              const state = checks[`item_${idx}`];
              return (
                <TouchableOpacity
                  key={idx}
                  style={styles.cardRow}
                  onPress={() => toggleCheck(idx)}
                >
                  <Ionicons
                    name={state?.done ? 'checkbox' : 'square-outline'}
                    size={24}
                    color={state?.done ? COLORS.secondary : COLORS.primary}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardTitle, state?.done && styles.doneText]}>
                      {label}
                    </Text>
                    {state?.done && (
                      <Text style={styles.metaGreen}>
                        ✓ {state.by} • {state.at}
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}

            {isManager && (
              <TouchableOpacity style={styles.secondaryAction} onPress={resetChecklist}>
                <Text style={styles.secondaryActionText}>Bugünkü Listeyi Sıfırla</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* 2. SKT & ZAYİ TAKİBİ */}
        {tab === 'skt' && (
          <View>
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>SKT Etiketi Ekle (Matcha, Süt, Şurup)</Text>
              <View style={styles.rowGap}>
                <TextInput
                  style={[styles.input, { flex: 2 }]}
                  placeholder="Ürün (örn: Matcha Konsantre)"
                  placeholderTextColor={COLORS.textLight}
                  value={sktName}
                  onChangeText={setSktName}
                />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Saat"
                  keyboardType="numeric"
                  value={sktHours}
                  onChangeText={setSktHours}
                />
              </View>
              <TouchableOpacity style={styles.primaryBtn} onPress={addSkt}>
                <Text style={styles.primaryBtnText}>Açılış Saati Kaydet</Text>
              </TouchableOpacity>
            </View>

            {sktList.map((item) => {
              const expireAt = item.openedAt + item.hoursValid * 3600 * 1000;
              const hoursLeft = Math.round((expireAt - Date.now()) / (3600 * 1000));
              const expired = hoursLeft <= 0;
              return (
                <View key={item.id} style={[styles.cardRow, expired && styles.cardExpired]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{item.productName}</Text>
                    <Text style={expired ? styles.metaRed : styles.metaText}>
                      {expired ? 'SÜRESİ DOLDU!' : `Kalan: ~${hoursLeft} saat`} • {item.addedBy}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => deleteDoc(doc(db, 'skt_records', item.id))}>
                    <Ionicons name="trash-outline" size={20} color="#C62828" />
                  </TouchableOpacity>
                </View>
              );
            })}

            <View style={[styles.card, { marginTop: SPACING.md }]}>
              <Text style={styles.sectionTitle}>Zayi (Fire) Kaydı Ekle</Text>
              <TextInput
                style={styles.input}
                placeholder="Ürün (örn: Tam Yağlı Süt)"
                placeholderTextColor={COLORS.textLight}
                value={wasteName}
                onChangeText={setWasteName}
              />
              <View style={styles.rowGap}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Miktar (örn: 1 lt)"
                  placeholderTextColor={COLORS.textLight}
                  value={wasteAmount}
                  onChangeText={setWasteAmount}
                />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Sebep (örn: Bozulma)"
                  placeholderTextColor={COLORS.textLight}
                  value={wasteReason}
                  onChangeText={setWasteReason}
                />
              </View>
              <TouchableOpacity style={styles.primaryBtn} onPress={addWaste}>
                <Text style={styles.primaryBtnText}>Zayi Kaydet</Text>
              </TouchableOpacity>
            </View>

            {wasteList.map((w) => (
              <View key={w.id} style={styles.card}>
                <Text style={styles.cardTitle}>
                  {w.itemName} ({w.amount})
                </Text>
                <Text style={styles.metaText}>
                  Sebep: {w.reason} • {w.createdBy}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* 3. DUYURULAR & İZİN TALEPLERİ */}
        {tab === 'announcements' && (
          <View>
            {isManager && (
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Yeni Duyuru Yayınla</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Başlık"
                  placeholderTextColor={COLORS.textLight}
                  value={annTitle}
                  onChangeText={setAnnTitle}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Duyuru mesajı..."
                  placeholderTextColor={COLORS.textLight}
                  value={annMsg}
                  onChangeText={setAnnMsg}
                />
                <TouchableOpacity style={styles.primaryBtn} onPress={addAnnouncement}>
                  <Text style={styles.primaryBtnText}>Duyuruyu Sabitle</Text>
                </TouchableOpacity>
              </View>
            )}

            {announcements.map((a) => (
              <View key={a.id} style={styles.card}>
                <Text style={styles.cardTitle}>{a.title}</Text>
                <Text style={styles.metaText}>{a.message}</Text>
                <Text style={styles.tinyMeta}>Yayınlayan: {a.createdBy}</Text>
              </View>
            ))}

            <View style={[styles.card, { marginTop: SPACING.md }]}>
              <Text style={styles.sectionTitle}>İzin / Vardiya Değişim Talebi</Text>
              <TextInput
                style={styles.input}
                placeholder="Örn: Cuma akşam yerine Cumartesi sabah..."
                placeholderTextColor={COLORS.textLight}
                value={reqDetail}
                onChangeText={setReqDetail}
              />
              <TouchableOpacity style={styles.primaryBtn} onPress={addShiftRequest}>
                <Text style={styles.primaryBtnText}>Talep Gönder</Text>
              </TouchableOpacity>
            </View>

            {requests.map((r) => (
              <View key={r.id} style={styles.card}>
                <Text style={styles.cardTitle}>{r.staffName}</Text>
                <Text style={styles.metaText}>{r.detail}</Text>
                <Text style={styles.tinyMeta}>
                  Durum:{' '}
                  {r.status === 'pending'
                    ? 'Bekliyor'
                    : r.status === 'approved'
                    ? 'Onaylandı'
                    : 'Reddedildi'}
                </Text>
                {isManager && r.status === 'pending' && (
                  <View style={[styles.rowGap, { marginTop: 6 }]}>
                    <TouchableOpacity
                      style={[styles.subBtn, { backgroundColor: '#2E7D32', borderColor: '#2E7D32' }]}
                      onPress={() => updateRequestStatus(r.id, 'approved')}
                    >
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>Onayla</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.subBtn, { backgroundColor: '#C62828', borderColor: '#C62828' }]}
                      onPress={() => updateRequestStatus(r.id, 'rejected')}
                    >
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>Reddet</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* 4. KASA / Z-RAPORU & DEVİR NOTU */}
        {tab === 'zreport' && (
          <View>
            {isManager && (
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Gün Sonu Z-Raporu ({todayKey})</Text>
                <View style={styles.rowGap}>
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Nakit (₺)"
                    keyboardType="numeric"
                    value={cash}
                    onChangeText={setCash}
                  />
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Kart (₺)"
                    keyboardType="numeric"
                    value={card}
                    onChangeText={setCard}
                  />
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Fark (₺)"
                    keyboardType="numeric"
                    value={diff}
                    onChangeText={setDiff}
                  />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Vardiya devir notu..."
                  placeholderTextColor={COLORS.textLight}
                  value={zNote}
                  onChangeText={setZNote}
                />
                <TouchableOpacity style={styles.primaryBtn} onPress={saveZReport} disabled={loading}>
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.primaryBtnText}>Z-Raporu Kaydet</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {zReports.map((z) => {
              const total = (Number(z.cash) || 0) + (Number(z.card) || 0);
              return (
                <View key={z.id} style={styles.card}>
                  <Text style={styles.cardTitle}>
                    {z.dateKey} • Toplam: {total} ₺
                  </Text>
                  <Text style={styles.metaText}>
                    Nakit: {z.cash} ₺ | Kart: {z.card} ₺ | Fark: {z.diff} ₺
                  </Text>
                  {!!z.note && <Text style={styles.tinyMeta}>Not: {z.note}</Text>}
                  <Text style={styles.tinyMeta}>Kaydeden: {z.createdBy}</Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SPACING.md },
  tabScroll: { maxHeight: 42, marginBottom: SPACING.sm },
  tabBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabText: { fontSize: FONT_SIZES.xs, fontWeight: '600', color: COLORS.textLight },
  tabTextActive: { color: COLORS.white },
  content: { paddingBottom: SPACING.xl, gap: SPACING.sm },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xs,
    gap: 6,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xs,
  },
  cardExpired: { borderColor: '#E53935', backgroundColor: '#FFF5F5' },
  sectionTitle: { fontSize: FONT_SIZES.sm, fontWeight: 'bold', color: COLORS.primary },
  cardTitle: { fontSize: FONT_SIZES.sm, fontWeight: 'bold', color: COLORS.text },
  doneText: { textDecorationLine: 'line-through', color: COLORS.textLight },
  metaText: { fontSize: FONT_SIZES.xs, color: COLORS.textLight },
  metaGreen: { fontSize: 11, color: '#2E7D32', fontWeight: '600' },
  metaRed: { fontSize: 11, color: '#C62828', fontWeight: 'bold' },
  tinyMeta: { fontSize: 11, color: COLORS.textLight, marginTop: 2 },
  rowGap: { flexDirection: 'row', gap: SPACING.xs, marginBottom: SPACING.xs },
  subBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
  },
  subBtnActive: { backgroundColor: COLORS.secondary, borderColor: COLORS.secondary },
  subText: { fontSize: FONT_SIZES.xs, fontWeight: '600', color: COLORS.text },
  subTextActive: { color: COLORS.white },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 7,
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    paddingVertical: 9,
    alignItems: 'center',
  },
  primaryBtnText: { color: COLORS.white, fontSize: FONT_SIZES.xs, fontWeight: 'bold' },
  secondaryAction: {
    marginTop: SPACING.sm,
    borderWidth: 1,
    borderColor: '#C62828',
    borderRadius: RADIUS.sm,
    paddingVertical: 9,
    alignItems: 'center',
  },
  secondaryActionText: { color: '#C62828', fontSize: FONT_SIZES.xs, fontWeight: 'bold' },
});