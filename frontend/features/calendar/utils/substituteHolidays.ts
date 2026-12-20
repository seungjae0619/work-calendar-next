import { safeIsHoliday } from "@/utils/holidays";
import { CalendarEvent } from "../types/calendar";

const OFF_WORK_TYPE = "휴";
const NIGHT_WORK_TYPE = "야";

const isSubstituteHolidayDate = (date: string) => {
  const day = new Date(date);
  return safeIsHoliday(day) || day.getDay() === 0 || day.getDay() === 6;
};

export const getSubstituteHolidaySummary = (events: CalendarEvent[]) => {
  const total = events.filter((event) =>
    isSubstituteHolidayDate(event.start),
  ).length;
  const used = events
    .filter(
      (event) =>
        event.extendedProps.originalType !== OFF_WORK_TYPE &&
        event.title === OFF_WORK_TYPE,
    )
    .reduce(
      (sum, event) =>
        sum + (event.extendedProps.originalType === NIGHT_WORK_TYPE ? 2 : 1),
      0,
    );

  return {
    total,
    used,
    remaining: Math.max(total - used, 0),
    exceeded: Math.max(used - total, 0),
  };
};
