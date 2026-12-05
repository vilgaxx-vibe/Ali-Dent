export type Lang = 'ru' | 'en';

export type ToothCategory = 'incisor' | 'canine' | 'premolar' | 'molar';

export type JawArch = 'upper' | 'lower';

export interface ToothInfo {
  fdi: string;
  arch: JawArch;
  side: 'right' | 'left';
  quadrant: 1 | 2 | 3 | 4;
  positionIndex: number; // 1 = central incisor ... 8 = third molar
  category: ToothCategory;
  name: string;
  shortLabel: string;
  role: string;
  roots: number;
  canals: string;
  commonIssues: string[];
  recommendedServiceId: string;
}

const ARCH_NAMES: Record<Lang, Record<JawArch, string>> = {
  ru: {
    upper: 'Верхняя челюсть',
    lower: 'Нижняя челюсть',
  },
  en: {
    upper: 'Upper Jaw',
    lower: 'Lower Jaw',
  },
};

const SIDE_NAMES: Record<Lang, Record<'right' | 'left', string>> = {
  ru: {
    right: 'правый',
    left: 'левый',
  },
  en: {
    right: 'right',
    left: 'left',
  },
};

function createToothInfo(
  quadrant: 1 | 2 | 3 | 4,
  positionIndex: number,
  lang: Lang = 'ru'
): ToothInfo {
  const fdi = `${quadrant}${positionIndex}`;
  const arch: JawArch = quadrant === 1 || quadrant === 2 ? 'upper' : 'lower';
  const side: 'right' | 'left' = quadrant === 1 || quadrant === 4 ? 'right' : 'left';

  if (lang === 'en') {
    const sideEn = side === 'right' ? 'right' : 'left';
    const archEn = arch === 'upper' ? 'upper' : 'lower';

    if (positionIndex === 1) {
      return {
        fdi,
        arch,
        side,
        quadrant,
        positionIndex,
        category: 'incisor',
        name: `Central Incisor (${archEn} ${sideEn})`,
        shortLabel: `Incisor ${fdi}`,
        role: 'Food biting, clear speech articulation, and shaping the aesthetic smile line.',
        roots: 1,
        canals: '1 straight canal',
        commonIssues: [
          'Incisal edge chipping and enamel micro-cracks',
          'Age-related and pigment discoloration',
          'Diastema gap or mild crowding',
        ],
        recommendedServiceId: 'veneers',
      };
    }

    if (positionIndex === 2) {
      return {
        fdi,
        arch,
        side,
        quadrant,
        positionIndex,
        category: 'incisor',
        name: `Lateral Incisor (${archEn} ${sideEn})`,
        shortLabel: `Incisor ${fdi}`,
        role: 'Precision biting, smile symmetry support, and guidance during jaw excursions.',
        roots: 1,
        canals: '1 narrow canal',
        commonIssues: [
          'Crown asymmetry or peg-shaped lateral morphology',
          'Interproximal caries between incisors',
          'Cervical sensitivity near the gumline',
        ],
        recommendedServiceId: 'veneers',
      };
    }

    if (positionIndex === 3) {
      return {
        fdi,
        arch,
        side,
        quadrant,
        positionIndex,
        category: 'canine',
        name: `Canine (${archEn} ${sideEn})`,
        shortLabel: `Canine ${fdi}`,
        role: 'Key bite pillar: tears food and protects posterior teeth from overload during lateral motion.',
        roots: 1,
        canals: '1 long strong canal (up to 27 mm)',
        commonIssues: [
          'Abfraction / wedge defects from heavy occlusal load',
          'Cervical exposure due to malocclusion',
          'Cusp wear and gum recession',
        ],
        recommendedServiceId: 'aligners',
      };
    }

    if (positionIndex === 4) {
      return {
        fdi,
        arch,
        side,
        quadrant,
        positionIndex,
        category: 'premolar',
        name: `First Premolar (${archEn} ${sideEn})`,
        shortLabel: `Premolar ${fdi}`,
        role: 'Transitional tooth: crushes food and maintains vertical bite dimension in the smile zone.',
        roots: arch === 'upper' ? 2 : 1,
        canals: arch === 'upper' ? '2 fine canals' : '1–2 canals',
        commonIssues: [
          'Hidden interproximal decay on contact walls',
          'Enamel fractures caused by bruxism',
          'Pulpitis from deep carious lesions',
        ],
        recommendedServiceId: 'endo',
      };
    }

    if (positionIndex === 5) {
      return {
        fdi,
        arch,
        side,
        quadrant,
        positionIndex,
        category: 'premolar',
        name: `Second Premolar (${archEn} ${sideEn})`,
        shortLabel: `Premolar ${fdi}`,
        role: 'Primary food grinding and even distribution of chewing forces across the posterior arch.',
        roots: 1,
        canals: '1–2 curved canals',
        commonIssues: [
          'Secondary caries under aging restorations',
          'Pulp inflammation and periapical lesions',
          'Food impaction from tight molar contacts',
        ],
        recommendedServiceId: 'endo',
      };
    }

    if (positionIndex === 6) {
      return {
        fdi,
        arch,
        side,
        quadrant,
        positionIndex,
        category: 'molar',
        name: `First Molar (${archEn} ${sideEn})`,
        shortLabel: `Molar ${fdi}`,
        role: '"Key of occlusion" — primary chewing tooth absorbing up to 40% of total masticatory load.',
        roots: arch === 'upper' ? 3 : 2,
        canals: arch === 'upper' ? '3–4 canals (incl. MB2)' : '3–4 canals',
        commonIssues: [
          'Deep fissure caries in occlusal grooves',
          'Complex branching canal anatomy requiring a microscope',
          'Tooth loss risk from advanced periodontitis',
        ],
        recommendedServiceId: 'endo',
      };
    }

    if (positionIndex === 7) {
      return {
        fdi,
        arch,
        side,
        quadrant,
        positionIndex,
        category: 'molar',
        name: `Second Molar (${archEn} ${sideEn})`,
        shortLabel: `Molar ${fdi}`,
        role: 'Stabilizes the posterior jaw, finishes grinding dense food, and protects the TMJ.',
        roots: arch === 'upper' ? 3 : 2,
        canals: '3 canals (possible C-shaped)',
        commonIssues: [
          'Hard-to-reach plaque and tartar on distal surfaces',
          'Overload when the adjacent first molar is missing',
          'Periodontal pocket inflammation',
        ],
        recommendedServiceId: 'hygiene',
      };
    }

    return {
      fdi,
      arch,
      side,
      quadrant,
      positionIndex,
      category: 'molar',
      name: `Third Molar / Wisdom Tooth (${archEn} ${sideEn})`,
      shortLabel: `Wisdom ${fdi}`,
      role: 'Vestigial distal molar. Often crowds the dental arch when jaw space is limited.',
      roots: arch === 'upper' ? 3 : 2,
      canals: '2–4 variable curved canals',
      commonIssues: [
        'Impaction and angled eruption (dystopia)',
        'Pericoronitis — inflammation of the gum flap',
        'Pressure on the 7th molar and anterior crowding',
      ],
      recommendedServiceId: 'implant',
    };
  }

  // Russian (default)
  const sideGen = side === 'right' ? 'правый' : 'левый';
  const archLoc = arch === 'upper' ? 'верхний' : 'нижний';

  if (positionIndex === 1) {
    return {
      fdi,
      arch,
      side,
      quadrant,
      positionIndex,
      category: 'incisor',
      name: `Центральный резец (${archLoc} ${sideGen})`,
      shortLabel: `Резец ${fdi}`,
      role: 'Откусывание пищи, формирование чёткой дикции и эстетической линии улыбки.',
      roots: 1,
      canals: '1 прямой канал',
      commonIssues: [
        'Сколы режущего края и микротрещины эмали',
        'Возрастные и пигментные потемнения',
        'Щель (диастема) или лёгкая скученность',
      ],
      recommendedServiceId: 'veneers',
    };
  }

  if (positionIndex === 2) {
    return {
      fdi,
      arch,
      side,
      quadrant,
      positionIndex,
      category: 'incisor',
      name: `Боковой резец (${archLoc} ${sideGen})`,
      shortLabel: `Резец ${fdi}`,
      role: 'Точное откусывание, поддержка пропорций улыбки и направляющая функция при движении челюсти.',
      roots: 1,
      canals: '1 узкий канал',
      commonIssues: [
        'Асимметрия или недоразвитие коронковой части',
        'Контактный кариес между резцами',
        'Повышенная чувствительность пришеечной зоны',
      ],
      recommendedServiceId: 'veneers',
    };
  }

  if (positionIndex === 3) {
    return {
      fdi,
      arch,
      side,
      quadrant,
      positionIndex,
      category: 'canine',
      name: `Клык (${archLoc} ${sideGen})`,
      shortLabel: `Клык ${fdi}`,
      role: 'Ключевой «опорный столб» прикуса: разделяет пищу и защищает боковые зубы от перегрузки при боковых движениях.',
      roots: 1,
      canals: '1 длинный мощный канал (до 27 мм)',
      commonIssues: [
        'Клиновидные дефекты из-за высокой жевательной нагрузки',
        'Оголение шейки зуба при нарушении прикуса',
        'Стираемость бугра и рецессия десны',
      ],
      recommendedServiceId: 'aligners',
    };
  }

  if (positionIndex === 4) {
    return {
      fdi,
      arch,
      side,
      quadrant,
      positionIndex,
      category: 'premolar',
      name: `Первый премоляр (${archLoc} ${sideGen})`,
      shortLabel: `Премоляр ${fdi}`,
      role: 'Переходное звено: дробит и измельчает пищу, удерживает высоту прикуса в зоне улыбки.',
      roots: arch === 'upper' ? 2 : 1,
      canals: arch === 'upper' ? '2 тонких канала' : '1–2 канала',
      commonIssues: [
        'Скрытый межзубный кариес на контактных стенках',
        'Трещины эмали при бруксизме',
        'Пульпит при глубоких полостях',
      ],
      recommendedServiceId: 'endo',
    };
  }

  if (positionIndex === 5) {
    return {
      fdi,
      arch,
      side,
      quadrant,
      positionIndex,
      category: 'premolar',
      name: `Второй премоляр (${archLoc} ${sideGen})`,
      shortLabel: `Премоляр ${fdi}`,
      role: 'Первичное перетирание пищи и равномерное распределение давления на жевательный отдел.',
      roots: 1,
      canals: '1–2 извилистых канала',
      commonIssues: [
        'Вторичный кариес под старыми пломбами',
        'Воспаление корневой пульпы и периапикальных тканей',
        'Застревание пищи из-за плотного контакта с молярами',
      ],
      recommendedServiceId: 'endo',
    };
  }

  if (positionIndex === 6) {
    return {
      fdi,
      arch,
      side,
      quadrant,
      positionIndex,
      category: 'molar',
      name: `Первый моляр (${archLoc} ${sideGen})`,
      shortLabel: `Моляр ${fdi}`,
      role: '«Ключ окклюзии» — главный жевательный зуб, принимающий до 40% всей нагрузки при пережёвывании.',
      roots: arch === 'upper' ? 3 : 2,
      canals: arch === 'upper' ? '3–4 канала (включая МБ2)' : '3–4 канала',
      commonIssues: [
        'Глубокий фиссурный кариес в бороздках коронки',
        'Сложная разветвлённая система каналов, требующая микроскопа',
        'Потеря зуба при запущенном периодонтите',
      ],
      recommendedServiceId: 'endo',
    };
  }

  if (positionIndex === 7) {
    return {
      fdi,
      arch,
      side,
      quadrant,
      positionIndex,
      category: 'molar',
      name: `Второй моляр (${archLoc} ${sideGen})`,
      shortLabel: `Моляр ${fdi}`,
      role: 'Стабилизирует дистальный отдел челюсти, завершает перетирание плотной пищи и бережёт ВНЧС.',
      roots: arch === 'upper' ? 3 : 2,
      canals: '3 канала (возможны С-образные)',
      commonIssues: [
        'Труднодоступный налёт и камень на дальних поверхностях',
        'Перегрузка при отсутствии шестого зуба',
        'Воспаление десневого кармана',
      ],
      recommendedServiceId: 'hygiene',
    };
  }

  return {
    fdi,
    arch,
    side,
    quadrant,
    positionIndex,
    category: 'molar',
    name: `Третий моляр / Зуб мудрости (${archLoc} ${sideGen})`,
    shortLabel: `Мудрости ${fdi}`,
    role: 'Рудиментарный дистальный моляр. Часто смещает зубной ряд при недостатке места в челюсти.',
    roots: arch === 'upper' ? 3 : 2,
    canals: '2–4 вариативных искривлённых канала',
    commonIssues: [
      'Дистопия и ретенция (неполное прорезывание под углом)',
      'Перикоронит — воспаление десневого капюшона',
      'Давление на соседний 7-й зуб и скученность резцов',
    ],
    recommendedServiceId: 'implant',
  };
}

