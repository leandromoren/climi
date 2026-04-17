import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    // DEBUG: Verifica que el ID del precio esté llegando
    console.log("Intentando crear sesión con el precio:", process.env.STRIPE_PRICE_ID);

    const session = await stripe.checkout.sessions.create({
      client_reference_id: userId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: process.env.STRIPE_PRICE_ID, // <--- REVISA ESTO
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/map?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/`,
    });

    return NextResponse.json({ url: session.url });

  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "No se pudo crear la sesion";

    // ESTO SE VERÁ EN TU TERMINAL DE VS CODE
    console.error("--- ERROR DE STRIPE ---");
    console.error("Mensaje:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
