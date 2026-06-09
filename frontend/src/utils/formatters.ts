import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";

export function formatCurrency(
  amount: number,
  currency: string = "INR",
  locale: string = "en-IN"
): string {
  // Always use Rupee symbol as requested
  const val = Math.round(amount).toString();
  let lastThree = val.substring(val.length - 3);
  const otherNumbers = val.substring(0, val.length - 3);
  if (otherNumbers != '') {
      lastThree = ',' + lastThree;
  }
  const formatted = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;
  return `₹ ${formatted}`;
}

export function formatDate(dateString: string, formatStr: string = "dd MMM yyyy"): string {
  const date = parseISO(dateString);
  if (!isValid(date)) return "Invalid date";
  return format(date, formatStr);
}

export function formatDateTime(dateString: string): string {
  return formatDate(dateString, "dd MMM yyyy, hh:mm a");
}

export function formatRelativeTime(dateString: string): string {
  const date = parseISO(dateString);
  if (!isValid(date)) return "Invalid date";
  return formatDistanceToNow(date, { addSuffix: true });
}

export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  if (cleaned.length === 12 && cleaned.startsWith("91")) {
    return `+91 ${cleaned.slice(2, 7)} ${cleaned.slice(7)}`;
  }
  return phone;
}

export function truncateText(text: string, maxLength: number = 50): string {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength).trimEnd()}...`;
}

export function capitalizeFirstLetter(str: string): string {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function getInitials(name: string): string {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}
