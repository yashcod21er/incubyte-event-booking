const KEY = "box-office.session";

/** The signed-in session is `{ token, user }`, kept so a refresh stays logged in. */
export const readSession = () => {
  try {
    const session = JSON.parse(localStorage.getItem(KEY));
    return session?.token && session?.user ? session : null;
  } catch {
    return null;
  }
};

export const saveSession = (session) =>
  localStorage.setItem(KEY, JSON.stringify(session));

export const clearSession = () => localStorage.removeItem(KEY);
