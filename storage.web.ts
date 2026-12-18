export function load() {
  return JSON.parse(localStorage.getItem("jet") || "[]");
}
export function save(rows: unknown[]) {
  localStorage.setItem("jet", JSON.stringify(rows));
}
export const append = save;
