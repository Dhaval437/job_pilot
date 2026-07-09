import Image from "next/image";

export function Testimonial() {
  return (
    <section className="w-full py-16 md:py-24">
      <div className="mx-auto max-w-[1440px] px-6 text-center">
        <p className="text-xs font-medium tracking-widest uppercase text-accent">
          Success Stories
        </p>

        <blockquote className="mt-8 max-w-2xl mx-auto">
          <p className="text-xl md:text-2xl font-semibold text-text-primary leading-relaxed">
            &ldquo;I used to spend my evenings copy-pasting resumes. Now I open
            my dashboard to see interviews waiting. It feels like cheating. Had 3
            offers on the table simultaneously.&rdquo;
          </p>
        </blockquote>

        <div className="mt-8 flex flex-col items-center gap-3">
          <Image
            src="/images/user-icon.png"
            alt="Tom Wilson"
            width={48}
            height={48}
            className="rounded-full"
          />
          <div>
            <p className="text-sm font-semibold text-text-primary">
              Tom Wilson
            </p>
            <p className="text-xs text-text-muted">Junior Developer</p>
          </div>
        </div>
      </div>
    </section>
  );
}
