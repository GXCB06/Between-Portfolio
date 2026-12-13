import { z } from "zod";
import { MAX_LINKS, MAX_PAGES, NOTES_MAX, SLUG_MAX, SLUG_PATTERN } from "@/lib/studio/types";

const text = (max: number) =>
  z.string().trim().max(max, `มีข้อความที่ยาวเกิน ${max} ตัวอักษร`);

export const slugSchema = z.string().max(SLUG_MAX).regex(SLUG_PATTERN);

const linkSchema = z.object({
  label: text(60).min(1, "ใส่ชื่อปุ่มลิงก์ให้ครบ"),
  // Only web addresses: a javascript: link would run in visitors' browsers.
  href: z
    .url({
      protocol: /^https?$/,
      hostname: z.regexes.domain,
      error: "ลิงก์ต้องเป็นที่อยู่เว็บเต็ม เช่น https://example.com",
    })
    .max(2000),
});

const pageSchema = z.object({
  id: z.string().min(1).max(100),
  image: z.string().min(1).max(500),
  title: text(120),
  section: text(80),
  links: z.array(linkSchema).max(MAX_LINKS).optional(),
  featured: z.number().positive().optional(),
  notes: text(NOTES_MAX).optional(),
});

export const contentSchema = z.object({
  title: text(100).min(1, "ใส่ชื่อเล่มก่อน"),
  tabLabel: text(30),
  period: text(40),
  description: text(300),
  pages: z.array(pageSchema).max(MAX_PAGES, `ใส่ได้ไม่เกิน ${MAX_PAGES} หน้าต่อเล่ม`),
});
