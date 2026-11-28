import { createFileRoute } from "@tanstack/react-router";
import { storefrontQueryOptions } from "./index";
import { CheckoutPage } from "@/components/checkout/CheckoutPage";

export const Route = createFileRoute("/checkout")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQueryOptions),
  head: () => ({
    meta: [
      { title: "Buyurtma berish | Mega Silver — SEREBRO 925" },
      {
        name: "description",
        content: "Complete your Mega Silver 925 jewelry order across Uzbekistan.",
      },
      { property: "og:title", content: "Buyurtma berish | Mega Silver — SEREBRO 925" },
      { property: "og:description", content: "Secure checkout with delivery across Uzbekistan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CheckoutPage,
});
