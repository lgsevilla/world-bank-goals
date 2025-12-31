export interface GoalProgress {
  currentValue: number | null;
  currentYear: number | null;
  ratio: number | null;
  percent: number | null;
  label: 'on_track' | 'behind' | 'no_data';
}