import type { TeamMember } from '@/app/pokemon/builder/_components/TeamBuilder';
import { apiClient } from './client';
import { unwrap, type Wrapped } from './post';

// 계정에 저장된 팀 빌더 팀. 스펙: docs/api/builder-teams.md
export type SavedTeam = {
  teamId: number;
  name: string;
  format: string;
  // 슬롯 6칸 그대로(빈 칸은 null). 빌더의 localStorage 초안과 같은 모양.
  members: (TeamMember | null)[];
  regDate: string;
  editDate: string;
};

export type TeamInput = Pick<SavedTeam, 'name' | 'format' | 'members'>;

export const teamApi = {
  list: (token: string) =>
    apiClient.get<Wrapped<SavedTeam[]>>('/teams', { token }).then(unwrap),

  create: (team: TeamInput, token: string) =>
    apiClient.post<Wrapped<SavedTeam>>('/teams', team, { token }).then(unwrap),

  // 전체 교체. 이름만 바꿀 때도 format·members를 같이 보낸다.
  update: (teamId: number, team: TeamInput, token: string) =>
    apiClient
      .put<Wrapped<SavedTeam>>(`/teams/${teamId}`, team, { token })
      .then(unwrap),

  remove: (teamId: number, token: string) =>
    apiClient
      .delete<Wrapped<null>>(`/teams/${teamId}`, undefined, { token })
      .then(unwrap),
};
