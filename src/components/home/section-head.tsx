/** A section's title and one or two lines under it (DESIGN.md §4: both at most two lines). */
export function SectionHead({ id, title, lede, mobileLede }: { id: string; title: React.ReactNode; lede: string; mobileLede?: string }) {
  return (
    <div>
      <h2 id={id} className="max-w-[22ch] text-[2rem] leading-[1.04] font-semibold tracking-[-0.045em] text-balance sm:text-[2.75rem] lg:text-[3.25rem]">
        {title}
      </h2>
      <p className="mt-3.5 max-w-[37rem] text-[16px] leading-normal text-pretty text-muted lg:text-[17px]">
        {mobileLede ? (
          <>
            <span className="sm:hidden">{mobileLede}</span>
            <span className="max-sm:hidden">{lede}</span>
          </>
        ) : (
          lede
        )}
      </p>
    </div>
  )
}
