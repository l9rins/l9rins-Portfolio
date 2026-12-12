"use client";

import { useEffect, useState } from "react";
import { ArrowDown, MessageSquareText } from "lucide-react";
import { openAsk } from "@/lib/shortcuts";
import { scrollToId } from "@/lib/scroll";

/**
 * Phones only (md:hidden): the two things people come to do, at the bottom
 * where a thumb already is. Appears once the hero has scrolled away, steps
 * aside while the contact section is on screen (it has the real form), and
 * sits above the home indicator on notched phones.
 */
export function PhoneDock() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const hero = document.getElementById("hero");
      const past = hero ? hero.getBoundingClientRect().bottom < 0 : window.scrollY > 480;
      const contact = document.getElementById("contact");
      const atContact = contact ? contact.getBoundingClientRect().top < window.innerHeight * 0.85 : false;
      setShow(past && !atContact);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="phone-dock md:hidden" data-show={show} inert={!show}>
      <button type="button" className="press phone-dock-ask" onClick={() => openAsk()}>
        <MessageSquareText className="w-4 h-4" aria-hidden="true" />
        Ask Mark
      </button>
      <button type="button" className="press phone-dock-talk" onClick={() => scrollToId("contact")}>
        Let&apos;s talk
        <ArrowDown className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
