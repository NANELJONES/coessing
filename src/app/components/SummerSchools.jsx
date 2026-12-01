import React from 'react'

const RELATED_PROGRAMS = [
  {
    name: 'Coastal Ocean Environment School — Western Indian Ocean (COES-WIO)',
    description:
      'Sister school (established 2025) strengthening ocean and environmental sciences capacity across East Africa and the Western Indian Ocean.',
    href: 'https://coeswio.org/',
  },
  {
    name: 'Gulf of Guinea Ocean Sciences Summer School (GGOSSS)',
    description: 'A summer school for Francophone ocean scientists in West Africa.',
    href: 'https://www.ggosss.org/',
  },
]

const SummerSchools = () => {
  return (
    <section className="w-full py-12">
      <h2 className="!text-[3em] md:!text-[4em] text-white mb-4">Affiliated Summer Schools</h2>
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        {RELATED_PROGRAMS.map((program) => (
          <a
            key={program.name}
            href={program.href}
            target="_blank"
            rel="noopener noreferrer"
            className="border border-white/20 bg-white/5 backdrop-blur-sm p-6 hover:bg-white/10 hover:border-white/40 transition-all duration-300"
          >
            <h3 className="text-white font-semibold leading-snug mb-2">{program.name}</h3>
            <p className="text-white/80 leading-relaxed">{program.description}</p>
          </a>
        ))}
      </div>

      <h3 className="text-xl md:text-2xl text-white mt-12 mb-4">Umbrella Organization</h3>
      <a
        href="https://www.globaloceancorps.org/"
        target="_blank"
        rel="noopener noreferrer"
        className="block border border-white/20 bg-white/5 backdrop-blur-sm p-6 hover:bg-white/10 hover:border-white/40 transition-all duration-300 max-w-[520px]"
      >
        <p className="text-white font-semibold leading-snug mb-2">Global Ocean Corps</p>
        <p className="text-white/80 leading-relaxed">
          A UN Ocean Decade Program supporting exchange modalities such as COESSING, COES-WIO, GGOSSS and other affiliated actions.
        </p>
      </a>
    </section>
  )
}

export default SummerSchools
