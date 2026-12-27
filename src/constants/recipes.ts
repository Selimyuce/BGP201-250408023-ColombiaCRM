export type RecipeCategory = 'Tümü' | 'Hot Drinks' | 'Ice Drinks' | 'Blended' | 'Freshes';

export interface RecipeItem {
  code: string;
  name: string;
  category: Exclude<RecipeCategory, 'Tümü'>;
  steps: string[];
  measurements: Record<string, string>;
  notes: string[];
}

export interface RuleItem {
  id: string;
  title: string;
  detail: string;
}

export const STORE_RULES: RuleItem[] = [
  {
    id: 'r1',
    title: 'Espresso Shot Süresi',
    detail: 'Çekilen shotları 10 saniyeden fazla bekletmeyin; şurup varsa hemen karıştırın.',
  },
  {
    id: 'r2',
    title: 'Süt Sıcaklık Standartları',
    detail: 'Standart sütlü sıcak içecekler 72-77°C, ekstra sıcak (Mocha, White Mocha, Salep, Sıcak Çikolata, Equinox, Lotus, Spanish, Ube, Cocoberry) 82-85°C, küçük misafirler için 50°C.',
  },
  {
    id: 'r3',
    title: 'Filtre Kahve & Pompa Standardı',
    detail: 'Filtre kahve 93-96°C arasında olmalı. 30 ml pompa kullanılıyorsa pompa sayısı yerine ml bilgisini baz alın.',
  },
  {
    id: 'r4',
    title: 'İçecek Bildirimi (Shout)',
    detail: 'Misafir adı + içecek boyu + içecek adı şeklinde seslenerek uğurlayın. Örn: "Ahmet Bey Küçük Boy Latte\'niz hazır, teşekkür ederiz."',
  },
  {
    id: 'r5',
    title: 'Bardak Boşluk & Sunum',
    detail: 'Standart içecekler bardak ağzının 6 mm, kremalı/süslü içecekler 12 mm altına kadar doldurulur. Sıcak sade/filtre/salep aksini belirtmedikçe sleeve ile verilir.',
  },
  {
    id: 'r6',
    title: 'Buz & Hijyen Kuralları',
    detail: 'Ölçümleri tezgah üzerinde yapın, buz ilavesini buz haznesi üzerinde yapmayın. Salep için ayrılmış temizlik bezini, lokum ve kurutulmuş meyveler için maşa kullanın.',
  },
  {
    id: 'r7',
    title: 'Matcha Konsantre Hazırlığı',
    detail: '200 ml arıtılmış su + 10 gr matcha toz (tartıyla), blender 1. programda 2 kez çalıştırılır. Shaker üzerine SKT atılır (24 saat geçerli), her kullanım öncesi 10 sn çalkalanır.',
  },
];

