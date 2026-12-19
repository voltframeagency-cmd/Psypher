import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") || "https://psypher.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/assessment", "/assessments/quick"],
        disallow: ["/report", "/unlock", "/restore", "/checkout", "/visual-gallery", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
