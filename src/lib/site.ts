import { Blocks, Monitor, Search, Smartphone, type LucideIcon } from "lucide-react";
import type { MessageStatus } from "./types";

export const BRAND = "AİSURİX.WEB";
export const FOUNDER = "Onur Turğut";

export const NAV_ITEMS = [
  { label: "Hakkımda", href: "#hakkimda" },
  { label: "Hizmetler", href: "#hizmetler" },
  { label: "Projeler", href: "#projeler" },
  { label: "İletişim", href: "#iletisim" },
] as const;

export interface Service {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

export const SERVICES: Service[] = [
  {
    number: "01",
    title: "Web Sitesi Geliştirme",
    description:
      "Modern, hızlı, mobil uyumlu ve kullanıcı deneyimi odaklı web siteleri geliştiriyorum. İşletmelerin dijital dünyadaki varlığını güçlendiren profesyonel çözümler sunuyorum.",
    icon: Monitor,
  },
  {
    number: "02",
    title: "Mobil Uygulama Geliştirme",
    description:
      "İşletmelerin ve kullanıcıların ihtiyaçlarına uygun, modern arayüzlere sahip mobil uygulama deneyimleri tasarlıyorum.",
    icon: Smartphone,
  },
  {
    number: "03",
    title: "İşletmelere Özel Yazılım",
    description:
      "İşletmelerin operasyonel süreçlerini dijitalleştiren yönetim panelleri, otomasyon sistemleri ve özel yazılım çözümleri geliştiriyorum.",
    icon: Blocks,
  },
  {
    number: "04",
    title: "SEO & GEO",
    description:
      "İşletmelerin geleneksel arama motorlarında ve üretken yapay zekâ destekli arama sistemlerinde dijital görünürlüğünü geliştirmeye yönelik optimizasyon çalışmaları gerçekleştiriyorum.",
    icon: Search,
  },
];

export const SERVICE_OPTIONS = [
  "Web sitesi geliştirme",
  "Mobil uygulama geliştirme",
  "İşletmelere özel yazılım",
  "SEO & GEO",
  "Diğer",
] as const;

export const PROJECT_CATEGORIES = [
  "Web Sitesi",
  "Mobil Uygulama",
  "Özel Yazılım",
  "SEO & GEO",
] as const;

export const MESSAGE_STATUS_LABELS: Record<MessageStatus, string> = {
  new: "Yeni",
  read: "Okundu",
  in_talks: "Görüşülüyor",
  replied: "Yanıtlandı",
  done: "Tamamlandı",
  archived: "Arşivlendi",
};

export const FAQS = [
  {
    q: "Hangi hizmetleri sunuyorsunuz?",
    a: "Web sitesi geliştirme, mobil uygulama, işletmelere özel yazılım, SEO ve GEO optimizasyonu hizmetleri sunuyorum.",
  },
  {
    q: "Web sitesi fiyatları nasıl belirleniyor?",
    a: "Fiyatlandırma projenin kapsamına, tasarım ihtiyaçlarına ve teknik özelliklerine göre belirlenir.",
  },
  {
    q: "Bir projenin teslim süresi ne kadar?",
    a: "Teslim süresi projenin kapsamına ve teknik gereksinimlerine göre belirlenir.",
  },
  {
    q: "Web siteleri mobil uyumlu mu?",
    a: "Web siteleri masaüstü, tablet ve mobil cihazlara uyumlu responsive tasarım prensipleriyle geliştirilir.",
  },
  {
    q: "SEO ve GEO arasındaki fark nedir?",
    a: "SEO geleneksel arama motorlarındaki görünürlüğü, GEO ise üretken yapay zekâ destekli arama ve yanıt sistemlerindeki görünürlüğü geliştirmeyi hedefler.",
  },
  {
    q: "Mevcut web sitemi yenileyebilir misiniz?",
    a: "Mevcut web sitenizin tasarımını, performansını ve teknik altyapısını analiz ederek yenileme çalışmaları planlayabilirim.",
  },
  {
    q: "Proje sonrasında teknik destek sağlıyor musunuz?",
    a: "Teknik destek, bakım ve güncelleme hizmetleri projenin ihtiyaçlarına göre ayrıca planlanabilir.",
  },
  {
    q: "Nasıl çalışmaya başlayabiliriz?",
    a: "İletişim formu üzerinden projenizin detaylarını paylaşarak ilk görüşmeyi başlatabilirsiniz.",
  },
] as const;

export const EN_SERVICES: Service[] = [
  {
    ...SERVICES[0],
    title: "Website Development",
    description:
      "I build fast, responsive websites that make it easy for people to discover and use your business online.",
  },
  {
    ...SERVICES[1],
    title: "Mobile App Development",
    description:
      "I design mobile apps with intuitive interfaces tailored to your business and its users.",
  },
  {
    ...SERVICES[2],
    title: "Custom Business Software",
    description:
      "I build dashboards, automation tools and custom software to streamline your daily operations.",
  },
  {
    ...SERVICES[3],
    description:
      "I help businesses improve their visibility in traditional search engines and AI-powered search experiences.",
  },
];
export const EN_OPTIONS = [
  "Website development",
  "Mobile app development",
  "Custom business software",
  "SEO & GEO",
  "Other",
];
export const EN_FAQS = [
  {
    q: "What services do you offer?",
    a: "I offer website and mobile app development, custom business software, SEO and GEO.",
  },
  {
    q: "How much does a website cost?",
    a: "Pricing depends on the scope, design requirements and technical features of the project.",
  },
  {
    q: "How long does a project take?",
    a: "Delivery times depend on the scope and technical requirements.",
  },
  {
    q: "Are your websites mobile-friendly?",
    a: "Yes. I design responsive websites for desktops, tablets and mobile phones.",
  },
  {
    q: "What is the difference between SEO and GEO?",
    a: "SEO improves visibility in traditional search engines. GEO focuses on AI-powered search and answer engines.",
  },
  {
    q: "Can you redesign my existing website?",
    a: "Yes. I can review its design, performance and technical setup and plan improvements.",
  },
  {
    q: "Do you offer technical support after launch?",
    a: "I can arrange ongoing support, maintenance and updates based on your project’s needs.",
  },
  {
    q: "How do we get started?",
    a: "Share your project details through the contact form to start the conversation.",
  },
];
