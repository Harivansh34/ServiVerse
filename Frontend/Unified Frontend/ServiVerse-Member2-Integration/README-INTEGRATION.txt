SERVIVERSE - MEMBER 2 PUBLIC PAGE INTEGRATION

This package adds Member 2's public Home, About and Contact pages while preserving the existing customer/provider/admin application routes.

COPY/REPLACE THESE FILES inside Frontend/Unified Frontend:
- src/App.jsx (replace)
- src/main.jsx (replace)
- src/pages/AuthPages.jsx (replace)
- src/pages/SearchServices.jsx (replace; reads homepage search term from URL)

ADD THESE FILES:
- src/components/PublicNavbar.jsx
- src/components/PublicFooter.jsx
- src/pages/PublicHomePage.jsx
- src/pages/AboutPage.jsx
- src/pages/ContactPage.jsx
- src/public-styles/member2-public.css

IMPORTANT:
1. Keep existing Member 2, Member 3 and Member 4 original folders unchanged.
2. Keep public/serviverse-logo.svg as the wide logo used by the website.
3. Homepage search routes to /search?search=... and includes the entered location as a query parameter. Existing SearchServices currently filters services by name/description/category only; provider-location filtering is not implemented in the existing search page/backend contract.
4. Member 2's sample provider card and sample prices have been replaced with neutral directory/service prompts so fake information is not shown as real.
5. Contact page validates fields but explicitly does not send messages because no contact submission API is present.
6. Public /services and /providers links currently point to existing protected customer pages. A logged-out visitor will be asked to sign in before accessing them.
7. Do not copy node_modules or dist from Member 2.

After copying, run npm run build from Unified Frontend to check compilation, then test /, /about, /contact, /login, /register and all three role dashboards.
