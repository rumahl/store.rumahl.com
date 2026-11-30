"use client";

import {useLayoutEffect, useRef} from "react";

export function PromoTitle({title}: {title: string}) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const node = ref.current;
    const text = node?.firstChild;
    if (!node || !text) return;
    const words = [...title.matchAll(/\S+/gu)];
    const range = document.createRange();
    let mounted = true;
    const longestWord = () => {
      let longest = 0;
      for (const word of words) {
        range.setStart(text, word.index);
        range.setEnd(text, word.index + word[0].length);
        for (const fragment of range.getClientRects()) longest = Math.max(longest, fragment.width);
      }
      return longest;
    };
    const fit = () => {
      if (!mounted) return;
      node.style.removeProperty("--title-fit");
      node.removeAttribute("data-wrap-title");
      const available = node.clientWidth - 2;
      if (available <= 0) return;
      let size = parseFloat(getComputedStyle(node).fontSize);
      for (let attempt = 0; attempt < 3; attempt++) {
        const longest = longestWord();
        if (longest <= available || size <= 14) break;
        size = Math.max(14, Math.floor(size * available / longest * 10) / 10);
        node.style.setProperty("--title-fit", `${size}px`);
      }
      node.toggleAttribute("data-wrap-title", longestWord() > available + 1);
    };
    const observer = new ResizeObserver(fit);
    if (node.parentElement) observer.observe(node.parentElement);
    fit();
    void document.fonts.ready.then(fit);
    return () => {
      mounted = false;
      observer.disconnect();
    };
  }, [title]);

  return <strong ref={ref} className="store-promo-card__title">{title}</strong>;
}
