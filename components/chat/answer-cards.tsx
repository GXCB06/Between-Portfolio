import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { SKILL_SETS } from "@/lib/chat/skills";
import type { AnswerCards as Cards } from "@/lib/chat/types";
import { OPPORTUNITIES } from "@/lib/constants";
import { CONTACT_URL, EXTERNAL_LINK_PROPS, OPPORTUNITIES_SECTION_ID } from "@/lib/links";
import { cn } from "@/lib/utils";

export function AnswerCards({ pages, skills, lookingFor, contact }: Cards) {
  return (
    <div className="chat-reveal mt-8 space-y-8">
      {skills && <SkillSets />}
      {pages.length > 0 && (
        <ul className="chat-deal grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
          {pages.map((page) => (
            <li key={page.href}>
              <Link href={page.href} className="group block rounded-[10px] outline-offset-4">
                <div className="relative aspect-[1414/2000] overflow-hidden rounded-[10px] bg-[#F5F5F5] shadow-[0_0_4px_rgba(0,0,0,0.25)] transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_14px_34px_rgba(0,0,0,0.16)]">
                  <Image
                    src={page.image}
                    alt=""
                    fill
                    sizes="(max-width: 639px) 45vw, 210px"
                    className="object-cover"
                  />
                </div>
                <p className="mt-3 text-[14px] font-semibold leading-[1.35] text-black">
                  {page.title}
                </p>
                <p className="mt-0.5 text-[13px] text-[#666666]">{page.book}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {lookingFor && (
        <ul className="chat-deal grid gap-3 sm:grid-cols-3">
          {OPPORTUNITIES.map(({ id, title, tagline, description, tagBg, tagText }) => (
            <li key={id}>
              <Link
                href={`/#${OPPORTUNITIES_SECTION_ID}`}
                className="block h-full rounded-[16px] p-4 transition-transform duration-300 hover:-translate-y-1"
                style={{ backgroundColor: tagBg }}
              >
                <p className="text-[15px] font-bold text-black">{title}</p>
                <p className="mt-0.5 text-[13px] font-semibold" style={{ color: tagText }}>
                  {tagline}
                </p>
                <p className="mt-2 text-[13px] leading-[1.45] text-[#494949]">{description}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {contact && <ContactButton />}
    </div>
  );
}

function SkillSets() {
  const order = SKILL_SETS.flatMap(({ skills }) => skills);

  return (
    <div className="flex flex-wrap gap-x-8 gap-y-7">
      {SKILL_SETS.map(({ title, skills }) => (
        <section key={title}>
          <h2 className="text-[13px] font-semibold text-[#666666]">{title}</h2>
          <ul className="-ml-2 mt-3 flex flex-wrap gap-x-2 gap-y-4">
            {skills.map((skill) => {
              const { name, logo, level } = skill;
              return (
                <li
                  key={name}
                  className="chat-pop flex w-[76px] flex-col items-center text-center"
                  style={{ animationDelay: `${order.indexOf(skill) * 40}ms` }}
                >
                  <span className="flex h-[60px] w-[60px] items-center justify-center rounded-[16px] bg-[#F5F5F5]">
                    <Image
                      src={logo}
                      alt=""
                      width={36}
                      height={36}
                      loading="eager"
                      unoptimized
                      className="h-9 w-9 object-contain"
                    />
                  </span>
                  <span className="mt-2 text-[13px] font-medium leading-[1.3] text-black">
                    {name}
                  </span>
                  {level && <span className="text-[12px] text-[#666666]">{level}</span>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function ContactButton() {
  return (
    <a
      href={CONTACT_URL}
      {...EXTERNAL_LINK_PROPS}
      className={cn(buttonVariants({ size: "lg" }), "font-semibold")}
    >
      Contact me
      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
