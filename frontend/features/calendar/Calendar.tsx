"use client";

import KoLocal from "@fullcalendar/core/locales/ko";
import { useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { useMonthCarousel } from "./hooks/useCalendarLogic";
import CalendarHeader from "./components/CalendarHeader";
import MonthSummary from "./components/MonthSummary";
import ShiftCalendar from "./components/ShiftCalendar";
import useUserStore from "@/store/user";
import { useShift } from "@/hooks/useShift";
import { useShiftMonthRange } from "@/hooks/useShiftMonthRange";
import { toCalendarEvents } from "@/utils/eventFilter";
import { getMonthQueryRange } from "@/utils/dateHelpers";
import { WORK_TYPES } from "./constants";

interface Props {
  user: User | null;
  isLoading: boolean;
}

const Loading = ({ isLoading }: { isLoading: boolean }) => {
  return (
    <>
      {isLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface/60 rounded-3xl">
          <div className="size-8 border-[3px] border-line border-t-primary rounded-full animate-spin" />
        </div>
      )}
    </>
  );
};

const WorkTypeLegend = () => (
  <div className="flex items-center justify-center gap-4 pt-1">
    {WORK_TYPES.map((type) => (
      <div key={type.id} className="flex items-center gap-1.5">
        <span
          className="flex size-5 items-center justify-center rounded-md text-[11px] font-bold"
          style={{ backgroundColor: type.color, color: type.textColor }}
        >
          {type.id}
        </span>
        <span className="text-[13px] font-medium text-weak">{type.label}</span>
      </div>
    ))}
    <div className="flex items-center gap-1.5">
      <span className="size-2 rounded-full bg-red-500" />
      <span className="text-[13px] font-medium text-weak">변경됨</span>
    </div>
  </div>
);

export default function Calendar({ user, isLoading }: Props) {
  const { updateUser } = useUserStore();

  useEffect(() => {
    updateUser(user);
  }, [user, updateUser]);

  const monthRange = useShiftMonthRange();

  const {
    prevDate,
    centerDate,
    nextDate,
    targetDate,
    containerRef,
    x,
    panelWidth,
    gap,
    dragConstraints,
    isDragEnabled,
    handleDragEnd,
    navigateMonth,
    goToMonth,
    goToToday,
  } = useMonthCarousel(monthRange);

  const displayYear = centerDate.getFullYear();
  const displayMonth = centerDate.getMonth() + 1;
  const { startDate, endDate } = getMonthQueryRange(centerDate);

  const shift = useShift(startDate, endDate);
  const calendarEvents = toCalendarEvents(shift, displayYear, displayMonth);

  return (
    <div className="relative flex w-full flex-col gap-3">
      <Loading isLoading={isLoading} />
      {user && <MonthSummary month={displayMonth} events={calendarEvents} />}
      <section className="rounded-3xl bg-surface px-2 pt-5 pb-3 shadow-[var(--shadow-card)] sm:px-4">
        <CalendarHeader
          displayYear={displayYear}
          displayMonth={displayMonth}
          monthRange={monthRange}
          navigateMonth={navigateMonth}
          onToday={goToToday}
          onSelectMonth={goToMonth}
        />
        <ShiftCalendar
          prevDate={prevDate}
          centerDate={centerDate}
          nextDate={nextDate}
          targetDate={targetDate}
          containerRef={containerRef}
          x={x}
          panelWidth={panelWidth}
          gap={gap}
          dragConstraints={dragConstraints}
          isDragEnabled={isDragEnabled}
          onDragEnd={handleDragEnd}
          KoLocal={KoLocal}
        />
      </section>
      <WorkTypeLegend />
    </div>
  );
}