function buildAllTeeth(lang: Lang): ToothInfo[] {
  const list: ToothInfo[] = [];
  for (let p = 8; p >= 1; p--) list.push(createToothInfo(1, p, lang));
  for (let p = 1; p <= 8; p++) list.push(createToothInfo(2, p, lang));
  for (let p = 8; p >= 1; p--) list.push(createToothInfo(3, p, lang));
  for (let p = 1; p <= 8; p++) list.push(createToothInfo(4, p, lang));
  return list;
}

export const ALL_TEETH: ToothInfo[] = buildAllTeeth('ru');
export const ALL_TEETH_EN: ToothInfo[] = buildAllTeeth('en');

export const TOOTH_MAP: Record<string, ToothInfo> = Object.fromEntries(
  ALL_TEETH.map((t) => [t.fdi, t])
);

export const TOOTH_MAP_EN: Record<string, ToothInfo> = Object.fromEntries(
  ALL_TEETH_EN.map((t) => [t.fdi, t])
);

export function getLocalizedToothMap(lang: Lang): Record<string, ToothInfo> {
  return lang === 'en' ? TOOTH_MAP_EN : TOOTH_MAP;
}

export function getLocalizedClinicInfo(lang: Lang) {
  if (lang === 'en') {
    return {
      name: 'Ali-Dent',
      tagline: 'Dental Clinic in Bishkek · Digital 3D Diagnostics',
      address: '364/3 Frunze St., Bishkek (corner of Tynystanov St., 1st Floor)',
      phone: '+996 (772) 07-01-44',
      phoneHref: 'tel:+996772070144',
      hours: 'Daily: 08:00 AM — 12:00 AM (by appointment)',
      parking: 'Pervomaisky District · near State Circus & Smart Hotel Bishkek',
      instagram: '@ali_dent.kg',
      mapCoords: '42.880356,74.610762',
    };
  }
  return {
    name: 'Али-Дент',
    tagline: 'Стоматологическая клиника в Бишкеке · Цифровая 3D-диагностика',
    address: 'г. Бишкек, ул. Фрунзе, 364/3 (пересечение с ул. Тыныстанова, 1 этаж)',
    phone: '+996 (772) 07-01-44',
    phoneHref: 'tel:+996772070144',
    hours: 'Ежедневно с 08:00 до 00:00 (по предварительной записи)',
    parking: 'Первомайский район · рядом Госцирк и Smart Hotel Bishkek',
    instagram: '@ali_dent.kg',
    mapCoords: '42.880356,74.610762',
  };
}

