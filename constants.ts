export const ETHIOPIAN_REGIONS = [
  'Addis Ababa',
  'Afar',
  'Amhara',
  'Benishangul-Gumuz',
  'Central Ethiopia',
  'Dire Dawa',
  'Gambela',
  'Harari',
  'Oromia',
  'Sidama',
  'Somali',
  'South Ethiopia',
  'South West Ethiopia Peoples',
  'Tigray'
];

export const REGION_ZONES: Record<string, string[]> = {
  'Addis Ababa': [
    'Addis Ketema',
    'Akaki Kality',
    'Arada',
    'Bole',
    'Gullele',
    'Kirkos',
    'Kolfe Keranio',
    'Lemi Kura',
    'Lideta',
    'Nifas Silk-Lafto',
    'Yeka'
  ],

  'Afar': [
    'Awsi Rasu (Zone 1)',
    'Kilbet Rasu (Zone 2)',
    'Gabi Rasu (Zone 3)',
    'Fanti Rasu (Zone 4)',
    'Hari Rasu (Zone 5)',
    'Argobba Special Woreda'
  ],

  'Amhara': [
    'Central Gondar',
    'North Gondar',
    'South Gondar',
    'West Gondar',
    'North Wollo',
    'South Wollo',
    'North Shewa',
    'East Gojjam',
    'West Gojjam',
    'Wag Hemra',
    'Awi',
    'Oromia Zone',
    'Bahir Dar (Special City)'
  ],

  'Benishangul-Gumuz': [
    'Assosa',
    'Kamashi',
    'Metekel',
    'Mao-Komo Special',
    'Pawe Special'
  ],

  'Central Ethiopia': [
    'Gurage',
    'Hadiya',
    'Kembata Tembaro',
    'Silte',
    'Yem Special'
  ],

  'Dire Dawa': [
    'Dire Dawa City',
    'Gurgura'
  ],

  'Gambela': [
    'Anywaa',
    'Nuer',
    'Majang',
    'Itang Special'
  ],

  'Harari': [
    'Harar City'
  ],

  'Oromia': [
    'Arsi',
    'Bale',
    'Borena',
    'Buno Bedele',
    'East Hararghe',
    'East Shewa',
    'East Wollega',
    'Guji',
    'Horo Guduru Wollega',
    'Illu Aba Bora',
    'Jimma',
    'Kelem Wollega',
    'North Shewa',
    'South West Shewa',
    'West Arsi',
    'West Guji',
    'West Hararghe',
    'West Shewa',
    'West Wollega',
    'Finfinne Surrounding Special Zone'
  ],

  'Sidama': [
    'Hawassa City',
    'Aleta Wendo',
    'Aleta Chuko',
    'Dale',
    'Shebedino',
    'Bensa',
    'Bona Zuria',
    'Hawassa Zuria'
  ],

  'Somali': [
    'Afder',
    'Dollo',
    'Erer',
    'Fafan',
    'Jarar',
    'Korahe',
    'Liban',
    'Nogob',
    'Shabelle',
    'Sitti'
  ],

  'South Ethiopia': [
    'Gamo',
    'Gofa',
    'Konso',
    'South Omo',
    'Derashe',
    'Amaro Special'
  ],

  'South West Ethiopia Peoples': [
    'Bench Sheko',
    'Dawro',
    'Kaffa',
    'Konta Special',
    'Sheka',
    'West Omo'
  ],

  'Tigray': [
    'Central Tigray',
    'East Tigray',
    'North West Tigray',
    'South Tigray',
    'South East Tigray',
    'West Tigray',
    'Mekelle City'
  ]
};

export const EDUCATION_LEVELS = [
  'High School', 'Diploma', 'Bachelor’s', 'Master’s', 'PhD', 'Other'
];

export const STUDY_MODES = [
  'Full-time', 'Part-time', 'Online'
];

export const GRADUATION_STATUSES = [
  'Graduated', 'Ongoing', 'Not completed'
];

export const NON_COMPLETION_REASONS = [
  'Financial', 'Personal', 'Academic', 'Other'
];

export const EMPLOYMENT_TYPES = [
  'Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'
];

export const INDUSTRIES = [
  'Technology', 'Banking & Finance', 'Healthcare', 'Manufacturing', 
  'Construction', 'Education', 'Agriculture', 'Public Sector', 
  'Telecom', 'Logistics', 'Retail', 'Other'
];

export const LEAVING_REASONS = [
  'Contract ended', 'Resigned', 'Laid off', 'Terminated', 'Company closed', 'Still employed'
];

export const EMPLOYMENT_LEVELS = [
  'Entry', 'Junior', 'Mid', 'Senior', 'Lead'
];

export const COMPENSATION_TYPES = [
  'Fixed', 'Commission', 'Mixed'
];

export const PROFICIENCY_LEVELS = [
  'Basic', 'Conversational', 'Professional Working', 'Fluent', 'Native'
];

export const USAGE_CONTEXTS = [
  'Daily life', 'Education', 'Work', 'Technical / Academic'
];

export const CURRENCIES = ['ETB', 'USD', 'EUR', 'GBP'];

export const GENDERS = ['Male', 'Female'];

export const COUNTRIES = [
  { name: 'Ethiopia', code: 'ET', flag: '🇪🇹' },
  { name: 'United States', code: 'US', flag: '🇺🇸' },
  { name: 'United Kingdom', code: 'GB', flag: '🇬🇧' },
  { name: 'China', code: 'CN', flag: '🇨🇳' },
  { name: 'India', code: 'IN', flag: '🇮🇳' },
  { name: 'Germany', code: 'DE', flag: '🇩🇪' },
  { name: 'France', code: 'FR', flag: '🇫🇷' },
  { name: 'Kenya', code: 'KE', flag: '🇰🇪' },
  { name: 'South Africa', code: 'ZA', flag: '🇿🇦' },
  { name: 'Canada', code: 'CA', flag: '🇨🇦' },
  { name: 'Australia', code: 'AU', flag: '🇦🇺' },
].sort((a, b) => a.name.localeCompare(b.name));

export const ETHIOPIAN_MONTHS = [
  'Meskerem', 'Tekemt', 'Hedar', 'Tahsas', 'Ter', 'Yekatit', 
  'Megabit', 'Miazia', 'Genbot', 'Sene', 'Hamle', 'Nehasse', 'Pagume'
];
