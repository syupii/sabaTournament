export type Player = {
  id: string;
  rowIndex: number;
  name: string;
  discordId?: string;
  highestRank: string;
  currentRank: string;
  mmp: number;
  teamId: number | null;
  note?: string;
};

export type Team = {
  id: number;
  name: string;
  members: Player[];
  totalMmp: number;
};

export type GasFetchResponse = {
  ok: boolean;
  players?: Array<{
    rowIndex: number;
    name: string;
    discordId?: string;
    highestRank: string;
    currentRank: string;
    teamId?: number | string | null;
    note?: string;
  }>;
  error?: string;
};

export type GasWriteRequest = {
  action: "writeTeams";
  assignments: Array<{
    rowIndex: number;
    teamId: number | null;
  }>;
};
