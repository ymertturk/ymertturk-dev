import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'tr' | 'en';

export interface Work {
    id: string;
    area: string;
    title: string;
    summary: string;
    points?: string[];
    tech: string[];
    status?: string;
    /** Kullanılabilir araç: belirgin "Dene" düğmesi */
    tryUrl?: string;
    /** Dış bağlantı (site) */
    url?: string;
    urlLabel?: string;
    /** İkinci bağlantı (ör. önce/sonra sunumu) */
    extra?: { url: string; label: string };
    /** Ekran görüntüleri: masaüstü + telefon */
    shots?: { pc: string; tel: string; alt: string };
    wide?: boolean;
    archived?: boolean;
}

export interface Locale {
    navWork: string;
    navTools: string;
    navAbout: string;
    navContact: string;
    menu: string;

    heroEyebrow: string;
    heroTitle: string;
    heroLead: string;
    heroCtaWork: string;
    heroCtaTool: string;
    nowLabel: string;
    now: { role: string; place: string }[];

    toolsLabel: string;
    toolsTitle: string;
    toolTitle: string;
    toolLead: string;
    toolFeatures: string[];
    toolCta: string;
    toolNote: string;
    toolSame: string;

    term: { kind: 'cmd' | 'out'; text: string }[];
    pipeline: { label: string; sub: string }[];
    pipelineTitle: string;

    workLabel: string;
    workTitle: string;
    workLead: string;
    archiveTitle: string;
    tryLabel: string;
    visitLabel: string;
    works: Work[];

    aboutLabel: string;
    aboutTitle: string;
    aboutP1: string;
    aboutP2: string;
    stackTitle: string;
    stack: { group: string; items: string }[];

    contactLabel: string;
    contactTitle: string;
    contactLead: string;
    contactEmail: string;
    contactPhone: string;
    contactWeb: string;
    contactCompany: string;
    contactCompanyValue: string;

    footerRights: string;
}

const TR_MARKETS = 'Amazon, Trendyol, Hepsiburada, n11, İdefix, Pazarama, PTTAvm ve Çiçeksepeti';
const EN_MARKETS = 'Amazon, Trendyol, Hepsiburada, n11, İdefix, Pazarama, PTTAvm and Çiçeksepeti';

