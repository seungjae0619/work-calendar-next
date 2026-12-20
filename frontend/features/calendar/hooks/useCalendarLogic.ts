import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { animate, PanInfo, useMotionValue } from "framer-motion";
import { Direction } from "../types/calendar";

export const SNAP_DURATION = 0.28;
const PEEK = 0;
const GAP = 0;
const DISTANCE_RATIO_THRESHOLD = 0.22;
const VELOCITY_THRESHOLD = 500;
const SHAKE_DURATION = 0.45;
const SHAKE_OFFSETS = [-14, 11, -7, 4, 0];

const startOfMonth = (year: number, month: number) => new Date(year, month, 1);
const addMonths = (date: Date, diff: number) =>
  new Date(date.getFullYear(), date.getMonth() + diff, 1);

export interface MonthRange {
  firstMonth: Date | null;
  lastMonth: Date | null;
}

export const useMonthCarousel = ({ firstMonth, lastMonth }: MonthRange) => {
  const [centerDate, setCenterDate] = useState(() => {
    const now = new Date();
    return startOfMonth(now.getFullYear(), now.getMonth());
  });
  const [isAnimating, setIsAnimating] = useState(false);
  const [targetDirection, setTargetDirection] = useState<1 | -1 | 0>(0);
  const [panelWidth, setPanelWidth] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);

  const step = panelWidth + GAP;
  const baseX = -step + PEEK;
  const canGoPrev = !firstMonth || centerDate > firstMonth;
  const canGoNext = !lastMonth || centerDate < lastMonth;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const measure = () => setPanelWidth(el.offsetWidth - PEEK * 2);
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isAnimating) x.set(baseX);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseX]);

  const commit = useCallback(
    (direction: 1 | -1 | 0) => {
      setIsAnimating(true);
      setTargetDirection(direction);
      animate(x, baseX - direction * step, {
        duration: SNAP_DURATION,
        ease: "easeOut",
        onComplete: () => {
          x.set(baseX);
          if (direction !== 0) {
            setCenterDate((prev) => addMonths(prev, direction));
          }
          setTargetDirection(0);
          setIsAnimating(false);
        },
      });
    },
    [baseX, step, x],
  );

  const shake = useCallback(
    (direction: 1 | -1) => {
      setIsAnimating(true);
      animate(
        x,
        [x.get(), ...SHAKE_OFFSETS.map((offset) => baseX + offset * direction)],
        {
          duration: SHAKE_DURATION,
          ease: "easeOut",
          onComplete: () => {
            x.set(baseX);
            setIsAnimating(false);
          },
        },
      );
    },
    [baseX, x],
  );

  const handleDragEnd = useCallback(
    (_event: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
      if (!panelWidth) return;

      const offset = info.offset.x;
      const passedDistance =
        Math.abs(offset) / panelWidth > DISTANCE_RATIO_THRESHOLD;
      const passedVelocity = Math.abs(info.velocity.x) > VELOCITY_THRESHOLD;
      const passed = passedDistance || passedVelocity;

      if (offset < 0 && passed) {
        if (canGoNext) commit(1);
        else shake(1);
      } else if (offset > 0 && passed) {
        if (canGoPrev) commit(-1);
        else shake(-1);
      } else commit(0);
    },
    [canGoNext, canGoPrev, commit, panelWidth, shake],
  );

  const navigateMonth = useCallback(
    (direction: Direction) => {
      if (isAnimating) return;
      const diff = direction === "right" ? 1 : -1;
      if (diff === 1 ? !canGoNext : !canGoPrev) {
        shake(diff);
        return;
      }
      commit(diff);
    },
    [canGoNext, canGoPrev, commit, isAnimating, shake],
  );

  const goToMonth = useCallback(
    (year: number, month: number) => {
      if (isAnimating) return;
      const date = startOfMonth(year, month - 1);
      if (firstMonth && date < firstMonth) {
        shake(-1);
        return;
      }
      if (lastMonth && date > lastMonth) {
        shake(1);
        return;
      }
      setCenterDate(date);
    },
    [firstMonth, isAnimating, lastMonth, shake],
  );

  const goToToday = useCallback(() => {
    const now = new Date();
    goToMonth(now.getFullYear(), now.getMonth() + 1);
  }, [goToMonth]);

  const prevDate = useMemo(() => addMonths(centerDate, -1), [centerDate]);
  const nextDate = useMemo(() => addMonths(centerDate, 1), [centerDate]);
  const targetDate = useMemo(
    () => addMonths(centerDate, targetDirection),
    [centerDate, targetDirection],
  );

  return {
    centerDate,
    prevDate,
    nextDate,
    targetDate,
    containerRef,
    x,
    panelWidth,
    gap: GAP,
    dragConstraints: {
      left: canGoNext ? baseX - step : baseX,
      right: canGoPrev ? baseX + step : baseX,
    },
    isDragEnabled: !isAnimating && panelWidth > 0,
    handleDragEnd,
    navigateMonth,
    goToMonth,
    goToToday,
  };
};
