import { Request, Response } from "express";
import Stripe from "stripe";
import { getDb } from "../db";
import { payments, users } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2025-12-15.clover",
});

export async function handleStripeWebhook(req: Request, res: Response) {
  const sig = req.headers["stripe-signature"] as string;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error("[Stripe Webhook] Missing webhook secret");
    return res.status(500).json({ error: "Webhook secret not configured" });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err: any) {
    console.error(`[Stripe Webhook] Signature verification failed: ${err.message}`);
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  console.log(`[Stripe Webhook] Received event: ${event.type} (${event.id})`);

  // Handle test events
  if (event.id.startsWith("evt_test_")) {
    console.log("[Stripe Webhook] Test event detected, returning verification response");
    return res.json({ verified: true });
  }

  const db = await getDb();
  if (!db) {
    console.error("[Stripe Webhook] Database not available");
    return res.status(500).json({ error: "Database not available" });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log(`[Stripe Webhook] Checkout session completed: ${session.id}`);

        // Extract metadata
        const userId = session.metadata?.user_id
          ? parseInt(session.metadata.user_id)
          : null;
        const propertyId = session.metadata?.property_id
          ? parseInt(session.metadata.property_id)
          : null;
        const paymentType = session.metadata?.payment_type || "reserva";

        if (userId && propertyId) {
          // Update payment record
          const paymentIntentId = session.payment_intent as string;

          await db
            .update(payments)
            .set({
              status: "completed",
              stripePaymentIntentId: paymentIntentId,
              stripeCustomerId: session.customer as string,
            })
            .where(eq(payments.uniqueId, session.client_reference_id || ""));

          // Update user's Stripe customer ID if not set
          if (session.customer) {
            await db
              .update(users)
              .set({ stripeCustomerId: session.customer as string })
              .where(eq(users.id, userId));
          }

          console.log(
            `[Stripe Webhook] Payment completed for user ${userId}, property ${propertyId}`
          );
        }
        break;
      }

      case "payment_intent.succeeded": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log(`[Stripe Webhook] Payment intent succeeded: ${paymentIntent.id}`);

        // Update any pending payments with this payment intent
        await db
          .update(payments)
          .set({ status: "completed" })
          .where(eq(payments.stripePaymentIntentId, paymentIntent.id));
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log(`[Stripe Webhook] Payment intent failed: ${paymentIntent.id}`);

        await db
          .update(payments)
          .set({ status: "failed" })
          .where(eq(payments.stripePaymentIntentId, paymentIntent.id));
        break;
      }

      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        console.log(`[Stripe Webhook] Charge refunded: ${charge.id}`);

        if (charge.payment_intent) {
          await db
            .update(payments)
            .set({ status: "refunded" })
            .where(eq(payments.stripePaymentIntentId, charge.payment_intent as string));
        }
        break;
      }

      default:
        console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
    }

    return res.json({ received: true });
  } catch (error: any) {
    console.error(`[Stripe Webhook] Error processing event: ${error.message}`);
    return res.status(500).json({ error: "Error processing webhook" });
  }
}
