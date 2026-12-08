// The docs show every number in Western digits (0-9), in Arabic too.
const WESTERN = { '٬': ',', '٫': '.', '٪': '%' };
for (let digit = 0; digit < 10; digit++) {
  WESTERN[String.fromCharCode(0x0660 + digit)] = String(digit); // Arabic-Indic ٠-٩
  WESTERN[String.fromCharCode(0x06f0 + digit)] = String(digit); // Eastern Arabic-Indic ۰-۹
}
export const ARABIC_DIGITS = new RegExp(`[${Object.keys(WESTERN).join('')}]`, 'g');

export const westernDigits = (text) => text.replace(ARABIC_DIGITS, (char) => WESTERN[char]);

// Attributes that hold addresses or identifiers, not text a reader sees.
const LITERAL_ATTRIBUTES = new Set(['href', 'src', 'id', 'className']);

// Remark plugin: Arabic-Indic digits written in a page are published as Western digits.
// Code samples are left as written, so a page can still quote such a digit as data.
export default function remarkWesternDigits() {
  const visit = (node) => {
    if (node.type === 'code' || node.type === 'inlineCode') return;
    if (node.type === 'text') node.value = westernDigits(node.value);
    for (const attribute of node.attributes ?? []) {
      if (attribute.type === 'mdxJsxAttribute' && typeof attribute.value === 'string' && !LITERAL_ATTRIBUTES.has(attribute.name)) {
        attribute.value = westernDigits(attribute.value);
      }
    }
    node.children?.forEach(visit);
  };
  return visit;
}
