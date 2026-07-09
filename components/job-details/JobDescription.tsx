import type { JobDetail } from "@/types";

// A labeled bullet list, rendered only when the list has entries.
function BulletList({ title, items }: { title: string; items: string[] | null }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm text-text-secondary leading-relaxed">
            <span className="mt-2 h-1 w-1 rounded-full bg-text-muted shrink-0" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Job Description: renders the structured fields captured at discovery time
// (about_role + responsibilities / requirements / nice_to_have / benefits).
export function JobDescription({ job }: { job: JobDetail }) {
  const hasContent =
    job.about_role ||
    (job.responsibilities?.length ?? 0) > 0 ||
    (job.requirements?.length ?? 0) > 0 ||
    (job.nice_to_have?.length ?? 0) > 0 ||
    (job.benefits?.length ?? 0) > 0 ||
    job.about_company;

  return (
    <section className="bg-surface border border-border rounded-2xl p-6 shadow-sm space-y-5">
      <h2 className="text-base font-semibold text-text-primary">Job Description</h2>

      {!hasContent ? (
        <p className="text-sm text-text-muted italic">
          No description details were captured for this job.
        </p>
      ) : (
        <>
          {job.about_role && (
            <p className="text-sm text-text-secondary leading-relaxed">{job.about_role}</p>
          )}
          <BulletList title="Responsibilities" items={job.responsibilities} />
          <BulletList title="Requirements" items={job.requirements} />
          <BulletList title="Nice to Have" items={job.nice_to_have} />
          <BulletList title="Benefits" items={job.benefits} />
          {job.about_company && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-text-primary">About the Company</h3>
              <p className="text-sm text-text-secondary leading-relaxed">{job.about_company}</p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
