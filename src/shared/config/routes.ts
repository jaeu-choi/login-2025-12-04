//do
const PUBLIC_ROUTES = ["/", "/login", "/signup", "/about", "/courses"];

export function isPublicRoute(path: string): boolean {
  //되는 경로
  if (PUBLIC_ROUTES.includes(path)) return true;
  //되는 하위경로 의  예시
  if (path.startsWith("/courses/")) return true;
  return false;
}