const tr: Locale = {
    navWork: 'Çalışmalar',
    navTools: 'Araçlar',
    navAbout: 'Hakkımda',
    navContact: 'İletişim',
    menu: 'Menü',

    heroEyebrow: 'Yazılım · E-ticaret operasyonu · Atletizm teknolojisi',
    heroTitle: 'Gerçek bir işi her gün çalıştıran yazılımlar geliştiriyorum.',
    heroLead:
        'Babil Ticaret’in pazaryeri, fiyat, stok ve sipariş altyapısını kuruyor ve işletiyorum. Atletizmde fotofiniş, sonuç ve puanlama araçları yazıyorum.',
    heroCtaWork: 'Çalışmaları gör',
    heroCtaTool: 'WA Puan Hesaplayıcı’yı dene',
    nowLabel: 'Şu an',
    now: [
        { role: 'Yazılım ve operasyon', place: 'Babil Ticaret' },
        { role: 'IT Manager · Atletizm', place: 'İstanbul 2027 Avrupa Oyunları (TAF)' },
    ],

    toolsLabel: 'Araçlar',
    toolsTitle: 'Herkesin kullanabildiği araçlar',
    toolTitle: 'WA Puan Hesaplayıcı',
    toolLead:
        'Atletizm derecesini Dünya Atletizm puanına, puanı da dereceye çevirir. Sporcu, antrenör ve hakemler için.',
    toolFeatures: [
        'Resmî 2025 tablolarından birebir hesap (162 branş)',
        'Açık hava, salon (kısa pist), yol, yürüyüş, bayrak',
        'Derece ⇄ puan; puanın diğer branşlardaki karşılığı',
        'Dünya Sıralaması puanı: rüzgâr ve derece puanı (2026)',
        'Dekatlon, heptatlon ve pentatlon hesabı',
        'Elle ölçüm, paylaşılabilir bağlantı, Türkçe / İngilizce',
    ],
    toolCta: 'Hesaplayıcıyı aç',
    toolNote: 'Ücretsiz · kayıt gerekmez',
    toolSame: 'Burada gördüğün, sitedeki aracın kendisi: aynı sayfa, aynı hesap. Hiçbir özelliği kısılmadı.',

    term: [
        { kind: 'cmd', text: 'whoami' },
        { kind: 'out', text: 'yusuf-mert-turk' },
        { kind: 'cmd', text: 'cat su-an.json' },
        { kind: 'out', text: '{' },
        { kind: 'out', text: '  "babil": ["pazaryeri", "fiyat", "stok", "sipariş"],' },
        { kind: 'out', text: '  "atletizm": ["fotofiniş", "sonuç", "puanlama"],' },
        { kind: 'out', text: '  "eg2027": "IT Manager · Atletizm"' },
        { kind: 'out', text: '}' },
        { kind: 'cmd', text: 'open ymertturk.dev/wa-calculator' },
        { kind: 'out', text: '100 m · 10.27  →  1115 puan' },
    ],
    pipelineTitle: 'Bir fiyatın yolculuğu',
    pipeline: [
        { label: 'Rakip radarı', sub: 'pazaryeri + Akakçe' },
        { label: 'Strateji motoru', sub: 'marka kuralı' },
        { label: 'Fiyat kapısı', sub: 'zarar · kâr tabanı · sözleşme' },
        { label: 'Pazaryeri', sub: '8 kanal' },
        { label: 'Canlı mutabakat', sub: '15 dk’da bir' },
    ],

    workLabel: 'Çalışmalar',
    workTitle: 'Üzerinde çalıştıklarım',
    workLead: 'Hepsi gerçek bir ihtiyaçtan çıktı.',
    archiveTitle: 'Önceki işler',
    tryLabel: 'Dene',
    visitLabel: 'Siteye git',
    works: [
        {
            id: 'babil-panel',
            area: 'E-ticaret altyapısı',
            title: 'Babil Ticaret pazaryeri paneli',
            summary: `${TR_MARKETS}’ndeki ilanları tek yerden yöneten fiyat, stok ve sipariş sistemi.`,
            points: [
                'Marka bazlı kurallarla dinamik fiyatlama; her ilanın fiyatını tek bir kural belirler.',
                'Tek fiyat kapısı: hiçbir yol zarar, kâr tabanı ya da marka sözleşmesi altına fiyat gönderemez.',
                'Otonom buybox bekçisi: rakip fiyatını okur, strateji sınırları içinde kalarak tepki verir.',
                'Canlı mutabakat: gönderilen fiyat 15 dakikada bir pazaryerinin kendi verisiyle karşılaştırılır.',
                'Sürekli denetim ekranı: salınım, kör radar, kuralsız ilan ve ret döngüsü ölçümleri.',
            ],
            tech: ['Python', 'FastAPI', 'PostgreSQL', 'Playwright', 'Linux'],
            status: 'Canlı',
        },
        {
            id: 'b2b-bots',
            area: 'Tedarik otomasyonu',
            title: 'Tedarikçi B2B sipariş botları',
            summary: 'Pazaryerinden gelen siparişi, ürünü sağlayan dört toptancının B2B sitesine otomatik veren botlar.',
            points: [
                'Sipariş önce eldeki stoktan karşılanır; gereksiz alım yapılmaz.',
                'Son onaydan hemen önce siparişin hâlâ açık olduğu kontrol edilir.',
                'Çift sipariş koruması: sonuç belirsizse otomatik tekrar yok, karar insana kalır.',
                'Barkod ve varyant doğrulaması, süreçler arası oturum kilidi.',
            ],
            tech: ['Python', 'Playwright', 'PostgreSQL'],
            status: 'Canlı',
        },
        {
            id: 'babilticaret',
            area: 'E-ticaret sitesi',
            title: 'babilticaret.com',
            summary: 'Babil Ticaret’in WooCommerce mağazası. Kâr tabanına bağlı, ürün bazlı kampanya motoru; Google Merchant akışı; ürün ve marka sayfalarında soru-cevap ve yapılandırılmış veri. Yeni vitrin tasarımı hazırlanıyor.',
            tech: ['WooCommerce', 'PHP', 'Python', 'Google Merchant'],
            status: 'Canlı · yeni tasarım yolda',
            url: 'https://www.babilticaret.com',
            urlLabel: 'babilticaret.com',
        },
        {
            id: 'kordoncum',
            area: 'Marka ve e-ticaret',
            title: 'Kordoncum',
            summary: 'Saat kordonu markası: kimlik, özel WooCommerce teması ve saate uyumu (genişlik ve malzeme) merkeze alan mağaza. Tedarikçi XML’iyle çalışan sipariş akışı, pazaryerlerine açılış.',
            tech: ['WooCommerce', 'Özel tema', 'XML akışı'],
            status: 'Canlı',
            url: 'https://kordoncum.com',
            urlLabel: 'kordoncum.com',
        },
        {
            id: 'zeymer',
            area: 'B2B ve e-ticaret',
            title: 'Zeymer bayi portalı ve zeymer.com.tr',
            summary: 'Bayiler için sipariş portalı ve WooCommerce sitesi.',
            points: [
                'Bayi girişi, ürün karşılaştırma, sepet, sipariş ve cari ekstre.',
                'Tedarikçi XML’inden 12 saatte bir ürün aktarımı, Excel ile fiyat yönetimi.',
                'Paraşüt fatura entegrasyonu, PWA, sağlık ucu ve yedekleme.',
                'Sitede il/ilçe seçmeli ödeme adresi, mağaza filtreleri, hız paketi.',
            ],
            tech: ['Next.js', 'Prisma', 'WooCommerce', 'PHP'],
            status: 'Canlı',
            url: 'https://zeymer.com.tr',
            urlLabel: 'zeymer.com.tr',
        },
        {
            id: 'istanbul-atletizm',
            area: 'Atletizm · web sitesi',
            title: 'İstanbul Atletizm İl Temsilciliği sitesi',
            summary: 'İl temsilciliğinin sitesi Aralık 2026’da baştan yenilendi: eski tablo düzenli sayfaların yerine atletizm temalı, telefona tam uyumlu yeni tasarım.',
            points: [
                'Tartan pist, kulvarlar ve hareketli koşucularla atletizme özel tasarım.',
                'Sonuç, statü ve programlarda arama ve yıla göre süzme.',
                'Yarış kayıtları için tarihli kartlar.',
                'Duyuru, belge ve kurul üyeleri için şifreli yönetim paneli.',
                'Süresi dolmuş güvenlik sertifikası yenilendi; otomatik yenileme ve https yönlendirmesi.',
            ],
            tech: ['HTML/CSS/JS', 'Python', 'PHP', 'cPanel'],
            status: 'Canlı',
            url: 'https://www.istanbulatletizm.org',
            urlLabel: 'istanbulatletizm.org',
            extra: { url: 'https://www.istanbulatletizm.org/sunum/', label: 'Önce / sonra' },
            shots: { pc: '/img/istanbul-atletizm-pc.jpg', tel: '/img/istanbul-atletizm-tel.jpg', alt: 'İstanbul Atletizm İl Temsilciliği yeni ana sayfa' },
            wide: true,
        },
        {
            id: 'fotofinis',
            area: 'Atletizm teknolojisi',
            title: 'FotoFiniş',
            summary: 'Atletizm yarışmaları için fotofiniş sonuç yazılımı. MacFinish kameralarıyla Hytek uyumlu protokolden, FinishLynx ile dosya üzerinden konuşur.',
            points: [
                'Federasyon Excel’lerinden program, seri ve start listeleri.',
                'Sonuç onayı; seri, kategori ve genel sıralamalar.',
                'Seçme sonuçlarından WA kulvar kuralıyla final listesi.',
                'LED ekran sayfası ve Windows kurulum paketi.',
            ],
            tech: ['Python', 'SQLite', 'TCP', 'Windows'],
            status: 'Geliştiriliyor',
        },
        {
            id: 'eg2027',
            area: 'Organizasyon',
            title: 'İstanbul 2027 Avrupa Oyunları · Atletizm',
            summary: 'Türkiye Atletizm Federasyonu adına IT Manager. Avrupa Atletizm Takım Şampiyonası’nda zamanlama, sonuç ve puan durumu verisinin pistten ekranlara akışının planlanması ve koordinasyonu.',
            tech: ['Zamanlama', 'Sonuç sistemleri', 'Koordinasyon'],
            status: 'Haziran 2027',
        },
        {
            id: 'wa-calculator',
            area: 'Atletizm aracı',
            title: 'WA Puan Hesaplayıcı',
            summary: 'World Athletics 2025 puanlama tablolarından birebir derece ⇄ puan hesabı: 162 branş, kısa pist, yol ve yürüyüş, çoklu yarışlar, diğer branşlardaki karşılık.',
            tech: ['React', 'TypeScript', 'Vite'],
            status: 'Canlı',
            tryUrl: '/wa-calculator',
        },
        {
            id: 'taf-perf',
            area: 'Spor verisi',
            title: 'Atletizm performans zekâsı',
            summary: 'Federasyon düzeyinde sporcu performansını izleyen panel.',
            points: [
                'Performans, istikrar, kinematik ve potansiyeli birleştiren tek puan endeksi.',
                'Sporcu dosyaları: performans geçmişi ve sağlık takibi.',
                'Branş ve yaş kategorisine göre ulusal sıralamalar.',
                'Elit dünya ölçütlerine göre hazırlık yol haritası.',
            ],
            tech: ['Next.js', 'Python', 'SQLite'],
            status: 'MVP',
        },
        {
            id: 'hakem',
            area: 'Atletizm',
            title: 'Hakem Takip Sistemi',
            summary: 'Atletizm hakemlerinin davet ve yarışma takibi için masaüstü uygulaması. Mac ve Windows paketleri, Telegram ve WhatsApp bildirim kurulumu, kullanım kılavuzu.',
            tech: ['Python', 'SQLite', 'PyInstaller'],
            status: 'Kullanımda',
        },
        {
            id: 'sesim',
            area: 'Erişilebilirlik',
            title: 'Sesim ve baş hareketiyle oyun',
            summary: 'Konuşamayan ve ellerini kullanamayan bir genç için göz hareketiyle iletişim uygulaması; yanında baş hareketiyle oynanan erişilebilir oyunlar ve TV kumandası.',
            points: [
                '5 noktalı göz kalibrasyonu (en küçük kareler ile afin dönüşüm).',
                'Yalnız ihtiyaç düğmeleri değil, bağlaç, itiraz ve mizah içeren gerçek bir dil.',
                'Yorgunluğa göre bekleme süresini ve titreme filtresini kendisi ayarlar.',
                'Tamamen yerel: veri ve kamera görüntüsü cihazdan çıkmaz.',
            ],
            tech: ['React', 'TypeScript', 'MediaPipe', 'IndexedDB'],
            status: 'Prototip',
        },
        {
            id: 'leadflow',
            area: 'Satış otomasyonu',
            title: 'LeadFlow',
            summary: 'Google Haritalar’dan işletme bulan, satış hattında yöneten ve takip mesajlarını zamanında hazırlayan araç.',
            points: [
                '3., 7. ve 14. günde otomatik takip; cevap gelince ya da “DUR” denince durur.',
                'Teklif takibi ve satış sonrası büyütme adımları.',
                '“Bugün” sekmesi: günün işleri tek listede.',
            ],
            tech: ['Node.js', 'Express', 'React'],
            status: 'Geliştiriliyor',
        },
        {
            id: 'client-web',
            area: 'Müşteri işleri',
            title: 'B2B portalları ve web siteleri',
            summary: 'Firmalar için bayi sipariş portalları ve kurumsal siteler.',
            points: [
                'Konç Chocolate: kurumsal site ve bayi paneli (faturalı ve açık hesap sipariş, ekstre, tahsilat).',
                'Plastik üreticisi için B2B sipariş portalı: fiyat listesi, sepet, sipariş, cari ekstre.',
                'Saat mağazası için e-ticaret sitesi ve yönetim paneli (çok kaynaklı XML akışı).',
                'Psikolog, fizyoterapist ve diyetisyenler için tanıtım siteleri.',
            ],
            tech: ['Next.js', 'Prisma', 'Supabase', 'Node.js'],
            url: 'https://www.koncchocolate.com',
            urlLabel: 'koncchocolate.com',
        },
        {
            id: 'listing-bot',
            area: 'Pazaryeri otomasyonu',
            title: 'Pazaryeri ürün açma botu',
            summary: 'Ürünleri paneldan Hepsiburada, Trendyol, Çiçeksepeti, Amazon, İdefix ve PTTAvm’ye açan ilk otomasyon; katalog eşleştirme ve hata raporu.',
            tech: ['Python', 'Playwright'],
            archived: true,
        },
        {
            id: 'babil-agents',
            area: 'Yapay zekâ',
            title: 'Babil Telegram ajanları',
            summary: 'Site, içerik, sosyal medya ve görsel işleri için Telegram üzerinden çalışan çoklu ajan sistemi.',
            tech: ['Python', 'Telegram', 'Docker'],
            archived: true,
        },
        {
            id: 'yt',
            area: 'Medya otomasyonu',
            title: 'Müzik videosu üretim hattı',
            summary: 'Uzun müzik videoları: hedef süreye göre parça planlama, geçişler, −14 LUFS normalizasyon, kapak ve YouTube’a yükleme.',
            tech: ['Python', 'FFmpeg', 'Docker'],
            archived: true,
        },
        {
            id: 'ig',
            area: 'İçerik otomasyonu',
            title: 'Instagram içerik hattı',
            summary: 'Ürün videoları ve açıklamaları üreten hat; resmî API ile Reels zamanlayıcı.',
            tech: ['Python', 'Instagram API'],
            archived: true,
        },
        {
            id: 'fba',
            area: 'E-ticaret aracı',
            title: 'Amazon FBA stok ve satış takibi',
            summary: 'Koli ve kutu takibi, satış ve iade kaydı, çok sayfalı Excel çıktısı.',
            tech: ['JavaScript', 'SheetJS'],
            archived: true,
        },
        {
            id: 'brain',
            area: 'Kişisel araç',
            title: 'İkinci beyin',
            summary: 'Not yakalama, etiketleme ve yapay zekâyla sınıflanan gelen kutusu; telefondan erişim.',
            tech: ['JavaScript', 'Node.js'],
            archived: true,
        },
        {
            id: 'trading',
            area: 'Araştırma',
            title: 'Kripto strateji araştırma ortamı',
            summary: 'Sanal parayla çalışan strateji test ortamı: walk-forward değerlendirme, sağlamlık testleri, 215 test.',
            tech: ['Python', 'pytest'],
            archived: true,
        },
    ],

    aboutLabel: 'Hakkımda',
    aboutTitle: 'Önce iş, sonra yazılım.',
    aboutP1:
        'Yazdığım sistemlerin çoğu her gün gerçek siparişler, gerçek fiyatlar ve gerçek yarışlarla çalışıyor. Bu yüzden “çalışıyor görünmek” bana yetmiyor: bir fiyatın pazaryerinde gerçekten göründüğünü, bir siparişin tedarikçiye tek kez gittiğini ölçen denetimleri de kuruyorum.',
    aboutP2:
        'Atletizmde hakemlik ve organizasyon tarafında yer alıyorum; spor teknolojisi araçlarım sahada gördüğüm ihtiyaçlardan çıkıyor.',
    stackTitle: 'Kullandıklarım',
    stack: [
        { group: 'Diller', items: 'Python, TypeScript, JavaScript, SQL, PHP' },
        { group: 'Altyapı', items: 'FastAPI, PostgreSQL, SQLite, Linux, systemd' },
        { group: 'Arayüz', items: 'React, Vite, HTML/CSS' },
        { group: 'Otomasyon', items: 'Playwright, pazaryeri API’leri, zamanlanmış işler' },
        { group: 'E-ticaret', items: 'WooCommerce, Google Merchant, Search Console' },
    ],

    contactLabel: 'İletişim',
    contactTitle: 'Bir fikriniz ya da işiniz mi var?',
    contactLead: 'E-posta en hızlı yol. Telefonla da ulaşabilirsiniz.',
    contactEmail: 'E-posta',
    contactPhone: 'Telefon',
    contactWeb: 'Web',
    contactCompany: 'Şirket',
    contactCompanyValue: 'BabilSoft · bir Babil Ticaret kuruluşu',

    footerRights: 'Tüm hakları saklıdır.',
};

