import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Hacemos que la landing sea pública, pero TODO lo demás sea privado
const isPublicRoute = createRouteMatcher(['/','/api/webhooks/stripe', '/sign-in(.*)', '/sign-up(.*)']);

export default clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Esta expresión regular es la recomendada por Clerk para atrapar TODAS las rutas
    // incluyendo las de la carpeta /api/
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/api/webhooks/stripe',
    '/(api|trpc)(.*)',
  ],
};