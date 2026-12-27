# Bellbook

Set `BELLBOOK_HOTEL_NAME` for a guest deployment. The server supplies the property profile and guests open directly into chat. Without a name the application opens the editable staff preview with sample data.

Configure `BELLBOOK_LOCATION`, `BELLBOOK_CHECK_IN`, `BELLBOOK_CHECK_OUT`, `BELLBOOK_AMENITIES` and `BELLBOOK_PUBLIC_NOTES` with guest-facing text only. Keep each value under 2,000 characters. Restart after changing configuration.

Common prompts work directly from property details. Setting `ANTHROPIC_API_KEY` enables AI replies to other questions and sends property details and recent messages to Anthropic. The concierge directs bookings and urgent requests to staff. Staff must receive those requests separately.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
