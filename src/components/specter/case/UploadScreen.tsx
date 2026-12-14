import { sampleCase } from "@/components/specter/lib/data/case";
import { precedentList } from "@/components/specter/lib/data/precedents";
import { CaseDocuments } from "@/components/specter/upload/CaseDocuments";

/** Specter's Upload screen, as the app draws it, scrolling inside its window. */
export default function UploadScreen() {
  return (
    <div className="h-full overflow-y-auto overscroll-contain px-5 py-6 sm:px-8 sm:py-8">
      <div className="max-w-3xl">
        <p className="text-xs tracking-wide text-[#8f8f8f] uppercase">{sampleCase.client.role}</p>
        <h3 className="mt-3 text-[28px] font-semibold leading-[1.15] tracking-tight sm:text-4xl">{sampleCase.title}</h3>
        <p className="mt-3 max-w-2xl text-sm leading-[22px] text-[#cdcdcd]">{sampleCase.summary}</p>

        <CaseDocuments caseTitle={sampleCase.title} documents={sampleCase.documents} />

        <section className="mt-10">
          <h4 className="text-sm font-medium">Relevant precedents</h4>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {precedentList.map((p) => (
              <li key={p.id} className="rounded-2xl border border-[#262626] bg-[#1a1a1a] p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-medium">{p.name}</p>
                  <span className="text-xs text-[#8f8f8f]">{Math.round(p.relevance * 100)}%</span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#8f8f8f]">{p.year}</p>
                <p className="mt-2.5 text-sm leading-[22px] text-[#cdcdcd]">{p.holding}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
