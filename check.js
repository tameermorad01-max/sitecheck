export default async function handler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const target = url.searchParams.get("url");

  if (!target) {
    return res.json({ error: "Missing URL parameter" });
  }

  const apiKey = "PASTE_YOUR_API_KEY_HERE"; // 👈 תכניס כאן את המפתח שלך מ-Google
  const apiUrl = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(target)}&key=${apiKey}`;

  try {
    const response = await fetch(apiUrl);
    const data = await response.json();

    const categories = data.lighthouseResult.categories;
    const performance = Math.round(categories.performance.score * 100);
    const accessibility = Math.round(categories.accessibility.score * 100);
    const seo = Math.round(categories.seo.score * 100);
    const bestPractices = Math.round(categories["best-practices"].score * 100);

    const totalScore = Math.round((performance + accessibility + seo + bestPractices) / 4);

    res.json({
      performance,
      accessibility,
      seo,
      bestPractices,
      security: 90, // Placeholder
      uxCopy: 85,   // Placeholder
      totalScore,
      recommendations: [
        "Optimize image sizes",
        "Improve meta tags for SEO",
        "Add alt text to all images",
        "Use HTTPS for security"
      ]
    });
  } catch (err) {
    res.json({ error: "Failed to fetch website data" });
  }
}
