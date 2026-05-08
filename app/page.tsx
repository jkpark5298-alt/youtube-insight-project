"use client";

import { useMemo, useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import { extractYouTubeVideoId } from "@/lib/youtube";

export default function HomePage() {
  const { data: session, status } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submittedUrl, setSubmittedUrl] = useState("");
  const [videoId, setVideoId] = useState("");
  const [summaryJson, setSummaryJson] = useState<any>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [syncing, setSyncing] = useState(false);

  const previewEmbedUrl = useMemo(() => {
    if (!videoId) return "";
    return `https://www.youtube.com/embed/${videoId}`;
  }, [videoId]);

  const handleAnalyze = async () => {
    setError("");
    setSummaryJson(null);

    if (!youtubeUrl.trim()) {
      setVideoId("");
      setSubmittedUrl("");
      setError("유튜브 링크를 입력해주세요.");
      return;
    }

    const extractedId = extractYouTubeVideoId(youtubeUrl);

    if (!extractedId) {
      setVideoId("");
      setSubmittedUrl("");
      setError("올바른 유튜브 링크 형식이 아닙니다.");
      return;
    }

    if (status !== "authenticated") {
      setError("로그인 후 이용해주세요.");
      return;
    }

    setIsLoading(true);
    try {
      const resp = await fetch("/api/analyze/url", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: youtubeUrl.trim() }),
      });
      const json = await resp.json();
      if (!resp.ok) {
        setError(json?.message ?? json?.error ?? "분석 실패");
        return;
      }

      setSubmittedUrl(youtubeUrl.trim());
      setVideoId(extractedId);
      setSummaryJson(json.summary);
    } finally {
      setIsLoading(false);
    }
  };

  const loadReports = async () => {
    if (status !== "authenticated") return;
    const resp = await fetch("/api/reports");
    const json = await resp.json();
    if (resp.ok) setReports(json.items ?? []);
  };

  const syncSubscriptions = async () => {
    if (status !== "authenticated") return;
    setSyncing(true);
    try {
      const resp = await fetch("/api/subscriptions/sync", { method: "POST" });
      const json = await resp.json();
      if (!resp.ok) throw new Error(json?.error ?? "sync failed");
      await loadReports();
    } catch (e) {
      setError(e instanceof Error ? e.message : "sync failed");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0b1020] text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b1020]/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="text-xl font-bold tracking-tight">
            YouTube Insight
          </div>

          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm text-white/80 transition hover:text-white">
              기능
            </a>
            <a href="#how-it-works" className="text-sm text-white/80 transition hover:text-white">
              사용 방법
            </a>
            <a href="#analyze" className="text-sm text-white/80 transition hover:text-white">
              분석하기
            </a>
            <a href="#reports" className="text-sm text-white/80 transition hover:text-white">
              리포트
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {status === "authenticated" ? (
              <button
                type="button"
                className="hidden rounded-lg border border-white/15 px-3 py-2 text-sm text-white/90 hover:bg-white/5 md:inline-flex"
                onClick={() => signOut()}
              >
                로그아웃
              </button>
            ) : (
              <button
                type="button"
                className="hidden rounded-lg bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300 md:inline-flex"
                onClick={() => signIn("google")}
              >
                Google 로그인
              </button>
            )}

            <button
              type="button"
              className="inline-flex items-center justify-center rounded-lg border border-white/15 px-3 py-2 text-sm text-white md:hidden"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="모바일 메뉴 열기"
            >
              메뉴
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-white/10 bg-[#11172a] px-6 py-4 md:hidden">
            <div className="flex flex-col gap-4">
              {status === "authenticated" ? (
                <button
                  type="button"
                  className="text-left text-sm text-white/85"
                  onClick={() => {
                    setMenuOpen(false);
                    signOut();
                  }}
                >
                  로그아웃
                </button>
              ) : (
                <button
                  type="button"
                  className="text-left text-sm text-white/85"
                  onClick={() => {
                    setMenuOpen(false);
                    signIn("google");
                  }}
                >
                  Google 로그인
                </button>
              )}
              <a
                href="#features"
                className="text-sm text-white/85"
                onClick={() => setMenuOpen(false)}
              >
                기능
              </a>
              <a
                href="#how-it-works"
                className="text-sm text-white/85"
                onClick={() => setMenuOpen(false)}
              >
                사용 방법
              </a>
              <a
                href="#analyze"
                className="text-sm text-white/85"
                onClick={() => setMenuOpen(false)}
              >
                분석하기
              </a>
              <a
                href="#reports"
                className="text-sm text-white/85"
                onClick={() => setMenuOpen(false)}
              >
                리포트
              </a>
            </div>
          </div>
        )}
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(91,141,239,0.18),transparent_30%),radial-gradient(circle_at_left,rgba(124,58,237,0.18),transparent_35%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-6 py-20 md:grid-cols-2 md:items-center">
          <div>
            <div className="mb-4 inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300">
              유튜브 링크 기반 빠른 분석
            </div>
            <h1 className="text-4xl font-extrabold leading-tight md:text-6xl">
              유튜브 영상을 입력하면
              <br />
              핵심 인사이트를
              <span className="text-cyan-400"> 한눈에</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/70 md:text-lg">
              유튜브 영상 링크만 입력하면 핵심 정보, 구조, 포인트를 빠르게
              확인할 수 있는 인사이트 페이지입니다.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <a
                href="#analyze"
                className="inline-flex items-center justify-center rounded-xl bg-cyan-400 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300"
              >
                지금 분석하기
              </a>
              <a
                href="#features"
                className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3 font-semibold text-white transition hover:bg-white/5"
              >
                기능 보기
              </a>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-cyan-950/20 backdrop-blur">
            <div className="mb-4 flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-red-400" />
              <div className="h-3 w-3 rounded-full bg-yellow-400" />
              <div className="h-3 w-3 rounded-full bg-green-400" />
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0f172a] p-5">
              <p className="mb-2 text-sm text-white/50">입력 예시</p>
              <code className="block overflow-hidden text-ellipsis whitespace-nowrap text-sm text-cyan-300">
                https://www.youtube.com/watch?v=dQw4w9WgXcQ
              </code>

              <div className="mt-6 grid gap-3">
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-white/50">콘텐츠 구조 분석</p>
                  <p className="mt-1 font-medium">인트로 / 핵심 포인트 / 마무리</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-white/50">핵심 메시지 추출</p>
                  <p className="mt-1 font-medium">영상의 핵심 내용을 빠르게 정리</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-white/50">활용 포인트</p>
                  <p className="mt-1 font-medium">마케팅, 기획, 요약용으로 활용 가능</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Features
          </p>
          <h2 className="text-3xl font-bold md:text-4xl">핵심 기능</h2>
          <p className="mt-3 max-w-2xl text-white/65">
            영상 링크 하나로 필요한 인사이트를 더 빠르게 확인할 수 있도록
            구성했습니다.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <h3 className="text-xl font-semibold">링크 기반 분석</h3>
            <p className="mt-3 text-sm leading-6 text-white/65">
              유튜브 URL만 입력하면 영상 ID를 추출해 분석 가능한 형태로
              변환합니다.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <h3 className="text-xl font-semibold">빠른 결과 확인</h3>
            <p className="mt-3 text-sm leading-6 text-white/65">
              입력한 영상 링크가 정상인지 검증하고 즉시 결과 영역을 보여줍니다.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <h3 className="text-xl font-semibold">확장 가능한 구조</h3>
            <p className="mt-3 text-sm leading-6 text-white/65">
              이후 실제 API 연결, 요약 기능, 자막 분석 기능까지 쉽게 확장할 수
              있게 구성했습니다.
            </p>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-y border-white/10 bg-white/5">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="mb-10">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
              How it works
            </p>
            <h2 className="text-3xl font-bold md:text-4xl">사용 방법</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-[#0f172a] p-6">
              <div className="mb-4 text-2xl font-bold text-cyan-400">01</div>
              <h3 className="text-lg font-semibold">유튜브 링크 입력</h3>
              <p className="mt-2 text-sm leading-6 text-white/65">
                분석할 유튜브 영상 주소를 입력합니다.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0f172a] p-6">
              <div className="mb-4 text-2xl font-bold text-cyan-400">02</div>
              <h3 className="text-lg font-semibold">분석 시작</h3>
              <p className="mt-2 text-sm leading-6 text-white/65">
                버튼을 누르면 링크를 검증하고 영상 ID를 추출합니다.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0f172a] p-6">
              <div className="mb-4 text-2xl font-bold text-cyan-400">03</div>
              <h3 className="text-lg font-semibold">결과 확인</h3>
              <p className="mt-2 text-sm leading-6 text-white/65">
                추출된 영상 정보와 미리보기 영역을 확인합니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="analyze" className="mx-auto max-w-5xl px-6 py-20">
        <div className="rounded-3xl border border-white/10 bg-[#10182b] p-6 md:p-10">
          <div className="mb-8">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
              Analyze
            </p>
            <h2 className="text-3xl font-bold md:text-4xl">유튜브 링크 분석</h2>
            <p className="mt-3 text-white/65">
              로그인 후 유튜브 링크를 입력하면 캡션(자막) 기반 요약을 생성합니다.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_auto]">
            <input
              type="text"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="h-14 rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none transition placeholder:text-white/35 focus:border-cyan-400"
            />

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isLoading}
              className="h-14 rounded-2xl bg-cyan-400 px-6 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading ? "분석 중..." : "분석 시작"}
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {videoId && (
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <h3 className="text-lg font-semibold">분석 결과</h3>

                <div className="mt-5 space-y-4 text-sm">
                  <div>
                    <p className="text-white/45">입력 링크</p>
                    <p className="mt-1 break-all text-white/90">{submittedUrl}</p>
                  </div>

                  <div>
                    <p className="text-white/45">추출된 영상 ID</p>
                    <p className="mt-1 font-mono text-cyan-300">{videoId}</p>
                  </div>

                  <div>
                    <p className="text-white/45">임베드 URL</p>
                    <p className="mt-1 break-all text-white/90">{previewEmbedUrl}</p>
                  </div>

                  {summaryJson && (
                    <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-4 text-cyan-50">
                      <p className="text-xs font-semibold text-cyan-200">3줄 요약</p>
                      <p className="mt-2 whitespace-pre-line text-sm">
                        {summaryJson.threeLines}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(summaryJson.keywords ?? []).slice(0, 12).map((k: string) => (
                          <span
                            key={k}
                            className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-xs text-white/85"
                          >
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <h3 className="mb-4 text-lg font-semibold">영상 미리보기</h3>
                <div className="aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black">
                  <iframe
                    src={previewEmbedUrl}
                    title="YouTube video preview"
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="reports" className="mx-auto max-w-5xl px-6 pb-24">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 md:p-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
                Reports
              </p>
              <h2 className="text-2xl font-bold md:text-3xl">요약 리포트</h2>
              <p className="mt-2 text-white/65">
                구독 채널의 최신 영상(채널별 1개)을 가져와 요약합니다.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={loadReports}
                className="rounded-xl border border-white/15 px-4 py-2 text-sm text-white/90 hover:bg-white/5"
                disabled={status !== "authenticated"}
              >
                목록 새로고침
              </button>
              <button
                type="button"
                onClick={syncSubscriptions}
                className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-60"
                disabled={status !== "authenticated" || syncing}
              >
                {syncing ? "구독 동기화 중..." : "구독 최신영상 요약"}
              </button>
            </div>
          </div>

          {status !== "authenticated" && (
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#0f172a] px-4 py-3 text-sm text-white/70">
              리포트 기능은 로그인 후 사용 가능합니다.
            </div>
          )}

          <div className="mt-8 grid gap-4">
            {reports.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#0f172a] px-4 py-8 text-center text-sm text-white/60">
                아직 리포트가 없습니다. “구독 최신영상 요약” 또는 URL 분석을 실행해보세요.
              </div>
            ) : (
              reports.map((r) => (
                <a
                  key={r.id}
                  href={r.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-2xl border border-white/10 bg-[#0f172a] p-4 hover:border-cyan-400/30"
                >
                  <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white/90">
                        {r.title ?? r.videoId}
                      </p>
                      <p className="mt-1 text-xs text-white/50">
                        {r.channelTitle ?? "Unknown channel"}
                      </p>
                    </div>
                    <span className="self-start rounded-full border border-white/10 bg-white/5 px-2 py-1 text-xs text-white/70">
                      {r.summary?.category ?? "pending"}
                    </span>
                  </div>
                  {r.summary?.threeLines && (
                    <p className="mt-3 whitespace-pre-line text-sm text-white/70">
                      {r.summary.threeLines}
                    </p>
                  )}
                </a>
              ))
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
