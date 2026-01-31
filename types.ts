
export enum Category {
  MOTIVATION = 'Motivatsiya',
  JOY = 'Quvonch',
  MORNING = 'Xayrli tong',
  EVENING = 'Xayrli tun',
  SUCCESS = 'Muvaffaqiyat',
  HUMOR = 'Yumor',
  WISDOM = 'Hikmat'
}

export interface Status {
  text: string;
  emoji: string;
}

export interface GenerateParams {
  category: Category;
  count: number;
}