export const RECIPES: RecipeItem[] = [
  // ================= HOT DRINKS =================
  {
    code: 'A',
    name: 'AMERICANO',
    category: 'Hot Drinks',
    steps: ['Şurup ekleyin (istenirse)', 'Shot çekin', 'Bardak ağzının 6 mm altına kadar sıcak su doldurun', 'İçecek bildirimi yapın'],
    measurements: {
      '8 OZ': '1 Pompa (10ml) • 1 Shot (7gr)',
      '12 OZ': '2 Pompa (20ml) • 2 Shot (14gr)',
      '16 OZ': '3 Pompa (30ml) • 3 Shot (21gr)',
    },
    notes: ['10 sn bekletmeyin', 'Aksi belirtilmedikçe sleeve ile verilir'],
  },
  {
    code: 'C',
    name: 'CAPPUCCINO',
    category: 'Hot Drinks',
    steps: ['Şurup ekleyin (istenirse)', 'Sütü pitchera bardak boyunun yarısına kadar doldurup köpürtün', 'Shot çekin', '6 mm boşluk kalacak şekilde süt/köpükle tamamlayın'],
    measurements: {
      '8 OZ': '1 Pompa (10ml) • 1 Shot (7gr)',
      '12 OZ': '2 Pompa (20ml) • 1 Shot (7gr)',
      '16 OZ': '3 Pompa (30ml) • 2 Shot (14gr)',
    },
    notes: ['72-77°C, 6-8 sn köpürtün', 'Süt ve köpük eşit olmalı', 'Termometre kullanın'],
  },
  {
    code: 'CM',
    name: 'CARAMEL MACCHIATO',
    category: 'Hot Drinks',
    steps: ['Vanilya şurup ekleyin', 'Sütü ısıtın', 'Shot çekin', '6 mm altına kadar süt/köpük doldurun ve 6x6 ızgara karamel sos sıkın'],
    measurements: {
      '8 OZ': '1 Pompa Vanilya • 1 Shot (7gr)',
      '12 OZ': '2 Pompa Vanilya • 1 Shot (7gr)',
      '16 OZ': '3 Pompa Vanilya • 2 Shot (14gr)',
    },
    notes: ['72-77°C, 3-5 sn havalandırın', '6x6 ızgara karamel sos'],
  },
  {
    code: 'CH',
    name: 'CHAI TEA LATTE',
    category: 'Hot Drinks',
    steps: ['Chai Tea şurup ekleyin', 'Shot çekin (istenirse)', 'Sütü ısıtın', '6 mm altına kadar süt doldurup tarçın ile süsleyin'],
    measurements: {
      '8 OZ': '2 Pompa (20ml) • 1 Shot',
      '12 OZ': '3 Pompa (30ml) • 1 Shot',
      '16 OZ': '4 Pompa (40ml) • 2 Shot',
    },
    notes: ['72-77°C, 3-5 sn havalandırın', 'Aksi belirtilmedikçe tarçın ekleyin'],
  },
  {
    code: 'CL',
    name: 'COOKIES LATTE',
    category: 'Hot Drinks',
    steps: ['Kurabiye ve kavrulmuş badem şurup ekleyin', 'Shot çekin', 'Sütü ısıtın', '12 mm altına kadar süt doldurup krema ile süsleyin'],
    measurements: {
      '8 OZ': '1 Pompa Cookies • 1 Pompa Almond • 1 Shot',
      '12 OZ': '1 Pompa Cookies • 1 Pompa Almond • 1 Shot',
      '16 OZ': '2 Pompa Cookies • 2 Pompa Almond • 2 Shot',
    },
    notes: ['72-77°C, 3-5 sn havalandırın', 'Krema ile süsleyin'],
  },
  {
    code: 'COR',
    name: 'CORTADO',
    category: 'Hot Drinks',
    steps: ['Şurup ekleyin (istenirse)', 'Sütü köpürtün', 'Shot çekin', '6 mm altına gelecek şekilde art ile tamamlayın'],
    measurements: {
      '8 OZ': '1 Pompa (10ml) • 2 Shot (14gr)',
    },
    notes: ['72-77°C, 2 sn havalandırın', 'Fincan ve altlıkta leke olmamalı'],
  },
  {
    code: 'T',
    name: 'ÇAY',
    category: 'Hot Drinks',
    steps: ['Demlenmiş çayı ekleyin', 'Kalanını sıcak su ile tamamlayın', 'Aksi belirtilmedikçe kapalı teslim edin'],
    measurements: {
      '8 OZ': '80ml Dem • 160ml Su',
      '12 OZ': '120ml Dem • 240ml Su',
      '16 OZ': '160ml Dem • 320ml Su',
    },
    notes: ['Çayın demini almış olmasına dikkat edin'],
  },
  {
    code: 'E',
    name: 'ESPRESSO',
    category: 'Hot Drinks',
    steps: ['Kahveyi doğrudan bardağa çekin', 'Bardağı altlığa koyup servis edin'],
    measurements: {
      SOLO: '1 Shot (7gr)',
      DOPPIO: '2 Shot (14gr)',
    },
    notes: ['Doğrudan bardağa çekin'],
  },
  {
    code: 'EC',
    name: 'ESPRESSO CON PANNA',
    category: 'Hot Drinks',
    steps: ['Kahveyi doğrudan bardağa çekin', 'Üzerine çırpılmış krema ekleyin'],
    measurements: {
      SOLO: '1 Shot (7gr)',
      DOPPIO: '2 Shot (14gr)',
    },
    notes: ['Taşırmayacak şekilde dairesel sıkın'],
  },
  {
    code: 'EM',
    name: 'ESPRESSO MACCHIATO',
    category: 'Hot Drinks',
    steps: ['Kahveyi doğrudan bardağa çekin', 'Sütü ısıtın', 'Üzerine leke bırakacak kadar süt köpüğü ekleyin'],
    measurements: {
      SOLO: '1 Shot (7gr)',
      DOPPIO: '2 Shot (14gr)',
    },
    notes: ['72-77°C, 2 sn havalandırın'],
  },
  {
    code: 'EK',
    name: 'EQUINOX',
    category: 'Hot Drinks',
    steps: ['Kurabiye şurup ekleyin', 'Tereyağlı karamel sos (Butterscotch) ekleyin', 'Shot çekin', 'Sütü ısıtın', '12 mm altına kadar doldurup krema ve 6x6 tereyağlı karamel sos sıkın'],
    measurements: {
      '8 OZ': '1 Cookies • 1 Butterscotch • 1 Shot',
      '12 OZ': '1 Cookies • 2 Butterscotch • 1 Shot',
      '16 OZ': '2 Cookies • 3 Butterscotch • 2 Shot',
    },
    notes: ['82-85°C, 3-5 sn havalandırın', '30ml pompa varsa ml baz alın'],
  },
  {
    code: 'FL',
    name: 'FISTIKLI LATTE',
    category: 'Hot Drinks',
    steps: ['Bardağa fıstık şurubu ekleyin', 'Sütü ısıtın', '6 mm altına kadar doldurup fıstık tozu ile süsleyin'],
    measurements: {
      '12 OZ': '30 ml Fıstık Şurubu',
      '16 OZ': '40 ml Fıstık Şurubu',
    },
    notes: ['72-77°C, 3-5 sn havalandırın', 'Aksi belirtilmedikçe fıstık tozu serpin'],
  },
  {
    code: 'BC',
    name: 'FİLTRE KAHVE (SADE)',
    category: 'Hot Drinks',
    steps: ['Şurup ekleyin (istenirse)', 'Bardak ağzının 6 mm altına kadar demlenmiş kahve ekleyin'],
    measurements: {
      '8 OZ': '1 Pompa (10ml)',
      '12 OZ': '2 Pompa (20ml)',
      '16 OZ': '3 Pompa (30ml)',
    },
    notes: ['Kahve sıcaklığı 93-96°C', 'Sleeve ile verilir'],
  },
  {
    code: 'MIS',
    name: 'FİLTRE KAHVE (SÜTLÜ)',
    category: 'Hot Drinks',
    steps: ['Şurup ekleyin (istenirse)', 'Bardağın yarısına kadar filtre kahve ekleyin', 'Sütü ısıtın', '6 mm altına kadar süt doldurun'],
    measurements: {
      '8 OZ': '1 Pompa (10ml)',
      '12 OZ': '2 Pompa (20ml)',
      '16 OZ': '3 Pompa (30ml)',
    },
    notes: ['Kahve 93-96°C, süt 72-77°C (2 sn)', 'Sleeve ile verilir'],
  },
  {
    code: 'FW',
    name: 'FLAT WHITE',
    category: 'Hot Drinks',
    steps: ['Şurup ekleyin (istenirse)', 'Sütü ısıtın', 'Shot çekin', '6 mm altına kadar süt doldurun'],
    measurements: {
      '8 OZ': '1 Pompa • 1 Shot (7gr)',
      '12 OZ': '2 Pompa • 2 Shot (14gr)',
      '16 OZ': '3 Pompa • 3 Shot (21gr)',
    },
    notes: ['72-77°C, 2 sn havalandırın'],
  },
  {
    code: 'L',
    name: 'LATTE',
    category: 'Hot Drinks',
    steps: ['Şurup ekleyin (istenirse)', 'Sütü ısıtın', 'Shot çekin', '6 mm altına kadar süt doldurun'],
    measurements: {
      '8 OZ': '1 Pompa • 1 Shot (7gr)',
      '12 OZ': '2 Pompa • 1 Shot (7gr)',
      '16 OZ': '3 Pompa • 2 Shot (14gr)',
    },
    notes: ['72-77°C, 2 sn havalandırın'],
  },
  {
    code: 'LL',
    name: 'LOTUS LATTE',
    category: 'Hot Drinks',
    steps: ['Butterscotch sos ekleyin', 'Shot çekin', 'Kurabiye tozunu pitchera ekleyin', 'Sütü ısıtın', '12 mm altına doldurup krema ve bol bisküvi tozu ekleyin'],
    measurements: {
      '8 OZ': '1 Butterscotch • 0.5 Shot • 1 Kaşık (25gr) Toz',
      '12 OZ': '1 Butterscotch • 1 Shot • 1 Kaşık (25gr) Toz',
      '16 OZ': '2 Butterscotch • 2 Shot • 2 Kaşık (50gr) Toz',
    },
    notes: ['82-85°C, 2 sn havalandırın'],
  },
  {
    code: 'ML',
    name: 'MATCHA LATTE',
    category: 'Hot Drinks',
    steps: ['Bardağa matcha konsantre ekleyin', 'Sütü ısıtın', '6 mm altına kadar süt doldurun'],
    measurements: {
      '12 OZ': '30 ml Matcha Konsantre',
      '16 OZ': '60 ml Matcha Konsantre',
    },
    notes: ['82-85°C ekstra sıcak (2 sn)', 'Konsantreyi çalkalayın', 'Kubbe kapak kullanın'],
  },
  {
    code: 'MLP',
    name: 'MATCHA LAVENDER & PEACH',
    category: 'Hot Drinks',
    steps: ['Lavanta şurubu ekleyin', 'Şeftali şurubu ekleyin', 'Matcha konsantre ekleyin', 'Sütü ısıtıp 6 mm altına kadar doldurun'],
    measurements: {
      '12 OZ': '2 Lavanta • 1 Şeftali • 30 ml Matcha',
      '16 OZ': '3 Lavanta • 2 Şeftali • 60 ml Matcha',
    },
    notes: ['72-77°C, 2 sn havalandırın'],
  },
  {
    code: 'MSC',
    name: 'MUZLU SICAK ÇİKOLATA',
    category: 'Hot Drinks',
    steps: ['Pitchera süt ve sıcak çikolata tozu ekleyin', 'Bardağa muz şurubu ekleyin', 'Karışımı ısıtıp 6 mm altına kadar doldurun'],
    measurements: {
      '12 OZ': '30gr Çikolata Tozu • 10ml Muz Şurubu',
      '16 OZ': '40gr Çikolata Tozu • 20ml Muz Şurubu',
    },
    notes: ['82-85°C (3-5 sn)', 'Çocuklar için 50°C'],
  },
  {
    code: 'M',
    name: 'MOCHA',
    category: 'Hot Drinks',
    steps: ['Çikolata sos ekleyin', 'Shot çekip karıştırın', 'Sütü ısıtın', '6 mm altına kadar doldurun'],
    measurements: {
      '8 OZ': '1 Pompa Sos • 1 Shot',
      '12 OZ': '2 Pompa Sos • 1 Shot',
      '16 OZ': '3 Pompa Sos • 2 Shot',
    },
    notes: ['82-85°C (2 sn)', 'Sıcak reçetede krema yok'],
  },
  {
    code: 'SLP',
    name: 'SALEP',
    category: 'Hot Drinks',
    steps: ['Pitchera salep tozu ve yarısına kadar süt ekleyin', 'Isıtıp karıştırın', '6 mm altına doldurup tarçın ile süsleyin'],
    measurements: {
      '8 OZ': '1 Kaşık (10gr)',
      '12 OZ': '2 Kaşık (20gr)',
      '16 OZ': '3 Kaşık (30gr)',
    },
    notes: ['82-85°C (çocuk 50°C)', 'Özel salep bezi kullanın', 'Sleeve + tarçın'],
  },
  {
    code: 'SKL',
    name: 'SALEPLİ KIŞ LATTESİ',
    category: 'Hot Drinks',
    steps: ['Pitchera salep tozu ekleyin', 'Bardağa Butterscotch sos ve shot çekin', 'Sütü tozla ısıtın', '6 mm altına doldurup tarçın serpin'],
    measurements: {
      '8 OZ': '1 Kaşık Salep • 1 Butterscotch • 1 Shot',
      '12 OZ': '2 Kaşık Salep • 2 Butterscotch • 1 Shot',
      '16 OZ': '3 Kaşık Salep • 3 Butterscotch • 2 Shot',
    },
    notes: ['82-85°C (çocuk 50°C)', 'Sleeve + tarçın'],
  },
  {
    code: 'HC',
    name: 'SICAK ÇİKOLATA',
    category: 'Hot Drinks',
    steps: ['Pitchera süt ve sıcak çikolata tozu ekleyin', 'Karışımı ısıtıp 6 mm altına kadar doldurun'],
    measurements: {
      '12 OZ': '30gr Çikolata Tozu',
      '16 OZ': '40gr Çikolata Tozu',
    },
    notes: ['82-85°C (3-5 sn)', 'Çocuklar için 50°C'],
  },
  {
    code: 'WHC',
    name: 'SICAK ÇİKOLATA (BEYAZ)',
    category: 'Hot Drinks',
    steps: ['White Mocha sos ekleyin', 'Sütü ısıtın', 'Karıştırıp 6 mm altına kadar doldurun'],
    measurements: {
      '8 OZ': '2 Pompa (20ml)',
      '12 OZ': '3 Pompa (30ml)',
      '16 OZ': '4 Pompa (40ml)',
    },
    notes: ['82-85°C (çocuk 50°C)', 'Sleeve ile verilir'],
  },
  {
    code: 'TNL',
    name: 'TOFFEE NUT LATTE',
    category: 'Hot Drinks',
    steps: ['Toffee Nut şurup ekleyin', 'Shot çekip karıştırın', 'Sütü ısıtın', '12 mm altına doldurup krema ve esmer şeker ekleyin'],
    measurements: {
      '8 OZ': '2 Pompa • 1 Shot',
      '12 OZ': '3 Pompa • 1 Shot',
      '16 OZ': '4 Pompa • 2 Shot',
    },
    notes: ['72-77°C (2 sn)', 'Esmer şeker ile süsleyin'],
  },
  {
    code: 'TK',
    name: 'TÜRK KAHVESİ',
    category: 'Hot Drinks',
    steps: ['Hazneye kahve ekleyin (7gr ölçü kaşığı)', 'Maşa ile lokum ekleyin', 'Küçük pet şişe su ile sunum setinde servis edin'],
    measurements: {
      SINGLE: '1 Kaşık (7gr) • 2 Lokum • Şeker: 1/2/3 Fişek',
      DOUBLE: '2 Kaşık (14gr) • 3 Lokum • Şeker: 2/3/4 Fişek',
    },
    notes: ['Sunum setinde leke olmamalı'],
  },
  {
    code: 'WM',
    name: 'WHITE MOCHA',
    category: 'Hot Drinks',
    steps: ['Beyaz çikolata sos ekleyin', 'Shot çekip karıştırın', 'Sütü ısıtıp 6 mm altına kadar doldurun'],
    measurements: {
      '8 OZ': '1 Pompa Sos • 1 Shot',
      '12 OZ': '2 Pompa Sos • 1 Shot',
      '16 OZ': '3 Pompa Sos • 2 Shot',
    },
    notes: ['82-85°C (2 sn)', 'Sıcak reçetede krema yok'],
  },
  {
    code: 'SL',
    name: 'SPANISH LATTE',
    category: 'Hot Drinks',
    steps: ['Condensed Milk ekleyin', 'Shot çekip karıştırın', 'Sütü ısıtın', '12 mm altına doldurup krema ile tamamlayın'],
    measurements: {
      '8 OZ': '1.5 Pompa (15ml) • 1 Shot',
      '12 OZ': '2 Pompa (20ml) • 1 Shot',
      '16 OZ': '3 Pompa (30ml) • 2 Shot',
    },
    notes: ['82-85°C (2 sn)', 'Kremayı dairesel sıkın'],
  },
  {
    code: 'PL',
    name: 'PROTEIN LATTE',
    category: 'Hot Drinks',
    steps: ['Şurup ekleyin (istenirse)', 'Protein sütü ısıtın', 'Shot çekin', '6 mm altına kadar protein süt doldurun'],
    measurements: {
      '8 OZ': '1 Pompa • 1 Shot',
      '12 OZ': '2 Pompa • 1 Shot',
      '16 OZ': '3 Pompa • 2 Shot',
    },
    notes: ['Protein sütü 72-77°C (2 sn)'],
  },
  {
    code: 'CNL',
    name: 'CHESTNUT LATTE',
    category: 'Hot Drinks',
    steps: ['Chestnut şurup ekleyin', 'Shot çekip karıştırın', 'Sütü ısıtıp 6 mm altına kadar doldurun'],
    measurements: {
      '8 OZ': '2 Pompa • 1 Shot',
      '12 OZ': '3 Pompa • 1 Shot',
      '16 OZ': '4 Pompa • 2 Shot',
    },
    notes: ['72-77°C (2 sn)', 'Sleeve ile verilir'],
  },
  {
    code: 'UB',
    name: 'UBE',
    category: 'Hot Drinks',
    steps: ['Ube sos ekleyin', 'Sütü ısıtıp 6 mm altına kadar doldurun'],
    measurements: {
      '8 OZ': '2 Pompa (20ml)',
      '12 OZ': '3 Pompa (30ml)',
      '16 OZ': '4 Pompa (40ml)',
    },
    notes: ['82-85°C (2 sn)', 'Sleeve ile verilir'],
  },
  {
    code: 'CCB',
    name: 'COCOBERRY',
    category: 'Hot Drinks',
    steps: ['Pitchera Cocoberry toz ekleyin', 'Süt ekleyip ısıtın', '12 mm altına doldurup krema ve 4 halka strawberry püre ekleyin'],
    measurements: {
      '8 OZ': '1 Ölçü (30gr)',
      '12 OZ': '1 Ölçü (30gr)',
      '16 OZ': '1.5 Ölçü (45gr)',
    },
    notes: ['82-85°C (2 sn)', 'Kremayı dairesel sıkın'],
  },

  // ================= ICE DRINKS =================
  {
    code: 'CB',
    name: 'COLD BREW',
    category: 'Ice Drinks',
    steps: ['Şurup ekleyin (istenirse)', 'İlk çizgiye kadar cold brew', 'Üst çizgiye kadar arıtılmış su', '6 mm altına kadar buz ekleyin'],
    measurements: {
      '12 OZ': '3 Pompa (30ml)',
      '16 OZ': '4 Pompa (40ml)',
    },
    notes: ['Su istemeyene eklemeden verin'],
  },
  {
    code: 'CBL',
    name: 'COLD BREW LATTE',
    category: 'Ice Drinks',
    steps: ['Şurup ekleyin (istenirse)', 'İlk çizgiye cold brew', 'Üst çizgiye arıtılmış su', '12 mm altına buz + 6 mm kalana kadar süt'],
    measurements: {
      '12 OZ': '3 Pompa (30ml)',
      '16 OZ': '4 Pompa (40ml)',
    },
    notes: ['Su/süt değişim taleplerini karşılayın'],
  },
  {
    code: 'A',
    name: 'ICE AMERICANO',
    category: 'Ice Drinks',
    steps: ['Şurup ekleyin (istenirse)', 'Bardağı buzla doldurun', 'Shot çekin', '6 mm altına kadar arıtma su doldurun'],
    measurements: {
      '12 OZ': '3 Pompa • 2 Shot (14gr)',
      '16 OZ': '4 Pompa • 3 Shot (21gr)',
    },
    notes: ['Arıtma su sürahisi kullanın'],
  },
  {
    code: 'C',
    name: 'ICE CAPPUCCINO',
    category: 'Ice Drinks',
    steps: ['Şurup ekleyin (istenirse)', 'Light süt üst çizgiye kadar doldurup shaker\'a alın', 'Yarım bardak buzla 6-8 sn çalkalayın', 'Shot çekip 6 mm altına kadar doldurun'],
    measurements: {
      '12 OZ': '3 Pompa • 1 Shot',
      '16 OZ': '4 Pompa • 2 Shot',
    },
    notes: ['Light süt kullanın'],
  },
  {
    code: 'CM',
    name: 'ICE CARAMEL MACCHIATO',
    category: 'Ice Drinks',
    steps: ['Vanilya şurup ekleyin', 'Üst çizgiye süt', '12 mm altına buz', 'Shot çekip 6x6 ızgara karamel sos sıkın'],
    measurements: {
      '12 OZ': '3 Pompa Vanilya • 1 Shot',
      '16 OZ': '4 Pompa Vanilya • 2 Shot',
    },
    notes: ['Shot bardaklarını kullanın', '6x6 ızgara görünür olmalı'],
  },
  {
    code: 'CH',
    name: 'ICE CHAI TEA LATTE',
    category: 'Ice Drinks',
    steps: ['Chai tea şurup', 'Üst çizgiye süt', '6 mm altına buz', 'Tarçın ile süsleyin'],
    measurements: {
      '12 OZ': '3 Pompa (30ml)',
      '16 OZ': '4 Pompa (40ml)',
    },
    notes: ['Düz kapak + tarçın'],
  },
  {
    code: 'CL',
    name: 'ICE COOKIES LATTE',
    category: 'Ice Drinks',
    steps: ['Shaker\'a kurabiye ve kavrulmuş badem şurup', 'Alt çizgiye süt + tam buz', '3-5 sn çalkalayın', 'Bardağa aktarıp shot çekin'],
    measurements: {
      '12 OZ': '1 Cookies • 1 Almond • 1 Shot',
      '16 OZ': '2 Cookies • 2 Almond • 2 Shot',
    },
    notes: ['Yavaşça dökün, görsele önem verin'],
  },
  {
    code: 'EK',
    name: 'ICE EQUINOX',
    category: 'Ice Drinks',
    steps: ['Shaker\'a kurabiye ve butterscotch sos', 'Alt çizgiye süt + tam buz (3-5 sn shake)', 'Bardak altına karamel bubble', 'Karışımı aktarıp shot çekin'],
    measurements: {
      '12 OZ': '1 Cookies • 2 Butterscotch • 3 Kaşık Bubble • 1 Shot',
      '16 OZ': '2 Cookies • 3 Butterscotch • 4 Kaşık Bubble • 2 Shot',
    },
    notes: ['Kubbe kapak + bubble pipet'],
  },
  {
    code: 'BC',
    name: 'ICE FİLTRE KAHVE',
    category: 'Ice Drinks',
    steps: ['Şurup ekleyin (istenirse)', 'Tam buz', '12 mm altına filtre kahve', '6 mm altına buz tamamlayın'],
    measurements: {
      '12 OZ': '3 Pompa (30ml)',
      '16 OZ': '4 Pompa (40ml)',
    },
    notes: ['Kahve fazla sıcak olmamalı', 'Düz kapak'],
  },
  {
    code: 'FW',
    name: 'ICE FLAT WHITE',
    category: 'Ice Drinks',
    steps: ['Şurup (istenirse)', 'Üst çizgiye süt', 'Shot çekin', '6 mm altına buz ekleyin'],
    measurements: {
      '12 OZ': '3 Pompa • 2 Shot (14gr)',
      '16 OZ': '4 Pompa • 3 Shot (21gr)',
    },
    notes: ['Teslim öncesi hafif çalkalayın'],
  },
  {
    code: 'M',
    name: 'ICE MOCHA',
    category: 'Ice Drinks',
    steps: ['Çikolata sos', 'Shot çekip karıştırın', 'Üst çizgiye süt', '12 mm altına buz + krema'],
    measurements: {
      '12 OZ': '3 Pompa Sos • 1 Shot',
      '16 OZ': '4 Pompa Sos • 2 Shot',
    },
    notes: ['Kremayı dairesel sıkın'],
  },
  {
    code: 'L',
    name: 'ICE LATTE',
    category: 'Ice Drinks',
    steps: ['Şurup (istenirse)', 'Üst çizgiye süt', 'Shot çekin', '6 mm altına buz ekleyin'],
    measurements: {
      '12 OZ': '3 Pompa • 1 Shot',
      '16 OZ': '4 Pompa • 2 Shot',
    },
    notes: ['Karışım logo üst çizgisini geçmemeli'],
  },
  {
    code: 'LL',
    name: 'ICE LOTUS LATTE',
    category: 'Ice Drinks',
    steps: ['Shaker\'a kurabiye tozu', 'Shot çekip karıştırın', 'Butterscotch sos + yarım shaker süt + tam buz', '10-20 sn çalkalayın', '12 mm altına döküp krema ve bisküvi tozu'],
    measurements: {
      '12 OZ': '1 Kaşık (7gr) • 1 Butterscotch • 1 Shot',
      '16 OZ': '2 Kaşık (14gr) • 2 Butterscotch • 2 Shot',
    },
    notes: ['Kubbe kapak kullanın'],
  },
  {
    code: 'MLP',
    name: 'ICE MATCHA LAVENDER & PEACH',
    category: 'Ice Drinks',
    steps: ['Lavanta şurubu', 'Şeftali şurubu', 'Silme buz', 'İkinci çizgiye süt', 'Kalanını matcha konsantre ile tamamlayın'],
    measurements: {
      '12 OZ': '2 Lavanta • 1 Şeftali',
      '16 OZ': '3 Lavanta • 2 Şeftali',
    },
    notes: ['Matcha buz üzerinde kalmalı', 'Kubbe kapak'],
  },
  {
    code: 'MIS',
    name: 'ICE SÜTLÜ FİLTRE KAHVE',
    category: 'Ice Drinks',
    steps: ['Şurup (istenirse)', 'Tam buz', '12 mm altına filtre kahve', '6 mm altına buz tamamlayın'],
    measurements: {
      '12 OZ': '3 Pompa (30ml)',
      '16 OZ': '4 Pompa (40ml)',
    },
    notes: ['Düz kapak', 'Teslim öncesi hafif çalkalayın'],
  },
  {
    code: 'TNL',
    name: 'ICE TOFFEE NUT LATTE',
    category: 'Ice Drinks',
    steps: ['Toffee Nut şurup', 'Shot çekip karıştırın', 'Üst çizgiye süt', '12 mm altına buz + krema + esmer şeker'],
    measurements: {
      '12 OZ': '3 Pompa • 1 Shot',
      '16 OZ': '4 Pompa • 2 Shot',
    },
    notes: ['Esmer şeker ekleyin'],
  },
  {
    code: 'MIL',
    name: 'MATCHA ICE LATTE',
    category: 'Ice Drinks',
    steps: ['Silme buz', 'Üst çizgiye süt', 'Kalanını matcha konsantre ile doldurun'],
    measurements: {
      '12 OZ': 'Standart (Silme Buz + Süt + Matcha)',
      '16 OZ': 'Standart (Silme Buz + Süt + Matcha)',
    },
    notes: ['Düz kapak kullanın'],
  },
  {
    code: 'WM',
    name: 'ICE WHITE MOCHA',
    category: 'Ice Drinks',
    steps: ['White Mocha sos', 'Shot çekip karıştırın', 'Üst çizgiye süt', '12 mm altına buz + krema'],
    measurements: {
      '12 OZ': '3 Pompa Sos • 1 Shot',
      '16 OZ': '4 Pompa Sos • 2 Shot',
    },
    notes: ['Kremayı dairesel sıkın'],
  },
  {
    code: 'MS',
    name: 'MATCHA STRAWBERRY',
    category: 'Ice Drinks',
    steps: ['Bardak altına strawberry sos', '10ml dikey çizgilerle süsleyin', 'Silme buz', 'Üst çizgiye süt', 'Kalanını matcha konsantre'],
    measurements: {
      '12 OZ': '30ml Sos + 10ml Süsleme',
      '16 OZ': '40ml Sos + 10ml Süsleme',
    },
    notes: ['Kubbe kapak kullanın'],
  },
  {
    code: 'NR',
    name: 'NIRVANA',
    category: 'Ice Drinks',
    steps: ['Shaker\'a kavrulmuş badem şurup, alt çizgiye süt ve tam buz (3-5 sn shake)', 'Bardak altına caramel bubble', 'İçini 4 halka çikolata sosla süsleyin', 'Shot çekip aktararak servis edin'],
    measurements: {
      '12 OZ': '1 Almond • 3 Bubble • 1 Shot',
      '16 OZ': '2 Almond • 4 Bubble • 2 Shot',
    },
    notes: ['Kubbe kapak kullanın'],
  },
  {
    code: 'ISL',
    name: 'ICE SPANISH LATTE',
    category: 'Ice Drinks',
    steps: ['Condensed Milk ekleyin', 'Shot çekip karıştırın', 'Üst çizgiye süt', '12 mm altına buz + krema'],
    measurements: {
      '12 OZ': '2 Pompa (20ml) • 1 Shot',
      '16 OZ': '3 Pompa (30ml) • 2 Shot',
    },
    notes: ['Kremayı dairesel sıkın'],
  },
  {
    code: 'IPL',
    name: 'ICE PROTEIN LATTE',
    category: 'Ice Drinks',
    steps: ['Şurup (istenirse)', 'Üst çizgiye protein süt', 'Shot çekin', '6 mm altına buz ekleyin'],
    measurements: {
      '12 OZ': '3 Pompa • 1 Shot',
      '16 OZ': '4 Pompa • 2 Shot',
    },
    notes: ['Logo üst çizgisini geçmemeli'],
  },
  {
    code: 'ICNL',
    name: 'ICE CHESTNUT LATTE',
    category: 'Ice Drinks',
    steps: ['Chestnut şurup', 'Shot çekip karıştırın', 'Üst çizgiye süt', '6 mm altına buz ekleyin'],
    measurements: {
      '12 OZ': '3 Pompa • 1 Shot',
      '16 OZ': '4 Pompa • 2 Shot',
    },
    notes: ['Düz kapak'],
  },
  {
    code: 'IUB',
    name: 'ICE UBE',
    category: 'Ice Drinks',
    steps: ['Ube sos ekleyin', 'Üst çizgiye süt', '6 mm altına buz ekleyin'],
    measurements: {
      '12 OZ': '3 Pompa (30ml)',
      '16 OZ': '4 Pompa (40ml)',
    },
    notes: ['Düz kapak'],
  },
  {
    code: 'ICCB',
    name: 'ICE COCOBERRY',
    category: 'Ice Drinks',
    steps: ['Cocoberry toz + üst çizgiye süt karıştırın', 'Tam buz', 'Shaker\'da 5-10 sn köpürtmeden çalkalayın', '12 mm altına aktarıp krema + 4 halka strawberry püre'],
    measurements: {
      '12 OZ': '1 Ölçü (30gr)',
      '16 OZ': '1.5 Ölçü (45gr)',
    },
    notes: ['Kubbe kapak'],
  },
  {
    code: 'RBL',
    name: 'ROASTED ALMOND BREW LATTE',
    category: 'Ice Drinks',
    steps: ['Alt çizgiye süt + üst çizgiye buz (shaker 10-20 sn)', 'Bardağa kavrulmuş badem şurup, ilk çizgi cold brew, üst çizgi su', 'Üzerine shaker\'daki karışımı ekleyin'],
    measurements: {
      '12 OZ': '2 Pompa (20ml)',
      '16 OZ': '3 Pompa (30ml)',
    },
    notes: ['Yavaşça dökün'],
  },
  {
    code: 'TBL',
    name: 'TOFFEE NUT BREW LATTE',
    category: 'Ice Drinks',
    steps: ['Alt çizgiye süt + üst çizgiye buz (shaker 10-20 sn)', 'Bardağa toffee nut şurup, ilk çizgi cold brew, üst çizgi su', 'Üzerine shaker\'daki karışımı ekleyin'],
    measurements: {
      '12 OZ': '2 Pompa (20ml)',
      '16 OZ': '3 Pompa (30ml)',
    },
    notes: ['Yavaşça dökün'],
  },

  // ================= BLENDED =================
  {
    code: 'BB',
    name: 'BANANA BLISS',
    category: 'Blended',
    steps: ['Alt çizgiye süt -> blender\'a', 'Muz şurup + cooler base + tam buz', 'Bardağa 4 halka çikolata sos', '1. programda blend edip 6 mm altına dökün'],
    measurements: {
      '12 OZ': '3 Muz (50ml) • 3 Kaşık Base (30gr)',
      '16 OZ': '4 Muz (60ml) • 4 Kaşık Base (40gr)',
    },
    notes: ['Blender 1. program'],
  },
  {
    code: 'C-CRM',
    name: 'CARAMEL CREAM',
    category: 'Blended',
    steps: ['Alt çizgiye süt -> blender\'a', 'Bardağa 4 halka karamel sos', 'Karamel şurup + base + tam buz (1. program)', '12 mm altına döküp krema + 4 halka karamel sos'],
    measurements: {
      '12 OZ': '3 Karamel • 3 Kaşık Base',
      '16 OZ': '4 Karamel • 4 Kaşık Base',
    },
    notes: ['Kubbe kapak'],
  },
  {
    code: 'CRF',
    name: 'CARAMEL FRAPPE',
    category: 'Blended',
    steps: ['Alt çizgiye süt + shot -> blender\'a', 'Bardağa 4 halka karamel sos', 'Karamel şurup + base + tam buz (1. program)', '12 mm altına döküp krema + 4 halka karamel sos'],
    measurements: {
      '12 OZ': '1 Shot • 3 Karamel • 3 Base',
      '16 OZ': '2 Shot • 4 Karamel • 4 Base',
    },
    notes: ['Kubbe kapak'],
  },
  {
    code: 'MO-CRM',
    name: 'CHOCOLATE CREAM',
    category: 'Blended',
    steps: ['Alt çizgiye süt -> blender\'a', 'Bardağa 4 halka çikolata sos', 'Çikolata sos + base + tam buz (1. program)', '12 mm altına döküp krema + 4 halka mocha sos'],
    measurements: {
      '12 OZ': '3 Mocha • 3 Base',
      '16 OZ': '4 Mocha • 4 Base',
    },
    notes: ['Kubbe kapak'],
  },
  {
    code: 'CF',
    name: 'COFFEE FRAPPE',
    category: 'Blended',
    steps: ['Alt çizgiden boşluk bırakıp süt + shot -> blender\'a', 'Vanilya şurup + base + tam buz (1. program)', '6 mm altına dökün'],
    measurements: {
      '12 OZ': '1 Shot • 1 Vanilya • 3 Base',
      '16 OZ': '2 Shot • 2 Vanilya • 4 Base',
    },
    notes: ['Blender 1. program'],
  },
  {
    code: 'EF',
    name: 'ESPRESSO FRAPPE',
    category: 'Blended',
    steps: ['Alt çizgiden boşluk bırakıp süt + shot -> blender\'a', 'Şurup (istenirse) + base + tam buz (1. program)', '6 mm altına dökün'],
    measurements: {
      '12 OZ': '2 Shot • 3 Şurup • 3 Base',
      '16 OZ': '3 Shot • 4 Şurup • 4 Base',
    },
    notes: ['Düz ya da kubbe kapak'],
  },
  {
    code: 'FL',
    name: 'FISTIKLI ICE LATTE',
    category: 'Blended',
    steps: ['Üst çizgiye süt -> blender\'a', 'Fıstık şurubu + fıstık tozu (1. program)', 'Bardağa silme buz', '6 mm altına döküp fıstık tozu serpin'],
    measurements: {
      '12 OZ': '40ml Fıstık Şurubu • 5gr Toz',
      '16 OZ': '50ml Fıstık Şurubu • 10gr Toz',
    },
    notes: ['Düz kapak + fıstık tozu'],
  },
  {
    code: 'MO-JC-CRM',
    name: 'JAVA CHIP CREAM',
    category: 'Blended',
    steps: ['Alt çizgiye süt -> blender\'a', 'Bardağa 4 halka çikolata sos', 'Mocha + base + java chip + tam buz', '12 mm altına döküp krema + 4 halka mocha sos'],
    measurements: {
      '12 OZ': '3 Mocha • 3 Base • 3 Java Chip',
      '16 OZ': '4 Mocha • 4 Base • 4 Java Chip',
    },
    notes: ['Kubbe kapak'],
  },
  {
    code: 'JC-MF',
    name: 'JAVA CHIP FRAPPE',
    category: 'Blended',
    steps: ['Alt çizgiye süt + shot -> blender\'a', 'Bardağa 4 halka çikolata sos', 'Mocha + base + java chip + tam buz', '12 mm altına döküp krema + 4 halka çikolata sos'],
    measurements: {
      '12 OZ': '1 Shot • 3 Mocha • 3 Base • 3 Java Chip',
      '16 OZ': '2 Shot • 4 Mocha • 4 Base • 4 Java Chip',
    },
    notes: ['Kubbe kapak'],
  },
  {
    code: 'MAF',
    name: 'MANGO FRAPPE',
    category: 'Blended',
    steps: ['Alt çizgiye limonata -> blender\'a', 'Mango püre + raspberry aroma + tam buz (1. program)', '6 mm altına dökün'],
    measurements: {
      '12 OZ': '3 Mango Püre • 2 Raspberry',
      '16 OZ': '4 Mango Püre • 3 Raspberry',
    },
    notes: ['Düz ya da kubbe kapak'],
  },
  {
    code: 'MK',
    name: 'MATCHA KONSANTRE',
    category: 'Blended',
    steps: ['Blender\'a 200 ml arıtılmış su', 'Tartı ile 10 gr matcha toz', '1. programda 2 kez çalıştırın', 'Shaker\'a aktarıp SKT atın (24 saat)'],
    measurements: {
      HAZIRLIK: '200ml Su • 10gr Matcha Toz',
    },
    notes: ['Kullanmadan önce 10 sn shake edin'],
  },
  {
    code: 'MF',
    name: 'MOCHA FRAPPE',
    category: 'Blended',
    steps: ['Alt çizgiye süt + shot -> blender\'a', 'Bardağa 4 halka çikolata sos', 'Mocha + base + tam buz (1. program)', '12 mm altına döküp krema + 4 halka çikolata sos'],
    measurements: {
      '12 OZ': '1 Shot • 3 Mocha • 3 Base',
      '16 OZ': '2 Shot • 4 Mocha • 4 Base',
    },
    notes: ['Kubbe kapak'],
  },
  {
    code: 'PB',
    name: 'PISTACHIO BLISS',
    category: 'Blended',
    steps: ['Alt çizgiye süt -> blender\'a', 'Antep fıstığı sos + base + tam buz', 'Bardağa 4 halka çikolata sos', '12 mm altına döküp krema + fıstık tozu'],
    measurements: {
      '12 OZ': '3 Pistachio • 3 Base',
      '16 OZ': '4 Pistachio • 4 Base',
    },
    notes: ['Blender 1. program'],
  },
  {
    code: 'V-CRM',
    name: 'VANİLYA CREAM',
    category: 'Blended',
    steps: ['Alt çizgiye süt -> blender\'a', 'Vanilya şurup + base + tam buz (1. program)', '12 mm altına döküp krema ile süsleyin'],
    measurements: {
      '12 OZ': '3 Vanilya • 3 Base',
      '16 OZ': '4 Vanilya • 4 Base',
    },
    notes: ['Kubbe kapak'],
  },
  {
    code: 'S-CRM',
    name: 'STRAWBERRY CREAM',
    category: 'Blended',
    steps: ['Alt çizgiye süt -> blender\'a', 'Bardağa 4 halka çilek sos', 'Çilek sos + base + tam buz (1. program)', '12 mm altına döküp krema + 4 halka çilek sos'],
    measurements: {
      '12 OZ': '3 Çilek (50ml) • 3 Base',
      '16 OZ': '4 Çilek (60ml) • 4 Base',
    },
    notes: ['Kubbe kapak'],
  },
  {
    code: 'WM-CRM',
    name: 'WHITE MOCHA CREAM',
    category: 'Blended',
    steps: ['Alt çizgiye süt -> blender\'a', 'Beyaz çikolata + base + tam buz (1. program)', '12 mm altına döküp krema ile süsleyin'],
    measurements: {
      '12 OZ': '3 White Mocha • 3 Base',
      '16 OZ': '4 White Mocha • 4 Base',
    },
    notes: ['Kubbe kapak'],
  },
  {
    code: 'WMF',
    name: 'WHITE MOCHA FRAPPE',
    category: 'Blended',
    steps: ['Alt çizgiye süt + shot -> blender\'a', 'Bardağa 4 halka beyaz çikolata sos', 'White mocha sos + base + tam buz (1. program)', '12 mm altına döküp krema + 4 halka çikolata sos'],
    measurements: {
      '12 OZ': '1 Shot • 3 White Mocha • 3 Base',
      '16 OZ': '2 Shot • 4 White Mocha • 4 Base',
    },
    notes: ['Kubbe kapak'],
  },

  // ================= FRESHES =================
  {
    code: 'BHR',
    name: 'BERRY HIBISCUS',
    category: 'Freshes',
    steps: ['Şurubu bardağa ekleyin', 'Tam buz + logo üst çizgisine su', 'Shaker\'da 10-20 sn çalkalayın', 'Maşa ile kurutulmuş böğürtlen ekleyin'],
    measurements: {
      '12 OZ': '3 Pompa (30ml) • 3-4 Böğürtlen',
      '16 OZ': '4 Pompa (40ml) • 3-4 Böğürtlen',
    },
    notes: ['6 mm altına doldurun'],
  },
  {
    code: 'CLR',
    name: 'COOL LIME',
    category: 'Freshes',
    steps: ['Cool Lime ve Menta Cubano şurup', 'Tam buz + logo üst çizgisine su', 'Shaker\'da 10-20 sn çalkalayın', 'Maşa ile kurutulmuş lime dilimi'],
    measurements: {
      '12 OZ': '3 Cool Lime • 1 Menta • 1 Lime Dilimi',
      '16 OZ': '4 Cool Lime • 2 Menta • 1 Lime Dilimi',
    },
    notes: ['Lime dilimini kırmadan ekleyin'],
  },
  {
    code: 'DR',
    name: 'DRAGON',
    category: 'Freshes',
    steps: ['Dragon şurup', 'Tam buz + logo üst çizgisine su', 'Shaker\'da 10-20 sn çalkalayın'],
    measurements: {
      '12 OZ': '5 Pompa (50ml)',
      '16 OZ': '6 Pompa (60ml)',
    },
    notes: ['6 mm altına doldurun'],
  },
  {
    code: 'GX',
    name: 'GALAKSİ',
    category: 'Freshes',
    steps: ['Tam buz', 'Greyfurt + Liçi şurubu (hafif çalkala)', 'Logo üst çizgisine limonata', 'Mavi kelebek çayı + yaban mersini bubble'],
    measurements: {
      '12 OZ': '1 Greyfurt • 1 Liçi • 3 Mavi Çay • 3 Bubble',
      '16 OZ': '2 Greyfurt • 2 Liçi • 4 Mavi Çay • 4 Bubble',
    },
    notes: ['Kubbe kapak + bubble pipet'],
  },
  {
    code: 'HB',
    name: 'HUBBLE BUBBLE',
    category: 'Freshes',
    steps: ['Orange Mango + Berry Hibiscus şurup', 'Üst çizgiye su', 'Tam buzla shaker\'da 10-20 sn çalkalayın', 'Kodlamadaki bubble\'ı ekleyin'],
    measurements: {
      '12 OZ': '1 Orange Mango • 2 Berry Hibiscus • 3 Bubble',
      '16 OZ': '2 Orange Mango • 3 Berry Hibiscus • 4 Bubble',
    },
    notes: ['Kubbe kapak + bubble pipet'],
  },
  {
    code: 'LE',
    name: 'LİMONATA',
    category: 'Freshes',
    steps: ['Logo üst çizgisine kadar limonata', 'Tam buz ekleyin'],
    measurements: {
      '12 OZ': 'Standart (Limonata + Buz)',
      '16 OZ': 'Standart (Limonata + Buz)',
    },
    notes: ['Düz kapak'],
  },
  {
    code: 'MLE',
    name: 'MATCHA LEMONADE',
    category: 'Freshes',
    steps: ['Silme buz', 'Üst çizgiye limonata', 'Kalanını matcha konsantre', 'Maşa ile 1 lime meyve'],
    measurements: {
      '12 OZ': '1 Adet Lime Meyve',
      '16 OZ': '1 Adet Lime Meyve',
    },
    notes: ['Kubbe kapak'],
  },
  {
    code: 'OMR',
    name: 'ORANGE MANGO REFRESHA',
    category: 'Freshes',
    steps: ['Orange Mango şurup', 'Tam buz + logo üst çizgisine su', 'Shaker\'da 10-20 sn çalkalayın', 'Maşa ile kurutulmuş portakal dilimi'],
    measurements: {
      '12 OZ': '4 Pompa (40ml) • 1 Portakal Dilimi',
      '16 OZ': '5 Pompa (50ml) • 1 Portakal Dilimi',
    },
    notes: ['6 mm altına doldurun'],
  },
  {
    code: 'RR',
    name: 'RASPBERRY ROYALE',
    category: 'Freshes',
    steps: ['Shaker\'a Frambuaz Kaymak şurubu', 'Tam buz + logo üst çizgisine su (10-20 sn shake)', '12 mm altına doldurup krema ile süsleyin'],
    measurements: {
      '12 OZ': '3 Pompa (30ml)',
      '16 OZ': '4 Pompa (40ml)',
    },
    notes: ['Krema ile karıştırılarak içilmesi önerilir'],
  },
  {
    code: 'SM',
    name: 'SUMMER BERRY',
    category: 'Freshes',
    steps: ['Shaker\'a kivi-çilek tozu', 'İkinci çizgiye su + tam buz (10-20 sn shake)', 'Bardak altına çilek bubble'],
    measurements: {
      '12 OZ': '2 Kaşık Toz (20gr) • 3 Bubble',
      '16 OZ': '3 Kaşık Toz (30gr) • 4 Bubble',
    },
    notes: ['Kubbe kapak + bubble pipet'],
  },
  {
    code: 'TW',
    name: 'TWINKLE',
    category: 'Freshes',
    steps: ['Shaker\'a bergamot & şeftali tozu', 'Ahududu şurubu + ikinci çizgiye su + tam buz (10-20 sn shake)', 'Bardak altına vişne bubble'],
    measurements: {
      '12 OZ': '2 Kaşık Toz • 1 Ahududu • 3 Bubble',
      '16 OZ': '3 Kaşık Toz • 1 Ahududu • 3 Bubble',
    },
    notes: ['Kubbe kapak + bubble pipet'],
  },
  {
    code: 'YUZU',
    name: 'YUZU',
    category: 'Freshes',
    steps: ['Shaker\'a yuzu şurubu', 'Tam buz + logo üst çizgisine su', '10-20 sn çalkalayın'],
    measurements: {
      '12 OZ': '3 Pompa (50ml)',
      '16 OZ': '4 Pompa (60ml)',
    },
    notes: ['6 mm altına doldurun'],
  },
  {
    code: 'KK',
    name: 'KUZU KULAĞI',
    category: 'Freshes',
    steps: ['Shaker\'a kuzu kulağı şurubu', 'Tam buz + logo üst çizgisine su', '10-20 sn çalkalayın'],
    measurements: {
      '12 OZ': '6 Pompa (60ml)',
      '16 OZ': '7 Pompa (70ml)',
    },
    notes: ['6 mm altına doldurun'],
  },
];