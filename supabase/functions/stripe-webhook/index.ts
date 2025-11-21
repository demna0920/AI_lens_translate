import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import Stripe from 'https://esm.sh/stripe@12.0.0'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', {
    apiVersion: '2022-11-15',
    httpClient: Stripe.createFetchHttpClient(),
})
const endpointSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')

serve(async (req) => {
    const signature = req.headers.get('stripe-signature')

    try {
        const body = await req.text()
        let event

        // Verify webhook signature
        if (endpointSecret) {
            event = stripe.webhooks.constructEvent(body, signature!, endpointSecret)
        } else {
            event = JSON.parse(body)
        }

        if (event.type === 'checkout.session.completed') {
            const session = event.data.object
            const userId = session.metadata.user_id

            // Determine credits based on amount or price ID
            // Ideally, map price IDs to credit amounts here
            let creditsToAdd = 50;
            if (session.amount_total >= 1500) { // Example logic
                creditsToAdd = 200;
            }

            // Initialize Supabase Admin Client
            const supabaseAdmin = createClient(
                Deno.env.get('SUPABASE_URL') ?? '',
                Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
            )

            // Update User Credits
            const { data: profile } = await supabaseAdmin
                .from('profiles')
                .select('credits')
                .eq('id', userId)
                .single()

            if (profile) {
                await supabaseAdmin
                    .from('profiles')
                    .update({ credits: profile.credits + creditsToAdd })
                    .eq('id', userId)
            }
        }

        return new Response(JSON.stringify({ received: true }), { status: 200 })
    } catch (err) {
        return new Response(`Webhook Error: ${err.message}`, { status: 400 })
    }
})
