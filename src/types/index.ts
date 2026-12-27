export type UserRole = 'barista' | 'manager';

export interface Store {
  id: string;
  name: string;
  location: string;
  isAccessible: boolean; // Mogan true, 2. şube false olacak
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  storeId: string;
  storeName: string;
  role: UserRole;
}

export type TaskCategory = 'Haftalık' | 'Temizlik' | 'Stok' | 'Genel';
export type TaskStatus = 'pending' | 'completed';

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  status: TaskStatus;
  storeId: string;
  isGeneral: boolean; // true ise şube geneli, false ise kişiye özel
  assignedToUid?: string;
  assignedToName?: string;
  createdBy: string;
  createdAt: string;
}

export interface ShiftItem {
  id: string;
  storeId: string;
  userUid: string;
  userName: string;
  day: string; // Pazartesi, Salı vb.
  hours: string; // Örn: 08:00 - 16:00
  note?: string; // Örn: Açılış, Kapanış
}

export interface StockItem {
  id: string;
  storeId: string;
  name: string;
  quantity: number;
  unit: 'kg' | 'lt' | 'adet' | 'paket';
  criticalLevel: number;
  updatedAt: string;
}