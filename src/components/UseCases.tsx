import { useCases } from "../content";

const layout = [
  "lg:col-span-7",
  "lg:col-span-4 lg:col-start-9 lg:mt-24",
  "lg:col-span-5 lg:col-start-2 lg:mt-2",
  "lg:col-span-5 lg:col-start-8 lg:mt-14",
  "lg:col-span-6 lg:col-start-1 lg:mt-2",
  "lg:col-span-4 lg:col-start-8 lg:mt-16",
];

export function UseCases() {
  return (
    <section
      id="use-cases"
      aria-labelledby="use-cases-title"
      className="border-t border-ink/10 bg-paper-2/60 py-20 lg:py-28"
    >
      <div className="shell">
        <div className="grid gap-6 lg:grid-cols-12">
          <h2 id="use-cases-title" className="display-2 max-w-[20ch] text-ink lg:col-span-7">
            Made for the ten minutes before, and the two hours after.
          </h2>
          <p className="lede max-w-[38ch] text-ink/70 lg:col-span-4 lg:col-start-9 lg:pt-2">
            DropCircle fits the short, real gatherings that never need a permanent group.
          </p>
        </div>

        <div className="mt-14 grid gap-x-10 gap-y-0 lg:mt-16 lg:grid-cols-12">
          {useCases.map((useCase, index) => (
            <article
              key={useCase.id}
              className={`rule py-7 lg:py-6 ${layout[index]}`}
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3
                  className={`font-display font-semibold tracking-[-0.025em] text-ink ${
                    index === 0 ? "text-[1.9rem] leading-[1.05] sm:text-[2.3rem]" : "text-[1.5rem] leading-[1.1]"
                  }`}
                >
                  {useCase.title}
                </h3>
                <span className="tag-xs shrink-0 text-ink/40">{useCase.when}</span>
              </div>
              <p className="mt-3 max-w-[42ch] text-[0.9375rem] leading-relaxed text-ink/65">
                {useCase.copy}
              </p>
            </article>
          ))}

          <div className="rule py-7 lg:col-span-7 lg:col-start-3 lg:mt-10 lg:py-7">
            <p className="font-display text-[1.1rem] font-medium leading-snug tracking-tight text-ink/75">
              If the group will not exist next month, the room should not either.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
