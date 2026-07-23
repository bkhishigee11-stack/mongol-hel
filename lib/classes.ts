/**
 * 6 тэмдэгттэй санамсаргүй ангийн код үүсгэх.
 * O, 0, I, 1 гэх мэт төөрөгддөг тэмдэгтүүдийг оруулаагүй.
 */
export function generateJoinCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}
