import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import {
  NEWS_POSTS,
  getPost,
  loadPosts,
  localizePost,
  type LocalizedPost,
} from "../data/news";
import { localeLink, useLocale, type Locale } from "../i18n";
import { validIsoDate } from "../lib/format";
import { NewsArticle } from "../components/NewsArticle";

const normalizeSlug = (slug: string): string =>
  slug.trim().toLowerCase().replace(/\/+$/, "");

function staticPosts(locale: Locale): LocalizedPost[] {
  return NEWS_POSTS.map((p) => localizePost(p, locale));
}

function staticPost(
  locale: Locale,
  slug: string | undefined,
): LocalizedPost | undefined {
  const base = getPost(slug);
  return base ? localizePost(base, locale) : undefined;
}

interface DetailState {
  key: string;
  post: LocalizedPost | undefined;
  related: LocalizedPost[];
  loading: boolean;
  failed: boolean;
}

function resolveInitial(
  key: string,
  locale: Locale,
  slug: string | undefined,
): DetailState {
  const post = staticPost(locale, slug);
  const related = staticPosts(locale)
    .filter((p) => p.slug !== post?.slug)
    .slice(0, 3);
  return { key, post, related, loading: !post && Boolean(slug), failed: false };
}

export function NewsDetailPage(): React.JSX.Element {
  const { t } = useTranslation(["news", "seo", "common"]);
  const locale = useLocale();
  const { slug } = useParams<{ slug: string }>();
  const cacheKey = `${locale}|${slug ?? ""}`;
  const [attempt, setAttempt] = useState(0);
  // Statis dulu (SEO/prerender utuh), upgrade ke CMS bila reachable.
  const [state, setState] = useState(() => resolveInitial(cacheKey, locale, slug));
  const current = state.key === cacheKey ? state : resolveInitial(cacheKey, locale, slug);

  useEffect(() => {
    const key = cacheKey;
    const fallbackList = staticPosts(locale);
    const fallbackPost = staticPost(locale, slug);
    if (!slug) {
      setState({ key, post: undefined, related: [], loading: false, failed: false });
      return;
    }
    let on = true;
    setState({
      key,
      post: fallbackPost,
      related: fallbackList
        .filter((p) => p.slug !== fallbackPost?.slug)
        .slice(0, 3),
      loading: !fallbackPost,
      failed: false,
    });
    loadPosts(locale, fallbackList).then((r) => {
      if (!on) return;
      let post = fallbackPost;
      let list = fallbackList;
      if (r.source === "cms") {
        list = r.items;
        const match = r.items.find(
          (p) => normalizeSlug(p.slug) === normalizeSlug(slug),
        );
        if (match) post = match;
      }
      const related = list
        .filter((p) => !post || p.slug !== post.slug)
        .slice(0, 3);
      setState({
        key,
        post,
        related,
        loading: false,
        failed: r.error && r.source !== "cms",
      });
    });
    return () => {
      on = false;
    };
  }, [cacheKey, locale, slug, attempt]);

  const prefix = locale === "id" ? "/id" : "";
  const post = current.post;

  useDocumentMeta({
    title: post
      ? `${post.title}${t("suffix")}`
      : current.loading
        ? t("news.title", { ns: "seo" })
        : t("article.notFoundTitle", { ns: "common" }),
    description:
      post?.description ??
      (current.loading
        ? t("news.description", { ns: "seo" })
        : t("article.notFoundText", { ns: "common" })),
    canonical: post ? `${prefix}/news/${post.slug}` : undefined,
    image: post?.cover,
    imageAlt: post?.coverAlt,
    type: post ? "article" : "website",
    noindex: !post,
    publishedTime: validIsoDate(post?.dateISO),
    modifiedTime: validIsoDate(post ? post.updatedAt || post.dateISO : undefined),
    author: post ? "Kagōunga" : undefined,
  });

  if (!post && current.loading) {
    return (
      <main id="top">
        <div
          aria-busy="true"
          aria-live="polite"
          className="mx-auto max-w-3xl px-5 py-24 text-center text-[15px] text-ink/70 md:px-8"
        >
          {t("data.loading", { ns: "common" })}
        </div>
      </main>
    );
  }

  if (!post) {
    return (
      <main id="top">
        <div className="mx-auto max-w-3xl px-5 py-16 md:px-8 md:py-24">
          {current.failed ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/15 bg-cream px-5 py-4 text-sm"
            >
              <p aria-live="polite" className="font-medium text-ink/80">
                {t("data.loadError", { ns: "common" })}
              </p>
              <button
                type="button"
                onClick={() => {
                  setAttempt((a) => a + 1);
                }}
                className="rounded-full border border-ink/15 px-5 py-2 text-sm font-bold hover:border-ink/40"
              >
                {t("data.retry", { ns: "common" })}
              </button>
            </div>
          ) : (
            <>
              <p aria-live="polite" className="text-lg font-bold">
                {t("article.notFoundTitle", { ns: "common" })}
              </p>
              <p className="mt-2 text-[15px] text-ink/70">
                {t("article.notFoundText", { ns: "common" })}
              </p>
            </>
          )}
          <Link
            to={localeLink("/news", locale)}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-ink/15 px-6 py-3 text-sm font-bold hover:border-ink/40"
          >
            {t("article.backToNews", { ns: "common" })}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main id="top">
      {current.failed && (
        <div className="mx-auto mt-6 max-w-3xl px-5 md:px-8">
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/15 bg-cream px-5 py-4 text-sm"
          >
            <p aria-live="polite" className="font-medium text-ink/80">
              {t("data.loadError", { ns: "common" })}
            </p>
            <button
              type="button"
              onClick={() => {
                setAttempt((a) => a + 1);
              }}
              className="rounded-full border border-ink/15 px-5 py-2 text-sm font-bold hover:border-ink/40"
            >
              {t("data.retry", { ns: "common" })}
            </button>
          </div>
        </div>
      )}
      <NewsArticle post={post} related={current.related} />
    </main>
  );
}