export const CLINIC_INFO = getLocalizedClinicInfo('ru');

export function getArchLabel(arch: JawArch, lang: Lang = 'ru'): string {
  return ARCH_NAMES[lang][arch];
}

export function getSideLabel(side: 'right' | 'left', lang: Lang = 'ru'): string {
  return SIDE_NAMES[lang][side];
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  price: number;
  priceFormatted: string;
  duration: string;
  durationMinutes: number;
  highlight: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'implant',
    number: '01',
    title: 'Имплантация зубов',
    subtitle: 'Osstem / Straumann',
    description:
      'Цифровое 3D-планирование и навигационная установка титановых имплантатов по хирургическому шаблону без разрезов.',
    price: 45000,
    priceFormatted: 'от 45 000 сом',
    duration: '45 мин',
    durationMinutes: 45,
    highlight: 'Имплант + абатмент и контроль 3D-КТ',
  },
  {
    id: 'veneers',
    number: '02',
    title: 'Керамические виниры',
    subtitle: 'Стеклокерамика IPS e.max',
    description:
      'Ультратонкие накладки 0,2 мм с индивидуальной микротекстурой эмали. Цифровой дизайн улыбки до начала обточки.',
    price: 25000,
    priceFormatted: 'от 25 000 сом',
    duration: '60 мин',
    durationMinutes: 60,
    highlight: 'Естественная прозрачность режущего края',
  },
  {
    id: 'endo',
    number: '03',
    title: 'Лечение каналов под микроскопом',
    subtitle: 'Оптика высокого разрешения',
    description:
      'Точная эндодонтия сложных корневых каналов с 3D-обтурацией горячей гуттаперчей и сохранением проблемных зубов.',
    price: 7500,
    priceFormatted: 'от 7 500 сом',
    duration: '75 мин',
    durationMinutes: 75,
    highlight: 'Изоляция коффердамом и контроль снимком',
  },
  {
    id: 'whitening',
    number: '04',
    title: 'Лазерное отбеливание',
    subtitle: 'Холодный свет LED / Zoom',
    description:
      'Бережное осветление эмали на 6–8 тонов за один визит без перегрева пульпы и с последующей реминерализацией.',
    price: 18000,
    priceFormatted: '18 000 сом',
    duration: '60 мин',
    durationMinutes: 60,
    highlight: 'Без гиперчувствительности',
  },
  {
    id: 'aligners',
    number: '05',
    title: 'Элайнеры Али-Дент Clear',
    subtitle: 'Незаметная ортодонтия',
    description:
      'Прозрачные 3D-капы с пошаговой симуляцией перемещения каждого зуба и прогнозируемым сроком выравнивания прикуса.',
    price: 90000,
    priceFormatted: 'от 90 000 сом',
    duration: '40 мин',
    durationMinutes: 40,
    highlight: '3D-прогноз результата до старта',
  },
  {
    id: 'hygiene',
    number: '06',
    title: 'Профгигиена Air-Flow',
    subtitle: 'Ультразвук + полировка',
    description:
      'Бережное удаление зубного камня, пигментированного налёта и биоплёнки, безопасно для своих зубов, виниров и имплантов.',
    price: 3000,
    priceFormatted: '3 000 сом',
    duration: '50 мин',
    durationMinutes: 50,
    highlight: 'Фторирование и полировка в комплекте',
  },
];

