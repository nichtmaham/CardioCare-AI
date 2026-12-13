/** Shared dashboard types, navigation and educational content. */

export type Page =
  | 'dashboard'
  | 'bmi'
  | 'prediction'
  | 'reports'
  | 'history'
  | 'insights'
  | 'guidelines'
  | 'settings';

export const initialFormData = {
  Age: 50,
  Sex: 1,
  ChestPainType: 0,
  RestingBP: 120,
  Cholesterol: 200,
  FastingBS: 0,
  RestingECG: 0,
  MaxHR: 150,
  ExerciseAngina: 0,
  Oldpeak: 0.0,
  ST_Slope: 1
};

export type Theme = 'light' | 'dark';

export const navigationItems: {
  id: Page;
  label: string;
  icon: string;
}[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'fa-home'
  },
  {
    id: 'bmi',
    label: 'BMI Calculator',
    icon: 'fa-calculator'
  },
  {
    id: 'prediction',
    label: 'Heart Prediction',
    icon: 'fa-heartbeat'
  },
  {
    id: 'reports',
    label: 'My Health Reports',
    icon: 'fa-file-medical'
  },
  {
    id: 'history',
    label: 'Prediction History',
    icon: 'fa-history'
  },
  {
    id: 'insights',
    label: 'Health Insights',
    icon: 'fa-chart-line'
  },
  {
    id: 'guidelines',
    label: 'Health Guidelines',
    icon: 'fa-book-medical'
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'fa-cog'
  }
];

export function getCurrentPage(): Page {
  const hash = window.location.hash.slice(1);

  return navigationItems.some(
    item => item.id === hash
  )
    ? (hash as Page)
    : 'dashboard';
}

export function getInitialTheme(): Theme {
  try {
    return localStorage.getItem('cardiocare-theme') === 'dark'
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
}

export const guidelines = [
  {
    id: 1,
    category: 'Nutrition',
    icon: 'fa-apple-alt',
    title: 'Heart-Healthy Nutrition',
    description:
      'Support cardiovascular health through balanced nutrition.',
    details: [
      'Include vegetables, fruits and whole grains in your meals.',
      'Choose suitable sources of protein and unsaturated fats.',
      'Discuss sodium and dietary requirements with your clinician.',
      'Follow individualized dietary advice when you have a medical condition.'
    ]
  },
  {
    id: 2,
    category: 'Lifestyle',
    icon: 'fa-walking',
    title: 'Physical Activity',
    description:
      'Maintain a suitable and consistent physical activity routine.',
    details: [
      'Discuss an appropriate activity level with your healthcare professional.',
      'Increase physical activity gradually when appropriate.',
      'Avoid exercising through unexplained chest pain or severe breathlessness.',
      'Choose activities suitable for your health and mobility.'
    ]
  },
  {
    id: 3,
    category: 'Prevention',
    icon: 'fa-stethoscope',
    title: 'Regular Health Checkups',
    description:
      'Monitor cardiovascular risk factors through professional care.',
    details: [
      'Discuss blood pressure and cholesterol screening with your doctor.',
      'Keep a record of relevant clinical measurements.',
      'Attend recommended follow-up appointments.',
      'Do not change prescribed treatment based on an AI prediction.'
    ]
  },
  {
    id: 4,
    category: 'Lifestyle',
    icon: 'fa-moon',
    title: 'Sleep and Wellbeing',
    description:
      'Maintain healthy sleep habits and support emotional wellbeing.',
    details: [
      'Follow a consistent sleep schedule.',
      'Create a comfortable sleeping environment.',
      'Seek professional help for persistent sleep difficulties.',
      'Discuss ongoing stress or anxiety with a qualified professional.'
    ]
  },
  {
    id: 5,
    category: 'Prevention',
    icon: 'fa-smoking-ban',
    title: 'Tobacco Awareness',
    description:
      'Understand the cardiovascular risks associated with tobacco.',
    details: [
      'Avoid tobacco use and secondhand smoke.',
      'Seek professional support for smoking cessation.',
      'Discuss available cessation options with your healthcare provider.'
    ]
  },
  {
    id: 6,
    category: 'Awareness',
    icon: 'fa-heartbeat',
    title: 'Understanding Heart Health',
    description:
      'Learn about important cardiovascular health indicators.',
    details: [
      'Blood pressure measures the force of blood against artery walls.',
      'Cholesterol is one of several cardiovascular risk factors.',
      'Heart rate varies with activity, medication and health conditions.',
      'Clinical measurements should be interpreted in their medical context.'
    ]
  },
  {
    id: 7,
    category: 'Awareness',
    icon: 'fa-weight',
    title: 'Understanding BMI',
    description:
      'Learn how body mass index is used as a screening measure.',
    details: [
      'BMI is calculated from height and weight.',
      'BMI does not directly measure body fat or cardiovascular health.',
      'Adult BMI categories are not intended for children or pregnancy.',
      'Discuss your individual health assessment with a clinician.'
    ]
  },
  {
    id: 8,
    category: 'Awareness',
    icon: 'fa-exclamation-triangle',
    title: 'Emergency Warning Signs',
    description:
      'Recognize symptoms that may require urgent medical attention.',
    details: [
      'Sudden or severe chest pain requires urgent attention.',
      'Difficulty breathing can be a medical emergency.',
      'Do not wait for an AI prediction when experiencing emergency symptoms.',
      'Contact local emergency services when urgent medical care is needed.'
    ]
  }
];

export const healthTips = [
    {
      title: 'Balanced Nutrition',
      icon: 'fa-apple-alt',
      description:
        'Choose a varied and nutritious diet.'
    },
    {
      title: 'Stay Active',
      icon: 'fa-walking',
      description:
        'Follow a suitable activity routine.'
    },
    {
      title: 'Quality Sleep',
      icon: 'fa-moon',
      description:
        'Maintain a consistent sleep schedule.'
    },
    {
      title: 'Regular Checkups',
      icon: 'fa-stethoscope',
      description:
        'Discuss heart health with your doctor.'
    }
  ];
