export interface StaffMember {
  id: string;
  fullName: string;
  title: string;
  role: 'manager' | 'barista';
}

export const STAFF_LIST: StaffMember[] = [
  { id: '1', fullName: 'Yiğit Yürekli', title: 'Mağaza Müdürü', role: 'manager' },
  { id: '2', fullName: 'Kazo', title: 'Vardiya Müdürü', role: 'manager' },
  { id: '3', fullName: 'İrfan', title: 'Vardiya Müdürü', role: 'manager' },
  { id: '4', fullName: 'Selim Yüce', title: 'Barista', role: 'barista' },
  { id: '5', fullName: 'Salih Fırat', title: 'Barista', role: 'barista' },
  { id: '6', fullName: 'Cansu', title: 'Barista', role: 'barista' },
  { id: '7', fullName: 'Ömür', title: 'Barista', role: 'barista' },
  { id: '8', fullName: 'Gizem', title: 'Barista', role: 'barista' },
  { id: '9', fullName: 'Nisa', title: 'Barista', role: 'barista' },
  { id: '10', fullName: 'Rabia', title: 'Barista', role: 'barista' },
];