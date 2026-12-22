/** Immediate chat launcher shown while the assistant bundle is still loading. */
export function ChatbotLauncherFallback() {
  return (
    <div
      className="pointer-events-none fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))] right-3 z-[60] flex items-end md:bottom-6 md:right-6"
      aria-hidden="true"
    >
      <div className="relative flex h-[4.25rem] w-[4.25rem] items-center justify-center rounded-full shadow-lift">
        <span className="absolute inset-0 rounded-full bg-navy-950" />
        <span className="absolute -inset-0.5 rounded-full bg-gradient-to-br from-blue-500 via-navy-800 to-signal opacity-90" />
        <span className="relative flex h-[3.85rem] w-[3.85rem] items-center justify-center overflow-hidden rounded-full bg-navy-950 ring-2 ring-white/20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/chatbot-avatar.jpg" alt="" className="h-full w-full object-cover" />
        </span>
        <span className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-400 ring-2 ring-navy-950" />
      </div>
    </div>
  );
}
