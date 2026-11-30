"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { BattleSet, labelOf } from "@/types/pokemon/battle";
import { PokemonTypeName } from "@/types/pokemon/domain";
import TypeBadge from "@/app/_components/TypeBadge";
import PokemonPicker from "./PokemonPicker";
import TypeCoverage from "./TypeCoverage";
import TeamExport from "./TeamExport";
import SavedTeams from "./SavedTeams";
import type { SavedTeam } from "@/lib/api/team";
import PixelCard from "@/app/_components/ui/pixel/PixelCard";
import PixelButton from "@/app/_components/ui/pixel/PixelButton";
import PixelSprite from "@/app/_components/ui/pixel/PixelSprite";
import { DEFAULT_FORMAT, FORMATS } from "@/lib/battle/constants";

export interface TeamMember {
  id: number;
  nameEn: string;
  nameKo: string;
  spriteUrl: string;
  types: PokemonTypeName[];
  set: BattleSet | null;
  // Showdown 내보내기용 Smogon 이름("Great Tusk"). 옛 저장 팀에는 없다.
  species?: string;
  // 세트 기술/아이템의 한국어 표시명. 세트(set)는 내보내기용 영어 그대로.
  labels?: Record<string, string>;
}

const MAX_SLOTS = 6;
const STORAGE_KEY = "ohgnoy.builder.team.v1";

function isValidTeamData(data: unknown): data is (TeamMember | null)[] {
  if (!Array.isArray(data) || data.length > MAX_SLOTS) return false;
  return data.every((entry) => {
    if (entry === null) return true;
    if (typeof entry !== "object") return false;
    const e = entry as Record<string, unknown>;
    return (
      typeof e.id === "number" &&
      typeof e.nameEn === "string" &&
      typeof e.nameKo === "string" &&
      typeof e.spriteUrl === "string" &&
      Array.isArray(e.types) &&
      e.types.every((t) => typeof t === "string")
    );
  });
}

// 검증된 저장 데이터를 6칸 슬롯으로 (짧은 배열은 빈 칸으로 채운다)
function toSlots(data: (TeamMember | null)[]): (TeamMember | null)[] {
  const next = Array(MAX_SLOTS).fill(null) as (TeamMember | null)[];
  data.forEach((entry, i) => {
    if (entry) next[i] = { ...entry, set: entry.set ?? null };
  });
  return next;
}

function EmptySlot({ onClick, slot }: { onClick: () => void; slot: number }) {
  return (
    <button
      onClick={onClick}
      // 여섯 칸이 모두 「포켓몬 추가」라 몇 번째 칸인지 이름에 넣는다
      aria-label={`${slot}번째 칸에 포켓몬 추가`}
      className="flex h-36 flex-col items-center justify-center gap-2 rounded-none border-2 border-dashed border-text-muted text-text-muted transition-colors hover:border-primary hover:text-primary"
    >
      <span aria-hidden className="text-3xl">+</span>
      <span className="font-mono-pixel text-xs">포켓몬 추가</span>
    </button>
  );
}

function FilledSlot({
  member,
  onRemove,
  onSetChange: _onSetChange,
}: {
  member: TeamMember;
  onRemove: () => void;
  onSetChange: (set: BattleSet | null) => void;
}) {
  return (
    <PixelCard className="relative flex min-h-36 flex-col items-center justify-center gap-1 px-2 py-2">
      <button
        onClick={onRemove}
        aria-label={`${member.nameKo} 팀에서 제거`}
        // 누르는 곳을 넓힌다(글자 하나 크기라 잘 안 눌렸다)
        className="absolute right-0 top-0 p-2 text-xs text-text-muted hover:text-red-700 dark:hover:text-red-400"
      >
        ✕
      </button>
      <div className="relative h-16 w-16">
        <PixelSprite spriteUrl={member.spriteUrl} alt={member.nameKo} fill />
      </div>
      <span className="font-mono-pixel max-w-full truncate text-xs font-bold">{member.nameKo}</span>
      <div className="flex gap-1">
        {member.types.map((t) => (
          <TypeBadge key={t} type={t} size="sm" />
        ))}
      </div>
      {member.set && (
        <>
          <span className="max-w-full truncate text-xs text-primary">{member.set.name}</span>
          {[member.set.item].flat()[0] && (
            <span className="max-w-full truncate text-xs text-text-muted">
              @ {labelOf(member.labels, "items", [member.set.item].flat()[0])}
            </span>
          )}
          <ul className="flex max-w-full flex-col items-center text-xs">
            {member.set.moves.map((m, i) => (
              <li key={i} className="max-w-full truncate">
                {labelOf(member.labels, "moves", [m].flat()[0])}
              </li>
            ))}
          </ul>
        </>
      )}
    </PixelCard>
  );
}

