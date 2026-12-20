"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import ResetShiftsDialog from "@/features/dialog/ResetShiftsDialog";
import { CalendarEvent } from "../types/calendar";
import { getSubstituteHolidaySummary } from "../utils/substituteHolidays";

interface Props {
  month: number;
  events: CalendarEvent[];
}

export default function MonthSummary({ month, events }: Props) {
  const [resetOpen, setResetOpen] = useState(false);
  const [resetDates, setResetDates] = useState<string[]>([]);

  const { total, used, remaining, exceeded } =
    getSubstituteHolidaySummary(events);
  const changedDates = events
    .filter((event) => event.extendedProps.isChanged)
    .map((event) => event.start);

  const openResetDialog = () => {
    setResetDates(changedDates);
    setResetOpen(true);
  };

  return (
    <section className="flex flex-col gap-4 rounded-3xl bg-surface px-6 py-5 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-0.5">
          <p className="text-[15px] font-medium text-sub">
            {month}월 남은 대체 휴무
          </p>
          <p
            className={`text-[13px] font-medium ${exceeded > 0 ? "text-danger" : "text-weak"}`}
          >
            {exceeded > 0 ? `${exceeded}일 초과 사용` : `${used}일 사용`}
          </p>
        </div>
        <p
          className={`text-[22px] font-bold ${exceeded > 0 ? "text-danger" : "text-primary"}`}
        >
          {remaining}
          <span className="ml-1 text-[17px] font-semibold text-weak">
            / {total}일
          </span>
        </p>
      </div>

      {changedDates.length > 0 && (
        <div className="flex items-center justify-between border-t border-line pt-4">
          <p className="text-[14px] font-medium text-sub">
            변경된 근무 {changedDates.length}일
          </p>
          <Button variant="weak" size="sm" onClick={openResetDialog}>
            기존 근무로 되돌리기
          </Button>
        </div>
      )}

      <ResetShiftsDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        month={month}
        dates={resetDates}
      />
    </section>
  );
}
