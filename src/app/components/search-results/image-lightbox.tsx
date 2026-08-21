"use client";

import { useEffect, useId, useRef } from "react";
import styles from "./image-lightbox.module.css";

type ImageLightboxProps = {
  src: string;
  alt: string;
  zoom: number;
  onClose: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
};

export default function ImageLightbox({
  src,
  alt,
  zoom,
  onClose,
  onZoomIn,
  onZoomOut,
  onZoomReset,
}: ImageLightboxProps) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "+" || event.key === "=") onZoomIn();
      if (event.key === "-" || event.key === "_") onZoomOut();
      if (event.key === "0") onZoomReset();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, onZoomIn, onZoomOut, onZoomReset]);

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        className={styles.dialog}
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.toolbar}>
          <p id={titleId} className={styles.title}>
            {alt}
          </p>
          <div className={styles.actions}>
            <button type="button" className={styles.toolBtn} onClick={onZoomOut} aria-label="Zoom out">
              −
            </button>
            <button type="button" className={styles.toolBtn} onClick={onZoomReset} aria-label="Reset zoom">
              {Math.round(zoom * 100)}%
            </button>
            <button type="button" className={styles.toolBtn} onClick={onZoomIn} aria-label="Zoom in">
              +
            </button>
            <a
              className={styles.toolLink}
              href={src}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open full size
            </a>
            <button
              ref={closeRef}
              type="button"
              className={styles.closeBtn}
              onClick={onClose}
              aria-label="Close image viewer"
            >
              Close
            </button>
          </div>
        </div>

        <div className={styles.stage}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.fullImage}
            src={src}
            alt={alt}
            style={{ transform: `scale(${zoom})` }}
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
}