export default function TeamBuilder({ allNames }: { allNames: string[] }) {
  const [team, setTeam] = useState<(TeamMember | null)[]>(Array(MAX_SLOTS).fill(null));
  const [pickerSlot, setPickerSlot] = useState<number | null>(null);
  // 새로 고르는 포켓몬의 세트 포맷. 이미 넣은 팀원의 세트는 바꾸지 않는다.
  const [format, setFormat] = useState(DEFAULT_FORMAT);
  const [showExport, setShowExport] = useState(false);
  const [restored, setRestored] = useState(false);
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [undo, setUndo] = useState<{
    team: (TeamMember | null)[];
    format: string;
    message: string;
  } | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 마운트 시 저장된 팀 복원 (서버 렌더링은 항상 빈 팀)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isValidTeamData(parsed)) setTeam(toSlots(parsed));
      }
    } catch {
      // 손상된 데이터는 무시하고 빈 팀으로 시작
    }
    setRestored(true);
  }, []);

  // 복원이 끝난 뒤에만 저장 — 초기 빈 상태가 저장된 팀을 덮어쓰지 않도록 함
  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(team));
    } catch {
      // 스토리지를 쓸 수 없는 환경(용량 초과, 프라이빗 모드)은 무시
    }
  }, [team, restored]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    };
  }, []);

  const openPicker = (slotIndex: number) => setPickerSlot(slotIndex);

  // 되돌리기 스냅샷/확인 프롬프트는 "비우기" 이후 팀이 그대로일 때만 유효함 —
  // 되돌리기 자체가 아닌 다른 팀 변경이 생기면 무효화한다.
  const invalidatePendingClear = () => {
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setUndo(null);
    setConfirmingClear(false);
  };

  const handleSelect = (member: TeamMember) => {
    if (pickerSlot === null) return;
    invalidatePendingClear();
    setTeam((prev) => {
      const next = [...prev];
      next[pickerSlot] = member;
      return next;
    });
    setPickerSlot(null);
  };

  // 한 마리 빼기도 5초 되돌리기를 띄운다(전엔 작은 ✕ 한 번에 바로 사라졌다)
  const handleRemove = (index: number) => {
    invalidatePendingClear();
    const member = team[index];
    const next = [...team];
    next[index] = null;
    replaceTeam(next, format, `${member?.nameKo ?? "포켓몬"}을(를) 팀에서 뺐습니다.`);
  };

  const handleSetChange = (index: number, set: BattleSet | null) => {
    invalidatePendingClear();
    setTeam((prev) => {
      const next = [...prev];
      const member = next[index];
      if (member) next[index] = { ...member, set };
      return next;
    });
  };

  // 팀 전체를 바꾸고(비우기, 저장된 팀 불러오기) 5초간 되돌리기를 띄운다.
  const replaceTeam = (next: (TeamMember | null)[], nextFormat: string, message: string) => {
    setUndo({ team, format, message });
    setTeam(next);
    setFormat(nextFormat);
    setConfirmingClear(false);
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    undoTimerRef.current = setTimeout(() => {
      setUndo(null);
      undoTimerRef.current = null;
    }, 5000);
  };

  const handleClearConfirm = () =>
    replaceTeam(Array(MAX_SLOTS).fill(null), format, "팀을 비웠습니다.");

  const handleLoadSaved = (saved: SavedTeam) => {
    if (!isValidTeamData(saved.members)) return false;
    const nextFormat = FORMATS.some((f) => f.id === saved.format) ? saved.format : format;
    replaceTeam(toSlots(saved.members), nextFormat, `'${saved.name}' 팀을 불러왔습니다.`);
    return true;
  };

  const handleUndo = () => {
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    if (undo) {
      setTeam(undo.team);
      setFormat(undo.format);
    }
    setUndo(null);
  };

  const handleClearKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") setConfirmingClear(false);
  };

  const filledMembers = team.filter((m): m is TeamMember => m !== null);
  const teamTypes = filledMembers.map((m) => m.types);

  return (
    <div className="flex flex-col gap-6">
      {/* 세트 포맷: 공식 규칙 먼저, Smogon 등급은 뒤 그룹 */}
      <label className="flex flex-col gap-1 text-xs">
        <span className="font-mono-pixel font-bold text-text-muted">세트 포맷</span>
        <select
          value={format}
          onChange={(e) => setFormat(e.target.value)}
          className="rounded-none border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm dark:border-neutral-600 dark:bg-neutral-700"
        >
          {FORMATS.filter((f) => f.group === "official").map((f) => (
            <option key={f.id} value={f.id}>{f.label}</option>
          ))}
          <optgroup label="Smogon 등급전 (쇼다운)">
            {FORMATS.filter((f) => f.group === "smogon").map((f) => (
              <option key={f.id} value={f.id}>{f.label}</option>
            ))}
          </optgroup>
        </select>
        <span className="text-text-muted">
          {FORMATS.find((f) => f.id === format)?.desc} · 새로 추가하는 포켓몬에만 적용
        </span>
      </label>

      {/* 팀 슬롯 */}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {team.map((member, i) =>
          member ? (
            <FilledSlot
              key={i}
              member={member}
              onRemove={() => handleRemove(i)}
              onSetChange={(set) => handleSetChange(i, set)}
            />
          ) : (
            <EmptySlot key={i} slot={i + 1} onClick={() => openPicker(i)} />
          )
        )}
      </div>

      {/* 타입 상성 */}
      {filledMembers.length > 0 && <TypeCoverage teamTypes={teamTypes} />}

      {/* 내보내기 / 팀 비우기 버튼 */}
      {filledMembers.length > 0 && (
        <div className="flex items-center justify-end gap-3">
          <div onKeyDown={handleClearKeyDown}>
            {confirmingClear ? (
              <div className="flex items-center gap-2">
                <span className="font-mono-pixel text-xs text-text-muted">
                  팀을 모두 비울까요?
                </span>
                <PixelButton variant="primary" onClick={handleClearConfirm}>
                  비우기
                </PixelButton>
                <PixelButton
                  variant="ghost"
                  autoFocus
                  onClick={() => setConfirmingClear(false)}
                >
                  취소
                </PixelButton>
              </div>
            ) : (
              <PixelButton variant="ghost" onClick={() => setConfirmingClear(true)}>
                팀 비우기
              </PixelButton>
            )}
          </div>
          <PixelButton variant="primary" onClick={() => setShowExport(true)}>
            Pokémon Showdown 내보내기
          </PixelButton>
        </div>
      )}

      {/* 팀 비움·불러오기 알림 + 되돌리기 */}
      <div aria-live="polite">
        {undo && (
          <div className="flex items-center gap-2 font-mono-pixel text-xs text-text-muted">
            <span>{undo.message}</span>
            <PixelButton variant="ghost" onClick={handleUndo}>
              되돌리기
            </PixelButton>
          </div>
        )}
      </div>

      {/* 계정에 저장한 팀 (로그인 시). localStorage는 계속 작업 중인 초안이다. */}
      <SavedTeams team={team} format={format} onLoad={handleLoadSaved} />

      {/* 피커 모달 */}
      {pickerSlot !== null && (
        <PokemonPicker
          allNames={allNames}
          format={format}
          onSelect={handleSelect}
          onClose={() => setPickerSlot(null)}
        />
      )}

      {/* 내보내기 모달 */}
      {showExport && (
        <TeamExport team={filledMembers} onClose={() => setShowExport(false)} />
      )}
    </div>
  );
}