export const SERVICES_EN: ServiceItem[] = [
  {
    id: 'implant',
    number: '01',
    title: 'Dental Implants',
    subtitle: 'Osstem / Straumann',
    description:
      'Digital 3D surgical planning and flapless guided titanium implant placement using custom templates.',
    price: 45000,
    priceFormatted: 'from 45 000 KGS',
    duration: '45 min',
    durationMinutes: 45,
    highlight: 'Implant + abutment & 3D CBCT check',
  },
  {
    id: 'veneers',
    number: '02',
    title: 'Ceramic Veneers',
    subtitle: 'IPS e.max Glass-Ceramic',
    description:
      'Ultra-thin 0.2 mm shells with custom enamel micro-texture and digital smile design before preparation.',
    price: 25000,
    priceFormatted: 'from 25 000 KGS',
    duration: '60 min',
    durationMinutes: 60,
    highlight: 'Natural incisal translucency',
  },
  {
    id: 'endo',
    number: '03',
    title: 'Microscopic Root Canal Therapy',
    subtitle: 'High-Precision Optics',
    description:
      'Accurate endodontics for complex root canals with 3D warm gutta-percha obturation to save compromised teeth.',
    price: 7500,
    priceFormatted: 'from 7 500 KGS',
    duration: '75 min',
    durationMinutes: 75,
    highlight: 'Rubber dam isolation & X-ray control',
  },
  {
    id: 'whitening',
    number: '04',
    title: 'Laser Whitening',
    subtitle: 'Cold-Light LED / Zoom',
    description:
      'Gentle brightening up to 6–8 shades in a single visit without pulp overheating, followed by remineralization.',
    price: 18000,
    priceFormatted: '18 000 KGS',
    duration: '60 min',
    durationMinutes: 60,
    highlight: 'Zero post-op sensitivity',
  },
  {
    id: 'aligners',
    number: '05',
    title: 'Ali-Dent Clear Aligners',
    subtitle: 'Invisible Orthodontics',
    description:
      'Transparent 3D-printed aligners with step-by-step tooth movement simulation and predictable alignment timelines.',
    price: 90000,
    priceFormatted: 'from 90 000 KGS',
    duration: '40 min',
    durationMinutes: 40,
    highlight: '3D outcome preview before start',
  },
  {
    id: 'hygiene',
    number: '06',
    title: 'Air-Flow Pro Hygiene',
    subtitle: 'Ultrasound + Polishing',
    description:
      'Gentle removal of tartar, biofilm, and pigment stains safely around natural teeth, implants, and veneers.',
    price: 3000,
    priceFormatted: '3 000 KGS',
    duration: '50 min',
    durationMinutes: 50,
    highlight: 'Fluoridation & polishing included',
  },
];

