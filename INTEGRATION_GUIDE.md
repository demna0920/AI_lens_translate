# Supabase & Stripe Integration Guide

I have implemented the code for Supabase Authentication, Database, and Stripe Payments. Now you need to connect the services.

## 1. Supabase Setup

1.  **Create a Project**: Go to [Supabase](https://supabase.com) and create a new project.
2.  **Database Schema**:
    *   Go to the **SQL Editor** in your Supabase dashboard.
    *   Copy the content of `supabase/schema.sql` from your project.
    *   Paste it into the editor and click **Run**. This creates the `profiles` table and security rules.
3.  **Environment Variables**:
    *   Get your **Project URL** and **Anon Key** from Project Settings > API.
    *   Add them to your `.env.local` (and Vercel Environment Variables):
        ```
        VITE_SUPABASE_URL=your_supabase_url
        VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
        ```

## 2. Stripe Setup

1.  **Create Account**: Go to [Stripe](https://stripe.com) and sign up.
2.  **Get Keys**: Get your **Secret Key** (`sk_test_...`) and **Publishable Key** (`pk_test_...`).
3.  **Create Products**:
    *   Create two products in Stripe (e.g., "Starter Plan", "Pro Plan").
    *   Copy their **Price IDs** (looks like `price_123...`).
    *   **Update Code**: Open `components/PaymentModal.tsx` and replace the placeholder Price IDs with your actual ones.

## 3. Deploy Edge Functions

To make payments work securely, you must deploy the backend functions.

1.  **Install Supabase CLI**:
    *   (If not installed) Follow instructions at https://supabase.com/docs/guides/cli
2.  **Login**:
    ```bash
    npx supabase login
    ```
3.  **Link Project**:
    ```bash
    npx supabase link --project-ref your-project-id
    ```
4.  **Set Secrets**:
    ```bash
    npx supabase secrets set STRIPE_SECRET_KEY=sk_test_...
    npx supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
    ```
5.  **Deploy**:
    ```bash
    npx supabase functions deploy create-checkout-session
    npx supabase functions deploy stripe-webhook
    ```

## 4. Stripe Webhook (Optional but Recommended)

To automatically update credits after payment:
1.  Go to Stripe Dashboard > Developers > Webhooks.
2.  Add an endpoint: `https://<your-project-ref>.supabase.co/functions/v1/stripe-webhook`
3.  Select event: `checkout.session.completed`.
