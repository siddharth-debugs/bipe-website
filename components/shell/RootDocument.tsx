import type { Metadata, Viewport } from "next";
import { Geist, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "@/app/globals.css";

import { LangProvider } from "@/lib/lang";
import { ConditionalChrome } from "@/components/shell/ConditionalChrome";
import { ROUTES, SITE_URL } from "@/lib/routes";
import { DATA } from "@/lib/data";
// Every analytics tracker — Vercel Analytics, GA4, Clarity, the Meta
// Pixel, the fbclid capture and the outbound-click tracker — now mounts
// through this one component, which renders nothing on /admin. They used
// to sit loose at the bottom of the <body> and ran on the dashboard too.
// See components/shell/PublicTelemetry.tsx.
import { PublicTelemetry } from "@/components/shell/PublicTelemetry";
import { getContact, getBranchesMapped } from "@/lib/content";
import { aggregateRatingSchema } from "@/lib/reviews";
import type { Branch } from "@/lib/data";
import type { PublicContact } from "@/lib/content";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans-next", display: "swap" });
const instrumentSerif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif-next", display: "swap" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono-next", display: "swap" });

/**
 * Site-wide JSON-LD — Organization + WebSite + per-branch Course schemas.
 * Rendered as plain <script> tags in the SSR <head> so non-JS crawlers
 * (Perplexity, ChatGPT-Bot, Anthropic ClaudeBot, Googlebot's first pass)
 * see the structured data without needing client hydration.
 */
/**
 * Build the site-wide JSON-LD payload from live data.
 *
 * Was a module-init constant pinned to DATA.branches and DATA.contact —
 * meaning admin edits to either silently never reached the schema.org
 * payload search engines consume. Lifted into a function called from
 * the async RootLayout so the same getContact() / getBranchesMapped()
 * helpers that power the rest of the site keep the JSON-LD honest.
 *
 * Falls back to DATA.* via the helpers' own resilience contracts.
 */
