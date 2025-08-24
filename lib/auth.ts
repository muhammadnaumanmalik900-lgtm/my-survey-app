export function getToken() {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token");
  } else {
    return null;
  }
}

export function isLoggedIn() {
  const token = getToken();
  return token !== null;
}