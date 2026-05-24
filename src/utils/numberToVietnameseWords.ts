/**
 * Converts numbers to written Vietnamese words (currency: đồng).
 */
export function numberToVietnameseWords(num: number): string {
  if (num === 0) return "Không đồng";

  const units = ["", " nghìn", " triệu", " tỷ", " nghìn tỷ", " triệu tỷ"];
  const digits = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];

  function readThreeDigits(n: number, isFirstGroup: boolean): string {
    const h = Math.floor(n / 100);
    const t = Math.floor((n % 100) / 10);
    const u = n % 10;
    let res = "";

    if (h > 0 || !isFirstGroup) {
      res += digits[h] + " trăm ";
    }

    if (t > 0) {
      if (t === 1) {
        res += "mười ";
      } else {
        res += digits[t] + " mươi ";
      }
    } else if (h > 0 && u > 0) {
      res += "lẻ ";
    }

    if (u > 0) {
      if (u === 1 && t > 1) {
        res += "mốt";
      } else if (u === 5 && t > 0) {
        res += "lăm";
      } else if (u === 4 && t > 1) {
        res += "tư";
      } else {
        res += digits[u];
      }
    }

    return res.trim();
  }

  let str = "";
  let tempNum = Math.floor(Math.abs(num));
  let groupIdx = 0;

  const groups: number[] = [];
  while (tempNum > 0) {
    groups.push(tempNum % 1000);
    tempNum = Math.floor(tempNum / 1000);
  }

  for (let i = groups.length - 1; i >= 0; i--) {
    const groupVal = groups[i];
    if (groupVal > 0) {
      const groupStr = readThreeDigits(groupVal, i === groups.length - 1);
      str += groupStr + units[i] + " ";
    }
  }

  str = str.trim();
  if (!str) return "Không đồng";

  // Capitalize first letter and append "đồng" or "đồng chẵn"
  str = str.charAt(0).toUpperCase() + str.slice(1);
  
  // Clean up excessive whitespace
  str = str.replace(/\s+/g, ' ');

  // Standard Vietnamese money formatting
  return str + " đồng";
}
