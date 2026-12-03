
export default async function handler(req, res) {
    const slug = req.query.invite;

    if (!slug) {
        return res.status(400).send("Missing invitation link.");
    }

    try {
        const supabaseUrl = process.env.SUPABASE_URL;
        const supabaseKey = process.env.SUPABASE_ANON_KEY;

        if (!supabaseUrl || !supabaseKey) {
            throw new Error("Supabase environment variables are missing.");
        }

        const response = await fetch(
            `${supabaseUrl}/rest/v1/invitations?slug=eq.${encodeURIComponent(slug)}&status=eq.published&select=content`,
            {
                headers: {
                    apikey: supabaseKey,
                    Authorization: `Bearer ${supabaseKey}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to retrieve invitation.");
        }

        const results = await response.json();
        const invitation = results[0];

        if (!invitation) {
            return res.status(404).send("Invitation not found.");
        }

        const content = invitation.content || {};

        const formData = content.formData || {};

const title =
    formData.websiteTitle?.value || "You're Invited";

const description =
    formData.shareDescription?.value ||
    "Open this personalized invitation and celebrate with us.";

const image =
    content.shareImage || "";

        const siteUrl = `https://${req.headers.host}/?invite=${encodeURIComponent(slug)}`;
        
        const shareUrl = `https://${req.headers.host}/api/share?invite=${encodeURIComponent(slug)}`;
        
        const redirectUrl = JSON.stringify(siteUrl).replace(/</g, "\\u003c");

        const escapeHTML = (value) =>
            String(value).replace(/[&<>"']/g, char => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[char]);

        res.setHeader("Content-Type", "text/html; charset=utf-8");

        return res.status(200).send(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta property="og:type" content="website">
                <meta property="og:title" content="${escapeHTML(title)}">
                <meta property="og:description" content="${escapeHTML(description)}">
<meta property="og:url" content="${escapeHTML(shareUrl)}">
                ${image ? `<meta property="og:image" content="${escapeHTML(image)}">` : ""}
                <meta name="twitter:card" content="summary_large_image">
                <title>${escapeHTML(title)}</title>

            </head>
<body>
    <p>Opening invitation...</p>
    <a href="${escapeHTML(siteUrl)}">Open invitation</a>

    <script>
        window.location.replace(${redirectUrl});
    </script>
</body>
            </html>
        `);

    } catch (error) {
        console.error("Share preview error:", error);
        return res.status(500).send("Unable to load invitation preview.");
    }
}