export function getLocalizedServices(lang: Lang): ServiceItem[] {
  return lang === 'en' ? SERVICES_EN : SERVICES;
}

export interface DoctorItem {
  id: string;
  name: string;
  role: string;
  experience: string;
  rating: string;
  casesCount: string;
  bio: string;
  accentHue: string;
  initials: string;
  specializationTag: string;
}

export const DOCTORS: DoctorItem[] = [
  {
    id: 'voronov',
    name: 'Дмитрий Воронов',
    role: 'Главный врач, хирург-имплантолог',
    experience: 'Стаж 16 лет',
    rating: '4.99',
    casesCount: '3 400+ имплантов',
    bio: 'Специализируется на одномоментной имплантации и сложной костной пластике с 3D-навигацией.',
    accentHue: '#00E5FF',
    initials: 'ДВ',
    specializationTag: 'Имплантация · Хирургия',
  },
  {
    id: 'sokolova',
    name: 'Алина Соколова',
    role: 'Ортопед, эстетический стоматолог',
    experience: 'Стаж 12 лет',
    rating: '4.98',
    casesCount: '1 850+ виниров',
    bio: 'Создаёт гармоничные улыбки с помощью ультратонкой керамики e.max и цифрового моделирования DSD.',
    accentHue: '#38BDF8',
    initials: 'АС',
    specializationTag: 'Виниры · Эстетика',
  },
  {
    id: 'lebedev',
    name: 'Максим Лебедев',
    role: 'Эндодонтист-микроскопист',
    experience: 'Стаж 11 лет',
    rating: '4.97',
    casesCount: '4 200+ каналов',
    bio: 'Проводит перелечивание сложных изогнутых каналов под дентальным микроскопом с 3D-контролем.',
    accentHue: '#0066FF',
    initials: 'МЛ',
    specializationTag: 'Микроскоп · Каналы',
  },
  {
    id: 'krylova',
    name: 'Екатерина Крылова',
    role: 'Врач-ортодонт, гнатолог',
    experience: 'Стаж 10 лет',
    rating: '4.99',
    casesCount: '980+ элайнеров',
    bio: 'Исправляет прикус на прозрачных элайнерах с учётом биомеханики височно-нижнечелюстного сустава.',
    accentHue: '#22D3EE',
    initials: 'ЕК',
    specializationTag: 'Элайнеры · Прикус',
  },
];

