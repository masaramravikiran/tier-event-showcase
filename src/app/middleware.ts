import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

// Protect only the root page ("/")
const isProtected = createRouteMatcher(['/']);

export default clerkMiddleware(async (auth, req) => {
  const { userId, redirectToSignIn } = await auth();
  if (!userId && isProtected(req)) {
    return redirectToSignIn();
  }
});

export const config = {
  matcher: ['/(?!_next/static|_next/image|favicon.ico).*'],
};
