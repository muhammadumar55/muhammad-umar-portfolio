import Head from "next/head";
import { useEffect, useState, useRef } from "react";
import { published, configured } from "../lib/db";
import { base } from "../lib/origin";
import { lines } from "../lib/schema";
import { api } from "../lib/client";
import Privacy, { track } from "../components/Privacy";

export async function getServerSideProps({ params, res }) {
  const route = params?.route || [],
    [kind, slug] = route;
  if (
    route.length &&
    (route.length !== 2 || !["work", "services"].includes(kind))
  )
    return { notFound: true };
  const data = await published();
  const item = kind ? data[kind].find((x) => x.slug === slug) : null;
  if (kind && !item) return { notFound: true };
  res.setHeader("Cache-Control", "private, no-store");
  const ready = configured() && !!(process.env.SESSION_SECRET?.length >= 32);
  if (item) {
    data.reviews = [];
    data.hero = [];
    data.work = data.work.map(({ id, title, slug }) => ({ id, title, slug }));
    data.services = data.services.map(({ id, title, slug, related }) => ({
      related,
      id,
      title,
      slug,
    }));
  }
  return {
    props: {
      data,
      kind: kind || "",
      item,
      origin: base,
      ready,
      geo: !!process.env.GEOAPIFY_API_KEY,
      preview: process.env.VERCEL_ENV === "preview",
    },
  };
}
const first = (x) => lines(x.gallery)[0] || x.image;
const path = (k, x) => "/" + k + "/" + x.slug + "/";
function Meta({ data, kind, item, origin, preview }) {
  const s = data.settings[0],
    title = item ? item.seoTitle || item.title + " | " + s.title : s.seoTitle,
    description = item?.metaDescription || item?.description || s.description,
    url = origin + (item ? path(kind, item) : "/");
  const image = new URL(
    (item && first(item)) || s.image || "/assets/orbit.png",
    origin,
  ).href;
  const person = {
    "@type": "Person",
    "@id": origin + "/#person",
    name: s.title,
    jobTitle: s.role,
    url: origin + "/",
    sameAs: data.profiles
      .map((p) => p.url)
      .filter((v) => v.startsWith("https:")),
    knowsAbout: data.skills.map((x) => x.title),
  };
  const graph = [
    person,
    { "@type": "WebSite", name: s.title, url: origin + "/" },
    item
      ? {
          "@type": kind === "work" ? "CreativeWork" : "Service",
          name: item.title,
          url,
          description,
          image,
          [kind === "work" ? "creator" : "provider"]: { "@id": person["@id"] },
        }
      : { "@type": "ProfilePage", url, mainEntity: { "@id": person["@id"] } },
  ];
  if (item)
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [s.title, item.title].map((name, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: i ? url : origin + "/",
      })),
    });
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <link rel="icon" href={s.icon || "/favicon.svg"} />
      <meta
        name="robots"
        content={
          preview ? "noindex,nofollow" : "index,follow,max-image-preview:large"
        }
      />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": graph,
          }).replaceAll("<", "\\u003c"),
        }}
      />
    </Head>
  );
}
const marks = [
  '<svg viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.24c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.66-.3-5.46-1.33-5.46-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 016 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.48 5.92.43.38.81 1.11.81 2.24v3.3c0 .32.22.7.83.58A12 12 0 0012 0"/></svg>',
  '<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="3"/><text x="3" y="20" fill="#08090b" font-size="21" font-weight="bold">in</text></svg>',
];
const sources = [
  "L + F",
  "L + K",
  "L + U",
  "L",
  "L",
  "L",
  "L + F",
  "L + U",
  "L",
  "L + F",
  "L + F",
  "L + F",
  "L + F",
  "L + F",
  "L + F",
  "L + F",
  "L + F",
  "L + F",
  "L + F",
  "L",
  "L",
  "L + F",
  "L",
  "L",
  "L",
  "L + F",
  "L + U",
  "L + U",
  "L + U",
  "L + U",
  "L + U",
  "L + U",
  "L",
  "L + F",
  "L + F",
  "L + F",
  "L",
  "L + F",
  "L + U",
  "L",
  "U",
  "U",
  "U",
  "L + F",
  "L + F",
  "L + F",
  "L + F",
  "L + F",
  "L + F",
  "L + F",
  "L",
  "L + F",
  "L",
];
const external = { target: "_blank", rel: "noopener noreferrer" };
const networks = ["GitHub", "LinkedIn", "Fiverr", "Upwork", "Kwork"];
const platform = (n) =>
  networks.findIndex((v) => v.toLowerCase() === n?.toLowerCase());
