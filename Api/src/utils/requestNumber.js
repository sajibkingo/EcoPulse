import crypto from "node:crypto";

export function generateRequestNumber() {
  const year = new Date().getFullYear();
  const random = crypto.randomInt(100000, 999999);
  return `ECO-${year}-${random}`;
}
