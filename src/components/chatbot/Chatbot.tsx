"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  X,
  Send,
  ChevronLeft,
  Droplets,
  CircleDot,
  Disc3,
  BatteryCharging,
  MoveVertical,
  Cog,
  Truck,
  Sparkles,
  CarFront,
  Shield,
  Wrench,
  Minimize2,
  Phone,
  MessageSquare,
  Receipt,
} from "lucide-react";
import {
  chatTeasers,
  chatbotServices,
  getChatbotService,
  getTeaserForService,
  inferServiceFromPath,
  nextRotatingTeaserIndex,
  pickChatTeaser,
  teaserAt,
  type ChatbotServiceId,
  type ChatTeaser,
} from "@/lib/chatbot";
import { getAttribution, track } from "@/lib/tracker";
import { business } from "@/lib/site";
import { useLead } from "@/components/lead/LeadContext";
import {
  priceReplyForQuery,
  priceReplyForSelectedService,
  shouldQuotePrice,
  shouldQuotePriceLoose,
} from "@/lib/priceLookup";
import { FloatingContactRail } from "@/components/layout/FloatingContactRail";

const TEASER_ROTATE_MS = 5500;

function subscribeHandheld(onStoreChange: () => void) {
  const mq = window.matchMedia("(max-width: 1024px), ((hover: none) and (pointer: coarse))");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getHandheldSnapshot() {
  return window.matchMedia("(max-width: 1024px), ((hover: none) and (pointer: coarse))").matches;
}

type Msg = { role: "bot" | "user"; text: string; details?: string };

type Step =
  | "greeting"
  | "questions"
  | "contact"
  | "submitting"
  | "done"
  | "error";

const contactFields = [
  { id: "name", label: "Full name", type: "text", placeholder: "Jane Smith" },
  { id: "email", label: "Email", type: "email", placeholder: "you@email.com" },
  { id: "phone", label: "Phone", type: "tel", placeholder: "(707) 555-0100" },
] as const;

const serviceIcons: Partial<Record<ChatbotServiceId, typeof Droplets>> = {
  "oil-change": Droplets,
  tires: CircleDot,
  brakes: Disc3,
  batteries: BatteryCharging,
  suspension: MoveVertical,
  transmission: Cog,
  towing: Truck,
  detailing: Sparkles,
  rental: CarFront,
  "collision-repair": Shield,
  "auto-body-repair": Wrench,
  other: MessageSquare,
};

const MAINTENANCE_IDS: ChatbotServiceId[] = [
  "oil-change",
  "tires",
  "brakes",
  "batteries",
  "suspension",
  "transmission",
  "towing",
  "detailing",
  "rental",
];

const BODY_IDS: ChatbotServiceId[] = ["collision-repair", "auto-body-repair"];

function progressFor(step: Step, qIndex: number, qTotal: number, contactIdx: number) {
  if (step === "greeting") return 8;
  if (step === "questions") return 20 + (qIndex / Math.max(qTotal, 1)) * 45;
  if (step === "contact") return 70 + (contactIdx / 3) * 20;
  if (step === "submitting") return 95;
  if (step === "done") return 100;
  return 50;
}

export function Chatbot() {
  const pathname = usePathname();
  const { mobileNavOpen } = useLead();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("greeting");
  const [serviceId, setServiceId] = useState<ChatbotServiceId | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<{ id: string; prompt: string; answer: string }[]>([]);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [contact, setContact] = useState({ name: "", email: "", phone: "" });
  const [contactIdx, setContactIdx] = useState(0);
  const [typing, setTyping] = useState(false);
  const [teaser, setTeaser] = useState<ChatTeaser | null>(() => teaserAt(0));
  const [teaserKey, setTeaserKey] = useState(0);
  // Start hidden to avoid covering the homepage hero form on first paint.
  const [showTeaserBubble, setShowTeaserBubble] = useState(false);
  const [showMobileLauncher, setShowMobileLauncher] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const filePickerGuard = useRef(false);
  const handheld = useSyncExternalStore(subscribeHandheld, getHandheldSnapshot, () => false);
  const pathService = pathname ? inferServiceFromPath(pathname) : null;
  // Pages where the teaser would cover a primary estimate CTA/form.
  const hideTeaserUntilScroll =
    pathname === "/" || pathname === "/estimate" || pathname === "/es";
  const gateMobileUntilHeroCta = false;

  const service = serviceId ? getChatbotService(serviceId) : null;
  const maintenanceServices = useMemo(
    () => chatbotServices.filter((s) => MAINTENANCE_IDS.includes(s.id)),
    [],
  );
  const bodyServices = useMemo(
    () => chatbotServices.filter((s) => BODY_IDS.includes(s.id)),
    [],
  );
  const otherService = useMemo(
    () => chatbotServices.find((s) => s.id === "other") || null,
    [],
  );

  const progress = progressFor(step, qIndex, service?.questions.length || 3, contactIdx);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, typing, open, step]);

  // Lock to the current service page; otherwise advance on each navigation/reload.
  useEffect(() => {
    const locked = pathname ? inferServiceFromPath(pathname) : null;
    const next = pickChatTeaser(pathname, { advance: !locked });
    setTeaser(next);
    setTeaserKey((k) => k + 1);
  }, [pathname]);

  // Keep rotating through services on general pages while the launcher is visible.
  useEffect(() => {
    if (open || pathService || handheld) return;
    const id = window.setInterval(() => {
      const idx = nextRotatingTeaserIndex();
      setTeaser(teaserAt(idx));
      setTeaserKey((k) => k + 1);
    }, TEASER_ROTATE_MS);
    return () => window.clearInterval(id);
  }, [open, pathService, handheld]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (target instanceof Element && target.closest("[data-chat-keep-open], [data-vin-scanner]")) return;
      if (filePickerGuard.current) return;
      setOpen(false);
    };
    const onFocus = () => {
      filePickerGuard.current = false;
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("focus", onFocus);
    };
  }, [open]);

  // Hide teaser (and on mobile homepage, the whole chatbot) until the estimate
  // submit button has been scrolled past, plus a little extra room.
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");

    const update = () => {
      const isMobile = mq.matches;
      const hideOnHandheld = handheld || isMobile || window.innerWidth <= 1024;

      setShowMobileLauncher(true);
      if (hideOnHandheld) {
        setShowTeaserBubble(false);
        return;
      }

      if (!hideTeaserUntilScroll) {
        setShowTeaserBubble(true);
        return;
      }

      const submitBtn = document.querySelector<HTMLElement>("[data-estimate-submit]");
      let pastForm = false;
      if (submitBtn) {
        // Wait until submit is fully above the viewport, then ~120px more scroll.
        pastForm = submitBtn.getBoundingClientRect().bottom < -120;
      } else {
        const heroCta = document.querySelector<HTMLElement>("[data-hero-cta]");
        if (heroCta && gateMobileUntilHeroCta) {
          pastForm = heroCta.getBoundingClientRect().bottom < -80;
        } else {
          const threshold =
            pathname === "/estimate" || pathname === "/es"
              ? Math.min(window.innerHeight * 1.05, 920)
              : Math.min(window.innerHeight * 0.95, 820);
          pastForm = window.scrollY > threshold;
        }
      }

      setShowTeaserBubble(pastForm);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    mq.addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      mq.removeEventListener("change", update);
    };
  }, [handheld, hideTeaserUntilScroll, pathname]);

  useEffect(() => {
    if (open && (step === "questions" || step === "contact")) {
      inputRef.current?.focus();
    }
  }, [open, step, qIndex, contactIdx]);

  useEffect(() => {
    if (mobileNavOpen && open) setOpen(false);
  }, [mobileNavOpen, open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (pathname?.startsWith("/admin")) return null;
  if (mobileNavOpen) return null;

  const hideLauncher = !showMobileLauncher && !open;

  function botSay(text: string, details?: string) {
    setTyping(true);
    setTimeout(() => {
      setMsgs((m) => [...m, { role: "bot", text, details }]);
      setTyping(false);
    }, 420);
  }

  function currentQuestionText() {
    if (step === "questions" && service) return service.questions[qIndex]?.prompt || "Tell us a bit more.";
    if (step === "contact") return `What is your ${contactFields[contactIdx].label.toLowerCase()}?`;
    return "Choose a service above, or ask for a posted price such as an oil change or tire rotation.";
  }

  function answerPriceQuestion(text: string) {
    const reply = priceReplyForQuery(text, business.phone, serviceId);
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput("");
    botSay(`${reply.text}\n\n${currentQuestionText()}`, reply.details || undefined);
  }

  function openChat() {
    setOpen(true);
    track("chatbot_open", { path: pathname });
    if (msgs.length === 0) {
      // Only auto-start a service when the visitor is already on that service page.
      if (pathService) {
        const locked = getTeaserForService(pathService);
        setMsgs([
          {
            role: "bot",
            text: locked
              ? `Welcome to ${business.name}.\n\nYou're looking at ${locked.eyebrow.toLowerCase()}.\n${locked.headline}\n\nI can start that request now, or you can pick another service below.`
              : `Welcome to ${business.name}.\n\nI can help with this service now, or you can pick another option.`,
          },
        ]);
        setTimeout(() => selectService(pathService, true), 550);
        return;
      }

      setStep("greeting");
      setServiceId(null);
      setMsgs([
        {
          role: "bot",
          text: `Welcome to ${business.name}.\n\nI can help with collision repair, bodywork, maintenance, and more.\nChoose a service above (or use the menu in the header) to get a fast estimate path.`,
        },
      ]);
    }
  }

  function reset() {
    setStep("greeting");
    setServiceId(null);
    setQIndex(0);
    setAnswers([]);
    setMsgs([]);
    setInput("");
    setContact({ name: "", email: "", phone: "" });
    setContactIdx(0);
  }

  function selectService(id: ChatbotServiceId, auto = false) {
    const svc = getChatbotService(id);
    if (!svc) return;
    setServiceId(id);
    track("chatbot_service_select", { service: id, auto });
    setMsgs((m) => [...m, { role: "user", text: svc.label }]);
    setStep("questions");
    setQIndex(0);
    setAnswers([]);
    botSay(`Great, ${svc.label.toLowerCase()}.\n${svc.questions[0]?.prompt || "Tell us a bit more."}`);
  }

  function showCompletePriceList() {
    if (typing) return;
    const reply = priceReplyForQuery("what are your prices", business.phone);
    track("chatbot_price_list", { path: pathname });
    setMsgs((m) => [...m, { role: "user", text: "Complete price list" }]);
    botSay(`${reply.text}\n\n${currentQuestionText()}`, reply.details || undefined);
  }

  function askSelectedServicePrice() {
    if (!serviceId || typing) return;
    const reply = priceReplyForSelectedService(serviceId, business.phone);
    track("chatbot_service_price", { service: serviceId });
    setMsgs((m) => [...m, { role: "user", text: "Want to know this service price" }]);
    botSay(`${reply.text}\n\n${currentQuestionText()}`, reply.details || undefined);
  }

  function submitAnswer() {
    const text = input.trim();
    if (!text || !service) return;
    if (shouldQuotePrice(text)) {
      answerPriceQuestion(text);
      return;
    }
    const question = service.questions[qIndex];
    setMsgs((m) => [...m, { role: "user", text }]);
    const nextAnswers = [...answers, { id: question.id, prompt: question.prompt, answer: text }];
    setAnswers(nextAnswers);
    track("chatbot_question_answer", { service: service.id, questionId: question.id });
    setInput("");

    if (qIndex + 1 < service.questions.length) {
      const next = qIndex + 1;
      setQIndex(next);
      botSay(service.questions[next].prompt);
    } else {
      setStep("contact");
      setContactIdx(0);
      botSay("Thanks. Last step: what is your full name?");
    }
  }

  function submitContactField() {
    const field = contactFields[contactIdx];
    const value = input.trim();
    if (!value) return;
    if (shouldQuotePrice(value)) {
      answerPriceQuestion(value);
      return;
    }
    if (field.id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      botSay("That email does not look valid. Please try again.");
      return;
    }
    if (field.id === "phone" && value.replace(/\D/g, "").length < 10) {
      botSay("Please enter a phone number with at least 10 digits.");
      return;
    }

    setMsgs((m) => [...m, { role: "user", text: value }]);
    const nextContact = { ...contact, [field.id]: value };
    setContact(nextContact);
    setInput("");

    if (contactIdx + 1 < contactFields.length) {
      const next = contactIdx + 1;
      setContactIdx(next);
      botSay(`Got it. What is your ${contactFields[next].label.toLowerCase()}?`);
    } else {
      void finalize(nextContact);
    }
  }

  async function finalize(info: { name: string; email: string; phone: string }) {
    setStep("submitting");
    botSay("Submitting your request...");
    const attr = getAttribution();
    const conversation = [...msgs, { role: "user" as const, text: info.phone }];
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...info,
          service: service?.label || serviceId || "General",
          source: "chatbot",
          answers,
          conversation,
          ...attr,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error || "Failed");
      track("generate_lead", { service: serviceId, source: "chatbot" });
      setStep("done");
      botSay(
        `Request received. We will follow up during business hours (${business.hoursSummary.split(" · ")[0]}).\nFor faster help call ${business.phone}.`,
      );
    } catch {
      setStep("error");
      botSay(`Something went wrong saving your request. Please call ${business.phone}.`);
    }
  }

  function onSend() {
    if (step === "greeting") {
      const text = input.trim();
      if (!text) return;
      setMsgs((m) => [...m, { role: "user", text }]);
      setInput("");
      if (shouldQuotePriceLoose(text)) {
        const reply = priceReplyForQuery(text, business.phone, serviceId);
        botSay(`${reply.text}\n\n${currentQuestionText()}`, reply.details || undefined);
      } else {
        botSay("Choose a service above, or ask for a posted price such as an oil change or tire rotation.");
      }
      return;
    }
    if (step === "questions") submitAnswer();
    else if (step === "contact") submitContactField();
  }

  const launcherFab = (
    <button
      type="button"
      onClick={() => (open ? setOpen(false) : openChat())}
      className="group relative flex h-[4.25rem] w-[4.25rem] shrink-0 items-center justify-center rounded-full shadow-lift transition hover:scale-[1.03]"
      aria-label={open ? "Close chat" : "Open Fix Auto shop assistant"}
    >
      <span className="absolute inset-0 rounded-full bg-navy-950" />
      <span className="absolute -inset-0.5 rounded-full bg-gradient-to-br from-blue-500 via-navy-800 to-signal opacity-90" />
      <span className="relative flex h-[3.85rem] w-[3.85rem] items-center justify-center overflow-hidden rounded-full bg-navy-950 ring-2 ring-white/20">
        {open ? (
          <X className="h-6 w-6 text-white" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/brand/chatbot-avatar.jpg"
            alt=""
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        )}
      </span>
      {!open && (
        <span className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-400 ring-2 ring-navy-950" />
      )}
    </button>
  );

  // Open state: sit above sticky header (z-70) with a dim backdrop so the full chrome is visible.
  if (open) {
    return (
      <div className="fixed inset-0 z-[85]" role="dialog" aria-modal="true" aria-label="Shop assistant">
        <button
          type="button"
          className="chatbot-backdrop absolute inset-0 bg-navy-950/55 backdrop-blur-[3px]"
          aria-label="Close chat overlay"
          onClick={() => setOpen(false)}
        />
        <div className="pointer-events-none absolute inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] bottom-[calc(5.75rem+env(safe-area-inset-bottom,0px))] flex flex-col items-stretch md:inset-auto md:bottom-6 md:right-6 md:top-6 md:h-[min(740px,calc(100dvh-3rem))] md:w-[420px]">
          <div
          ref={panelRef}
          className="chatbot-panel pointer-events-auto flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-[1.35rem] border border-white/25 bg-paper shadow-[0_28px_90px_-18px_rgb(6_20_39_/_0.65)]"
        >
            {/* Header */}
            <div className="relative shrink-0 overflow-hidden bg-navy-950 px-4 pb-3 pt-3.5 text-white">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgb(43_114_234_/_0.35),transparent_55%)]" />
              <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-signal/15 blur-2xl" />
              <div className="relative flex items-center gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl ring-2 ring-white/15 shadow-soft">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/brand/chatbot-avatar.jpg" alt="" className="h-full w-full object-cover" />
                  <span className="absolute bottom-1 right-1 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-navy-950" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-[0.95rem] font-extrabold tracking-tight">Shop Assistant</p>
                    <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide text-emerald-300">
                      Online
                    </span>
                  </div>
                  {step === "greeting" ? (
                    <label className="mt-1.5 block">
                      <span className="sr-only">Choose a service</span>
                      <select
                        value=""
                        onChange={(e) => {
                          const id = e.target.value as ChatbotServiceId;
                          if (id) selectService(id);
                        }}
                        className="w-full max-w-[220px] truncate rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white outline-none transition hover:bg-white/15 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/30"
                      >
                        <option value="" disabled className="text-navy-900">
                          Select a service…
                        </option>
                        {chatbotServices.map((s) => (
                          <option key={s.id} value={s.id} className="text-navy-900">
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <>
                      <p className="mt-0.5 truncate text-xs text-white/60">
                        {service ? `${service.label} · guided estimate` : "Collision · maintenance · estimates"}
                      </p>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <a
                    href={business.phoneHref}
                    className="rounded-xl p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
                    aria-label={`Call ${business.phone}`}
                  >
                    <Phone className="h-4 w-4" />
                  </a>
                  <button
                    type="button"
                    className="rounded-xl p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
                    aria-label="Minimize chat"
                    onClick={() => setOpen(false)}
                  >
                    <Minimize2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
                    aria-label="Close chat"
                    onClick={() => setOpen(false)}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="relative mt-3 h-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-400 to-signal transition-[width] duration-500 ease-[var(--ease-out-expo)]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

          {/* Messages */}
          <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto overscroll-contain bg-[linear-gradient(180deg,#eef3f9_0%,#f7f9fc_48%,#ffffff_100%)] px-3.5 py-4">
            {step === "greeting" && (
              <div className="space-y-3 pt-1">
                <p className="px-1 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-slate-400">
                  Maintenance & care
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {maintenanceServices.map((s) => {
                    const Icon = serviceIcons[s.id] || Wrench;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => selectService(s.id)}
                        className="group flex flex-col items-start gap-2 rounded-2xl border border-navy-900/8 bg-white/90 p-2.5 text-left shadow-[0_6px_18px_-14px_rgb(10_31_61_/_0.5)] transition hover:-translate-y-0.5 hover:border-blue-400/50 hover:shadow-[0_14px_28px_-16px_rgb(26_95_214_/_0.45)]"
                      >
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-navy-950 text-signal transition group-hover:bg-blue-600 group-hover:text-white">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="text-[0.72rem] font-bold leading-tight text-navy-900">
                          {s.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="px-1 pt-1 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-slate-400">
                  Body & collision
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {bodyServices.map((s) => {
                    const Icon = serviceIcons[s.id] || Wrench;
                    const isCollision = s.id === "collision-repair";
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => selectService(s.id)}
                        className={
                          isCollision
                            ? "group flex items-center gap-3 rounded-2xl bg-navy-950 px-3.5 py-3 text-left text-white shadow-[0_14px_30px_-16px_rgb(6_20_39_/_0.9)] transition hover:bg-navy-900"
                            : "group flex items-center gap-3 rounded-2xl border border-navy-900/10 bg-white px-3.5 py-3 text-left transition hover:border-blue-400/40 hover:bg-blue-50"
                        }
                      >
                        <span
                          className={
                            isCollision
                              ? "inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-signal"
                              : "inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600"
                          }
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span>
                          <span
                            className={`block text-sm font-extrabold ${isCollision ? "" : "text-navy-900"}`}
                          >
                            {s.id === "collision-repair" ? "Collision" : "Auto body"}
                          </span>
                          <span
                            className={`block text-[0.7rem] ${isCollision ? "text-white/55" : "text-slate-500"}`}
                          >
                            {s.id === "collision-repair" ? "Accident repair" : "Paint & panels"}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                {otherService ? (
                  <>
                    <p className="px-1 pt-1 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-slate-400">
                      Something else
                    </p>
                    <div className="grid gap-2">
                      <button
                        type="button"
                        onClick={() => selectService(otherService.id)}
                        className="group flex w-full items-center gap-3 rounded-2xl border border-dashed border-navy-900/15 bg-white/80 px-3.5 py-3 text-left transition hover:border-blue-400/50 hover:bg-blue-50"
                      >
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mist text-navy-900 transition group-hover:bg-blue-600 group-hover:text-white">
                          <MessageSquare className="h-4 w-4" />
                        </span>
                        <span>
                          <span className="block text-sm font-extrabold text-navy-900">
                            {otherService.label}
                          </span>
                          <span className="block text-[0.7rem] text-slate-500">
                            Tell us what you need
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={showCompletePriceList}
                        disabled={typing}
                        className="group flex w-full items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50 px-3.5 py-3 text-left transition hover:border-blue-400 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-950 text-signal transition group-hover:bg-blue-600 group-hover:text-white">
                          <Receipt className="h-4 w-4" />
                        </span>
                        <span>
                          <span className="block text-sm font-extrabold text-navy-900">
                            Price list
                          </span>
                          <span className="block text-[0.7rem] text-slate-500">
                            Complete posted rates
                          </span>
                        </span>
                      </button>
                    </div>
                  </>
                ) : null}
              </div>
            )}

            {msgs.map((m, i) => (
              <div
                key={`${i}-${m.role}-${m.text.slice(0, 18)}`}
                className={`flex items-end gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.role === "bot" && (
                  <div className="mb-0.5 h-7 w-7 shrink-0 overflow-hidden rounded-lg ring-1 ring-navy-900/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/brand/chatbot-avatar.jpg" alt="" className="h-full w-full object-cover" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] whitespace-pre-wrap px-3.5 py-2.5 text-[0.9rem] leading-relaxed ${
                    m.role === "user"
                      ? "rounded-2xl rounded-br-md bg-gradient-to-br from-blue-600 to-blue-500 text-white shadow-[0_10px_24px_-12px_rgb(26_95_214_/_0.8)]"
                      : "rounded-2xl rounded-bl-md border border-white/80 bg-white/95 text-navy-900 shadow-[0_8px_24px_-16px_rgb(10_31_61_/_0.35)]"
                  }`}
                >
                  {m.text}
                  {m.details ? (
                    <details className="mt-2 text-xs leading-relaxed text-slate-600">
                      <summary className="cursor-pointer font-bold text-navy-900">Details</summary>
                      <p className="mt-1">{m.details}</p>
                    </details>
                  ) : null}
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex items-end gap-2">
                <div className="h-7 w-7 shrink-0 overflow-hidden rounded-lg ring-1 ring-navy-900/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/brand/chatbot-avatar.jpg" alt="" className="h-full w-full object-cover" />
                </div>
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-white/80 bg-white px-3.5 py-3 shadow-soft">
                  <span className="chatbot-dot h-1.5 w-1.5 rounded-full bg-slate-400" />
                  <span className="chatbot-dot h-1.5 w-1.5 rounded-full bg-slate-400 [animation-delay:120ms]" />
                  <span className="chatbot-dot h-1.5 w-1.5 rounded-full bg-slate-400 [animation-delay:240ms]" />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Composer */}
          {(step === "greeting" || step === "questions" || step === "contact") && (
            <div className="shrink-0 border-t border-line/80 bg-white/95 p-3 backdrop-blur">
              {serviceId && (step === "questions" || step === "contact") ? (
                <button
                  type="button"
                  onClick={askSelectedServicePrice}
                  disabled={typing}
                  className="mb-2 inline-flex min-h-11 w-full items-center justify-center rounded-2xl border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-bold text-navy-900 transition hover:border-blue-400 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Want to know this service price
                </button>
              ) : null}
              <div className="mb-2 flex items-center justify-between px-1">
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-slate-400">
                  {step === "greeting"
                    ? "Ask about a posted price"
                    : step === "questions"
                      ? `Question ${qIndex + 1} of ${service?.questions.length || 3}`
                      : `Contact ${contactIdx + 1} of 3`}
                </p>
                <p className="text-[0.68rem] font-semibold text-slate-400">Press Enter to send</p>
              </div>
              <div className="flex gap-2">
                {step === "questions" && qIndex > 0 && (
                  <button
                    type="button"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-line text-slate-500 transition hover:bg-mist"
                    aria-label="Back"
                    onClick={() => {
                      setQIndex((i) => Math.max(0, i - 1));
                      setAnswers((a) => a.slice(0, -1));
                    }}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                )}
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onSend();
                  }}
                  placeholder={
                    step === "greeting"
                      ? "Ask a price or name a service…"
                      : "Answer, or ask the price…"
                  }
                  className="min-w-0 flex-1 rounded-2xl border border-line bg-mist/80 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/15"
                />
                <button
                  type="button"
                  onClick={onSend}
                  disabled={!input.trim()}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-[0_10px_20px_-10px_rgb(26_95_214_/_0.9)] transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Send"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {(step === "done" || step === "error") && (
            <div className="grid shrink-0 gap-2 border-t border-line bg-white p-3 sm:grid-cols-2">
              <a href={business.phoneHref} className="btn-primary !min-h-11 !text-sm">
                <Phone className="h-4 w-4" />
                Call shop
              </a>
              <button type="button" className="btn-ghost-dark !min-h-11 !text-sm" onClick={reset}>
                New request
              </button>
            </div>
          )}
          </div>

          <div className="pointer-events-auto mt-2.5 flex justify-end md:mt-3" data-chat-keep-open>
            {launcherFab}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))] right-3 z-[60] flex items-end gap-3 md:bottom-6 md:right-6">
      {!handheld && !hideLauncher && showTeaserBubble && teaser && (
        <button
          type="button"
          onClick={() => openChat()}
          className="chatbot-teaser group relative mb-2 hidden max-w-[220px] rounded-2xl rounded-br-md border border-navy-900/10 bg-paper px-4 py-3 text-left shadow-lift transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-18px_rgb(10_31_61_/_0.45)] lg:block md:max-w-[240px]"
          aria-label={`Open chat: ${teaser.headline}`}
        >
          <span className="absolute -right-1.5 bottom-3 h-3 w-3 rotate-45 border-b border-r border-navy-900/10 bg-paper" />
          <span key={teaserKey} className="chatbot-teaser-copy block">
            <span className="block text-[0.68rem] font-bold uppercase tracking-[0.14em] text-blue-600">
              {teaser.eyebrow}
            </span>
            <span className="mt-1 block text-sm font-extrabold leading-snug text-navy-900">
              {teaser.headline}
            </span>
            <span className="mt-1 block text-xs leading-snug text-slate-500">{teaser.sub}</span>
            {!pathService && (
              <span className="mt-2 flex gap-1" aria-hidden="true">
                {chatTeasers.map((t) => (
                  <span
                    key={t.serviceId}
                    className={`h-1 w-1 rounded-full ${
                      t.serviceId === teaser.serviceId ? "bg-blue-600" : "bg-slate-300"
                    }`}
                  />
                ))}
              </span>
            )}
          </span>
        </button>
      )}

      {/* Shared column width = FAB so rail icons sit on the same center axis */}
      <div className="flex w-[4.25rem] flex-col items-center gap-2.5">
        <FloatingContactRail />
        {!hideLauncher && launcherFab}
      </div>
    </div>
  );
}
