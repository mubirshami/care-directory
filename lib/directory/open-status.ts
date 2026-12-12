export type OpenStatus = "open" | "closed" | "unknown";

export type HoursInput = {
  hoursStartDay: number | null;
  hoursEndDay: number | null;
  hoursOpen: string | null;
  hoursClose: string | null;
  timeZone: string;
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toMinutes(time: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function getOpenStatus(
  hours: HoursInput,
  now: Date = new Date(),
): OpenStatus {
  const { hoursStartDay, hoursEndDay, hoursOpen, hoursClose } = hours;
  if (
    hoursStartDay === null ||
    hoursEndDay === null ||
    !hoursOpen ||
    !hoursClose
  ) {
    return "unknown";
  }
  const open = toMinutes(hoursOpen);
  const close = toMinutes(hoursClose);
  if (open === null || close === null) return "unknown";

  let weekday = "";
  let minutes = 0;
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: hours.timeZone,
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(now);
    weekday = parts.find((part) => part.type === "weekday")?.value ?? "";
    const hour = Number(
      parts.find((part) => part.type === "hour")?.value ?? "0",
    );
    const minute = Number(
      parts.find((part) => part.type === "minute")?.value ?? "0",
    );
    minutes = hour * 60 + minute;
  } catch {
    return "unknown";
  }

  const today = WEEKDAYS.indexOf(weekday);
  if (today === -1) return "unknown";

  const dayOpen =
    hoursStartDay <= hoursEndDay
      ? today >= hoursStartDay && today <= hoursEndDay
      : today >= hoursStartDay || today <= hoursEndDay;
  if (!dayOpen) return "closed";

  return minutes >= open && minutes < close ? "open" : "closed";
}
