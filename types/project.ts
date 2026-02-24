export type Locale = 'de' | 'en' | 'fr';

export type I18nString = {
  de: string;
  en: string;
  fr: string;
};

export type ProjectCategory =
  | 'solar'
  | 'biomasse'
  | 'wind'
  | 'wasserkraft'
  | 'ressourceneffizienz'
  | 'sonstige';

export type ProjectStatus = 'aktiv' | 'abgeschlossen' | 'in_planung';

export type Partner = {
  name: string;
  logoUrl?: string;
  website?: string;
};

export type Project = {
  id: string;
  slug: string;
  title: I18nString;
  shortDescription: I18nString;
  longDescription?: I18nString;
  country: string;
  region: string;
  category: ProjectCategory;
  status: ProjectStatus;
  year: number;
  endYear?: number;
  budget?: number;
  partners?: Partner[];
  tags?: string[];
  images?: string[];       // bis zu 2 Bild-URLs
  imageUrl?: string;       // legacy – wird auf images[0] gemappt
  createdAt: string;
  updatedAt: string;
};

export const CATEGORY_LABELS: Record<ProjectCategory, I18nString> = {
  solar:              { de: 'Solar / Photovoltaik', en: 'Solar / Photovoltaics', fr: 'Solaire / Photovoltaïque' },
  biomasse:           { de: 'Biomasse',             en: 'Biomass',               fr: 'Biomasse' },
  wind:               { de: 'Windenergie',          en: 'Wind Energy',           fr: 'Énergie éolienne' },
  wasserkraft:        { de: 'Kleinwasserkraft',     en: 'Small Hydropower',      fr: 'Micro-hydroélectricité' },
  ressourceneffizienz:{ de: 'Ressourceneffizienz',  en: 'Resource Efficiency',   fr: 'Efficacité des ressources' },
  sonstige:           { de: 'Sonstige',             en: 'Other',                 fr: 'Autres' },
};

export const STATUS_LABELS: Record<ProjectStatus, I18nString> = {
  aktiv:        { de: 'Aktiv',         en: 'Active',    fr: 'Actif' },
  abgeschlossen:{ de: 'Abgeschlossen', en: 'Completed', fr: 'Terminé' },
  in_planung:   { de: 'In Planung',    en: 'Planned',   fr: 'Planifié' },
};

export const CATEGORY_ICONS: Record<ProjectCategory, string> = {
  solar:               '☀️',
  biomasse:            '🌿',
  wind:                '💨',
  wasserkraft:         '💧',
  ressourceneffizienz: '⚙️',
  sonstige:            '🌍',
};
