import type { MetadataRoute } from "next";
import { CITY_STATES } from "@/lib/city/adba-city";
import { SEO_PAGES } from "@/lib/runtime/seo-factory";

export const dynamic = "force-static";

const BASE_URL = "https://www.adbadiseno.com";

const DEMO_SLUGS = ["inicial", "wordpress", "pyme_ia", "tienda", "medida"];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const stateUrls: MetadataRoute.Sitemap = Object.keys(CITY_STATES).map(
    (id) => ({
      url: `${BASE_URL}/estados/${id}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: id === "web" ? 0.95 : 0.9,
    })
  );

  const demoUrls: MetadataRoute.Sitemap = DEMO_SLUGS.map((slug) => ({
    url: `${BASE_URL}/demos/${slug}/`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const seoUrls: MetadataRoute.Sitemap = SEO_PAGES.map((p) => ({
    url: `${BASE_URL}/servicios/${p.slug}/`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  return [
    {
      url: `${BASE_URL}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/about/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${BASE_URL}/acerca/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${BASE_URL}/contacto/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/privacidad/`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/aviso-legal/`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    ...stateUrls,
    ...demoUrls,
    ...seoUrls,
  ];
}
