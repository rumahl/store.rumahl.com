"use client";

import {useEffect, useId, useRef, useState} from "react";
import useEmblaCarousel from "embla-carousel-react";
import {ArrowIcon} from "@/components/ArrowIcon";
import {CarouselControls, useCarouselPages} from "@/components/CarouselControls";

/** Screenshot carousel following the rumahl.com highlights pattern. */
export function AppGallery({
  images,
  title,
  heading = "Screenshots",
  aspect,
  wide = false,
}: {
  images: readonly string[];
  title: string;
  heading?: string;
  aspect?: "portrait";
  wide?: boolean;
}) {
  const headingId = useId();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);
  const [viewportRef, api] = useEmblaCarousel({
    align: wide ? "start" : "center",
    containScroll: wide ? "trimSnaps" : false,
    loop: images.length > 1,
    breakpoints: {"(prefers-reduced-motion: reduce)": {duration: 0}},
  });
  const {active, count} = useCarouselPages(api);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  useEffect(() => {
    const dialog = lightboxRef.current;
    if (lightboxIndex !== null && dialog && !dialog.open) dialog.showModal();
    dialog?.querySelector('.store-lightbox__thumb[aria-current="true"]')?.scrollIntoView({block: "nearest", inline: "nearest"});
  }, [lightboxIndex]);

  const closeLightbox = () => {
    const dialog = lightboxRef.current;
    if (dialog?.open) dialog.close();
  };

  const moveLightbox = (next: number) => {
    if (images.length < 2) return;
    setLightboxIndex((current) => ((current ?? 0) + next + images.length) % images.length);
  };

  const lightboxSlide = lightboxIndex ?? 0;
  const lightbox = <dialog
    ref={lightboxRef}
    className="store-lightbox"
    aria-label={`${title} screenshot viewer`}
    onClose={() => setLightboxIndex(null)}
    onClick={(event) => { if (event.target === event.currentTarget) closeLightbox(); }}
    onKeyDown={(event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        event.stopPropagation();
        moveLightbox(event.key === "ArrowLeft" ? -1 : 1);
      }
    }}
  >
    {lightboxIndex !== null ? <>
      <button className="store-lightbox__close" onClick={closeLightbox} type="button" aria-label="Close screenshot viewer" autoFocus>
        <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <path d="m5 5 10 10M15 5 5 15" />
        </svg>
      </button>
      <div className="store-lightbox__canvas" data-aspect={aspect} onClick={(event) => { if (event.target === event.currentTarget) closeLightbox(); }}>
        <img className="store-lightbox__image" src={images[lightboxSlide]} alt={`${title} screenshot ${lightboxSlide + 1}`} />
      </div>
      {images.length > 1 ? <div className="store-lightbox__strip" role="group" aria-label="Choose a screenshot">
        <button className="store-lightbox__step" type="button" aria-label="Previous screenshot" onClick={() => moveLightbox(-1)}><ArrowIcon className="store-carousel-back" /></button>
        <div className="store-lightbox__thumbnails">
          {images.map((image, index) => <button
            className="store-lightbox__thumb"
            key={`${image}:${index}`}
            type="button"
            aria-label={`Show screenshot ${index + 1}`}
            aria-current={index === lightboxSlide ? "true" : undefined}
            onClick={() => setLightboxIndex(index)}
          ><img src={image} alt="" loading="lazy" /></button>)}
        </div>
        <button className="store-lightbox__step" type="button" aria-label="Next screenshot" onClick={() => moveLightbox(1)}><ArrowIcon /></button>
      </div> : null}
      <span className="visually-hidden" aria-live="polite">Screenshot {lightboxSlide + 1} of {images.length}</span>
    </> : null}
  </dialog>;

  if (images.length === 1 || (!wide && images.length <= 3)) {
    return <section className="store-shots" data-aspect={aspect} data-wide={wide} data-count={images.length} aria-labelledby={headingId}>
      <h2 id={headingId} className="store-shots__title">{heading}</h2>
      <div className="store-shots__static" data-count={images.length}>
        {images.map((image, index) => <div className="store-shots__slide" key={`${image}:${index}`}>
          <button type="button" className="store-shots__visual" onClick={() => openLightbox(index)} aria-label={`Open ${title} screenshot ${index + 1}`}>
            <img src={image} alt={`${title} screenshot ${index + 1}`} width={1200} height={750} loading={index === 0 ? "eager" : "lazy"} />
          </button>
        </div>)}
      </div>
      {lightbox}
    </section>;
  }

  return <section className="store-shots" data-aspect={aspect} data-wide={wide} data-count={images.length} aria-labelledby={headingId}>
    <h2 id={headingId} className="store-shots__title">{heading}</h2>
    <div
      className="store-shots__carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label={heading}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          event.stopPropagation();
          if (event.key === "ArrowLeft") api?.scrollPrev(); else api?.scrollNext();
        }
      }}
    >
      <div className="store-shots__viewport" ref={viewportRef}>
        <div className="store-shots__track">
          {images.map((image, index) => <div
            className="store-shots__slide"
            key={`${image}:${index}`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${images.length}`}
          >
            <button type="button" className="store-shots__visual" onClick={() => openLightbox(index)} aria-label={`Open ${title} screenshot ${index + 1}`}>
              <img src={image} alt={`${title} screenshot ${index + 1}`} width={1200} height={750} loading={index === 0 ? "eager" : "lazy"} />
            </button>
          </div>)}
        </div>
      </div>

      <CarouselControls api={api} active={active} count={count} label="Screenshots" autoStart={wide} suspended={lightboxIndex !== null} />
      {lightbox}
    </div>
  </section>;
}
