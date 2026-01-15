export default async function handler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const target = url.searchParams.get("url");

  if (!target) {
    return res.json({ error: "Missing URL parameter" });
  }

  const apiKey = process.env.API_KEY;
  const pageSpeedApi = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(target)}&key=${apiKey}`;
  const securityApi = `https://http-observatory.security.mozilla.org/api/v1/analyze?host=${new URL(target).hostname}&rescan=true`;

  try {
    // נבדוק את ביצועי האתר
    const pageSpeedResponse = await fetch(pageSpeedApi);
    const pageSpeedData = await pageSpeedResponse.json();

    const categories = pageSpeedData.lighthouseResult.categories;
    const performance = Math.round(categories.performance.score * 100);
    const accessibility = Math.round(categories.accessibility.score * 100);
    const seo = Math.round(categories.seo.score * 100);
    const bestPractices = Math.round(categories["best-practices"].score * 100);
    const totalScore = Math.round((performance + accessibility + seo + bestPractices) / 4);

    // נבדוק את האבטחה בעזרת Mozilla
    const securityResponse = await fetch(securityApi);
    const securityData = await securityResponse.json();

    let securityScore = "N/A";
    if (securityData.grade) {
      securityScore = securityData.grade; // למשל: A+, B, F וכו’
    }

    res.json({
      performance,
      accessibility,
      seo,
      bestPractices,
      totalScore,
      security: securityScore,
      recommendations: [
        "Optimize images for faster load times",
        "Improve SEO metadata and tags",
        "Add alt text to all images",
        "Ensure HTTPS is enabled and secure headers are set",
      ],
    });
  } catch (err) {
    console.error(err);
    res.json({ error: "Failed to analyze website data" });
  }
}