function buildOrgJsonLd(branches: Branch[], contact: PublicContact): Record<string, unknown> {
  const social = [
    contact.facebook_url, contact.instagram_url, contact.youtube_url,
    contact.x_url, contact.linkedin_url,
  ].filter(Boolean);
  // Fall back to DATA.social if no live social URLs come down at all
  // (e.g. backend bundle empty).
  const sameAs = social.length > 0 ? social : DATA.social.map((s) => s.url);

  return {
  "@context": "https://schema.org",
  "@graph": [
    {
      // Multi-typed: CollegeOrUniversity (entity class) + LocalBusiness
      // (for local-pack / Maps eligibility) + EducationalOrganization
      // (for academic-property eligibility). May 2026 keyword research
      // showed Google sometimes confused BIPE with "government
      // polytechnic Varanasi" — adding LocalBusiness + explicit
      // "private" framing in description should resolve the mix-up.
      "@type": ["CollegeOrUniversity", "LocalBusiness", "EducationalOrganization"],
      "@id": `${SITE_URL}#org`,
      name: "Banaras Institute of Polytechnic & Engineering",
      alternateName: ["BIPE", "BIPE Varanasi", "Banaras Institute of Polytechnic and Engineering"],
      // Site-wide entity blurb — the sentence search engines and AI
      // assistants quote back when someone asks what BIPE offers. Keep it
      // to the four branches the site publishes; `branches` is already the
      // public list (see lib/content.ts → getBranchesMapped).
      description:
        "Private, AICTE-approved polytechnic college in Varanasi (Uttar Pradesh, India). " +
        "BTEUP-affiliated diploma engineering in four branches: Civil, " +
        "Computer Science & Engineering, Electrical, and Mechanical (Production). " +
        "JEECUP institute code 4455. " +
        "Founded 2010 by the Purwanchal Educational Trust; AFRC-approved tuition ₹30,150 / academic year. " +
        "Not a government institution — privately funded, publicly accountable through AICTE / BTEUP / AISHE.",
      url: SITE_URL,
      // ImageObject (not bare URL) for logo — Google's Knowledge Panel
      // documentation specifies the ImageObject form when you want the
      // panel to display the logo at a known size. A real square PNG
      // (scripts/make-icons.mjs), so the declared 512×512 is true; the
      // shield SVG is 2162×2497. Keep in step with the blog Article
      // publisher logo (same #org entity).
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon-512.png`,
        width: 512,
        height: 512,
      },
      // image (vs logo) — Knowledge Panel chooses these for the
      // "see outside" / building photo on entity cards (the same slot
      // where BITE's Babatpur campus exterior shows on its SERP).
      // Hero campus photo is the right cover image for BIPE's
      // institutional entity, not the logo mark.
      image: {
        "@type": "ImageObject",
        url: `${SITE_URL}/hero-campus.jpg`,
        width: 1600,
        height: 900,
      },
      foundingDate: "2010",
      founder: {
        "@type": "Organization",
        name: "Purwanchal Educational Trust",
      },
      slogan: "Engineering education that changes lives — since 2010.",
      keywords: [
        "polytechnic college in Varanasi",
        "AICTE-approved polytechnic",
        "diploma engineering Varanasi",
        "BTEUP affiliated polytechnic",
        "private polytechnic Phoolpur",
        "JEECUP 4455",
      ].join(", "),
      areaServed: { "@type": "AdministrativeArea", name: "Eastern Uttar Pradesh" },
      address: {
        "@type": "PostalAddress",
        streetAddress: "Gajokhar, Phoolpur",
        addressLocality: "Varanasi",
        postalCode: "221206",
        addressRegion: "Uttar Pradesh",
        addressCountry: "IN",
      },
      // Geo coordinates — precise Phoolpur campus pin captured by the
      // chairman 25 May 2026 (refined from the earlier approximate
      // 25.53203, 82.84361). Sub-metre precision improves the local-
      // pack match radius for "polytechnic near me" geo queries.
      geo: {
        "@type": "GeoCoordinates",
        latitude: 25.53216622968947,
        longitude: 82.84376279985777,
      },
      hasMap: "https://www.google.com/maps/search/?api=1&query=BIPE+Phoolpur+Varanasi",
      // 29 May 2026 — schema.org telephone PINNED to DATA.contact.phone.
      // The backend admin record at api.bipevns.org was still serving
      // the retired 9198646464 on Google's Knowledge Graph payload,
      // which would have kept the wrong number in search results until
      // the next admin edit. Same backend-override fix as the Footer
      // CTA + Recruiters / News / WhyBipe upstream — re-wire to the
      // `contact.phone || DATA.contact.phone` fallback once the admin
      // record is brought in line.
      telephone: DATA.contact.phone,
      email: contact.email || DATA.contact.email,
      // contactPoint — explicit admissions desk entry. Google's
      // Knowledge Panel parses ContactPoint arrays more cleanly than
      // bare telephone/email at root level (which it does still
      // accept, kept above for backward compatibility). The
      // contactType + areaServed combo signals "admissions desk for
      // applicants in this region", which surfaces in the panel's
      // contact-action chips when present. Added 29 May 2026 along
      // with the GBP setup work (see BIPE_GBP_SETUP.md).
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: DATA.contact.phone,
          contactType: "Admissions",
          email: contact.email || DATA.contact.email,
          areaServed: ["IN-UP", "IN-BR"],
          availableLanguage: ["en", "hi"],
        },
      ],
      // LocalBusiness fields — office hours for admissions / front desk.
      // Mon-Sat 9am-5pm is the institute's regular office cadence.
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          opens: "09:00",
          closes: "17:00",
        },
      ],
      // Tuition fee as the LocalBusiness priceRange anchor (academic
      // fee, not a transactional purchase). Helps the local pack
      // surface "polytechnic fees" SERP context.
      priceRange: "INR 30,150 / academic year (AFRC-approved tuition)",
      // NOTE (Aug 2026 audit): `numberOfStudents` removed. It is valid
      // schema.org on EducationalOrganization, but this node is also
      // typed LocalBusiness/Organization, and validators (Semrush,
      // Google-profile checks) reject it on those profiles — flagging
      // every page. The enrolment/alumni/placement stats remain fully
      // visible to Google + AI crawlers via page content, /about,
      // /placements, and llms.txt, so the entity facts are not lost.
      // hasCredential — credentials the institution itself holds
      // (different from `accreditedBy` above, which lists the boards
      // doing the accrediting). Both are valid schema.org properties
      // and Google's Knowledge Graph reads them as complementary
      // signals for the YMYL education vertical. Three credentials
      // surfaced here map to the three statutory recognitions BIPE
      // publishes via Annexure-18 mandatory disclosure.
      hasCredential: [
        {
          "@type": "EducationalOccupationalCredential",
          credentialCategory: "AICTE Approval",
          recognizedBy: {
            "@type": "Organization",
            name: "All India Council for Technical Education (AICTE)",
            url: "https://www.aicte.gov.in/",
          },
        },
        {
          "@type": "EducationalOccupationalCredential",
          credentialCategory: "BTEUP Affiliation · JEECUP Code 4455",
          recognizedBy: {
            "@type": "EducationalOrganization",
            name: "Board of Technical Education, Uttar Pradesh (BTE UP)",
            url: "https://bteup.ac.in/",
          },
        },
        {
          "@type": "EducationalOccupationalCredential",
          credentialCategory: "AISHE Registration",
          recognizedBy: {
            "@type": "Organization",
            name: "All India Survey on Higher Education · Ministry of Education",
            url: "https://aishe.gov.in/",
          },
        },
      ],
      // NOTE (Aug 2026 audit): org-level `dateModified` removed — it is
      // a CreativeWork property, invalid on Organization, and every page
      // was flagged for it. The WebSite node below keeps its (valid)
      // dateModified for the freshness signal.
      // AggregateRating — the gold-star rich-result that lifts SERP
      // CTR by 30-50% on its own (more than any title rewrite). Reads
      // from lib/reviews.json via lib/reviews.ts. Renders null when
      // reviewCount = 0, so the schema simply omits AggregateRating
      // until the file is populated (manually or via the GitHub
      // Action calling Google Places API).
      ...(aggregateRatingSchema()
        ? { aggregateRating: aggregateRatingSchema() }
        : {}),
      identifier: [
        // Every PropertyValue carries an explicit `name` (human-readable
        // label) alongside `propertyID` — schema.org's recommended complete
        // form. Without `name`, strict validators (Semrush, some Google
        // checks) mark the PropertyValue "invalid", which was inflating the
        // site-wide identifier rows into ~609 flagged items (Aug 2026 audit).
        { "@type": "PropertyValue", name: "AICTE Permanent ID", propertyID: "AICTE Permanent ID", value: contact.aicte_id || DATA.contact.aicte },
        { "@type": "PropertyValue", name: "JEECUP Code", propertyID: "JEECUP Code", value: contact.jeecup_code || DATA.contact.jeecup },
        { "@type": "PropertyValue", name: "BTEUP Affiliation", propertyID: "BTEUP", value: "Affiliated · 4455" },
        { "@type": "PropertyValue", name: "AISHE Registration", propertyID: "AISHE", value: "Registered" },
        // Wikidata Q-number — explicit propertyID "Wikidata" is the
        // strongest entity-link signal for Google's Knowledge Graph,
        // AI assistants, and entity-link resolvers. The Wikidata URL
        // is also in `sameAs` via DATA.social, but this PropertyValue
        // is preferred for entity binding. Added May 2026.
        {
          "@type": "PropertyValue",
          name: "Wikidata",
          propertyID: "Wikidata",
          value: "Q139892164",
          url: "https://www.wikidata.org/wiki/Q139892164",
        },
        // Google Knowledge Graph identifier (Machine ID / MID) — the
        // single most powerful identifier for the right-side Knowledge
        // Panel. This MID came from the verified BIPE Google Business
        // Profile (FFID in the Maps URL captured 29 May 2026); it was
        // then mirrored into Wikidata Q139892164 via the P2671 property
        // so all three sources (Wikidata, schema, GBP) now reference
        // the same entity ID. With this triple-binding in place, Google
        // can resolve the BIPE entity with full confidence and start
        // building the Knowledge Panel on brand SERPs. The Google
        // search URL is the canonical way to dereference an MID.
        {
          "@type": "PropertyValue",
          name: "Google Knowledge Graph ID",
          propertyID: "Google Knowledge Graph ID",
          // 29 Nov 2026 — `value` used to be the bare MID "/g/11b7y7yyyn".
          // Googlebot read that slash-prefixed string as a relative path and
          // crawled https://bipe.ac.in/g/11b7y7yyyn → 404 (Search Console
          // Pages report, last crawled 12 Nov; it was the only self-inflicted
          // entry among the site's 404s). The MID now appears only inside the
          // dereferenceable URL, which is what Google's entity reconciliation
          // reads anyway (the kgmid= parameter). Same binding, no phantom URL.
          value: "https://www.google.com/search?kgmid=/g/11b7y7yyyn",
          url: "https://www.google.com/search?kgmid=/g/11b7y7yyyn",
        },
      ],
      // NOTE (Aug 2026 audit): the former `accreditedBy` array removed —
      // it is not a schema.org property (it validated as invalid on
      // every page). The same BTE UP + AICTE accreditation facts are
      // already expressed through the valid `hasCredential` →
      // `recognizedBy` chain above, so no signal is lost.
      department: branches.map((b) => ({
        "@type": "EducationalOrganization",
        name: `Department of ${b.name}`,
        identifier: b.code,
      })),
      sameAs,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}#website`,
      url: SITE_URL,
      name: "BIPE",
      alternateName: "Banaras Institute of Polytechnic & Engineering",
      inLanguage: ["en-IN"],
      publisher: { "@id": `${SITE_URL}#org` },
      dateModified: new Date().toISOString().slice(0, 10),
      // SearchAction enables Google's "sitelinks searchbox" rich
      // result under branded SERP entries — the search field that
      // appears below a site's main listing for "site:domain.com"
      // and major brand queries. Backed by the real /search route
      // (app/search/page.tsx + SearchClient.tsx) — without that,
      // declaring SearchAction would be hreflang-lying.
      // Added 2026-05-20 alongside the /search page.
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    // offers + hasCourseInstance are REQUIRED by Google's Course-info
    // spec — without both, every Course node validates as "invalid"
    // (the bulk of Semrush's 609 flagged items, Aug 2026 audit: 5
    // nodes × ~100 pages). Mirrors the fuller per-branch pattern in
    // app/courses/[branch]/page.tsx.
    ...branches.map((b) => ({
      "@type": "Course",
      "@id": `${SITE_URL}/courses#${b.slug}`,
      name: `Diploma in ${b.name}`,
      description: b.desc,
      courseCode: b.code,
      provider: { "@id": `${SITE_URL}#org` },
      educationalCredentialAwarded: "Diploma in Engineering (3-year, BTEUP)",
      educationalLevel: "Diploma",
      inLanguage: ["en-IN"],
      offers: {
        "@type": "Offer",
        category: "Tuition",
        price: b.fee.replace(/,/g, ""),
        priceCurrency: "INR",
        // 3 Sep 2026 — session 2026-27 admission is closed (JEECUP 2026
        // counselling ended, classes began 1 August), so the tuition offer
        // is not open. OutOfStock rather than SoldOut: the cycle closed,
        // which is not the claim that every seat filled. Flip back to
        // InStock when the 2027-28 intake opens.
        availability: "https://schema.org/OutOfStock",
        url: `${SITE_URL}/courses/${b.slug}`,
      },
      hasCourseInstance: [
        {
          "@type": "CourseInstance",
          courseMode: "Onsite",
          location: {
            "@type": "Place",
            name: "BIPE Phoolpur Campus, Varanasi",
            address: {
              "@type": "PostalAddress",
              streetAddress: "Gajokhar, Phoolpur",
              addressLocality: "Varanasi",
              addressRegion: "Uttar Pradesh",
              postalCode: "221206",
              addressCountry: "IN",
            },
          },
          courseSchedule: {
            "@type": "Schedule",
            duration: "P3Y",
            repeatFrequency: "Yearly",
            repeatCount: 3,
          },
        },
      ],
    })),
  ],
  };
}

const OG_IMAGE = {
  url: `${SITE_URL}/og-default.png`,
  width: 1200,
  height: 630,
  alt: ROUTES.home.title,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: ROUTES.home.title,
    template: "%s",
  },
  description: ROUTES.home.description,
  alternates: {
    canonical: "/",
    languages: { "en-IN": "/" },
  },
  robots: { index: true, follow: true },
  // Backup ownership verification for the bipe.ac.in Domain property.
  // That property is verified by DNS TXT in Vercel's DNS panel; this
  // <meta> is a second, code-side path so we don't lose GSC access if
  // the TXT record gets edited by mistake.
  //
  // 2026-09-06 — was the bipevns.org token (OZV4dGpm…), pointing at the
  // https://www.bipevns.org/ URL-prefix property. That host now 308s to
  // bipe.ac.in, so Google can no longer read its HTML and the tag had
  // stopped verifying anything. bipevns.org itself stays verified via
  // its three DNS TXT records at Wix — do not remove those.
  //
  // facebook-domain-verification: verifies the domain in Meta Business
  // Manager — the prerequisite for configuring the Meta Pixel / ads /
  // catalog against it. Emitted via verification.other as
  // <meta name="facebook-domain-verification" content="…">; an array
  // emits one tag per token, which is how both domains stay verified.
  //
  //   vqexpc… (Sep 2026) — bipe.ac.in, the canonical domain.
  //   ssks90… (Jun 2026) — bipevns.org. Meta can no longer re-check it
  //     (the domain 301s away, so its HTML is unreachable), but the tag
  //     costs nothing and removing it early would drop the old domain's
  //     verification before the new one is confirmed. Drop it once
  //     bipe.ac.in shows Verified in Business Settings.
  verification: {
    google: "6kLRIW93R57H8plgXE89uhsXyry7uFCtqTEj8SVVVQ4",
    other: {
      // msvalidate.01 (29 Nov 2026): verifies bipe.ac.in in Bing Webmaster
      // Tools. The new domain was never added there after the 6 Sep move —
      // Bing's account held only bipevns.org and bitevns.ac.in, so there was
      // no Bing/DuckDuckGo/ChatGPT-Search view of the live site at all. Bing
      // has no Site Move tool any more; the 301s do that job, this tag just
      // lets us see it. Keep it after verification or the property lapses.
      "msvalidate.01": "9BC861865DB489F71F72839BE32519A5",
      "facebook-domain-verification": [
        "vqexpc0p3rypws1kc89ryreec3rydg",
        "ssks90718djt8yzmo4m5lt085ohv7l",
      ],
    },
  },
  openGraph: {
    title: ROUTES.home.title,
    description: ROUTES.home.description,
    url: SITE_URL,
    siteName: "BIPE",
    type: "website",
    locale: "en_IN",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: ROUTES.home.title,
    description: ROUTES.home.description,
    images: [OG_IMAGE.url],
  },
  // Square icons cut from the shield logo by scripts/make-icons.mjs (Dec
  // 2026). Google shows a favicon beside search results only if it is
  // square; these pointed at bipe-logo.svg (2162×2497) and results showed
  // a generic globe. The visible header/footer logo still uses the SVG.
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#283e7a",
};

