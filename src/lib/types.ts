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

export type Tournament = {
  id: string;
  name: string;
  status: string;
  start_date: string | null;
  registration_limit: number | null;
  description: string | null;
};
