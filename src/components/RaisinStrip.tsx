const COLORS = ['golden', 'green', 'brown', 'black'];

/** Decorative moving row of raisins between the hero and the page content. */
export function RaisinStrip() {
  const row = Array.from({ length: 32 }, (_, i) => i);
  return (
    <div className="overflow-hidden bg-[#F2B63D] py-2" aria-hidden="true">
      <div className="strip-track flex w-max">
        {[...row, ...row].map((i, n) => (
          <img
            key={n}
            src={`/raisins/${COLORS[i % 4]}-${((i >> 2) % 4) + 1}.webp`}
            alt=""
            className="w-12 h-12 mx-3"
            style={{ rotate: `${(i * 47) % 90 - 45}deg` }}
          />
        ))}
      </div>
    </div>
  );
}