/**
 * The site's entire HTML document — <html> through </html>, fonts, metadata,
 * JSON-LD, providers and telemetry.
 *
 * This lives outside app/ because there are now TWO root layouts, one per
 * top-level route group, and they must not drift apart. app/(site)/layout.tsx
 * and app/(blog)/layout.tsx are both a handful of lines that render this.
 *
 * Why two root layouts at all: <html lang> can only be set by a root layout,
 * and the Hindi blog posts need theirs to say hi-IN. The only way for a
 * layout to know which post it is rendering is to read the request path from
 * a header — and reading a header opts every route beneath that layout into
 * per-request rendering. With one shared root layout that meant the whole
 * site: 105 of 111 route patterns rendered fresh for every visitor, none of
 * them cacheable at the edge (Sep 2026 performance audit, finding F6).
 *
 * Splitting the groups confines that cost to the blog, which is the only
 * part that needs it. Everything else is prerendered.
 *
 * `lang` is the one thing the two callers differ on, so it is the one thing
 * this takes as a prop.
 */
export default async function RootDocument({
  children,
  lang,
}: {
  children: React.ReactNode;
  lang: string;
}) {
  // Server-fetch live contact + branches once per request. Both feed
  // the JSON-LD payload (kept honest with admin edits) and the live
  // contact info is also threaded through ConditionalChrome → Footer.
  // Falls back to DATA.* are inside each helper.
  const [liveContact, liveBranches] = await Promise.all([
    getContact(),
    getBranchesMapped(),
  ]);
  const footerContact = {
    phone: liveContact.phone,
    email: liveContact.email,
    // Placement inbox isn't editable from the admin Contact singleton
    // yet — pull from the typed DATA.contact constant. Will move to
    // the singleton when the backend adds an emailPlacement column.
    emailPlacement: DATA.contact.emailPlacement,
    whatsapp: liveContact.whatsapp_url,
    address: liveContact.address,
    jeecup: liveContact.jeecup_code,
    aicte: liveContact.aicte_id,
  };
  const orgJsonLd = buildOrgJsonLd(liveBranches, liveContact);

  return (
    <html lang={lang}>
      {/*
        eslint-disable-next-line @next/next/no-head-element --
        The rule points at `next/head`, which is a Pages Router API and does
        not exist in the App Router. A raw <head> is the correct and only way
        to do this in an App Router root layout, and this IS one — it was
        app/layout.tsx until the route-group split moved the shared document
        here so two root layouts could share it. The rule recognises the file
        path, not the role, so moving the file is what made it fire; the
        markup did not change.
      */}
      <head>
        {/*
          Preconnect hints (Phase 2 SEO audit May 2026 — BIPE had 0
          preconnects vs BITE's 4). Tells the browser to begin DNS
          resolution + TCP/TLS handshake to these third-party origins
          early, so when the actual requests fire later (Cloudinary
          images, Vercel analytics beacons), the handshake is already
          done.

          Cloudinary is the highest-value preconnect — every above-the-
          fold image on Home, /about, /campus, /placements comes from
          res.cloudinary.com, and shaving the handshake off the
          critical path materially helps LCP.

          crossOrigin="anonymous" is correct for Cloudinary (it serves
          assets without credentials and CORS-enabled). Vercel's
          beacons set their own CORS so we don't need crossOrigin there.
        */}
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <link rel="preconnect" href="https://va.vercel-scripts.com" />
        <link rel="preconnect" href="https://vitals.vercel-insights.com" />

        {/* Meta (Facebook) App association — fb:app_id ties bipevns.org to the
            "BIPE Website Integration" app (972609782147968) for Sharing-
            Debugger validation + App-level domain insights. Must be emitted as
            property= (not name=), which the Next.js Metadata API can't do, so
            it's a raw <head> tag here. Added Jun 2026. */}
        <meta property="fb:app_id" content="972609782147968" />

        <script
          type="application/ld+json"
          // dangerouslySetInnerHTML is intentional — schema built from typed sources, no user input.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body className={`${geist.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}>
        {/*
          Browser auto-translate crash guard — MUST run before hydration,
          so it's the first inline script in <body>.

          Google/Safari Translate wraps text nodes in <font> elements.
          When React then unmounts during a client-side <Link> navigation,
          it calls removeChild on a text node the translator has relocated,
          throwing "NotFoundError: Failed to execute 'removeChild' on
          'Node'" and crashing the whole SPA — the page freezes and a
          reload just re-triggers it. BIPE's audience auto-translates to
          Hindi, so this hit real visitors: Clarity recorded repeated
          removeChild errors on /bteup-result-check where users clicked
          branch links and got stuck.

          Fix (the standard one for the React + Translate issue): make
          removeChild / insertBefore no-op gracefully when the node's
          parent has already changed. That's ONLY the crash case — every
          normal React DOM op (parent matches) runs unchanged. We do NOT
          disable translation, since serving the Hindi audience is the
          whole point.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){if(typeof Node!=="function"||!Node.prototype)return;var r=Node.prototype.removeChild;Node.prototype.removeChild=function(c){if(c&&c.parentNode!==this){return c;}return r.apply(this,arguments);};var i=Node.prototype.insertBefore;Node.prototype.insertBefore=function(n,e){if(e&&e.parentNode!==this){return n;}return i.apply(this,arguments);};})();',
          }}
        />
        {/*
          Skip-to-content a11y link — visually hidden until keyboard-
          focused, then jumps the user past Nav directly to <main>.
          WCAG 2.1 AA Success Criterion 2.4.1 (Bypass Blocks). The
          public catchment/comparison/policy surface is now ~10
          pages deep; keyboard + screen-reader users need this.
        */}
        <a href="#main-content" className="skip-link">
          {lang.startsWith("hi") ? "मुख्य सामग्री पर जाएँ" : "Skip to main content"}
        </a>
        {/* The page's own language (the root layout's `lang`), so the nav
            labels and the EN/हिं switch follow the page — see lib/lang.tsx. */}
        <LangProvider lang={lang.toLowerCase().startsWith("hi") ? "hi" : "en"}>
          <ConditionalChrome contact={footerContact}>{children}</ConditionalChrome>
          {/*
            Every analytics tracker, in one component that renders nothing
            on /admin. See components/shell/PublicTelemetry.tsx — it stays
            inside LangProvider because ClaritySessionTags tags the session
            with the language of the page being read.
          */}
          <PublicTelemetry />
        </LangProvider>
      </body>
    </html>
  );
}
