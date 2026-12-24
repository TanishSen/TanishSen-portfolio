import { CopyAddress } from "@/components/contact/copy-address";
import { Waveform } from "@/components/contact/waveform";
import { DRIBBBLE_URL, EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/lib/constants";

const places = [
  { name: "GitHub", href: GITHUB_URL },
  { name: "LinkedIn", href: LINKEDIN_URL },
  { name: "Dribbble", href: DRIBBBLE_URL },
];

export function ContactSection() {
  return (
    <div className="relative overflow-clip bg-[#1e2866] text-white">
      <div className="wrap pt-[clamp(6rem,11vw,11rem)]">
        <h2 data-title className="text-[clamp(3rem,1rem+9.6vw,10.5rem)] leading-[0.9] font-semibold tracking-[-0.055em] text-balance">
          Let&apos;s Compose Together
        </h2>

        <div className="mt-14 grid gap-x-8 gap-y-12 md:mt-20 lg:grid-cols-12">
          <div data-in className="lg:col-span-7">
            <p className="font-voice text-[clamp(1.35rem,1.1rem+0.85vw,1.875rem)] leading-snug tracking-normal text-indigo-100">
              Let&apos;s create something that resonates.
            </p>
            <a
              href={`mailto:${EMAIL}?subject=Hello`}
              className="mt-4 inline-block py-1 text-[clamp(1.375rem,0.9rem+2.2vw,3rem)] leading-tight font-medium tracking-[-0.04em] underline decoration-white/35 decoration-1 underline-offset-[0.18em] transition-colors duration-200 hover:decoration-white focus-visible:outline-white"
            >
              {EMAIL}
            </a>
            <div className="mt-4">
              <CopyAddress address={EMAIL} />
            </div>
          </div>

          <ul data-in className="lg:col-span-4 lg:col-start-9">
            {places.map(({ name, href }) => (
              <li key={name} className="border-t border-white/20 last:border-b">
                <a
                  href={href}
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="flip block overflow-hidden py-4 text-[clamp(1.5rem,1.25rem+1.05vw,2.25rem)] leading-none font-medium tracking-[-0.04em] focus-visible:outline-white"
                >
                  <FlipWord>{name}</FlipWord>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Waveform />
    </div>
  );
}

/** The letters roll over one after the other while the pointer is on the link. */
function FlipWord({ children }: { children: string }) {
  return (
    <>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" className="flex h-[1.15em] overflow-hidden leading-[1.15]">
        {children.split("").map((letter, i) => (
          <span key={i} className="flip-letter" style={{ transitionDelay: `${i * 22}ms` }}>
            <span className="block">{letter}</span>
            <span className="text-accent block">{letter}</span>
          </span>
        ))}
      </span>
    </>
  );
}
