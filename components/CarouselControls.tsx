"use client";

import {useEffect, useRef, useState} from "react";
import type useEmblaCarousel from "embla-carousel-react";
import {ArrowIcon} from "@/components/ArrowIcon";

type CarouselApi = ReturnType<typeof useEmblaCarousel>[1];
const pageDuration = 6000;

export function useCarouselPages(api: CarouselApi) {
  const [pages, setPages] = useState({active: 0, count: 0});

  useEffect(() => {
    if (!api) return;
    const update = () => setPages({active: api.selectedScrollSnap(), count: api.scrollSnapList().length});
    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => {
      api.off("select", update);
      api.off("reInit", update);
    };
  }, [api]);

  return pages;
}

export function CarouselControls({api, active, count, label, autoStart = true, suspended = false}: {
  api: CarouselApi;
  active: number;
  count: number;
  label: string;
  autoStart?: boolean;
  suspended?: boolean;
}) {
  const [preference, setPreference] = useState<boolean | null>(null);
  const [reduced, setReduced] = useState(true);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fill = useRef<HTMLSpanElement>(null);
  const animation = useRef<Animation | null>(null);
  const playing = preference ?? (autoStart && !reduced);
  const running = playing && inView && pageVisible && !suspended && !hovered && !focused && !dragging;

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!api || count < 2) return;
    const viewport = api.rootNode();
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= .4), {threshold: .4});
    observer.observe(viewport);
    const visibility = () => setPageVisible(!document.hidden);
    const hover = (event: PointerEvent) => {
      if (event.pointerType === "mouse") setHovered(event.type === "pointerenter");
    };
    const focus = (event: FocusEvent) => {
      setFocused(event.type === "focusin" || viewport.contains(event.relatedTarget as Node | null));
    };
    const down = () => setDragging(true);
    const up = () => setDragging(false);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    viewport.addEventListener("pointerenter", hover);
    viewport.addEventListener("pointerleave", hover);
    viewport.addEventListener("focusin", focus);
    viewport.addEventListener("focusout", focus);
    api.on("pointerDown", down);
    api.on("pointerUp", up);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      viewport.removeEventListener("pointerenter", hover);
      viewport.removeEventListener("pointerleave", hover);
      viewport.removeEventListener("focusin", focus);
      viewport.removeEventListener("focusout", focus);
      api.off("pointerDown", down);
      api.off("pointerUp", up);
    };
  }, [api, count]);

  useEffect(() => {
    if (!api || count < 2 || !fill.current) return;
    const timer = fill.current.animate([{transform: "scaleX(0)"}, {transform: "scaleX(1)"}], {
      duration: pageDuration,
      fill: "forwards",
    });
    timer.pause();
    timer.onfinish = () => api.scrollTo((active + 1) % count, reduced);
    animation.current = timer;
    return () => {
      timer.cancel();
      animation.current = null;
    };
  }, [api, active, count, reduced]);

  useEffect(() => {
    if (running) animation.current?.play();
    else animation.current?.pause();
  }, [api, active, count, reduced, running]);

  if (count < 2) return null;
  const show = (index: number) => {
    if (index === active && animation.current) animation.current.currentTime = 0;
    api?.scrollTo(index, reduced);
  };

  return <div className="store-carousel-controls" role="group" aria-label={`${label} controls`}>
    <div className="store-carousel-dots">
      {Array.from({length: count}, (_, index) => <button
        key={index}
        type="button"
        aria-label={`${label} page ${index + 1}`}
        aria-current={index === active ? "true" : undefined}
        onClick={() => show(index)}
      ><span className="store-carousel-dot">{index === active && <span className="store-carousel-progress" ref={fill} />}</span></button>)}
    </div>
    <div className="store-carousel-arrows">
      <button type="button" aria-label={`${playing ? "Pause" : "Play"} ${label.toLowerCase()} autoplay`} onClick={() => setPreference(!playing)}>
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={playing ? "M7 5v10m6-10v10" : "m7 4 9 6-9 6Z"} />
        </svg>
      </button>
      <button type="button" aria-label={`Previous ${label.toLowerCase()} page`} disabled={active === 0} onClick={() => show(active - 1)}>
        <ArrowIcon className="store-carousel-back" />
      </button>
      <button type="button" aria-label={`Next ${label.toLowerCase()} page`} disabled={active === count - 1} onClick={() => show(active + 1)}>
        <ArrowIcon />
      </button>
    </div>
  </div>;
}
