import { getShiftDateRange } from "@/lib/api/shift";
import { MonthRange } from "@/features/calendar/hooks/useCalendarLogic";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

const toMonthStart = (date: string | null | undefined) => {
  if (!date) return null;
  const [year, month] = date.split("-").map(Number);
  return new Date(year, month - 1, 1);
};

export function useShiftMonthRange(): MonthRange {
  const { data } = useQuery({
    queryKey: ["shift", "range"],
    queryFn: getShiftDateRange,
  });

  return useMemo(
    () => ({
      firstMonth: toMonthStart(data?.first),
      lastMonth: toMonthStart(data?.last),
    }),
    [data],
  );
}
