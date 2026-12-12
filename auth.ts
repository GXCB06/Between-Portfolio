import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { isOwnerEmail } from "@/lib/studio/owner";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [Google({ authorization: { params: { prompt: "select_account" } } })],
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  pages: { signIn: "/studio", error: "/studio" },
  callbacks: {
    signIn: ({ profile }) => profile?.email_verified === true && isOwnerEmail(profile.email),
  },
});
