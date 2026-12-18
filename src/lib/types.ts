
export type GuildMatch = {
  id: string;
  match_date: string;
  match_number: number;
  map_name: string;
  participating_players: string[];
  placement: number;
  booyah: boolean;
  total_kills: number;
  match_points: number;
  created_at?: string;
};
