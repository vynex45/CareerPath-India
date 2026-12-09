import type { DeadlineItem } from "@/data/deadlines";

function formatIcsDate(dateStr: string): string {
  return dateStr.replace(/-/g, "");
}

function nextDayString(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  return dt.toISOString().slice(0, 10);
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function generateICSContent(item: DeadlineItem): string {
  const start = formatIcsDate(item.dueDate);
  const end = formatIcsDate(nextDayString(item.dueDate));
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const summary = escapeIcsText(item.title);
  const description = escapeIcsText(
    `${item.description}\nConducted by: ${item.conductingBody}\nOfficial portal: ${item.officialUrl}\nVerify on official website before applying.`,
  );

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CareerPath India//Deadlines Calendar//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${item.id}@careerpathindia.in`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `URL:${item.officialUrl}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:Reminder: ${summary} is tomorrow`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadICS(item: DeadlineItem): void {
  if (typeof window === "undefined") return;
  const content = generateICSContent(item);
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${item.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function getGoogleCalendarUrl(item: DeadlineItem): string {
  const start = formatIcsDate(item.dueDate);
  const end = formatIcsDate(nextDayString(item.dueDate));
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: item.title,
    dates: `${start}/${end}`,
    details: `${item.description}\n\nConducted by: ${item.conductingBody}\nOfficial portal: ${item.officialUrl}\nNote: Verify on official website before applying.`,
    location: item.conductingBody,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
