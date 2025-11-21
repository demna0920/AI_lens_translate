# Lens Translator

A high-quality visual translator for images, powered by Google Gemini and Supabase. This application allows users to upload images, translate text within them while preserving the original layout, and download the results.

## Features

-   **Visual Translation**: Translates text inside images while maintaining the original background and style.
-   **Multi-language Support**: Supports various languages including Korean, English, Japanese, Chinese, Spanish, and more.
-   **Authentication**: User accounts managed via Supabase Auth.
-   **Credit System**: Free trial for guests, credit system for logged-in users.
-   **Payments**: Integration with Stripe for purchasing credits.
-   **Responsive Design**: Built with React and Tailwind CSS for a modern, responsive UI.

## Tech Stack

-   **Frontend**: React, Vite, Tailwind CSS, TypeScript
-   **Backend/Auth**: Supabase (Auth, Database, Edge Functions)
-   **AI Model**: Google Gemini (via `@google/genai`)
-   **Payments**: Stripe

## Prerequisites

-   Node.js (v18 or higher)
-   npm or yarn
-   Supabase Account
-   Google Cloud Console Account (for Gemini API Key)
-   Stripe Account

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd lens-translator
npm install
```

### 2. Environment Variables

Create a `.env.local` file in the root directory and add the following keys:

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Google Gemini API
GEMINI_API_KEY=your_gemini_api_key
```

### 3. Supabase Setup

1.  Create a new project on [Supabase](https://supabase.com).
2.  Go to the **SQL Editor** and run the script found in `supabase/schema.sql` to set up the database schema and security policies.
3.  Deploy the Edge Functions for payments (see `INTEGRATION_GUIDE.md` for details).

### 4. Stripe Setup

1.  Create products in your Stripe Dashboard.
2.  Update `components/PaymentModal.tsx` with your Stripe Price IDs.
3.  Configure Supabase secrets for Stripe:
    ```bash
    npx supabase secrets set STRIPE_SECRET_KEY=sk_test_...
    ```

## Running Locally

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

## Deployment

This project can be easily deployed to Vercel or Netlify. Ensure you add the environment variables to your deployment platform.

## License

[MIT](LICENSE)
