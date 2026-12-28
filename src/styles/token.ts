// src/styles/tokens.ts
export const tokens = {
  colors: {
    // Поверхности
    surfacePage: '#F5F4EE',
    surfaceCard: '#FFFFFF',
    surfaceInset: '#EAF2E9',
    surfaceSubtle: '#F6F8F4',
    demo: '#EEF0EB',

    // Текст
    textHeading: '#1B3B33',
    textBody: '#263E3B',
    textMuted: '#556063',
    disabledText: '#62706B',

    // Действие \
    action: '#154C3C',
    actionHover: '#103F32',
    actionPressed: '#0D3229',

    // Фокус \\
    focus: '#2F71B3',

    // Ошибка
    borderError: '#BA5144',
    errorText: '#8D3B32',
    errorHint: '#B3D3A4',

    // Границы
    border: '#D6DFD6',
    borderControl: '#B6C7BA',
    borderEmpty: '#7B9C85',

    // Состояния
    disabledBg: '#EDF0ED',
    hoverSubtle: '#E1EDDA',
    pressedSubtle: '#D4E3D0',
    accent: '#E8F3AC',

    // Статусы
    successBg: '#DDEEE4',
    successText: '#285945',
    infoBg: '#E9EDF7',
    infoText: '#3E5278',
    warningBg: '#FCEDD2',
    warningText: '#765014',
    errorBg: '#FBEBE5',
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 22,   // промежуток между блоками
    xl: 24,   // зазор боковой панели
    '2xl': 26, // отступ внутри карточки
    '3xl': 56, // боковое поле страницы (desktop)
    '4xl': 48,
  },

  radii: {
    sm: 6,   // статусы
    md: 8,   // кнопки, поля
    lg: 16,  // карточки
    full: 9999,
  },

  typography: {
    fontFamily: "'Inter', system-ui, sans-serif",
    fontSize: {
      heading: 42,
      section: 23,
      intro: 17,
      body: 16,
      label: 14,
      caption: 13,
      button: 15,
    },
    lineHeight: {
      heading: 56,
      section: 31,
      intro: 23,
      body: 22,
      label: 19,
      caption: 18,
      button: 20,
    },
    fontWeight: {
      regular: 400,
      medium: 500,
      semibold: 600,
    },
  },

  sizes: {
    controlHeight: 44,
    textareaMinHeight: 70,
    focusRing: 2,
    controlBorder: 1,
    iconStroke: 1.8,
    iconSize: 24,
    iconSizeSmall: 18,
  },
};

export type Tokens = typeof tokens;