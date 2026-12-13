import Link from "next/link";
import { signInAction, signOutAction } from "@/app/studio/actions";
import { NewPortfolio } from "@/components/studio/new-portfolio";
import { PortfolioList } from "@/components/studio/portfolio-list";
import { ErrorMessage } from "@/components/studio/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { getMissingSetup, getOwner } from "@/lib/studio/access";
import { listStudioPortfolios } from "@/lib/studio/store";

interface StudioPageProps {
  searchParams: Promise<{ error?: string | string[] }>;
}

export default async function StudioPage({ searchParams }: StudioPageProps) {
  const owner = await getOwner();
  if (!owner) return <SignIn error={(await searchParams).error} />;

  const portfolios = await listStudioPortfolios();

  return (
    <main id="main-content" className="mx-auto max-w-[860px] px-5 pb-24 pt-8 sm:px-8 md:pt-12">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-[14px] text-[#666666]">
        <p className="min-w-0 truncate">{owner}</p>
        <form action={signOutAction}>
          <Button type="submit" variant="ghost" className="-mr-3 px-3">
            ออกจากระบบ
          </Button>
        </form>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[32px] font-bold leading-tight tracking-[-0.01em] text-black md:text-[40px]">
          พอร์ตของฉัน
        </h1>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/studio/questions"
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            คำถามที่เข้ามา
          </Link>
          <NewPortfolio />
        </div>
      </div>

      <div className="mt-8">
        {portfolios.length > 0 ? (
          <PortfolioList portfolios={portfolios} />
        ) : (
          <p className="rounded-[20px] bg-[#F7F7F7] px-6 py-14 text-center text-[16px] text-[#494949]">
            ยังไม่มีพอร์ต กด “เพิ่มพอร์ต” เพื่อเริ่มเล่มแรก
          </p>
        )}
      </div>
    </main>
  );
}

function SignIn({ error }: { error?: string | string[] }) {
  const missing = getMissingSetup();

  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-screen max-w-[420px] flex-col justify-center gap-5 px-5 py-16"
    >
      <h1 className="text-[36px] font-bold leading-tight tracking-[-0.01em] text-black">Studio</h1>
      {missing.length > 0 ? (
        <div className="text-[15px] leading-[1.6] text-[#494949]">
          <p>ยังตั้งค่าไม่ครบ เพิ่มค่าเหล่านี้ใน Vercel แล้ว deploy ใหม่</p>
          <ul className="mt-3 space-y-1 font-mono text-[13px] text-black">
            {missing.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          <p className="text-[15px] leading-[1.6] text-[#494949]">
            หน้าจัดการพอร์ต เข้าได้เฉพาะเจ้าของเว็บ
          </p>
          {error && (
            <ErrorMessage>
              {error === "AccessDenied"
                ? "บัญชี Google นี้ไม่มีสิทธิ์เข้า Studio ลองเลือกบัญชีอื่น"
                : "เข้าสู่ระบบไม่สำเร็จ ลองใหม่อีกครั้ง"}
            </ErrorMessage>
          )}
          <form action={signInAction}>
            <Button type="submit" size="lg" className="h-12 w-full text-[15px]">
              เข้าสู่ระบบด้วย Google
            </Button>
          </form>
        </>
      )}
    </main>
  );
}
