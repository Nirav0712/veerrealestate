import type { Metadata } from "next";
import BuilderConsultationClient from "./BuilderConsultationClient";
import { getBuilderConsultationContentServer } from "@/lib/builder-consultation-server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getBuilderConsultationContentServer();
  return {
    title:
      content.seo?.metaTitle ||
      "Builder Consultation | Sudhir Prajapati - Veer Real Estate",
    description:
      content.seo?.metaDescription ||
      "Expert guidance for builders and real estate developers in Ahmedabad & Gandhinagar on project positioning, marketing strategy, lead generation, site visits, and sales conversion.",
  };
}

export default async function BuilderConsultationPage() {
  const content = await getBuilderConsultationContentServer();
  return <BuilderConsultationClient content={content} />;
}
