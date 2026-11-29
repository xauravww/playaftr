import React from 'react';

export default function PageHeader({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro: string;
}) {
  return (
    <header className="border-b-2 border-[#09090B] bg-[#D2E823]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        <span className="inline-block px-2.5 py-1 bg-[#09090B] text-[#D2E823] font-mono-code text-[11px] font-bold uppercase rounded">
          {eyebrow}
        </span>
        <h1 className="font-dela text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight text-[#09090B] mt-4 max-w-3xl leading-tight">
          {title}
        </h1>
        <p className="font-space text-sm sm:text-base text-[#09090B]/85 max-w-xl mt-3">
          {intro}
        </p>
      </div>
    </header>
  );
}
