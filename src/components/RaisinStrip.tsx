const COLORS = ['golden', 'green', 'brown', 'black'];

/** Decorative moving row of raisins between the hero and the page content. */
export function RaisinStrip() {
  const row = Array.from({ length: 32 }, (_, i) => i);
  return (
    <div className="strip-wrap overflow-hidden bg-[#F2B63D] py-2 sm:py-2.5 shadow-inner" aria-hidden="true">
      <div className="strip-track flex w-max items-center">
        {[...row, ...row].map((i, n) => (
          <img
            key={n}
            src={`/raisins/${COLORS[i % 4]}-${((i >> 2) % 4) + 1}.webp`}
            alt=""
            className="w-10 h-10 sm:w-12 sm:h-12 mx-2.5 sm:mx-3 object-contain drop-shadow-[0_3px_4px_rgba(42,16,32,0.28)] transition-transform duration-300 hover:scale-125"
            style={{ rotate: `${(i * 47) % 90 - 45}deg` }}
          />
        ))}
      </div>
    </div>
  );
}
