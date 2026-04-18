import type { Player } from "@/types/player";
import { summarizeTeams } from "@/lib/teamBalancer";

export function buildDiscordText(players: Player[], teamCount: number): string {
  const { teams, unassigned } = summarizeTeams(players, teamCount);
  const lines: string[] = ["**🏆 VALORANT カスタム チーム編成**", ""];

  teams.forEach((team) => {
    lines.push(`__**${team.name}** (合計MMP: ${team.totalMmp})__`);
    if (team.members.length === 0) {
      lines.push("  *(メンバーなし)*");
    } else {
      team.members.forEach((m) => {
        const tag = m.discordId ? ` <@${m.discordId}>` : "";
        lines.push(`  • ${m.name} [MMP:${m.mmp}]${tag}`);
      });
    }
    lines.push("");
  });

  if (unassigned.length > 0) {
    lines.push("__**未割り当て**__");
    unassigned.forEach((m) => lines.push(`  • ${m.name} [MMP:${m.mmp}]`));
  }

  return lines.join("\n");
}
