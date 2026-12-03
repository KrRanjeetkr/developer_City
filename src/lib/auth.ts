import type { NextAuthOptions } from "next-auth";
import GitHubProvider from "next-auth/providers/github";

export const isGitHubOAuthConfigured = Boolean(
  process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
);

export const authOptions: NextAuthOptions = {
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID || "demo-github-client-id",
      clientSecret: process.env.GITHUB_CLIENT_SECRET || "demo-github-client-secret",
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET || "git-city-dev-fallback-secret-change-in-prod",
  callbacks: {
    async jwt({ token, profile }) {
      if (profile && "login" in profile) {
        token.username = String((profile as { login: string }).login);
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.username) {
        (session.user as { username?: string }).username = String(token.username);
      }
      return session;
    },
  },
};
