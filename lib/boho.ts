import { bohoAuth } from "bohoauth";

export const boho = bohoAuth({
  password: process.env.ADMIN_PASSWORD!,
  secret: process.env.JWT_SECRET!,
  expiresIn: "1h",
  middleware: {
    loginPath: "/admin/login",
    protectedPaths: [
      "/admin",
      "/admin/basic",
      "/admin/manage",
      "/api/bookmarks",
      "/api/generate",
      "/api/metadata",
    ],
    redirectPath: "/admin",
  },
});