const en: Locale = {
    navWork: 'Work',
    navTools: 'Tools',
    navAbout: 'About',
    navContact: 'Contact',
    menu: 'Menu',

    heroEyebrow: 'Software · E-commerce operations · Athletics technology',
    heroTitle: 'I build software that runs a real business every day.',
    heroLead:
        'I build and operate the marketplace, pricing, inventory and order infrastructure of Babil Ticaret. In athletics, I write photo-finish, results and scoring tools.',
    heroCtaWork: 'See the work',
    heroCtaTool: 'Try the WA Points Calculator',
    nowLabel: 'Now',
    now: [
        { role: 'Software & operations', place: 'Babil Ticaret' },
        { role: 'IT Manager · Athletics', place: 'Istanbul 2027 European Games (TAF)' },
    ],

    toolsLabel: 'Tools',
    toolsTitle: 'Tools anyone can use',
    toolTitle: 'WA Points Calculator',
    toolLead:
        'Converts an athletics performance into World Athletics points, and points back into a performance. For athletes, coaches and officials.',
    toolFeatures: [
        'Exact lookup in the official 2025 tables (162 events)',
        'Outdoor, indoor (short track), road, race walk, relays',
        'Performance ⇄ points; equivalents in other events',
        'World Rankings score: wind and placing (2026 rules)',
        'Decathlon, heptathlon and pentathlon scoring',
        'Hand timing, shareable link, Turkish / English',
    ],
    toolCta: 'Open the calculator',
    toolNote: 'Free · no sign-up',
    toolSame: 'What you see here is the real tool on this site: same page, same calculation. Nothing cut down.',

    term: [
        { kind: 'cmd', text: 'whoami' },
        { kind: 'out', text: 'yusuf-mert-turk' },
        { kind: 'cmd', text: 'cat now.json' },
        { kind: 'out', text: '{' },
        { kind: 'out', text: '  "babil": ["marketplaces", "pricing", "stock", "orders"],' },
        { kind: 'out', text: '  "athletics": ["photo-finish", "results", "scoring"],' },
        { kind: 'out', text: '  "eg2027": "IT Manager · Athletics"' },
        { kind: 'out', text: '}' },
        { kind: 'cmd', text: 'open ymertturk.dev/wa-calculator' },
        { kind: 'out', text: '100 m · 10.27  →  1115 points' },
    ],
    pipelineTitle: 'The journey of a price',
    pipeline: [
        { label: 'Competitor radar', sub: 'marketplace + Akakçe' },
        { label: 'Strategy engine', sub: 'per-brand rule' },
        { label: 'Price gate', sub: 'loss · profit floor · contract' },
        { label: 'Marketplace', sub: '8 channels' },
        { label: 'Live reconciliation', sub: 'every 15 min' },
    ],

    workLabel: 'Work',
    workTitle: 'What I work on',
    workLead: 'Each one came from a real need.',
    archiveTitle: 'Earlier work',
    tryLabel: 'Try it',
    visitLabel: 'Visit site',
    works: [
        {
            id: 'babil-panel',
            area: 'E-commerce infrastructure',
            title: 'Babil Ticaret marketplace panel',
            summary: `Pricing, inventory and order system that runs listings on ${EN_MARKETS} from one place.`,
            points: [
                'Dynamic pricing with per-brand rules; exactly one rule owns each listing’s price.',
                'Single price gate: no code path can send a price below break-even, the profit floor or a brand contract.',
                'Autonomous buybox guard: reads competitor prices and reacts within strategy limits.',
                'Live reconciliation: every 15 minutes, sent prices are checked against the marketplace’s own data.',
                'Continuous audit screen: oscillation, blind radar, unruled listing and rejection-loop checks.',
            ],
            tech: ['Python', 'FastAPI', 'PostgreSQL', 'Playwright', 'Linux'],
            status: 'Live',
        },
        {
            id: 'b2b-bots',
            area: 'Supply automation',
            title: 'Supplier B2B ordering bots',
            summary: 'Bots that place marketplace orders automatically on the B2B sites of the four wholesalers supplying the products.',
            points: [
                'Orders are filled from on-hand stock first; no unnecessary purchases.',
                'Right before the final confirmation, the order is re-checked to still be open.',
                'Double-order protection: no automatic retry when the outcome is unclear, a human decides.',
                'Barcode and variant verification, cross-process session lock.',
            ],
            tech: ['Python', 'Playwright', 'PostgreSQL'],
            status: 'Live',
        },
        {
            id: 'babilticaret',
            area: 'E-commerce site',
            title: 'babilticaret.com',
            summary: 'Babil Ticaret’s WooCommerce store. Per-product campaign engine bound to a profit floor, Google Merchant feed, Q&A and structured data on product and brand pages. A new storefront design is in progress.',
            tech: ['WooCommerce', 'PHP', 'Python', 'Google Merchant'],
            status: 'Live · redesign underway',
            url: 'https://www.babilticaret.com',
            urlLabel: 'babilticaret.com',
        },
        {
            id: 'kordoncum',
            area: 'Brand & e-commerce',
            title: 'Kordoncum',
            summary: 'Watch strap brand: identity, a custom WooCommerce theme and a store built around fit (lug width and material). Supplier-XML order flow and marketplace launches.',
            tech: ['WooCommerce', 'Custom theme', 'XML feed'],
            status: 'Live',
            url: 'https://kordoncum.com',
            urlLabel: 'kordoncum.com',
        },
        {
            id: 'zeymer',
            area: 'B2B & e-commerce',
            title: 'Zeymer dealer portal and zeymer.com.tr',
            summary: 'Ordering portal for dealers, plus the WooCommerce store.',
            points: [
                'Dealer login, product comparison, cart, orders and account statement.',
                'Product import from the supplier XML every 12 hours, Excel-based price management.',
                'Paraşüt invoicing integration, PWA, health endpoint and backups.',
                'Province/district checkout address, shop filters and a speed pack on the store.',
            ],
            tech: ['Next.js', 'Prisma', 'WooCommerce', 'PHP'],
            status: 'Live',
            url: 'https://zeymer.com.tr',
            urlLabel: 'zeymer.com.tr',
        },
        {
            id: 'istanbul-atletizm',
            area: 'Athletics · website',
            title: 'Istanbul Athletics Provincial Office website',
            summary: 'The provincial office’s website was rebuilt from scratch in December 2026: an athletics-themed, fully mobile design replacing the old table-based pages.',
            points: [
                'Athletics-specific design with a tartan track, lanes and animated runners.',
                'Search and filter by year across results, regulations and programmes.',
                'Dated cards for race entries.',
                'Password-protected admin panel for announcements, documents and committee members.',
                'Expired security certificate renewed, with automatic renewal and https redirect.',
            ],
            tech: ['HTML/CSS/JS', 'Python', 'PHP', 'cPanel'],
            status: 'Live',
            url: 'https://www.istanbulatletizm.org',
            urlLabel: 'istanbulatletizm.org',
            extra: { url: 'https://www.istanbulatletizm.org/sunum/', label: 'Before / after' },
            shots: { pc: '/img/istanbul-atletizm-pc.jpg', tel: '/img/istanbul-atletizm-tel.jpg', alt: 'Istanbul Athletics Provincial Office new home page' },
            wide: true,
        },
        {
            id: 'fotofinis',
            area: 'Athletics technology',
            title: 'FotoFiniş',
            summary: 'Photo-finish results software for athletics meets. Talks to MacFinish cameras over the Hytek-compatible protocol and to FinishLynx through files.',
            points: [
                'Schedule, heats and start lists from federation Excel files.',
                'Result approval; heat, category and overall rankings.',
                'Final lists from qualifying results using the WA lane rule.',
                'LED screen page and a Windows installer.',
            ],
            tech: ['Python', 'SQLite', 'TCP', 'Windows'],
            status: 'In development',
        },
        {
            id: 'eg2027',
            area: 'Event operations',
            title: 'Istanbul 2027 European Games · Athletics',
            summary: 'IT Manager for the Turkish Athletics Federation. Planning and coordinating how timing, results and team-standings data flow from the track to the screens at the European Athletics Team Championships.',
            tech: ['Timing', 'Results systems', 'Coordination'],
            status: 'June 2027',
        },
        {
            id: 'wa-calculator',
            area: 'Athletics tool',
            title: 'WA Points Calculator',
            summary: 'Exact performance ⇄ points lookup in the World Athletics 2025 scoring tables: 162 events, short track, road and race walk, combined events, equivalents in other events.',
            tech: ['React', 'TypeScript', 'Vite'],
            status: 'Live',
            tryUrl: '/wa-calculator',
        },
        {
            id: 'taf-perf',
            area: 'Sports data',
            title: 'Athletics performance intelligence',
            summary: 'A federation-level dashboard for tracking athlete performance.',
            points: [
                'One index combining performance, stability, kinematics and potential.',
                'Athlete dossiers with performance history and health tracking.',
                'National rankings by event and age category.',
                'Readiness roadmap against elite world benchmarks.',
            ],
            tech: ['Next.js', 'Python', 'SQLite'],
            status: 'MVP',
        },
        {
            id: 'hakem',
            area: 'Athletics',
            title: 'Referee Tracker',
            summary: 'Desktop app for tracking athletics referee invitations and competitions. Mac and Windows builds, Telegram and WhatsApp notification setup, user manual.',
            tech: ['Python', 'SQLite', 'PyInstaller'],
            status: 'In use',
        },
        {
            id: 'sesim',
            area: 'Accessibility',
            title: 'Sesim and head-controlled games',
            summary: 'An eye-gaze communication app for a teenager who cannot speak or use her hands, plus accessible games and a TV remote controlled by head movement.',
            points: [
                '5-point gaze calibration (least-squares affine transform).',
                'A real language with conjunctions, objections and humor, not just need buttons.',
                'Adapts dwell time and tremor filtering to fatigue on its own.',
                'Fully local: data and camera frames never leave the device.',
            ],
            tech: ['React', 'TypeScript', 'MediaPipe', 'IndexedDB'],
            status: 'Prototype',
        },
        {
            id: 'leadflow',
            area: 'Sales automation',
            title: 'LeadFlow',
            summary: 'Finds businesses on Google Maps, manages them in a sales pipeline and prepares follow-up messages on time.',
            points: [
                'Automatic follow-ups on day 3, 7 and 14; stops on reply or opt-out.',
                'Quote tracking and post-sale growth steps.',
                '“Today” tab: the day’s tasks in one list.',
            ],
            tech: ['Node.js', 'Express', 'React'],
            status: 'In development',
        },
        {
            id: 'client-web',
            area: 'Client work',
            title: 'B2B portals and websites',
            summary: 'Dealer ordering portals and company websites.',
            points: [
                'Konç Chocolate: company site and dealer panel (invoiced and open-account orders, statements, collections).',
                'B2B ordering portal for a plastics manufacturer: price list, cart, orders, account statement.',
                'E-commerce site and admin panel for a watch store (multi-source XML feeds).',
                'Websites for psychologists, physiotherapists and dietitians.',
            ],
            tech: ['Next.js', 'Prisma', 'Supabase', 'Node.js'],
            url: 'https://www.koncchocolate.com',
            urlLabel: 'koncchocolate.com',
        },
        {
            id: 'listing-bot',
            area: 'Marketplace automation',
            title: 'Marketplace listing bot',
            summary: 'The first automation that listed products on Hepsiburada, Trendyol, Çiçeksepeti, Amazon, İdefix and PTTAvm; catalog matching and error reports.',
            tech: ['Python', 'Playwright'],
            archived: true,
        },
        {
            id: 'babil-agents',
            area: 'AI',
            title: 'Babil Telegram agents',
            summary: 'A multi-agent system run over Telegram for website, content, social media and image tasks.',
            tech: ['Python', 'Telegram', 'Docker'],
            archived: true,
        },
        {
            id: 'yt',
            area: 'Media automation',
            title: 'Music video pipeline',
            summary: 'Long-form music videos: track planning to a target length, crossfades, −14 LUFS normalization, thumbnails and YouTube upload.',
            tech: ['Python', 'FFmpeg', 'Docker'],
            archived: true,
        },
        {
            id: 'ig',
            area: 'Content automation',
            title: 'Instagram content pipeline',
            summary: 'Generates product videos and captions; Reels scheduler on the official API.',
            tech: ['Python', 'Instagram API'],
            archived: true,
        },
        {
            id: 'fba',
            area: 'E-commerce tool',
            title: 'Amazon FBA stock & sales tracker',
            summary: 'Box tracking, sales and returns log, multi-sheet Excel export.',
            tech: ['JavaScript', 'SheetJS'],
            archived: true,
        },
        {
            id: 'brain',
            area: 'Personal tool',
            title: 'Second brain',
            summary: 'Note capture, tagging and an AI-classified inbox; access from the phone.',
            tech: ['JavaScript', 'Node.js'],
            archived: true,
        },
        {
            id: 'trading',
            area: 'Research',
            title: 'Crypto strategy research lab',
            summary: 'A paper-money strategy testing environment: walk-forward evaluation, robustness tests, 215 tests.',
            tech: ['Python', 'pytest'],
            archived: true,
        },
    ],

    aboutLabel: 'About',
    aboutTitle: 'The business first, then the software.',
    aboutP1:
        'Most of what I build runs every day against real orders, real prices and real races. So “looks like it works” is not enough for me: I also build the checks that prove a price is actually live on the marketplace, and that an order reached the supplier exactly once.',
    aboutP2:
        'In athletics I work on the officiating and organizing side; my sports technology tools come from needs I see on the field.',
    stackTitle: 'What I use',
    stack: [
        { group: 'Languages', items: 'Python, TypeScript, JavaScript, SQL, PHP' },
        { group: 'Backend', items: 'FastAPI, PostgreSQL, SQLite, Linux, systemd' },
        { group: 'Frontend', items: 'React, Vite, HTML/CSS' },
        { group: 'Automation', items: 'Playwright, marketplace APIs, scheduled jobs' },
        { group: 'E-commerce', items: 'WooCommerce, Google Merchant, Search Console' },
    ],

    contactLabel: 'Contact',
    contactTitle: 'Have an idea or a project?',
    contactLead: 'Email is the fastest way. You can also call.',
    contactEmail: 'Email',
    contactPhone: 'Phone',
    contactWeb: 'Web',
    contactCompany: 'Company',
    contactCompanyValue: 'BabilSoft · a Babil Ticaret company',

    footerRights: 'All rights reserved.',
};

const locales: Record<Lang, Locale> = { tr, en };

interface I18nContextType {
    lang: Lang;
    setLang: (lang: Lang) => void;
    t: Locale;
}

const I18nContext = createContext<I18nContextType>({
    lang: 'tr',
    setLang: () => { },
    t: tr,
});

function initialLang(): Lang {
    try {
        const saved = localStorage.getItem('lang');
        if (saved === 'tr' || saved === 'en') return saved;
    } catch { /* depolama kapalı olabilir */ }
    return 'tr';
}

export function I18nProvider({ children }: { children: ReactNode }) {
    const [lang, setLangState] = useState<Lang>(initialLang);

    useEffect(() => {
        document.documentElement.lang = lang;
        document.title = lang === 'tr'
            ? 'Yusuf Mert Türk · Yazılım, e-ticaret ve atletizm teknolojisi'
            : 'Yusuf Mert Türk · Software, e-commerce and athletics technology';
    }, [lang]);

    const setLang = (l: Lang) => {
        setLangState(l);
        try { localStorage.setItem('lang', l); } catch { /* yok say */ }
    };

    return (
        <I18nContext.Provider value={{ lang, setLang, t: locales[lang] }}>
            {children}
        </I18nContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n() {
    return useContext(I18nContext);
}
