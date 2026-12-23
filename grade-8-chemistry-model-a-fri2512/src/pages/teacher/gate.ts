/* بوابة تنظيمية لمنطقة المعلم. تُحفظ بصمة كلمة المرور لا نصّها.
   الموقع ثابت بلا خادم، فهذه ليست حماية أمنية كاملة. */
const MARK = 7765899240669774

export function fingerprint(text: string): number {
  let a = 0xdeadbeef ^ 173
  let b = 0x41c6ce57 ^ 173
  for (let i = 0; i < text.length; i += 1) {
    const c = text.charCodeAt(i)
    a = Math.imul(a ^ c, 2654435761)
    b = Math.imul(b ^ c, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return 4294967296 * (2097151 & b) + (a >>> 0)
}

export const isPassword = (text: string) => fingerprint(text.trim()) === MARK
