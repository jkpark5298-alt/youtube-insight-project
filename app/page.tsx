"use client";

import { useMemo, useState } from "react";

function extractYouTubeVideoId(url: string) {
  try {
    const parsed = new URL(url.trim());

    if (
      parsed.hostname === "www.youtube.com" ||
      parsed.hostname === "youtube.com" ||
      parsed.hostname === "m.youtube.com"
    ) {
      const videoId = parsed.searchParams.get("v");
      if (videoId) return videoId;

      if (parsed.pathname.startsWith("/shorts/")) {
        return parsed.pathname.split("/shorts/")[1]?.split("/")[0] || null;
      }

      if (parsed.pathname.startsWith("/embed/")) {
        return parsed.pathname.split("/embed/")[1]?.split("/")[0] || null;
      }
    }

    if (parsed.hostname === "youtu.be") {
      return parsed.pathname.replace("/", "").split("/")[0] || null;
    }

    return null;
  } catch {
    return null;
  }
}

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submittedUrl, setSubmittedUrl] = useState("");
  const [videoId, setVideoId] = useState("");

  const previewEmbedUrl = useMemo(() => {
    if (!videoId) return "";
    return `https://www.youtube.com/embed/${videoId}`;
  }, [videoId]);

  const handleAnalyze = async () => {
    setError("");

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

    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    setSubmittedUrl(youtubeUrl.trim());
    setVideoId(extractedId);
    setIsLoading(false);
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
          </nav>

          <button
            type="button"
            className="inline-flex items-center justify-center rounded-lg border border-white/15 px-3 py-2 text-sm text-white md:hidden"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="모바일 메뉴 열기"
          >
            메뉴
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-white/10 bg-[#11172a] px-6 py-4 md:hidden">
            <div className="flex flex-col gap-4">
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
              유튜브 링크를 입력하면 유효성을 검사하고 영상 ID를 추출합니다.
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

                  <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-4 text-cyan-100">
                    현재는 1단계로 영상 링크 검증 + ID 추출까지 연결되어 있습니다.
                    다음 단계에서 실제 분석 결과 UI와 기능을 확장합니다.
                  </div>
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
    </main>
  );
}
