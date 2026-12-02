// Static demonstration content. No remote API or database is used.
export const PRODUCTS = [
  {
    "id": "arc",
    "name": "Кресло ARC",
    "category": "Кресла",
    "price": 42900,
    "image": "forma-chair.jpg",
    "label": "Бестселлер",
    "description": "Тёплый дуб, выразительный силуэт и мягкое сиденье. Предмет, вокруг которого собирается пространство.",
    "material": "Массив дуба, текстиль",
    "size": "72 × 76 × 81 см"
  },
  {
    "id": "halo",
    "name": "Светильник HALO",
    "category": "Свет",
    "price": 18900,
    "image": "forma-lamp.jpg",
    "label": "Новая коллекция",
    "description": "Мягкий свет и спокойная геометрия. Для вечеров, которым не хочется спешить.",
    "material": "Металл, опаловое стекло",
    "size": "38 × 38 × 148 см"
  },
  {
    "id": "soft",
    "name": "Диван SOFT",
    "category": "Диваны",
    "price": 119000,
    "image": "forma-sofa.jpg",
    "label": "Коллекция 2026",
    "description": "Низкая посадка, глубокие подушки и сдержанная форма. Комфорт в чистом виде.",
    "material": "Букле, фанера берёзы",
    "size": "220 × 98 × 72 см"
  },
  {
    "id": "stone",
    "name": "Стол STONE",
    "category": "Столы",
    "price": 36500,
    "image": "forma-table.jpg",
    "label": "Малая серия",
    "description": "Скульптурная опора и фактурная поверхность. Небольшой архитектурный акцент дома.",
    "material": "Дуб, минеральное покрытие",
    "size": "80 × 80 × 38 см"
  },
  {
    "id": "arc-dark",
    "name": "Кресло ARC / тёмное",
    "category": "Кресла",
    "price": 45900,
    "image": "forma-chair.jpg",
    "label": "Малая серия",
    "description": "Знакомый силуэт ARC в глубоком тёмном оттенке. Для контрастных, выразительных интерьеров.",
    "material": "Тонированный дуб, текстиль",
    "size": "72 × 76 × 81 см"
  },
  {
    "id": "halo-mini",
    "name": "Светильник HALO mini",
    "category": "Свет",
    "price": 12900,
    "image": "forma-lamp.jpg",
    "label": "Для рабочего стола",
    "description": "Компактный акцентный свет для рабочего стола, прикроватной тумбы или любимой полки.",
    "material": "Металл, опаловое стекло",
    "size": "22 × 22 × 42 см"
  }
];

export const GARDENS = [
  {
    "id": "pine",
    "name": "Между сосен",
    "location": "Частный сад · 18 соток",
    "image": "lug-garden.jpg",
    "type": "Частный сад",
    "description": "Злаки, тихие маршруты и многослойные посадки, которые меняются вместе с сезоном."
  },
  {
    "id": "court",
    "name": "Тихий двор",
    "location": "Городское пространство · 480 м²",
    "image": "lug-courtyard.jpg",
    "type": "Городская среда",
    "description": "Место для паузы внутри города: живая зелень, естественные материалы и тёплый свет."
  }
];

export const PROJECTS = [
  {
    "id": "p1",
    "name": "FORMA / интернет-магазин",
    "client": "FORMA studio",
    "status": "В работе",
    "progress": 68,
    "budget": 185000,
    "color": "#c6f369",
    "initials": "FO"
  },
  {
    "id": "p2",
    "name": "ЛУГ / цифровой сад",
    "client": "Ландшафтное ателье",
    "status": "На проверке",
    "progress": 90,
    "budget": 120000,
    "color": "#b8b2f3",
    "initials": "ЛУ"
  },
  {
    "id": "p3",
    "name": "Pulse / бренд-платформа",
    "client": "Pulse team",
    "status": "В работе",
    "progress": 35,
    "budget": 95000,
    "color": "#ffc89f",
    "initials": "PU"
  }
];

const SAMPLES = [
  [
    "p1",
    "Собрать карточку товара",
    "doing",
    "high",
    1
  ],
  [
    "p1",
    "Продумать сценарий корзины",
    "queue",
    "normal",
    3
  ],
  [
    "p2",
    "Проверить сцену с травой",
    "review",
    "high",
    0
  ],
  [
    "p2",
    "Мобильная версия главной",
    "doing",
    "normal",
    2
  ],
  [
    "p3",
    "Собрать визуальные референсы",
    "queue",
    "normal",
    4
  ],
  [
    "p1",
    "Описать состояния кнопок",
    "done",
    "low",
    -1
  ],
  [
    "p3",
    "Согласовать структуру разделов",
    "queue",
    "high",
    2
  ],
  [
    "p2",
    "Подготовить форму заявки",
    "done",
    "normal",
    -2
  ]
];

export function freshWorkspace(now = new Date()) {
  const tasks = SAMPLES.map(([project_id, title, status, priority, offset], index) => {
    const date = new Date(now.getTime());
    date.setDate(date.getDate() + offset);
    const due_date = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
    return {id: index + 1, project_id, title, status, priority, due_date};
  });
  return {version: 1, tasks, settings: {name: 'Марат', compact: false}};
}