function Brand({ name }) {
  const i = platform(name);
  return (
    <span className={"platform p" + i}>
      {marks[i] && (
        <span
          style={{ display: "contents" }}
          dangerouslySetInnerHTML={{ __html: marks[i] }}
        />
      )}
      {i === 4 ? (
        <>
          <b>K</b>WORK
        </>
      ) : i === 2 ? (
        <>
          fiverr<span>.</span>
        </>
      ) : (
        name
      )}
    </span>
  );
}
function Rail({
  id,
  items,
  render,
  expanded = false,
  speed,
  photos = false,
  onCols,
}) {
  const ref = useRef(),
    run = useRef(),
    touch = useRef(),
    [cols, setCols] = useState(photos ? 1 : 3);
  const moving = items.length > cols && !expanded;
  const key = items.map((x) => x.id || x).join("|");
  useEffect(() => {
    const root = ref.current;
    function resize() {
      const n = photos ? 1 : innerWidth < 700 ? 1 : innerWidth < 1000 ? 2 : 3;
      setCols(n);
      onCols?.(n);
      if (!moving) return;
      run.current?.cancel();
      const step = (root.clientWidth + 16) / n,
        length = step * items.length;
      const belt = root.firstElementChild;
      belt.style.setProperty("--card", step - 16 + "px");
      run.current = belt.animate(
        [
          { transform: "translateX(0)" },
          { transform: "translateX(-" + length + "px)" },
        ],
        {
          duration: (length * 1000) / speed,
          iterations: Infinity,
          easing: "linear",
        },
      );
      if (
        (root.matches(":hover") && matchMedia("(hover:hover)").matches) ||
        matchMedia("(prefers-reduced-motion:reduce)").matches
      )
        run.current.pause();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    resize();
    return () => {
      observer.disconnect();
      run.current?.cancel();
      run.current = null;
    };
  }, [moving, key, cols]);
  function move(i, absolute = false) {
    const a = run.current;
    if (!a) return;
    const duration = a.effect.getTiming().duration;
    a.currentTime =
      ((absolute ? 0 : a.currentTime) +
        duration +
        (i * duration) / items.length) %
      duration;
  }
  const controls = (
    <div
      hidden={!moving}
      className={id === "cards" ? "railControl" : "bar pager"}
      id={id === "grid" ? "workPager" : undefined}
    >
      {[-1, 1].map((i) => (
        <button
          key={i}
          className="btn"
          aria-label={
            (i < 0 ? "Previous " : "Next ") +
            (photos
              ? "screenshot"
              : id === "cards"
                ? "profile"
                : id === "grid"
                  ? "projects"
                  : "review")
          }
          onClick={() => move(i)}
        >
          {i < 0 ? "←" : "→"}
        </button>
      ))}
    </div>
  );
  const content = (
    <div
      id={id}
      ref={ref}
      className={(photos ? "photos " : "") + (moving ? "moving" : "")}
      onMouseEnter={() => run.current?.pause()}
      onMouseLeave={() => {
        if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
          run.current?.play();
      }}
      onTouchStart={(e) => (touch.current = e.touches[0])}
      onTouchEnd={(e) => {
        if (!touch.current) return;
        const t = e.changedTouches[0],
          dx = t.clientX - touch.current.clientX;
        if (
          Math.abs(dx) >
          Math.max(65, 2 * Math.abs(t.clientY - touch.current.clientY))
        )
          move(dx < 0 ? 1 : -1);
      }}
    >
      {moving ? (
        <div className="belt">
          {[...items, ...items.slice(0, cols)].map((x, i) =>
            render(x, {
              key: i,
              tabIndex: i >= items.length ? -1 : 0,
              "aria-hidden": i >= items.length || undefined,
              onFocus: (e) => {
                if (e.target.matches(":focus-visible")) move(i, true);
              },
            }),
          )}
        </div>
      ) : (
        items.map((x, i) => render(x, { key: i }))
      )}
    </div>
  );
  if (id === "grid")
    return (
      <>
        <div className="bar toolrow">
          <div id="results" role="status">
            {items.length
              ? items.length + " matching projects"
              : "No matches. Try another search or category."}
          </div>
          {controls}
        </div>
        {content}
      </>
    );
  return id === "cards" ? (
    <>
      {controls}
      {content}
    </>
  ) : (
    <>
      {content}
      {controls}
    </>
  );
}
function Cover({ x, src, zoomable = false }) {
  const [zoom, set] = useState(false);
  if (!src && x.slug === "sudoku-solver")
    return (
      <div className="cover puzzle">
        <div>
          {Array.from({ length: 81 }, (_, i) => (
            <b key={i}>
              {(i * 37) % 7 < 3
                ? ""
                : (((i % 9) + Math.floor(i / 9) * 3 + Math.floor(i / 27)) % 9) +
                  1}
            </b>
          ))}
        </div>
        <small>Sudoku · Puzzle preview</small>
      </div>
    );
  return (
    <div
      className={"cover" + (zoom ? " zoom" : "")}
      onClick={() => zoomable && set(!zoom)}
    >
      {src ? (
        <img loading="lazy" src={src} alt={x.imageAlt || x.title} />
      ) : (
        x.title
      )}
    </div>
  );
}
function Photo({ src, x, attrs }) {
  const [zoom, set] = useState(false);
  return (
    <div
      {...attrs}
      className={"cover" + (zoom ? " zoom" : "")}
      role="button"
      tabIndex={attrs.tabIndex ?? 0}
      aria-label="Toggle zoom"
      onClick={() => set(!zoom)}
      onKeyDown={(e) => {
        if (["Enter", " "].includes(e.key)) {
          e.preventDefault();
          set(!zoom);
        }
      }}
    >
      <img loading="lazy" src={src} alt={x.imageAlt || x.title} />
    </div>
  );
}
function Project({ x, profiles, close }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
    ref.current.scrollTop = 0;
  }, []);
  const photos = lines(x.gallery);
  return (
    <dialog
      ref={ref}
      onClose={close}
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close();
      }}
    >
      <button
        id="close"
        aria-label="Close details"
        onClick={() => ref.current.close()}
      >
        ×
      </button>
      <article>
        <label>{x.category}</label>
        <h2>{x.title}</h2>
        {photos.length ? (
          <Rail
            photos
            speed={42}
            items={photos}
            render={(src, { key, ...attrs }) => (
              <Photo key={key} {...{ src, x, attrs }} />
            )}
          />
        ) : (
          <Cover x={x} src={x.image} />
        )}
        <p>{x.description}</p>
        {lines(x.body).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        {lines(x.links).map((url) => (
          <a key={url} {...external} href={url}>
            {url.split("/").pop()} ↗{" "}
          </a>
        ))}
        {sources[x.id.replace("work-", "")]?.split(" + ").map((k) => {
          const n = " LFUK".indexOf(k),
            p = profiles.find((a) => platform(a.title) === n);
          if (!p) return null;
          return (
            <a
              key={k}
              {...external}
              href={
                n === 1
                  ? p.url.replace(/\/?$/, "/details/projects/")
                  : n === 2 && p.url.startsWith("https://www.fiverr.com/")
                    ? p.url
                        .replace("fiverr.com/", "fiverr.com/users/")
                        .replace(/\/?$/, "/portfolio")
                    : p.url
              }
            >
              {p.title}
              {n === 1 ? " projects" : n === 2 ? " portfolio" : ""} ↗{" "}
            </a>
          );
        })}
        <p>
          <a className="btn" href={path("work", x)}>
            Read case study ↗
          </a>
        </p>
      </article>
    </dialog>
  );
}
function Work({ data }) {
  const [cat, filter] = useState(""),
    [term, search] = useState(""),
    [expanded, expand] = useState(false),
    [active, show] = useState(null),
    [cols, setCols] = useState(3);
  const items = data.work.filter(
    (x) =>
      (!cat || cat === x.category) &&
      [x.title, x.description, x.body, x.category]
        .join(" ")
        .toLowerCase()
        .includes(term.toLowerCase().trim()),
  );
  return (
    <>
      <input
        id="search"
        type="search"
        aria-label="Search projects"
        placeholder="Try “checkout”, “server” or “catalog”"
        value={term}
        onChange={(e) => {
          search(e.target.value);
          expand(false);
        }}
      />
      <div id="filters">
        {["", ...new Set(data.work.map((x) => x.category).filter(Boolean))].map(
          (c) => (
            <button
              key={c}
              aria-pressed={c === cat}
              className={c === cat ? "on" : ""}
              onClick={() => {
                filter(c);
                expand(false);
              }}
            >
              {c || "All work"}
            </button>
          ),
        )}
      </div>
      <Rail
        id="grid"
        speed={33}
        onCols={setCols}
        items={items}
        expanded={expanded}
        render={(x, { key, ...attrs }) => (
          <button key={key} {...attrs} className="tile" onClick={() => show(x)}>
            <Cover x={x} src={first(x)} />
            <label>{x.category}</label>
            <h3>
              {x.title} <span>↗</span>
            </h3>
            <p>{x.description}</p>
          </button>
        )}
      />
      {items.length > cols && (
        <button
          className="btn"
          id="expand"
          style={{ display: "flex" }}
          onClick={() => {
            expand(!expanded);
            if (expanded) document.getElementById("work").scrollIntoView();
          }}
        >
          {expanded
            ? "Show less ↑"
            : "View all " + items.length + " projects ↓"}
        </button>
      )}
      <details className="directory">
        <summary>Read the case studies</summary>
        {data.work
          .filter((x) => x.body)
          .map((x) => (
            <a key={x.id} href={path("work", x)}>
              {x.title} ↗{" "}
            </a>
          ))}
      </details>
      {active && (
        <Project x={active} profiles={data.profiles} close={() => show(null)} />
      )}
    </>
  );
}
function Reviews({ data }) {
  const [source, set] = useState("");
  const by = (n) => data.reviews.filter((r) => !n || r.platform === n);
  return (
    <>
      <div id="sources">
        {[
          "",
          ...new Set(data.reviews.map((x) => x.platform).filter(Boolean)),
        ].map((n) => (
          <button
            key={n}
            className={"btn p" + platform(n)}
            aria-pressed={source === n}
            onClick={() => set(n)}
          >
            {n || "All reviews"} ({by(n).length})
          </button>
        ))}
      </div>
      <Rail
        id="feedback"
        speed={23}
        items={by(source)}
        render={(x, { key, ...attrs }) => (
          <div
            key={key}
            className="testimonial"
            aria-hidden={attrs["aria-hidden"]}
          >
            <div className="bar">
              <a
                {...attrs}
                {...external}
                href={data.profiles.find((p) => p.title === x.platform)?.url}
              >
                <span className={"p" + platform(x.platform)}>
                  {x.platform} ↗
                </span>
              </a>
              <strong>
                {"★".repeat(Math.min(5, Math.max(0, +x.score || 0)))}
              </strong>
            </div>
            <blockquote>“{x.quote}”</blockquote>
            <small>
              {x.image ? (
                <img loading="lazy" src={x.image} alt="" />
              ) : (
                <span>{x.title.slice(0, 2).toUpperCase()}</span>
              )}
              <b>{x.title}</b>
              {x.job && " · " + x.job}
            </small>
          </div>
        )}
      />
    </>
  );
}
const chat = (x) =>
  x?.phone ? "https://wa.me/" + x.phone.replace("+", "") : "";
