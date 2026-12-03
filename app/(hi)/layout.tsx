import RootDocument from "@/components/shell/RootDocument";

export { metadata, viewport } from "@/components/shell/RootDocument";

/**
 * Root layout for the Hindi pages under /hi (Dec 2026).
 *
 * A Hindi page has to be served inside `<html lang="hi-IN">` to match its
 * own hi-IN hreflang, and `<html lang>` can only be set by a root layout —
 * the same reason app/(blog) has one. Unlike the blog's, this layout never
 * reads the request: everything under it is Hindi, so the language is
 * fixed and every page here prerenders, like app/(site).
 *
 * Moving between this group and app/(site) is a full page load (different
 * root layouts). That only happens on the EN/हिं switch and on menu links
 * to pages that have no Hindi version yet, so it is an acceptable cost.
 */
export default function HindiLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument lang="hi-IN">{children}</RootDocument>;
}
