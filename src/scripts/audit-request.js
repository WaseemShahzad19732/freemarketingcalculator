// Pure helpers for the free SEO audit form (tested in tests/audit-request.test.mjs).

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function cleanEmail(value) {
  const email = String(value ?? '').trim();
  return email.length <= 254 && EMAIL.test(email) ? email : '';
}

// Accepts "example.com" as well as a full address, and drops any query or fragment.
export function cleanWebsite(value) {
  const raw = String(value ?? '').trim();
  if (!raw || /\s/.test(raw) || raw.length > 300) return '';
  let url;
  try {
    url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return '';
  }
  if (!/^https?:$/.test(url.protocol) || url.username || url.password) return '';
  if (!/^([a-z\d-]+\.)+([a-z]{2,}|xn--[a-z\d-]+)$/i.test(url.hostname)) return '';
  return url.origin + (url.pathname === '/' ? '' : url.pathname);
}

export function buildAuditRequest({ accessKey, email, website, calculator }) {
  return {
    access_key: accessKey,
    subject: `Free SEO audit request: ${new URL(website).hostname}`,
    from_name: 'Free Marketing Calculators',
    email,
    website,
    calculator,
  };
}