function Contact({ x, ready, profiles, label, heading }) {
  const [msg, set] = useState(
      "Review your message in WhatsApp before you send it.",
    ),
    [busy, wait] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget,
      values = Object.fromEntries(new FormData(form)),
      mode = e.nativeEvent.submitter?.value;
    const text =
      "Hi, I’m " +
      values.name.trim() +
      (values.email ? " (" + values.email + ")" : "") +
      ".\n\n" +
      values.message.trim();
    if (!values.name.trim() || !values.message.trim())
      return set("Please enter your name and message.");
    if (mode === "chat" && chat(x)) {
      window.open(
        chat(x) + "?text=" + encodeURIComponent(text),
        "_blank",
        "noopener,noreferrer",
      );
      track("WhatsApp").catch(() => {});
      return set(
        "Press Send in WhatsApp to finish. If it didn’t open, use Copy message.",
      );
    }
    if (mode === "copy") {
      try {
        await navigator.clipboard.writeText(text);
        set("Message copied. Paste it into your preferred chat.");
      } catch {
        window.prompt("Copy your message", text);
      }
      return;
    }
    if (!values.email) {
      form.elements.email.focus();
      return set("Enter an email for a direct reply.");
    }
    wait(true);
    try {
      await api("contact", values);
      form.reset();
      set("Thanks! Your message is in my inbox.");
      track("Inquiry").catch(() => {});
    } catch (err) {
      set(err.message);
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <div>
        {label}
        <h2>
          {heading || x.title}
          <em>.</em>
        </h2>
        <p>{x.description}</p>
        {x.phone && (
          <a
            className="btn wa"
            {...external}
            href={chat(x)}
            onClick={() => track("WhatsApp").catch(() => {})}
          >
            WhatsApp · +
            {x.phone
              .replace("+", "")
              .replace(/^(92)(\d{3})(\d{7})$/, "$1 $2 $3")}{" "}
            ↗
          </a>
        )}
        <div id="channels">
          {x.email && <a href={"mailto:" + x.email}>{x.email}</a>}
          {profiles
            .filter((p) => platform(p.title) !== 0)
            .map((p) => (
              <a key={p.id} {...external} href={p.url}>
                {p.title} ↗
              </a>
            ))}
        </div>
      </div>
      <form id="inquiry" onSubmit={submit}>
        <label>Name</label>
        <input
          aria-label="Name"
          name="name"
          required
          maxLength={90}
          autoComplete="name"
          placeholder="Your name"
        />
        <label>Email (optional for WhatsApp)</label>
        <input
          aria-label="Email"
          type="email"
          name="email"
          maxLength={160}
          autoComplete="email"
          placeholder="you@example.com"
        />
        <input hidden name="website" tabIndex={-1} autoComplete="off" />
        <label>Message</label>
        <textarea
          aria-label="Message"
          name="message"
          rows={5}
          required
          maxLength={1500}
          placeholder="How can I help?"
        />
        <div className="actions">
          {x.phone && (
            <button value="chat" className="btn primary">
              Open WhatsApp ↗
            </button>
          )}
          <button value="copy" className="btn">
            Copy message
          </button>
        </div>
        {ready && (
          <button
            value="inbox"
            disabled={busy}
            style={{ marginTop: 14, color: "var(--b)" }}
          >
            {busy ? "Sending…" : (x.button || "Send message") + " ↗"}
          </button>
        )}
        <p id="notice" role="status">
          {x.phone || busy ? msg : msg.startsWith("Review") ? "" : msg}
        </p>
      </form>
    </>
  );
}
function Hero({ x, s, index }) {
  const words = lines(x.phrases),
    [word, set] = useState(0),
    [clock, update] = useState("");
  useEffect(() => {
    const time = () =>
      update(
        new Date().toLocaleTimeString("en-GB", {
          timeZone: "Asia/Karachi",
          hour: "2-digit",
          minute: "2-digit",
        }) + " PKT",
      );
    time();
    const timer = setInterval(time, 15000);
    const cycle =
      words.length > 1 &&
      words.length !== 4 &&
      !matchMedia("(prefers-reduced-motion:reduce)").matches
        ? setInterval(() => set((i) => (i + 1) % words.length), 3500)
        : null;
    return () => {
      clearInterval(timer);
      clearInterval(cycle);
    };
  }, [words.length]);
  const H = index ? "h2" : "h1";
  return (
    <section
      className="hero wrap"
      onPointerMove={(e) => {
        const img = e.currentTarget.querySelector("img");
        if (
          img &&
          matchMedia(
            "(pointer:fine) and (prefers-reduced-motion:no-preference)",
          ).matches
        )
          img.style.translate =
            (e.clientX / innerWidth - 0.5) * 22 +
            "px " +
            (e.clientY / innerHeight - 0.5) * 20 +
            "px";
      }}
    >
      <div className="art">
        {x.image && (
          <img src={x.image} fetchPriority="high" alt={x.imageAlt || ""} />
        )}
        <i>+</i>
        <i>+</i>
        <div className="coordinate">
          PK &nbsp; / &nbsp; <time>{clock}</time>
        </div>
      </div>
      <div className="intro">
        <div className="status">
          <b />
          {s.title} &nbsp; / &nbsp; {x.status}
        </div>
        <H aria-label={[x.title, ...words].join(" ")}>
          <span>{x.title}</span>
          {words.length > 0 && (
            <span className="verbs" aria-hidden="true">
              {words.length === 4 ? (
                words.map((v, i) => <em key={i}>{v}</em>)
              ) : (
                <em key={word} style={{ opacity: 1, animation: "arrive .45s" }}>
                  {words[word]}
                </em>
              )}
            </span>
          )}
        </H>
        <div className="role">
          {s.role?.split("&").map((v, i) => (
            <span key={i}>
              {i > 0 && <em>&amp;</em>}
              {v}
            </span>
          ))}
        </div>
        <p>{x.description}</p>
        <div className="actions">
          {x.button && (
            <a className="btn primary" href={x.url || "#contact"}>
              {x.button} <span>↗</span>
            </a>
          )}
          {x.secondary && (
            <a className="btn" href="#work">
              {x.secondary} <span>↓</span>
            </a>
          )}
        </div>
        {x.proof && (
          <a className="proof" href={x.link}>
            <strong>{x.proof.split(" · ")[0]}</strong> &nbsp;{" "}
            {x.proof.split(" · ").slice(1).join(" · ")} ↗
          </a>
        )}
      </div>
    </section>
  );
}
function Section({ data, section, ready, i }) {
  const { key: k, title, heading, description } = section,
    items = data[k],
    s = data.settings[0];
  const label = (
    <label>
      {String(i + 1).padStart(2, "0")} /{" "}
      {{
        Work: "Portfolio",
        About: "About me",
        Profiles: "Professional profiles",
        Reviews: "Testimonials",
      }[title] || title}
    </label>
  );
  if (k === "contact" || k === "about")
    return items.map((x) => (
      <section key={x.id} id={k} className="wrap split">
        {k === "contact" ? (
          <Contact
            x={x}
            ready={ready}
            profiles={data.profiles}
            label={label}
            heading={heading === "Contact me" ? "" : heading}
          />
        ) : (
          <>
            <div>
              {label}
              <h2>
                {heading !== "About me" && heading ? (
                  heading
                ) : x.title === "Why I test the last step" ? (
                  <>
                    Why I test the
                    <br />
                    last step
                  </>
                ) : (
                  x.title
                )}
                <em>.</em>
              </h2>
              {s.resume && (
                <a className="btn" href={s.resume} download>
                  Download résumé ↓
                </a>
              )}
            </div>
            <div>
              {lines(x.body).map((p, j) => (
                <p key={j}>{p}</p>
              ))}
              {lines(x.milestones).map((m, j) => (
                <div key={j}>
                  <h3>{m.split("|")[0]}</h3>
                  {m.split("|")[1]}
                </div>
              ))}
            </div>
          </>
        )}
        {description && <p>{description}</p>}
      </section>
    ));
  return (
    <>
      <section id={k} className="wrap">
        {label}
        <h2>
          {heading}
          {!/[.?!]$/.test(heading) && <em>.</em>}
        </h2>
        {description && <p>{description}</p>}
        {k === "work" && <Work data={data} />}
        {k === "services" && (
          <div id="serviceList">
            {items.map((x) => (
              <details key={x.id}>
                <summary>{x.title}</summary>
                <p>{x.description}</p>
                <a href="#contact">Discuss this service ↗</a> ·{" "}
                <a href={path(k, x)}>Explore service ↗</a>
              </details>
            ))}
          </div>
        )}
        {k === "skills" &&
          items.map((x) => (
            <div key={x.id} className="skill">
              <strong>{x.title}</strong>
              <div>
                <h3>{x.heading}</h3>
                <p>{x.description}</p>
                <small>{x.tools}</small>
              </div>
              {x.url && <a href={x.url}>{x.button} ↗</a>}
            </div>
          ))}
        {k === "profiles" && (
          <Rail
            id="cards"
            speed={32}
            items={items}
            render={(x, { key, ...attrs }) => (
              <a key={key} {...attrs} {...external} href={x.url}>
                <div className="network">
                  <Brand name={x.title} />
                </div>
                <strong>{x.metric}</strong>
                {x.description}
              </a>
            )}
          />
        )}
        {k === "reviews" && <Reviews data={data} />}
      </section>
      {k === "skills" && (
        <div className="tools">
          {[0, 1].map((j) => (
            <div key={j} aria-hidden={!!j}>
              {[
                "WordPress",
                "WooCommerce",
                "Docker",
                "Ubuntu",
                "MySQL",
                "Nginx",
                "Laravel",
                "React",
              ].map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
function Detail({ item: x, kind, data }) {
  const work = kind === "work",
    parts = lines(x.body),
    contact = data.contact[0],
    s = data.settings[0];
  return (
    <main className="wrap detail">
      <a href="/">← {s.title}</a>
      <h1>{x.title}</h1>
      <p>{x.description}</p>
      {first(x) && <img src={first(x)} alt={x.imageAlt || x.title} />}
      {parts.length > 0 && (
        <h2>
          {work
            ? "Implementation"
            : [
                "What we’ll define first",
                "How I approach a store",
                "What I check",
                "Planning a move",
              ][x.id.split("-")[1]] || "How I work"}
        </h2>
      )}
      {parts
        .slice(0, !work && parts.length > 1 ? -1 : undefined)
        .map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      {lines(x.links).map((url) => (
        <a key={url} {...external} href={url}>
          {url.split("/").pop()} ↗{" "}
        </a>
      ))}
      {lines(x.gallery)
        .slice(1)
        .map((src, i) => (
          <img
            key={i}
            loading="lazy"
            src={src}
            alt={x.title + " screenshot " + (i + 2)}
          />
        ))}
      {work ? (
        <>
          <h2>Related services</h2>
          {data.services
            .filter((y) => lines(y.related).includes(x.slug))
            .map((y) => (
              <a key={y.id} href={path("services", y)}>
                {y.title} ↗{" "}
              </a>
            ))}
          <a href="/#work">All projects ↗</a>
        </>
      ) : (
        <>
          <h2>Selected projects</h2>
          {lines(x.related)
            .map((slug) => data.work.find((w) => w.slug === slug))
            .filter(Boolean)
            .map((w) => (
              <a key={w.id} href={path("work", w)}>
                {w.title} ↗{" "}
              </a>
            ))}
          {parts.length > 1 && (
            <>
              <h2>What to share</h2>
              <p>{parts.at(-1)}</p>
            </>
          )}
        </>
      )}
      {contact && (
        <>
          <hr />
          <h2>Have a similar project?</h2>
          {chat(contact) && (
            <a
              className="btn wa"
              href={
                chat(contact) +
                "?text=" +
                encodeURIComponent(
                  "Hi Umar, I would like to discuss " + x.title,
                )
              }
            >
              Discuss on WhatsApp ↗
            </a>
          )}{" "}
          <a className="btn" href="/#contact">
            Contact {s.title.split(" ").pop()}
          </a>
        </>
      )}
    </main>
  );
}
export default function Site(props) {
  const { data, item, geo, ready } = props,
    s = data.settings[0],
    sections = data.sections.filter((x) => data[x.key]?.length),
    [open, toggle] = useState(false),
    [active, set] = useState("top"),
    phone = chat(data.contact.find((x) => x.phone));
  useEffect(() => {
    if (item) return;
    function highlight() {
      set(
        sections
          .filter(
            (x) =>
              x.key !== "contact" &&
              document.getElementById(x.key)?.getBoundingClientRect().top < 160,
          )
          .at(-1)?.key || "top",
      );
    }
    window.addEventListener("scroll", highlight, { passive: true });
    highlight();
    let observer;
    if (
      window.IntersectionObserver &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      observer = new IntersectionObserver((entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) {
            target.classList.add("arrived");
            observer.unobserve(target);
          }
        }),
      );
      document
        .querySelectorAll("section[id] h2,details,.split>div,.strip")
        .forEach((x) => observer.observe(x));
    }
    return () => {
      window.removeEventListener("scroll", highlight);
      observer?.disconnect();
    };
  }, []);
  return (
    <div
      id="top"
      className="classic"
      style={
        s.accent && s.accent !== "#7399ff" ? { "--b": s.accent } : undefined
      }
    >
      <Meta {...props} />
      {item ? (
        <Detail {...props} />
      ) : (
        <>
          <header>
            <div className="wrap bar">
              <a href="#top" aria-label={s.title + " home"} className="brand">
                <svg width="68" height="36" viewBox="0 0 74 36" fill="none">
                  <path
                    stroke="white"
                    strokeWidth="6"
                    d="M4 33V5L19 24 34 5V21Q34 32 47 32T60 21V3"
                  />
                  <circle fill="#5078ff" cx="70" cy="30" r="3.5" />
                </svg>
              </a>
              <nav className={open ? "open" : ""}>
                {[
                  { key: "top", title: "Home" },
                  ...sections.filter((x) => x.key !== "contact"),
                ].map((x) => (
                  <a
                    key={x.key}
                    href={"#" + x.key}
                    className={active === x.key ? "active" : ""}
                    onClick={() => toggle(false)}
                  >
                    {x.title}
                  </a>
                ))}
              </nav>
              {data.contact.length > 0 && (
                <a
                  href="#contact"
                  className="btn small"
                  onClick={() => toggle(false)}
                >
                  Let's talk <span>↗</span>
                </a>
              )}
              <button
                id="menu"
                aria-label="Toggle navigation"
                aria-expanded={open}
                onClick={() => toggle(!open)}
              >
                ☰
              </button>
            </div>
          </header>
          <main>
            {data.hero.length ? (
              data.hero.map((x, index) => (
                <Hero key={x.id} {...{ x, index, s }} />
              ))
            ) : (
              <h1 className="wrap">{s.title}</h1>
            )}
            {data.profiles.length > 0 && (
              <div className="strip wrap">
                <label>Find me on</label>
                <div id="social">
                  {data.profiles.map((x) => (
                    <a key={x.id} href={x.url} {...external}>
                      <Brand name={x.title} />
                    </a>
                  ))}
                </div>
              </div>
            )}
            {sections.map((section, i) => (
              <Section key={section.key} {...{ section, i, data, ready }} />
            ))}
          </main>
          {phone && (
            <a
              className="bubble"
              {...external}
              aria-label="Chat on WhatsApp"
              href={phone}
              onClick={() => track("WhatsApp").catch(() => {})}
            >
              <svg viewBox="0 0 32 32" width="34">
                <path
                  fill="none"
                  stroke="white"
                  strokeWidth="2.3"
                  d="M5 23a13 13 0 1 1 5 5l-7 1.5Z"
                />
                <path
                  fill="white"
                  d="M10 9q-4 3 1 9t10 5q3-1 2-4l-4-2-2 2q-4-2-5-5l2-2-2-4Z"
                />
              </svg>
            </a>
          )}
        </>
      )}
      <footer className="wrap bar">
        © {new Date().getFullYear()} {s.footer || s.title}{" "}
        {ready && <Privacy geo={geo} />}
        <a href="#top">Back to top ↑</a>
      </footer>
    </div>
  );
}
