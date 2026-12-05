export const ru = {
  name: 'Александра Чупкова',
  bio: 'Продуктовый дизайнер с 3+ годами опыта в создании сложных интерфейсов для веб и мобильных платформ: BI-системы, HR-сервисы и внутренние корпоративные продукты.',
  value: 'Проектирую сложные интерфейсы для людей, которые с ними работают.',
  sections: { cases: 'Портфолио', experience: 'Опыт', about: 'Обо мне', contacts: 'Контакты' },
  email: 'aleksandrachupkova@gmail.com',
  telegram: 'https://t.me/KMnSO4',
  viewCases: 'Смотреть кейсы',
  copyEmail: 'Копировать почту',
  pull: 'Потянуть бейдж',
  enableTilt: 'Включить наклон',
  home: 'На главную',
}
export type SectionId = keyof typeof ru.sections
export const sectionIds = Object.keys(ru.sections) as SectionId[]
