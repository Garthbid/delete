export interface ActionTooHardVersion {
  title: string;
  instruction: string;
}

export interface ActionStep {
  id: string;
  title: string;
  instruction: string;
  estimatedTimeMin: number; // in minutes
  tooHardVersions: ActionTooHardVersion[];
}

export interface ActionPack {
  id: string;
  name: string;
  description: string;
  steps: ActionStep[];
  estimatedTimeMin: number; // total estimated minutes
  isUnlocked: boolean;
  price?: string; // e.g. "Free", "$2.99", "$4.99"
  category?: 'my_day' | 'library' | 'store';
}
