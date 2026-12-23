export function toCompactProductName(name: string): string {
    return name.replaceAll(' ', '-').toLowerCase()
}

export function formatNumberToPrice(n: number): string {
    return n.toLocaleString('en-GB', { style: 'currency', currency: 'GBP' })
}

export function capitalizeFirstLetter(s: string) {
    return s.charAt(0).toUpperCase() + s.slice(1);
}

export async function setClipboard(text: string) {
  const type = "text/plain";
  const clipboardItemData = {
    [type]: text,
  };
  const clipboardItem = new ClipboardItem(clipboardItemData);
  await navigator.clipboard.write([clipboardItem]);
}

export function onlyFirstSentence(text: string): string {
  return text.split(".")[0]+"..."
}
