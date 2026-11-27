// lume/core
import { merge } from "@lumeland/core/utils/object.ts";
// lume/plugins
import date, { type Options as DateOptions } from "@lumeland/plugin-date";
import lightningcss from "@lumeland/plugin-lightningcss";
import terser from "@lumeland/plugin-terser";
import prism, { type Options as PrismOptions } from "@lumeland/plugin-prism";
import basePath from "@lumeland/plugin-base-path";
import slugifyUrls from "@lumeland/plugin-slugify-urls";
import resolveUrls from "@lumeland/plugin-resolve-urls";
import metas from "@lumeland/plugin-metas";
import pagefind, { type Options as PagefindOptions } from "@lumeland/plugin-pagefind";
import sitemap from "@lumeland/plugin-sitemap";
import feed, { type Options as FeedOptions } from "@lumeland/plugin-feed";
import readingInfo from "@lumeland/plugin-reading-info";
import toc from "@lumeland/plugin-toc";
import markdownFootnotes from "@lumeland/plugin-markdown-footnotes";
import lumeCms from "@lumeland/plugin-cms";
import cms from "./cms.ts";
import googleFonts from "@lumeland/plugin-google-fonts";
// need to import:
// extractDate
// favicon
// image

// https://github.com/mdit-plugins/mdit-plugins
// docs https://mdit-plugins.github.io/alert.html
import { alert } from "@mdit/plugin-alert";

export interface Options {
  colors?: {
    hue?: number;
    complement?: number;
    analogous?: number;
    sathi?: number;
    satmid?: number;
    satlo?: number;
    xlight?: number;
    lighter?: number;
    lightness?: number;
    midrange?: number;
    lowmid?: number;
    darkness?: number;
    darker?: number;
  };

  date?: Partial<DateOptions>;
  favicon?: Partial<FaviconOptions>;
  feed?: Partial<FeedOptions>;

  fonts?: {
    display?: string;
    text?: string;
  };

  pagefind?: Partial<PagefindOptions>;
  prism?: Partial<PrismOptions>;
}

export const defaults: Options = {
  colors: {
    /*
      HSL hues
      In CSS, an `<angle>` is periodic, `<hue>` is normalized to the range
      [0deg, 360deg). It implicitly wraps around such that 480deg is the same
      as 120deg, -120deg is the same as 240deg, -1turn is the same as 1turn,
      and so on. Yet here we pass a number
      https://www.typescriptlang.org/docs/handbook/2/everyday-types.html
      1-359 for each of the 3 hue values, to get simple type inference
      https://www.typescriptlang.org/docs/handbook/type-inference.html
    */
    hue: 172,
    complement: 351,
    analogous: 38,

    // color mixing values
    sathi: 94, // 80-100
    satmid: 54, // 50-70
    satlo: 20, // 10-30
    xlight: 92, // 84-92
    lighter: 83, // 76-84
    lightness: 65, // 64-72
    midrange: 54, // 48-64
    lowmid: 36, // 28-36
    darkness: 20, // 16-24
    darker: 9, // 0-12
  },

  feed: {
    output: ["/feed.xml", "/feed.json"],
    query: "type=post",
    info: {
      title: "=metas.site",
      description: "=metas.description",
    },
    items: {
      title: "=title",
      image: "$ img attr(src)",
    },
  },

  fonts: {
    display: "https://fonts.google.com/share?selection.family=Bebas+Neue",
    text:
      "https://fonts.google.com/share?selection.family=Lexend:wght@100..900",
  },
};

/** Configure the site */
export default function (userOptions?: Options) {
  const options = merge(defaults, userOptions);

  return (site: Lume.Site) => {
    site.data("colorscheme", options.colors);

    // .use(extractDate())
    // .use(favicon(options.favicon))
    // .use(image())
    // .use(pagefind(options.pagefind)) no options?
    // .ignore("README.md")
    // .ignore("LICENSE.md")
    site
      .use(googleFonts({
        cssFile: "style.css",
        placeholder: "/* google-fonts */",
        fonts: options.fonts,
      }))
      .use(basePath())
      .use(toc())
      .use(prism(options.prism))
      .use(readingInfo())
      .use(date(options.date))
      .use(metas())
      .use(lumeCms({ cms }))
      .use(markdownFootnotes())
      .use(resolveUrls())
      .use(slugifyUrls())
      .use(
        pagefind({
          componentUI: {
            placeholder: "/** pagefind */",
          },
        }),
      )
      .use(terser())
      .use(lightningcss())
      .use(sitemap())
      .use(feed(options.feed))
      .add("fonts")
      .add([".css"])
      .add("js")
      .add("favicon.svg")
      .add("logo.svg")
      .add("uploads")
      .mergeKey("extra_head", "stringArray")
      .preprocess([".md"], (pages) => {
        for (const page of pages) {
          if (!page.data.title) {
            page.data.title = page.data.basename
              .replaceAll(/-(?!\d)/g, ` `) // remove hyphens unless followed by 0-9
              .replace(/\b\w/, (char) => char.toUpperCase()); // sentence case
          } // for title case use /\b\w/g

          page.data.excerpt ??= (page.data.content as string).split(/<!--\s*more\s*-->/i)[0];
        }
      });

    // Alert plugin
    site.hooks.addMarkdownItPlugin(alert);

    // Mastodon comment system
    site.remote("/js/comments.js", "npm:@oom/mastodon-comments@0.3.2/src/comments.js");

    // Remote files
    const files = ["_includes/**", "_data/**", "**/_data.yml", "js/**", "*.{md,js,vto,css,png}"];
    site.remote("/", import.meta.resolve("./src"), files);
  };
}

export const setup: Lume.Archetype = function* () {
  yield {
    url: import.meta.resolve("./src"),
    files: ["/_data.yml", "/404.md", "/favicon.png", "/posts/*.md", "/pages/*.md"],
  };

  yield {
    path: "/uploads/.gitkeep",
    content: "",
  };
};