export const DOCTORS_EN: DoctorItem[] = [
  {
    id: 'voronov',
    name: 'Dmitry Voronov',
    role: 'Chief Physician, Implant Surgeon',
    experience: '16 yrs exp.',
    rating: '4.99',
    casesCount: '3,400+ implants',
    bio: 'Specializes in immediate implant placement and complex 3D-guided bone augmentation.',
    accentHue: '#00E5FF',
    initials: 'DV',
    specializationTag: 'Implants · Surgery',
  },
  {
    id: 'sokolova',
    name: 'Alina Sokolova',
    role: 'Prosthodontist, Aesthetic Dentist',
    experience: '12 yrs exp.',
    rating: '4.98',
    casesCount: '1,850+ veneers',
    bio: 'Crafts natural harmonious smiles with ultra-thin e.max ceramics and Digital Smile Design.',
    accentHue: '#38BDF8',
    initials: 'AS',
    specializationTag: 'Veneers · Aesthetics',
  },
  {
    id: 'lebedev',
    name: 'Maxim Lebedev',
    role: 'Microscopic Endodontist',
    experience: '11 yrs exp.',
    rating: '4.97',
    casesCount: '4,200+ canals',
    bio: 'Performs retreatment of complex curved canals under high-magnification dental microscope optics.',
    accentHue: '#0066FF',
    initials: 'ML',
    specializationTag: 'Microscope · Canals',
  },
  {
    id: 'krylova',
    name: 'Ekaterina Krylova',
    role: 'Orthodontist, Gnathologist',
    experience: '10 yrs exp.',
    rating: '4.99',
    casesCount: '980+ aligners',
    bio: 'Corrects malocclusion with clear aligners while balancing temporomandibular joint biomechanics.',
    accentHue: '#22D3EE',
    initials: 'EK',
    specializationTag: 'Aligners · Bite',
  },
];

export function getLocalizedDoctors(lang: Lang): DoctorItem[] {
  return lang === 'en' ? DOCTORS_EN : DOCTORS;
}

export interface CalculatorProcedure {
  id: string;
  serviceId: string;
  name: string;
  unitLabel: string;
  pricePerUnit: number;
  minutesPerUnit: number;
  perTooth: boolean;
  maxUnits: number;
}

