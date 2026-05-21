export interface TeamMember {
  name: string;
  confluencePageId: string;
}

export interface BulletItem {
  text: string;
  children?: BulletItem[];
}

export interface WeeklySummary {
  thisWeek: BulletItem[];
  lastWeek: BulletItem[];
  asks: BulletItem[];
}

export interface TeamMemberSummary {
  name: string;
  weekOf: string;
  confluenceUrl: string;
  weekly: WeeklySummary;
}
