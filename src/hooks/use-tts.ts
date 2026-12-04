"use client";

import { useCallback, useState } from "react";

export function useTts() {
  const [speaking, setSpeaking] = useState(false);
  const supported =
    typeof window !== "undefined" && typeof window.speechSynthesis !== "undefined";

  const speak = useCallback(
    (text: string, lang = "ja-JP", rate = 0.9) => {
      if (!supported || !text) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = rate;
      u.onstart = () => setSpeaking(true);
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(u);
    },
    [supported],
  );

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  return { speak, stop, speaking, supported };
}
