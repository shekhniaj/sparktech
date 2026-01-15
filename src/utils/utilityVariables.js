export const cookieSetOptions = {
    httpOnly: true,
    secure: true,
    sameSite: "None",
    path: "/auth/refresh",
    maxAge: 1000 * 60 * 60 * 24 * 15, // 15day
  };