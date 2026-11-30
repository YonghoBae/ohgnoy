"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import Link from "next/link";
import type { TeamMember } from "./TeamBuilder";
import ModalDialog from "./ModalDialog";
import PixelCard from "@/app/_components/ui/pixel/PixelCard";
import PixelButton from "@/app/_components/ui/pixel/PixelButton";
import PixelSprite from "@/app/_components/ui/pixel/PixelSprite";
import { FORMATS } from "@/lib/battle/constants";
import { ApiError, needsLogin } from "@/lib/api/post";
import { teamApi, type SavedTeam } from "@/lib/api/team";

const NAME_MAX = 30;
const ROW_BTN = "px-3 py-1 text-xs";
const UNAVAILABLE =
  "계정 저장 기능을 지금 쓸 수 없어요. 팀은 이 브라우저에 계속 저장됩니다.";

// 서버가 아직 없거나(404) 네트워크가 끊겨도 빌더는 로컬로 계속 동작한다.
function errorMessage(err: unknown): string {
  if (needsLogin(err))
    return "로그인이 만료됐어요. 다시 로그인하면 계정에 저장할 수 있어요. 팀은 이 브라우저에 그대로 있어요.";
  if (err instanceof ApiError) {
    switch (err.code) {
      case 4005:
        return `팀 이름은 1~${NAME_MAX}자로 적어 주세요.`;
      case 4006:
        return "팀 구성이 올바르지 않아 저장하지 못했어요.";
      case 4007:
        return "저장할 수 있는 팀 수를 넘었어요. 안 쓰는 팀을 지워 주세요.";
      case 4035:
      case 4045:
        return "그 팀을 찾을 수 없어요. 목록을 다시 불러왔어요.";
    }
  }
  return UNAVAILABLE;
}

const formatLabel = (id: string) => FORMATS.find((f) => f.id === id)?.label ?? id;

const dateLabel = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("ko-KR");
};

type Dialog = { mode: "save" } | { mode: "rename"; team: SavedTeam };