export const CALCULATOR_PROCEDURES: CalculatorProcedure[] = [
  {
    id: 'calc_hygiene',
    serviceId: 'hygiene',
    name: 'Профгигиена Air-Flow (обе челюсти)',
    unitLabel: 'комплекс',
    pricePerUnit: 3000,
    minutesPerUnit: 50,
    perTooth: false,
    maxUnits: 1,
  },
  {
    id: 'calc_whitening',
    serviceId: 'whitening',
    name: 'Лазерное отбеливание LED / Zoom',
    unitLabel: 'сеанс',
    pricePerUnit: 18000,
    minutesPerUnit: 60,
    perTooth: false,
    maxUnits: 1,
  },
  {
    id: 'calc_endo',
    serviceId: 'endo',
    name: 'Лечение каналов под микроскопом',
    unitLabel: 'зуб',
    pricePerUnit: 7500,
    minutesPerUnit: 65,
    perTooth: true,
    maxUnits: 8,
  },
  {
    id: 'calc_veneers',
    serviceId: 'veneers',
    name: 'Керамические виниры IPS e.max',
    unitLabel: 'ед.',
    pricePerUnit: 25000,
    minutesPerUnit: 35,
    perTooth: true,
    maxUnits: 16,
  },
  {
    id: 'calc_implant',
    serviceId: 'implant',
    name: 'Имплантация (имплант + 3D-шаблон)',
    unitLabel: 'импл.',
    pricePerUnit: 45000,
    minutesPerUnit: 45,
    perTooth: true,
    maxUnits: 8,
  },
  {
    id: 'calc_aligners',
    serviceId: 'aligners',
    name: 'Курс элайнеров Али-Дент Clear',
    unitLabel: 'курс',
    pricePerUnit: 90000,
    minutesPerUnit: 40,
    perTooth: false,
    maxUnits: 1,
  },
];

export const CALCULATOR_PROCEDURES_EN: CalculatorProcedure[] = [
  {
    id: 'calc_hygiene',
    serviceId: 'hygiene',
    name: 'Air-Flow Pro Hygiene (Full Mouth)',
    unitLabel: 'visit',
    pricePerUnit: 3000,
    minutesPerUnit: 50,
    perTooth: false,
    maxUnits: 1,
  },
  {
    id: 'calc_whitening',
    serviceId: 'whitening',
    name: 'Laser Whitening LED / Zoom',
    unitLabel: 'session',
    pricePerUnit: 18000,
    minutesPerUnit: 60,
    perTooth: false,
    maxUnits: 1,
  },
  {
    id: 'calc_endo',
    serviceId: 'endo',
    name: 'Microscopic Root Canal Treatment',
    unitLabel: 'tooth',
    pricePerUnit: 7500,
    minutesPerUnit: 65,
    perTooth: true,
    maxUnits: 8,
  },
  {
    id: 'calc_veneers',
    serviceId: 'veneers',
    name: 'IPS e.max Ceramic Veneers',
    unitLabel: 'unit',
    pricePerUnit: 25000,
    minutesPerUnit: 35,
    perTooth: true,
    maxUnits: 16,
  },
  {
    id: 'calc_implant',
    serviceId: 'implant',
    name: 'Guided Implant (Titanium + 3D Guide)',
    unitLabel: 'impl.',
    pricePerUnit: 45000,
    minutesPerUnit: 45,
    perTooth: true,
    maxUnits: 8,
  },
  {
    id: 'calc_aligners',
    serviceId: 'aligners',
    name: 'Ali-Dent Clear Aligners Full Course',
    unitLabel: 'course',
    pricePerUnit: 90000,
    minutesPerUnit: 40,
    perTooth: false,
    maxUnits: 1,
  },
];

export function getLocalizedCalculatorProcedures(lang: Lang): CalculatorProcedure[] {
  return lang === 'en' ? CALCULATOR_PROCEDURES_EN : CALCULATOR_PROCEDURES;
}

export interface SymptomCase {
  id: string;
  tag: string;
  probableCause: string;
  clinicalNote: string;
  recommendedDoctorId: string;
  recommendedServiceId: string;
  exampleFdi: string;
}

