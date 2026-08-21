"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import type { HolidayViewModel } from "@/types/holiday-view-model";
import ImageLightbox from "./image-lightbox";
import styles from "./holiday-card.module.css";

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatRating(rating: number | null): string {
  if (rating === null) return "Unrated";
  return `${rating}★`;
}

/** True when CSS ellipsis has clipped the visible hotel name. */
export function isNameOverflowing(element: HTMLElement | null): boolean {
  if (!element) return false;
  return element.scrollWidth - element.clientWidth > 1;
}

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

type HolidayCardProps = {
  holiday: HolidayViewModel;
  durationNights?: string;
};

export default function HolidayCard({ holiday, durationNights }: HolidayCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isTruncated, setIsTruncated] = useState(false);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0, width: 280 });
  const isClient = useIsClient();

  const nameTextRef = useRef<HTMLSpanElement>(null);
  const nameBlockRef = useRef<HTMLDivElement>(null);

  const imageAlt = `${holiday.hotelName} in ${holiday.destination}`;
  const showImage = Boolean(holiday.imageUrl) && !imageFailed;
  const isUnrated = holiday.starRating === null;

  useLayoutEffect(() => {
    const node = nameTextRef.current;
    if (!node) return;

    const updateTruncation = () => {
      const overflowing = isNameOverflowing(node);
      setIsTruncated(overflowing);
      if (!overflowing) {
        setTooltipOpen(false);
      }
    };

    updateTruncation();
    const frame = window.requestAnimationFrame(updateTruncation);
    void document.fonts?.ready.then(updateTruncation);

    const observer = new ResizeObserver(updateTruncation);
    observer.observe(node);
    if (node.parentElement) observer.observe(node.parentElement);

    window.addEventListener("resize", updateTruncation);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", updateTruncation);
    };
  }, [holiday.hotelName, isTruncated]);

  const placeTooltip = useCallback(() => {
    const rect = nameTextRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = Math.min(Math.max(rect.width, 220), 360);
    const left = Math.min(rect.left, window.innerWidth - width - 12);
    setTooltipPos({
      top: rect.bottom + 6,
      left: Math.max(12, left),
      width,
    });
  }, []);

  const openTooltip = useCallback(() => {
    if (!isTruncated) return;
    placeTooltip();
    setTooltipOpen(true);
  }, [isTruncated, placeTooltip]);

  const closeTooltip = useCallback(() => {
    setTooltipOpen(false);
  }, []);

  useEffect(() => {
    if (!tooltipOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!nameBlockRef.current?.contains(event.target as Node)) {
        setTooltipOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setTooltipOpen(false);
    };
    const onReposition = () => placeTooltip();

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
  }, [tooltipOpen, placeTooltip]);

  const openLightbox = () => {
    setZoom(1);
    setLightboxOpen(true);
  };

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    setZoom(1);
  }, []);

  const zoomIn = useCallback(() => {
    setZoom((value) => Math.min(MAX_ZOOM, Number((value + ZOOM_STEP).toFixed(2))));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((value) => Math.max(MIN_ZOOM, Number((value - ZOOM_STEP).toFixed(2))));
  }, []);

  const zoomReset = useCallback(() => {
    setZoom(1);
  }, []);

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        {showImage && holiday.imageUrl ? (
          <button
            type="button"
            className={styles.imageButton}
            onClick={openLightbox}
            aria-label={`View larger image of ${holiday.hotelName}`}
          >
            <Image
              className={styles.image}
              src={holiday.imageUrl}
              alt={imageAlt}
              fill
              sizes="(max-width: 719px) 100vw, (max-width: 959px) 240px, 260px"
              onError={() => setImageFailed(true)}
            />
            <span className={styles.zoomHint} aria-hidden="true">
              View larger
            </span>
          </button>
        ) : (
          <div className={styles.placeholder} role="img" aria-label="No image available">
            <span className={styles.placeholderIcon} aria-hidden="true">
              ◻
            </span>
            <span>No image available</span>
          </div>
        )}
      </div>

      <div className={styles.body}>
        <div className={styles.main}>
          <p className={styles.destination}>
            {holiday.destination}
            {holiday.area && holiday.area !== holiday.destination ? (
              <span className={styles.area}> · {holiday.area}</span>
            ) : null}
          </p>

          <div
            ref={nameBlockRef}
            className={`${styles.nameBlock}${isTruncated ? ` ${styles.nameBlockTruncated}` : ""}`}
          >
            {isTruncated ? (
              <button
                type="button"
                className={styles.nameButton}
                aria-expanded={tooltipOpen}
                aria-label={`Show full hotel name: ${holiday.hotelName}`}
                onMouseEnter={openTooltip}
                onFocus={openTooltip}
                onClick={() => {
                  if (tooltipOpen) closeTooltip();
                  else openTooltip();
                }}
              >
                <span ref={nameTextRef} className={styles.nameText}>
                  {holiday.hotelName}
                </span>
              </button>
            ) : (
              <h3 className={styles.name}>
                <span ref={nameTextRef} className={styles.nameText}>
                  {holiday.hotelName}
                </span>
              </h3>
            )}
          </div>

          {isClient &&
            tooltipOpen &&
            isTruncated &&
            createPortal(
              <p
                className={styles.fullNameTooltip}
                role="tooltip"
                style={{
                  top: tooltipPos.top,
                  left: tooltipPos.left,
                  width: tooltipPos.width,
                }}
              >
                {holiday.hotelName}
              </p>,
              document.body
            )}

          <ul className={styles.meta}>
            <li className={`${styles.metaItem} ${isUnrated ? styles.metaMuted : styles.metaAccent}`}>
              {formatRating(holiday.starRating)}
            </li>
            {holiday.vRating !== null ? (
              <li className={styles.metaItem}>V Rating {holiday.vRating}</li>
            ) : null}
            <li className={`${styles.metaItem} ${styles.metaBoard}`}>{holiday.boardBasis}</li>
            {durationNights ? (
              <li className={styles.metaItem}>{durationNights} nights</li>
            ) : null}
            {holiday.selectedDate &&
            holiday.departureDate &&
            holiday.selectedDate !== holiday.departureDate ? (
              <li className={`${styles.metaItem} ${styles.metaDate}`}>
                Selected {holiday.selectedDate}
              </li>
            ) : null}
          </ul>

          {holiday.highlights.length > 0 ? (
            <ul className={styles.highlights}>
              {holiday.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}

          {holiday.facilities.length > 0 ? (
            <ul className={styles.facilities}>
              {holiday.facilities.slice(0, 4).map((facility) => (
                <li key={facility.key}>{facility.label}</li>
              ))}
            </ul>
          ) : (
            <p className={styles.noFacilities}>Facilities not listed</p>
          )}
        </div>

        <aside className={styles.pricing} aria-label="Package price">
          <p className={styles.priceLabel}>From</p>
          <p className={styles.perPerson}>
            <span className={styles.priceValue}>{formatMoney(holiday.pricePerPerson)}</span>
            <span className={styles.priceUnit}>pp</span>
          </p>
          <p className={styles.total}>Total {formatMoney(holiday.totalPrice)}</p>
          {holiday.flyingClubMiles > 0 ? (
            <p className={styles.miles}>
              <span className={styles.milesValue}>
                {holiday.flyingClubMiles.toLocaleString("en-GB")}
              </span>{" "}
              Flying Club miles
            </p>
          ) : null}
        </aside>
      </div>

      {lightboxOpen && showImage && holiday.imageUrl ? (
        <ImageLightbox
          src={holiday.imageUrl}
          alt={imageAlt}
          zoom={zoom}
          onClose={closeLightbox}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onZoomReset={zoomReset}
        />
      ) : null}
    </article>
  );
}
