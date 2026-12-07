import { CLINIC_INFO, ClinicHours } from "./clinic";

function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function formatMinutesTo12h(totalMins: number): string {
  const h24 = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m.toString().padStart(2, "0")} ${period}`;
}

export function getScheduleForDate(dateStr: string): ClinicHours | undefined {
  const [year, month, day] = dateStr.split("-").map(Number);
  if (!year || !month || !day) return undefined;
  const d = new Date(year, month - 1, day);
  const dayIndex = d.getDay();
  return CLINIC_INFO.hours.find((h) => h.dayIndex === dayIndex);
}

/**
 * Generates 45-minute appointment slots for a given YYYY-MM-DD date,
 * respecting clinic open/close times and afternoon break.
 */
export function getAvailableSlots(dateStr: string): string[] {
  const schedule = getScheduleForDate(dateStr);
  if (!schedule || schedule.isClosed) return [];

  const openMins = parseTimeToMinutes(schedule.open);
  const closeMins = parseTimeToMinutes(schedule.close);
  const breakStart = schedule.breakStart ? parseTimeToMinutes(schedule.breakStart) : null;
  const breakEnd = schedule.breakEnd ? parseTimeToMinutes(schedule.breakEnd) : null;

  const slots: string[] = [];
  const step = 45;

  for (let mins = openMins; mins + step <= closeMins; mins += step) {
    if (breakStart !== null && breakEnd !== null) {
      // Skip if slot overlaps with afternoon break
      if (mins < breakEnd && mins + step > breakStart) {
        // Jump to breakEnd once
        if (mins < breakEnd) {
          mins = breakEnd - step;
        }
        continue;
      }
    }
    slots.push(formatMinutesTo12h(mins));
  }

  return slots;
}

export interface AvailabilityStatus {
  isOpen: boolean;
  statusLabel: string;
  detail: string;
  todayHours: string;
}

export function getCurrentAvailabilityStatus(now = new Date()): AvailabilityStatus {
  const dayIndex = now.getDay();
  const schedule = CLINIC_INFO.hours.find((h) => h.dayIndex === dayIndex);

  if (!schedule || schedule.isClosed) {
    return {
      isOpen: false,
      statusLabel: "Clinic Closed Today",
      detail: "Dr. Sakshi Bhati is away today. Her AI Assistant can help you book for the next open day!",
      todayHours: schedule?.display ?? "Closed",
    };
  }

  const currentMins = now.getHours() * 60 + now.getMinutes();
  const openMins = parseTimeToMinutes(schedule.open);
  const closeMins = parseTimeToMinutes(schedule.close);
  const breakStart = schedule.breakStart ? parseTimeToMinutes(schedule.breakStart) : null;
  const breakEnd = schedule.breakEnd ? parseTimeToMinutes(schedule.breakEnd) : null;

  if (currentMins < openMins || currentMins >= closeMins) {
    return {
      isOpen: false,
      statusLabel: "Outside Clinic Hours",
      detail: `Dr. Sakshi Bhati is currently away. Today's hours: ${schedule.display}.`,
      todayHours: schedule.display,
    };
  }

  if (breakStart !== null && breakEnd !== null && currentMins >= breakStart && currentMins < breakEnd) {
    return {
      isOpen: false,
      statusLabel: "Afternoon Break",
      detail: `Clinic reopens at ${formatMinutesTo12h(breakEnd)}. You can book an evening slot now.`,
      todayHours: schedule.display,
    };
  }

  return {
    isOpen: true,
    statusLabel: "Clinic Open Now",
    detail: `Dr. Sakshi Bhati is available today (${schedule.display}).`,
    todayHours: schedule.display,
  };
}