export default function SavedTeams({
  team,
  format,
  onLoad,
}: {
  team: (TeamMember | null)[];
  format: string;
  // 저장된 팀을 초안으로 불러온다. 데이터가 깨졌으면 false.
  onLoad: (saved: SavedTeam) => boolean;
}) {
  // undefined: 아직 확인 전(서버 렌더링과 첫 렌더를 맞추려고 아무것도 그리지 않음)
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [teams, setTeams] = useState<SavedTeam[] | null>(null);
  const [listFailed, setListFailed] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const titleId = useId();

  const load = async (t: string) => {
    setListFailed(false);
    try {
      const list = await teamApi.list(t);
      setTeams(Array.isArray(list) ? list : []);
    } catch (err) {
      setTeams(null);
      setListFailed(true);
      setNotice(errorMessage(err));
    }
  };

  useEffect(() => {
    let t: string | null = null;
    try {
      t = localStorage.getItem("token");
    } catch {
      // 스토리지를 못 읽으면 로그아웃 상태로 본다
    }
    setToken(t);
    if (t) void load(t);
  }, []);

  if (token === undefined) return null;

  if (!token) {
    return (
      <p className="font-mono-pixel text-xs text-text-muted">
        지금 팀은 이 브라우저에만 저장됩니다.{" "}
        <Link href="/auth/login" className="font-bold text-primary underline">
          로그인
        </Link>
        하면 여러 팀을 계정에 저장하고 다른 기기에서도 불러올 수 있어요.
      </p>
    );
  }

  const hasMembers = team.some((m) => m !== null);
  const active = teams?.find((t) => t.teamId === activeId) ?? null;

  // 실패하면 알림만 띄우고 초안은 건드리지 않는다.
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setNotice(null);
    try {
      await fn();
    } catch (err) {
      setNotice(errorMessage(err));
      if (err instanceof ApiError && [4035, 4045].includes(err.code)) {
        setActiveId(null);
        void load(token);
      }
    } finally {
      setBusy(false);
    }
  };

  const upsert = (saved: SavedTeam) =>
    setTeams((prev) => [saved, ...(prev ?? []).filter((t) => t.teamId !== saved.teamId)]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name") ?? "").trim();
    if (!name || name.length > NAME_MAX) {
      setNameError(`팀 이름은 1~${NAME_MAX}자로 적어 주세요.`);
      return;
    }
    const submitter = (e.nativeEvent as SubmitEvent).submitter;
    const current = dialog;
    setDialog(null);
    void run(async () => {
      let saved: SavedTeam;
      if (current?.mode === "rename") {
        const { format: f, members } = current.team;
        saved = await teamApi.update(current.team.teamId, { name, format: f, members }, token);
      } else if (active && submitter?.getAttribute("value") === "overwrite") {
        saved = await teamApi.update(active.teamId, { name, format, members: team }, token);
      } else {
        saved = await teamApi.create({ name, format, members: team }, token);
      }
      upsert(saved);
      if (current?.mode === "save") setActiveId(saved.teamId);
      setNotice(`'${saved.name}' 팀을 저장했어요.`);
    });
  };

  const handleDelete = (t: SavedTeam) => {
    setConfirmingDelete(null);
    void run(async () => {
      await teamApi.remove(t.teamId, token);
      setTeams((prev) => (prev ?? []).filter((x) => x.teamId !== t.teamId));
      if (activeId === t.teamId) setActiveId(null);
      setNotice(`'${t.name}' 팀을 지웠어요.`);
    });
  };

  const handleLoad = (t: SavedTeam) => {
    if (onLoad(t)) {
      setActiveId(t.teamId);
      setNotice(null);
    } else {
      setNotice("저장된 팀 데이터를 읽지 못했어요.");
    }
  };

  const openDialog = (d: Dialog) => {
    setNameError(null);
    setDialog(d);
  };

  return (
    <PixelCard className="flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-mono-pixel text-sm font-bold">내 팀</h2>
        <PixelButton
          variant="primary"
          disabled={!hasMembers || busy || listFailed}
          onClick={() => openDialog({ mode: "save" })}
        >
          현재 팀 저장
        </PixelButton>
      </div>

      <div aria-live="polite" className="font-mono-pixel text-xs text-text-base">
        {notice && <p>{notice}</p>}
      </div>

      {listFailed ? (
        <div>
          <PixelButton variant="ghost" disabled={busy} onClick={() => void load(token)}>
            다시 시도
          </PixelButton>
        </div>
      ) : teams === null ? (
        <p className="font-mono-pixel text-xs text-text-muted">불러오는 중…</p>
      ) : teams.length === 0 ? (
        <p className="font-mono-pixel text-xs text-text-muted">
          저장한 팀이 없어요. 팀을 짜고 &lsquo;현재 팀 저장&rsquo;을 눌러 보세요.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {teams.map((t) => {
            const members = Array.isArray(t.members) ? t.members : [];
            return (
              <li
                key={t.teamId}
                className="flex flex-col gap-2 border-t border-text-muted/30 pt-2 first:border-t-0 first:pt-0 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="flex min-w-0 items-baseline gap-2">
                    <span className="truncate text-sm font-bold">{t.name}</span>
                    {t.teamId === activeId && (
                      <span className="shrink-0 text-xs text-primary">편집 중</span>
                    )}
                  </span>
                  <span className="text-xs text-text-muted">
                    {formatLabel(t.format)} · {dateLabel(t.editDate)}
                  </span>
                </div>
                <div className="flex gap-1" aria-label="팀 구성">
                  {Array.from({ length: 6 }, (_, i) => {
                    const m = members[i];
                    return (
                      <div key={i} className="relative h-8 w-8">
                        {m?.spriteUrl && <PixelSprite spriteUrl={m.spriteUrl} alt={m.nameKo ?? ""} fill sizes="32px" />}
                      </div>
                    );
                  })}
                </div>
                {confirmingDelete === t.teamId ? (
                  <div className="flex items-center gap-2">
                    <span className="font-mono-pixel text-xs text-text-muted">지울까요?</span>
                    <PixelButton variant="primary" className={ROW_BTN} disabled={busy} onClick={() => handleDelete(t)}>
                      삭제
                    </PixelButton>
                    <PixelButton variant="ghost" className={ROW_BTN} autoFocus onClick={() => setConfirmingDelete(null)}>
                      취소
                    </PixelButton>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <PixelButton variant="primary" className={ROW_BTN} disabled={busy} onClick={() => handleLoad(t)}>
                      불러오기
                    </PixelButton>
                    <PixelButton variant="ghost" className={ROW_BTN} disabled={busy} onClick={() => openDialog({ mode: "rename", team: t })}>
                      이름 변경
                    </PixelButton>
                    <PixelButton variant="ghost" className={ROW_BTN} disabled={busy} onClick={() => setConfirmingDelete(t.teamId)}>
                      삭제
                    </PixelButton>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {dialog && (
        <ModalDialog labelledBy={titleId} onClose={() => setDialog(null)} className="max-w-sm">
          <form
            onSubmit={handleSubmit}
            className="flex w-full flex-col gap-4 rounded-none bg-white p-5 shadow-2xl dark:bg-neutral-800"
          >
            <h3 id={titleId} className="font-bold">
              {dialog.mode === "rename" ? "팀 이름 바꾸기" : "현재 팀 저장"}
            </h3>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-mono-pixel font-bold text-text-muted">팀 이름</span>
              <input
                name="name"
                // 「name」만 있으면 브라우저가 사람 이름 자동완성을 띄웠다
                autoComplete="off"
                spellCheck={false}
                autoFocus
                maxLength={NAME_MAX}
                defaultValue={dialog.mode === "rename" ? dialog.team.name : active?.name ?? ""}
                aria-invalid={nameError ? true : undefined}
                aria-describedby={nameError ? `${titleId}-err` : undefined}
                className="rounded-none border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm dark:border-neutral-600 dark:bg-neutral-700"
              />
              {nameError && (
                <span id={`${titleId}-err`} className="text-red-600 dark:text-red-400">
                  {nameError}
                </span>
              )}
            </label>
            {dialog.mode === "save" && (
              <p className="text-xs text-text-muted">
                {formatLabel(format)} · {team.filter(Boolean).length}마리
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <PixelButton variant="ghost" onClick={() => setDialog(null)}>
                취소
              </PixelButton>
              {dialog.mode === "save" && active ? (
                <>
                  <PixelButton type="submit" variant="ghost" value="new">
                    새 팀으로 저장
                  </PixelButton>
                  <PixelButton type="submit" variant="primary" value="overwrite">
                    &lsquo;{active.name}&rsquo; 덮어쓰기
                  </PixelButton>
                </>
              ) : (
                <PixelButton type="submit" variant="primary">
                  {dialog.mode === "rename" ? "바꾸기" : "저장"}
                </PixelButton>
              )}
            </div>
          </form>
        </ModalDialog>
      )}
    </PixelCard>
  );
}
