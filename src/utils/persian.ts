const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;

export function toPersianDigits(input: number | string): string {
  return String(input).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function formatDurationPersian(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;

  if (minutes === 0) {
    return `${toPersianDigits(seconds)} ثانیه`;
  }
  if (seconds === 0) {
    return `${toPersianDigits(minutes)} دقیقه`;
  }
  return `${toPersianDigits(minutes)} دقیقه و ${toPersianDigits(seconds)} ثانیه`;
}

export function generateCertificateSerial(seed?: number): string {
  const randomNum =
    typeof seed === 'number'
      ? Math.abs(Math.floor(seed)) % 900 + 100
      : Math.floor(Math.random() * 900) + 100;
  return `#BK-${toPersianDigits(1405)}-${toPersianDigits(randomNum)}`;
}

export interface BoredomRank {
  title: string;
  subtitle: string;
}

export function getBoredomRank(clicks: number, elapsedSeconds: number): BoredomRank {
  if (clicks >= 65) {
    return {
      title: 'اسطوره نادیده گرفتن هشدارها',
      subtitle: 'حتی ارتش دکمه‌های تقلبی هم جلوی اراده پولادین تو کم آورد!',
    };
  }
  if (elapsedSeconds <= 45) {
    return {
      title: 'نابغه تلف کردن وقت',
      subtitle: 'با سرعت نور از تمام تله‌ها رد شدی، واقعاً وقتت آزاد بود!',
    };
  }
  if (clicks <= 38) {
    return {
      title: 'استاد اعظم بیکاری',
      subtitle: 'دقیق، حساب‌شده و کاملاً بی‌توجه به تابلوی «کلیک نکن»!',
    };
  }
  return {
    title: 'قهرمان ملی لجبازی',
    subtitle: 'هر چقدر گفتیم نزن، با لبخند بیشتر کلیک کردی.',
  };
}
