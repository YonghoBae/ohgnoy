// 테마(라이트·다크·시스템)를 그리기 전에 정한다. 레이아웃 <head>에 인라인으로 넣는다(theme-switcher가 updateDOM을 다시 쓴다).
// "use client" 모듈에서 꺼낸 값은 서버 레이아웃에서 문자열이 아니라서 따로 둔다.

declare global {
  var updateDOM: () => void;
}

export const STORAGE_KEY = "nextjs-blog-starter-theme";

/** function to be injected in script tag for avoiding FOUC (Flash of Unstyled Content) */
export const NoFOUCScript = (storageKey: string) => {
  /* can not use outside constants or function as this script will be injected in a different context */
  const [SYSTEM, DARK, LIGHT] = ["system", "dark", "light"];

  /** Modify transition globally to avoid patched transitions */
  const modifyTransition = () => {
    const css = document.createElement("style");
    css.textContent = "*,*:after,*:before{transition:none !important;}";
    document.head.appendChild(css);

    return () => {
      /* Force restyle. <head>에서 돌 때는 body가 아직 없어서 html로 한다(body로 하면 여기서 멈춰 전환 효과가 영영 꺼졌다) */
      getComputedStyle(document.documentElement);
      /* Wait for next tick before removing */
      setTimeout(() => document.head.removeChild(css), 1);
    };
  };

  const media = matchMedia(`(prefers-color-scheme: ${DARK})`);

  /** function to add remove dark class */
  window.updateDOM = () => {
    const restoreTransitions = modifyTransition();
    const mode = localStorage.getItem(storageKey) ?? SYSTEM;
    const systemMode = media.matches ? DARK : LIGHT;
    const resolvedMode = mode === SYSTEM ? systemMode : mode;
    const classList = document.documentElement.classList;
    if (resolvedMode === DARK) classList.add(DARK);
    else classList.remove(DARK);
    document.documentElement.setAttribute("data-mode", mode);
    document.documentElement.style.colorScheme = resolvedMode;
    // 브라우저 주소창 색도 고른 테마를 따른다(OS 설정만 따르던 media 메타가 직접 고른 테마와 어긋났다)
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
      m.removeAttribute("media");
      m.setAttribute("content", resolvedMode === DARK ? "#1e2e3d" : "#D8DEE9");
    });
    restoreTransitions();
  };
  window.updateDOM();
  media.addEventListener("change", window.updateDOM);
};

export const themeScript = `(${NoFOUCScript.toString()})('${STORAGE_KEY}')`;
