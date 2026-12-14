"use client";

import { useEffect, type RefObject } from "react";

const PHONE = 760;

/**
 * Phone-layout helpers from the design file (they also run, harmlessly, on desktop):
 *  1. `.flowview` on the root while an ordinary (non-pinned) section fills the screen: hides the scroll hint.
 *  2. Progress dashes under the app and kiosk feature sheets (`.sh-dash`, shown on phones only by mobile.css).
 *  3. Product cards on phones: the viewed card sits centred with its neighbours either side, and the arrows sit centred
 *     on the card edges (`.bn-arrow.placed`). The last <li> is rotated to the front on phones and restored on cleanup.
 *  4. Partners: a real scroller the visitor can drag, which drifts left to right by itself when nobody is touching it.
 * Everything it adds to React-owned markup is removed again on cleanup (StrictMode re-mounts).
 */
export function useMobileLayout(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const undo: Array<() => void> = [];
    const listen = <T extends EventTarget>(t: T, type: string, fn: EventListener, o?: AddEventListenerOptions | boolean) => {
      t.addEventListener(type, fn, o);
      undo.push(() => t.removeEventListener(type, fn, o));
    };
    const $ = (id: string) => root.querySelector<HTMLElement>("#" + id);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1 ── flow view
    {
      const seen = new Map<Element, boolean>();
      const io = new IntersectionObserver(
        (es) => {
          es.forEach((e) => seen.set(e.target, e.intersectionRect.height > innerHeight * 0.35));
          root.classList.toggle("flowview", innerWidth < PHONE && [...seen.values()].some(Boolean));
        },
        { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] },
      );
      ["partners", "benefits", "lounge", "dashTour", "film", "siteFoot"].forEach((id) => {
        const e = $(id);
        if (e) io.observe(e);
      });
      undo.push(() => {
        io.disconnect();
        root.classList.remove("flowview");
      });
    }

    // 2 ── progress dashes under the app + kiosk sheets
    const dashes = (id: string) => {
      const g = $(id);
      if (!g) return;
      const cards = [...g.children] as HTMLElement[];
      const d = document.createElement("div");
      d.className = "sh-dash";
      d.innerHTML = cards
        .map((c, i) => {
          const h = c.querySelector("h3");
          return `<button type="button" aria-label="Show ${h ? (h.textContent ?? "").replace(/[<>&"]/g, "") : "item " + (i + 1)}"></button>`;
        })
        .join("");
      g.after(d);
      const btns = [...d.children] as HTMLElement[];
      btns.forEach((b, i) =>
        listen(b, "click", () => {
          if (id === "appCards") cards[i].click();
          else cards[i].dispatchEvent(new Event("mouseenter"));
        }),
      );
      const t = window.setInterval(() => {
        if (innerWidth >= PHONE) return;
        let k = cards.findIndex((c) => c.classList.contains("live"));
        if (k < 0) k = 0;
        btns.forEach((x, i) => x.classList.toggle("on", i === k));
      }, 200);
      undo.push(() => {
        clearInterval(t);
        d.remove();
      });
    };
    dashes("appCards");
    dashes("lgCards");

    // 3 ── product cards
    {
      const sec = $("benefits"), track = $("bnTrack"), pv = $("bnPrev"), nx = $("bnNext");
      const view = track?.parentElement;
      if (sec && track && pv && nx && view) {
        const mob = () => innerWidth < PHONE;
        const idle = () => {
          const tr = getComputedStyle(track).transform;
          return tr === "none" || tr === "matrix(1, 0, 0, 1, 0, 0)";
        };
        let rotated = false;
        const place = () => {
          if (!idle()) return;
          if (mob() && !rotated) {
            track.insertBefore(track.lastElementChild as Element, track.firstElementChild);
            rotated = true;
          } else if (!mob() && rotated) {
            track.appendChild(track.firstElementChild as Element);
            rotated = false;
          }
          const cards = [...track.children] as HTMLElement[];
          if (cards.length < 2) return;
          if (mob()) {
            track.style.marginLeft = "0px";
            const vr = view.getBoundingClientRect(), r = cards[1].getBoundingClientRect();
            track.style.marginLeft = (vr.left + vr.width / 2 - (r.left + r.width / 2)).toFixed(1) + "px";
          } else track.style.marginLeft = "";
          const par = (pv.offsetParent as HTMLElement | null) || sec, pr = par.getBoundingClientRect(), vr = view.getBoundingClientRect();
          const first = cards[mob() ? 1 : 0].getBoundingClientRect();
          let last = first;
          if (!mob())
            cards.forEach((c) => {
              const r = c.getBoundingClientRect();
              if (r.left >= first.left - 1 && r.right <= vr.right + 1 && r.right > last.right) last = r;
            });
          const y = first.top + first.height / 2 - pr.top;
          ([[pv, first.left], [nx, last.right]] as Array<[HTMLElement, number]>).forEach(([b, x]) => {
            b.classList.add("placed");
            b.style.top = y.toFixed(1) + "px";
            b.style.left = (x - pr.left).toFixed(1) + "px";
            b.style.right = "auto";
          });
        };
        const ro = new ResizeObserver(place);
        ro.observe(sec);
        listen(window, "resize", place);
        place();
        const t1 = window.setTimeout(place, 300), t2 = window.setTimeout(place, 1500);
        document.fonts?.ready.then(place);
        const nudge = () => {
          if (reduced) return;
          [...track.children].forEach((c, i) =>
            (c as HTMLElement).animate([{ scale: 1 }, { scale: 0.955, offset: 0.38 }, { scale: 1 }], {
              duration: 820,
              delay: i * 30,
              easing: "cubic-bezier(.22,1,.36,1)",
            }),
          );
        };
        listen(pv, "click", nudge);
        listen(nx, "click", nudge);
        undo.push(() => {
          clearTimeout(t1);
          clearTimeout(t2);
          ro.disconnect();
          if (rotated) track.appendChild(track.firstElementChild as Element);
          track.style.marginLeft = "";
          [pv, nx].forEach((b) => {
            b.classList.remove("placed");
            b.style.top = b.style.left = b.style.right = "";
          });
        });
      }
    }

    // 4 ── partners: draggable scroller that drifts by itself
    {
      const m = root.querySelector<HTMLElement>(".pt-marquee"), t = $("ptTrack");
      if (m && t && t.firstElementChild) {
        t.querySelectorAll("img").forEach((i) => {
          const w = i.getAttribute("width"), h = i.getAttribute("height");
          if (w) i.style.width = w + "px";
          if (h) i.style.height = h + "px";
        });
        const c = (t.lastElementChild as HTMLElement).cloneNode(true) as HTMLElement; // a third set: the wrap range needs it
        c.setAttribute("aria-hidden", "true");
        c.querySelectorAll("img").forEach((i) => (i.alt = ""));
        t.append(c);
        let setW = 0, pos = 0, last = 0, user = 0, hover = false, touching = false, mine = -1, vis = false, raf = 0, dead = false;
        const measure = () => {
          const w = (t.firstElementChild as HTMLElement).getBoundingClientRect().width;
          if (w && Math.abs(w - setW) > 1) {
            setW = w;
            pos = setW;
            m.scrollLeft = pos;
            mine = m.scrollLeft;
          }
        };
        const wrap = () => {
          if (!setW) return;
          if (m.scrollLeft < setW * 0.5) m.scrollLeft += setW;
          else if (m.scrollLeft > setW * 1.5) m.scrollLeft -= setW;
          mine = m.scrollLeft;
          pos = m.scrollLeft;
        };
        listen(m, "touchstart", () => { touching = true; user = performance.now(); }, { passive: true });
        listen(m, "touchend", () => { touching = false; user = performance.now(); }, { passive: true });
        listen(m, "wheel", () => { user = performance.now(); }, { passive: true });
        listen(m, "mouseenter", () => { hover = true; });
        listen(m, "mouseleave", () => { hover = false; });
        listen(m, "scroll", () => {
          if (Math.abs(m.scrollLeft - mine) > 1.5) {
            user = performance.now();
            pos = m.scrollLeft;
            if (!touching) wrap();
          }
        }, { passive: true });
        const loop = (now: number) => {
          if (dead) return;
          const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
          last = now;
          if (!setW) measure();
          if (setW && !reduced && !hover && !touching && now - user > 1500) {
            pos -= (setW / 52) * dt;
            if (pos < setW * 0.5) pos += setW;
            m.scrollLeft = pos;
            mine = m.scrollLeft;
          }
          if (vis) raf = requestAnimationFrame(loop);
          else last = 0;
        };
        const io = new IntersectionObserver(([e]) => {
          vis = e.isIntersecting;
          if (vis) {
            measure();
            raf = requestAnimationFrame(loop);
          }
        });
        io.observe(m);
        listen(window, "resize", measure);
        undo.push(() => {
          dead = true;
          cancelAnimationFrame(raf);
          io.disconnect();
          c.remove();
          t.querySelectorAll("img").forEach((i) => { i.style.width = ""; i.style.height = ""; });
        });
      }
    }

    return () => undo.reverse().forEach((f) => f());
  }, [rootRef]);
}
