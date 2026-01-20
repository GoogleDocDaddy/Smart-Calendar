import {
  addMinutes,
  setHours,
  setMinutes,
  format,
  parseISO,
  isBefore,
  isAfter,
  startOfDay,
  endOfDay,
  addDays,
} from "date-fns";
import { toZonedTime, fromZonedTime } from "date-fns-tz";

export interface TimeRange {
  start: string; // "09:00"
  end: string; // "17:00"
}

export interface WeeklyAvailability {
  sunday: TimeRange[];
  monday: TimeRange[];
  tuesday: TimeRange[];
  wednesday: TimeRange[];
  thursday: TimeRange[];
  friday: TimeRange[];
  saturday: TimeRange[];
}

export interface DateOverride {
  [date: string]: TimeRange[]; // { "2024-12-25": [] } for blocked dates
}

export interface AvailabilityConfig {
  timezone: string;
  availability: WeeklyAvailability;
  dateOverrides?: DateOverride;
  duration: number; // minutes
  bufferBefore: number; // minutes
  bufferAfter: number; // minutes
  slotInterval: number; // minutes
  minNotice: number; // minutes
  maxAdvance: number; // days
}

export interface BusySlot {
  start: Date;
  end: Date;
}

export interface AvailableSlot {
  time: string; // "09:00"
  datetime: Date;
  available: boolean;
}

const DAY_MAP: Record<number, keyof WeeklyAvailability> = {
  0: "sunday",
  1: "monday",
  2: "tuesday",
  3: "wednesday",
  4: "thursday",
  5: "friday",
  6: "saturday",
};

export function getDefaultWeeklyAvailability(): WeeklyAvailability {
  const workHours: TimeRange[] = [{ start: "09:00", end: "17:00" }];
  return {
    sunday: [],
    monday: workHours,
    tuesday: workHours,
    wednesday: workHours,
    thursday: workHours,
    friday: workHours,
    saturday: [],
  };
}

function parseTime(timeStr: string): { hours: number; minutes: number } {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return { hours, minutes };
}

function setTimeOnDate(date: Date, timeStr: string): Date {
  const { hours, minutes } = parseTime(timeStr);
  let result = setHours(date, hours);
  result = setMinutes(result, minutes);
  result.setSeconds(0, 0);
  return result;
}

function isSlotAvailable(
  slotStart: Date,
  slotEnd: Date,
  busySlots: BusySlot[]
): boolean {
  for (const busy of busySlots) {
    // Check if slot overlaps with busy period
    if (isBefore(slotStart, busy.end) && isAfter(slotEnd, busy.start)) {
      return false;
    }
  }
  return true;
}

export function generateSlotsForDay(
  date: Date,
  config: AvailabilityConfig,
  busySlots: BusySlot[] = []
): AvailableSlot[] {
  const slots: AvailableSlot[] = [];
  const dayOfWeek = date.getDay();
  const dayName = DAY_MAP[dayOfWeek];
  const dateStr = format(date, "yyyy-MM-dd");

  // Check for date overrides first
  const dayRanges = config.dateOverrides?.[dateStr] ?? config.availability[dayName];

  if (!dayRanges || dayRanges.length === 0) {
    return slots;
  }

  const now = new Date();
  const minNoticeTime = addMinutes(now, config.minNotice);

  for (const range of dayRanges) {
    let currentSlotStart = setTimeOnDate(date, range.start);
    const rangeEnd = setTimeOnDate(date, range.end);

    while (currentSlotStart < rangeEnd) {
      const slotEnd = addMinutes(currentSlotStart, config.duration);

      // Slot must fit within the range
      if (isAfter(slotEnd, rangeEnd)) {
        break;
      }

      // Calculate actual busy period including buffers
      const busyStart = addMinutes(currentSlotStart, -config.bufferBefore);
      const busyEnd = addMinutes(slotEnd, config.bufferAfter);

      // Check minimum notice
      const meetsMinNotice = isAfter(currentSlotStart, minNoticeTime);

      // Check availability against busy slots
      const notBusy = isSlotAvailable(busyStart, busyEnd, busySlots);

      slots.push({
        time: format(currentSlotStart, "HH:mm"),
        datetime: currentSlotStart,
        available: meetsMinNotice && notBusy,
      });

      // Move to next slot
      currentSlotStart = addMinutes(currentSlotStart, config.slotInterval);
    }
  }

  return slots;
}

export function getAvailableDatesInRange(
  startDate: Date,
  endDate: Date,
  config: AvailabilityConfig
): Date[] {
  const availableDates: Date[] = [];
  let currentDate = startOfDay(startDate);

  while (isBefore(currentDate, endDate) || currentDate.getTime() === endDate.getTime()) {
    const dayOfWeek = currentDate.getDay();
    const dayName = DAY_MAP[dayOfWeek];
    const dateStr = format(currentDate, "yyyy-MM-dd");

    const dayRanges = config.dateOverrides?.[dateStr] ?? config.availability[dayName];

    if (dayRanges && dayRanges.length > 0) {
      availableDates.push(new Date(currentDate));
    }

    currentDate = addDays(currentDate, 1);
  }

  return availableDates;
}

export function getBookingRange(config: AvailabilityConfig): { start: Date; end: Date } {
  const now = new Date();
  const start = addMinutes(now, config.minNotice);
  const end = addDays(startOfDay(now), config.maxAdvance);

  return { start, end };
}

export function convertToTimezone(date: Date, timezone: string): Date {
  return toZonedTime(date, timezone);
}

export function convertFromTimezone(date: Date, timezone: string): Date {
  return fromZonedTime(date, timezone);
}
