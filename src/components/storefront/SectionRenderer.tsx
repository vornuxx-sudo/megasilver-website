import type { SectionRendererProps } from "./section-context";
import { Hero } from "./Hero";
import { HorizontalShowcase } from "./HorizontalShowcase";
import { ProductShowcase } from "./ProductShowcase";
import { EditorialStory } from "./EditorialStory";
import { WhyChoose } from "./WhyChoose";
import { AuthenticityCare } from "./AuthenticityCare";
import { InstagramGallery } from "./InstagramGallery";
import { FaqSection } from "./FaqSection";
import { LocationContact } from "./LocationContact";
import { JewelryRailGallery } from "./JewelryRailGallery";
import { CustomerGlobeReviews } from "./CustomerGlobeReviews";
import { BoutiqueBanner } from "./BoutiqueBanner";

export function SectionRenderer(props: SectionRendererProps) {
  switch (props.section.id) {
    case "hero":
      return <Hero {...props} />;
    case "collections":
      return <HorizontalShowcase {...props} />;
    case "new_arrivals":
      return <ProductShowcase {...props} />;
    case "best_sellers":
      return <ProductShowcase {...props} />;
    case "product_grid":
      return <ProductShowcase {...props} />;
    case "editorial":
      return <EditorialStory {...props} />;
    case "brand_story":
      return <EditorialStory {...props} />;
    case "why_choose":
      return <WhyChoose {...props} />;
    case "authenticity_care":
      return <AuthenticityCare {...props} />;
    case "instagram":
      return <InstagramGallery {...props} />;
    case "faq":
      return <FaqSection {...props} />;
    case "location_contact":
      return <LocationContact {...props} />;
    case "jewelry_rail":
      return <JewelryRailGallery {...props} />;
    case "reviews_globe":
      return <CustomerGlobeReviews {...props} />;
    case "testimonials":
      return <BoutiqueBanner {...props} />;
    case "newsletter":
      return <BoutiqueBanner {...props} />;
    case "custom_banner":
      return <BoutiqueBanner {...props} />;
  }
}
