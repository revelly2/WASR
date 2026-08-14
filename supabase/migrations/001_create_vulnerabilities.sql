-- WASR Dashboard — Supabase Database Migration
-- Run this in the Supabase SQL Editor at:
-- https://supabase.com/dashboard/project/driabhvjjweqqnxxptmd/sql

-- ─── Create vulnerabilities table ─────────────────────────────
CREATE TABLE IF NOT EXISTS public.vulnerabilities (
  id                   UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  platform             TEXT NOT NULL CHECK (platform IN ('WordPress', 'Joomla', 'Foundation')),
  vulnerability        TEXT NOT NULL,
  cve                  TEXT,
  likelihood           INTEGER NOT NULL CHECK (likelihood BETWEEN 1 AND 5),
  impact               INTEGER NOT NULL CHECK (impact BETWEEN 1 AND 5),
  control_effectiveness NUMERIC(3,2) NOT NULL CHECK (control_effectiveness > 0 AND control_effectiveness <= 1),
  severity             TEXT NOT NULL CHECK (severity IN ('Critical', 'High', 'Moderate', 'Low')),
  mitigation           TEXT NOT NULL,
  created_at           TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Row Level Security ────────────────────────────────────────
ALTER TABLE public.vulnerabilities ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read all vulnerabilities
CREATE POLICY "Authenticated users can view vulnerabilities"
  ON public.vulnerabilities
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Authenticated users can insert/update/delete
CREATE POLICY "Authenticated users can manage vulnerabilities"
  ON public.vulnerabilities
  FOR ALL
  USING (auth.role() = 'authenticated');

-- ─── Seed data ─────────────────────────────────────────────────
INSERT INTO public.vulnerabilities (id, platform, vulnerability, cve, likelihood, impact, control_effectiveness, severity, mitigation) VALUES
-- WordPress
('11111111-1111-1111-1111-000000000001', 'WordPress', 'SQL Injection via WP_Query', 'CVE-2023-2745', 4, 5, 0.30, 'Critical', 'Use prepared statements with $wpdb->prepare(). Apply WordPress 6.2.1+ security patch. Implement WAF rules to block malicious query strings.'),
('11111111-1111-1111-1111-000000000002', 'WordPress', 'Cross-Site Scripting (Stored XSS) in Comments', 'CVE-2023-4643', 4, 4, 0.40, 'High', 'Sanitize all user inputs using wp_kses_post(). Enable Content Security Policy (CSP) headers. Update to WordPress 6.3+ with XSS patches applied.'),
('11111111-1111-1111-1111-000000000003', 'WordPress', 'Broken Access Control – REST API Exposure', 'CVE-2023-5561', 3, 4, 0.50, 'High', 'Restrict REST API access via application passwords. Disable public user enumeration. Use capability checks on all custom endpoints.'),
('11111111-1111-1111-1111-000000000004', 'WordPress', 'XML-RPC Brute Force / DDoS Amplification', 'CVE-2015-3900', 3, 3, 0.60, 'Moderate', 'Disable XML-RPC via functions.php or .htaccess. Use Wordfence or similar firewall plugin. Implement rate limiting on login endpoints.'),
('11111111-1111-1111-1111-000000000005', 'WordPress', 'Privilege Escalation via Plugin Misconfiguration', 'CVE-2024-1071', 5, 5, 0.20, 'Critical', 'Audit installed plugins regularly. Enforce least-privilege user roles. Enable two-factor authentication for admin accounts. Apply plugin updates immediately.'),
('11111111-1111-1111-1111-000000000006', 'WordPress', 'CSRF in Admin Settings Panel', 'CVE-2023-6553', 2, 3, 0.70, 'Low', 'Implement nonce verification on all admin form submissions using wp_nonce_field(). Validate HTTP Referer headers.'),
-- Joomla
('22222222-2222-2222-2222-000000000001', 'Joomla', 'Remote Code Execution via Deserialisation', 'CVE-2023-23752', 5, 5, 0.20, 'Critical', 'Apply Joomla 4.2.8 / 5.0.3 security patches immediately. Disable public access to /api/ endpoints. Implement Web Application Firewall with deserialization rules.'),
('22222222-2222-2222-2222-000000000002', 'Joomla', 'Improper Access Control – Web Services API', 'CVE-2023-23752', 4, 5, 0.30, 'Critical', 'Restrict public API access using Joomla access levels. Require authentication tokens for all API calls. Monitor /api/index.php access logs.'),
('22222222-2222-2222-2222-000000000003', 'Joomla', 'Cross-Site Request Forgery (CSRF) in User Actions', 'CVE-2024-21726', 3, 4, 0.50, 'High', 'Upgrade to Joomla 5.0.2+. Validate form tokens on all state-changing requests. Implement SameSite=Strict cookie attribute.'),
('22222222-2222-2222-2222-000000000004', 'Joomla', 'Reflected XSS in Search Component', 'CVE-2023-40626', 3, 3, 0.60, 'Moderate', 'Encode all user-supplied output using htmlspecialchars(). Add X-XSS-Protection and Content-Security-Policy headers. Update com_finder to latest version.'),
('22222222-2222-2222-2222-000000000005', 'Joomla', 'Directory Traversal in File Manager', 'CVE-2024-21723', 2, 4, 0.50, 'High', 'Disable file manager for non-super-admin users. Validate all file paths using realpath(). Restrict server write permissions to /tmp and /uploads only.'),
('22222222-2222-2222-2222-000000000006', 'Joomla', 'Session Fixation in Authentication Flow', 'CVE-2024-21725', 2, 3, 0.70, 'Moderate', 'Regenerate session ID on authentication. Set secure, HttpOnly, and SameSite cookie flags. Enable HTTPS-only access.'),
-- Foundation
('33333333-3333-3333-3333-000000000001', 'Foundation', 'Prototype Pollution via jQuery Plugin Integration', 'CVE-2019-11358', 3, 4, 0.40, 'High', 'Upgrade jQuery to 3.5.0+. Replace vulnerable $.extend() calls with structured cloning. Use npm audit to identify and patch prototype pollution sinks.'),
('33333333-3333-3333-3333-000000000002', 'Foundation', 'Cross-Site Scripting (DOM-based) via Tooltip Component', 'CVE-2021-44228', 3, 3, 0.50, 'Moderate', 'Sanitize all dynamic content inserted into Foundation Tooltip/Dropdown components. Use DOMPurify library. Enforce strict Content Security Policy.'),
('33333333-3333-3333-3333-000000000003', 'Foundation', 'Insecure Dependency Chain – Outdated npm Packages', 'CVE-2023-44270', 4, 3, 0.50, 'High', 'Run npm audit fix regularly. Pin dependencies in package-lock.json. Integrate Snyk or Dependabot for automated vulnerability monitoring.'),
('33333333-3333-3333-3333-000000000004', 'Foundation', 'Clickjacking via Missing X-Frame-Options', 'CWE-1021', 2, 2, 0.80, 'Low', 'Add X-Frame-Options: DENY header on all pages. Use frame-ancestors CSP directive. Review third-party embed requirements.'),
('33333333-3333-3333-3333-000000000005', 'Foundation', 'Sensitive Data Exposure via Verbose Error Messages', 'CWE-209', 2, 3, 0.60, 'Moderate', 'Configure production error pages to return generic messages. Log detailed errors server-side only. Disable debug mode in production builds.'),
('33333333-3333-3333-3333-000000000006', 'Foundation', 'Broken Authentication via Weak Session Tokens', 'CWE-330', 3, 4, 0.40, 'High', 'Use cryptographically secure random token generators (crypto.randomBytes). Implement session expiration and idle timeouts. Enforce HTTPS for session cookie transmission.')
ON CONFLICT (id) DO NOTHING;

-- ─── Helpful view: enriched vulnerabilities with computed risk ─
CREATE OR REPLACE VIEW public.vulnerability_matrix AS
SELECT
  id,
  platform,
  vulnerability,
  cve,
  likelihood,
  impact,
  control_effectiveness,
  severity,
  mitigation,
  (likelihood * impact) AS risk_score,
  ROUND(CAST((likelihood * impact) AS NUMERIC) / control_effectiveness, 2) AS adjusted_risk,
  created_at
FROM public.vulnerabilities
ORDER BY ROUND(CAST((likelihood * impact) AS NUMERIC) / control_effectiveness, 2) DESC;

COMMENT ON TABLE public.vulnerabilities IS 'WASR Dashboard — Vulnerability Assessment Matrix for WordPress, Joomla, and Foundation';
COMMENT ON COLUMN public.vulnerabilities.likelihood IS 'CVSS Likelihood score: 1 (Very Low) to 5 (Very High)';
COMMENT ON COLUMN public.vulnerabilities.impact IS 'CVSS Impact score: 1 (Very Low) to 5 (Very High)';
COMMENT ON COLUMN public.vulnerabilities.control_effectiveness IS 'Control Effectiveness: 0.1 (very poor controls) to 1.0 (fully effective controls)';

-- ─── Create default admin user ─────────────────────────────────
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
  new_user_id uuid := gen_random_uuid();
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'admin@user.com') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, 
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', new_user_id, 'authenticated', 'authenticated', 'admin@user.com', 
      crypt('admin123', gen_salt('bf')), now(), 
      '{"provider": "email", "providers": ["email"]}', '{}', now(), now(),
      '', '', '', ''
    );

    INSERT INTO auth.identities (
      id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
    ) VALUES (
      gen_random_uuid(), new_user_id::text, new_user_id, format('{"sub": "%s", "email": "admin@user.com"}', new_user_id)::jsonb, 'email', now(), now(), now()
    );
  END IF;
END $$;
