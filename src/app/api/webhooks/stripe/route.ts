import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { clerkClient } from '@clerk/nextjs/server'; // Importación correcta

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(req: Request) {
  const body = await req.text();
  const signature = (await headers()).get('stripe-signature') as string;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Firma de webhook invalida";

    console.error(`❌ Error de firma: ${message}`);
    return new NextResponse(`Webhook Error: ${message}`, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.client_reference_id;

    console.log("🔔 Sesión de Stripe completada para el usuario:", userId);

    if (userId) {
      try {
        // CORRECCIÓN CLAVE: En Clerk v5+, clerkClient() se invoca y se espera
        const client = await clerkClient();
        
        await client.users.updateUserMetadata(userId, {
          publicMetadata: {
            plan: "pro"
          }
        });
        
        console.log(`✅ Metadata de Clerk actualizada para ${userId}`);
      } catch (error) {
        console.error("❌ Error actualizando Clerk:", error);
      }
    }
  }

  return new NextResponse(null, { status: 200 });
}
