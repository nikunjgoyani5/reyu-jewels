export const getShareMetadataHtml = ({
    title,
    description,
    frontendUrl,
    imageUrl = ""
}: {
    title: string;
    description: string;
    frontendUrl: string;
    imageUrl?: string;
}) => {
    // Ensure the image URL is absolute if it's not already
    // Note: Social media crawlers (Facebook, WhatsApp) REQUIRE absolute URLs
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>

    <!-- Primary Meta Tags -->
    <meta name="title" content="${title}">
    <meta name="description" content="${description}">

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website">
    <meta property="og:url" content="${frontendUrl}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${imageUrl}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:site_name" content="Reyu Jewels">

    <!-- Twitter -->
    <meta property="twitter:card" content="summary_large_image">
    <meta property="twitter:url" content="${frontendUrl}">
    <meta property="twitter:title" content="${title}">
    <meta property="twitter:description" content="${description}">
    <meta property="twitter:image" content="${imageUrl}">

    <!-- Redirection -->
    <meta http-equiv="refresh" content="0;url=${frontendUrl}">
    <script type="text/javascript">
        window.location.href = "${frontendUrl}";
    </script>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
            background-color: #f7f7f7;
            color: #333;
        }
        .container {
            text-align: center;
            padding: 2rem;
            background: white;
            border-radius: 12px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
            max-width: 400px;
        }
        .loader {
            border: 3px solid #f3f3f3;
            border-top: 3px solid #3498db;
            border-radius: 50%;
            width: 30px;
            height: 30px;
            animation: spin 1s linear infinite;
            margin: 0 auto 1.5rem;
        }
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        a { color: #3498db; text-decoration: none; }
        a:hover { text-decoration: underline; }
    </style>
</head>
<body>
    <div class="container">
        <div class="loader"></div>
        <p>Redirecting you to the diamond details...</p>
        <p><small>If you are not redirected automatically, <a href="${frontendUrl}">click here</a>.</small></p>
    </div>
</body>
</html>`;
};

export const getDiamondShareMetadata = (diamond: any) => {
    if (!diamond || !diamond.diamondInformation) return { title: "", description: "", image: "", video: "" };

    const { shape, carat, colorType, fancyPrimaryColor, color, clarity } = diamond.diamondInformation;
    const { images, video } = diamond.media || {};

    const colorVal = colorType === 'White' ? color : fancyPrimaryColor;

    const titleParts = [shape, carat ? `${carat} Carat` : '', colorVal, clarity, 'Diamond'];
    const title = titleParts.filter(Boolean).join(' ').trim().replace(/\s+/g, ' ');
    const description = `Check out this gorgeous ${title}. View full details, certificate, and 360-degree video.`;

    // Ensure the image URL is absolute
    const image = (images && images.length > 0) ? (typeof images[0] === 'string' ? images[0] : images[0].url) : '';
    const videoUrl = typeof video === 'string' ? video : video?.url || '';

    return {
        title,
        description,
        image,
        video: videoUrl
    };
};