export const SYMPTOM_CASES: SymptomCase[] = [
  {
    id: 'cold',
    tag: 'Реагирует на холодное',
    probableCause: 'Гиперестезия эмали, пришеечный клиновидный дефект или начальный кариес',
    clinicalNote:
      'Острая кратковременная реакция на температурный раздражитель чаще всего связана с истончением эмали или микротрещиной дентина у шейки зуба.',
    recommendedDoctorId: 'sokolova',
    recommendedServiceId: 'hygiene',
    exampleFdi: '14',
  },
  {
    id: 'night_ache',
    tag: 'Ноет ночью',
    probableCause: 'Воспаление сосудисто-нервного пучка (пульпит)',
    clinicalNote:
      'Пульсирующая ночная боль сигнализирует о воспалении нерва в пульповой камере. Необходима микроскопическая эндодонтия для сохранения зуба.',
    recommendedDoctorId: 'lebedev',
    recommendedServiceId: 'endo',
    exampleFdi: '36',
  },
  {
    id: 'straight_smile',
    tag: 'Хочу ровную улыбку',
    probableCause: 'Скученность резцов, ротация клыков или диастема',
    clinicalNote:
      'Цифровое 3D-сканирование позволяет рассчитать траекторию перемещения каждого зуба на прозрачных элайнерах или откорректировать форму винирами.',
    recommendedDoctorId: 'krylova',
    recommendedServiceId: 'aligners',
    exampleFdi: '11',
  },
  {
    id: 'bleeding',
    tag: 'Кровоточат дёсны',
    probableCause: 'Поддесневые отложения и начальный гингивит',
    clinicalNote:
      'Минерализованная биоплёнка вдоль десневой борозды вызывает локальное воспаление. Протокол AirFlow Pro полностью снимает причину за 1 визит.',
    recommendedDoctorId: 'sokolova',
    recommendedServiceId: 'hygiene',
    exampleFdi: '42',
  },
  {
    id: 'missing',
    tag: 'Отсутствует зуб',
    probableCause: 'Вторичная адентия и риск смещения соседних зубов',
    clinicalNote:
      'Без жевательной нагрузки костная ткань в лунке убывает. Навигационная имплантация восстанавливает корень и коронку без обточки соседей.',
    recommendedDoctorId: 'voronov',
    recommendedServiceId: 'implant',
    exampleFdi: '46',
  },
  {
    id: 'dark_enamel',
    tag: 'Потемнела эмаль',
    probableCause: 'Глубокая пигментация дентина или флюороз',
    clinicalNote:
      'Лазерное осветление Zoom 4 безопасно расщепляет пигменты внутри эмалевых призм, а ультратонкие виниры решают задачу при стойких изменениях цвета.',
    recommendedDoctorId: 'sokolova',
    recommendedServiceId: 'whitening',
    exampleFdi: '21',
  },
];

export const SYMPTOM_CASES_EN: SymptomCase[] = [
  {
    id: 'cold',
    tag: 'Cold sensitivity',
    probableCause: 'Enamel hypersensitivity, cervical wedge defect, or early decay',
    clinicalNote:
      'Sharp brief reaction to cold temperatures is usually linked to thinned cervical enamel or exposed dentin micro-tubules.',
    recommendedDoctorId: 'sokolova',
    recommendedServiceId: 'hygiene',
    exampleFdi: '14',
  },
  {
    id: 'night_ache',
    tag: 'Aches at night',
    probableCause: 'Neurovascular pulp inflammation (pulpitis)',
    clinicalNote:
      'Throbbing nighttime pain indicates nerve inflammation inside the pulp chamber. Microscopic endodontic care saves the natural tooth.',
    recommendedDoctorId: 'lebedev',
    recommendedServiceId: 'endo',
    exampleFdi: '36',
  },
  {
    id: 'straight_smile',
    tag: 'Want a straight smile',
    probableCause: 'Incisor crowding, canine rotation, or midline gap',
    clinicalNote:
      'Digital 3D scanning maps precise tooth movement trajectories with clear aligners or refines smile symmetry with ceramic veneers.',
    recommendedDoctorId: 'krylova',
    recommendedServiceId: 'aligners',
    exampleFdi: '11',
  },
  {
    id: 'bleeding',
    tag: 'Bleeding gums',
    probableCause: 'Subgingival plaque deposits and early gingivitis',
    clinicalNote:
      'Mineralized biofilm along the gingival sulcus triggers inflammation. Swiss AirFlow Pro removes the cause gently in one visit.',
    recommendedDoctorId: 'sokolova',
    recommendedServiceId: 'hygiene',
    exampleFdi: '42',
  },
  {
    id: 'missing',
    tag: 'Missing tooth',
    probableCause: 'Secondary edentulism and adjacent tooth drift risk',
    clinicalNote:
      'Without chewing load, alveolar bone gradually resorbs. Guided implantation restores both root and crown without grinding neighboring teeth.',
    recommendedDoctorId: 'voronov',
    recommendedServiceId: 'implant',
    exampleFdi: '46',
  },
  {
    id: 'dark_enamel',
    tag: 'Darkened enamel',
    probableCause: 'Deep dentin pigmentation or fluorosis staining',
    clinicalNote:
      'Cold-light Zoom 4 laser whitening safely breaks down deep pigments, while ultra-thin veneers solve resistant discoloration.',
    recommendedDoctorId: 'sokolova',
    recommendedServiceId: 'whitening',
    exampleFdi: '21',
  },
];

export function getLocalizedSymptomCases(lang: Lang): SymptomCase[] {
  return lang === 'en' ? SYMPTOM_CASES_EN : SYMPTOM_CASES;
}

export const TIME_SLOTS = [
  '09:30',
  '11:00',
  '12:30',
  '14:30',
  '16:00',
  '17:30',
  '19:00',
];
