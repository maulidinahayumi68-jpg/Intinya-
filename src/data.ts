import { StoryboardScene, PerfumeVariant } from "./types";

export const INITIAL_SCENES: StoryboardScene[] = [
  {
    id: 1,
    title: "Scene 1: Keanggunan Dimulai",
    subtitle: "Gerakan Perlahan Mengangkat Parfum",
    narrative: "Wanita tersebut memegang botol dengan ekspresi anggun, mengangkat botol parfum A.R secara perlahan ke arah lehernya.",
    dialog: "",
    duration: 3,
    cameraAction: "Medium Shot (MS) - Panning Perlahan Mengikuti Botol",
    interactiveEffect: "fade",
    speaker: "-",
    focusPoint: { lat: 30, lng: 35, scale: 1.1 }
  },
  {
    id: 2,
    title: "Scene 2: Sentuhan Dewy Mist",
    subtitle: "Semprotan Parfum Halus di Leher",
    narrative: "Ia menyemprotkan parfum ke arah lehernya dengan gerakan yang smooth, natural, dan percaya diri.",
    dialog: "",
    duration: 3,
    cameraAction: "Close-Up (CU) - Fokus pada Leher & Spray Mist",
    interactiveEffect: "spray",
    speaker: "-",
    focusPoint: { lat: 33, lng: 33, scale: 1.4 }
  },
  {
    id: 3,
    title: "Scene 3: Sensasi Aromatik",
    subtitle: "Merasakan Wangi dengan Senyuman",
    narrative: "Ia menutup matanya sejenak sambil tersenyum tulus, menghirup aroma yang menyebar lembut di udara bebas Pantai tropis.",
    dialog: "",
    duration: 4,
    cameraAction: "Extreme Close-Up (ECU) - Ekspresi Relaksasi & Senyuman Tulus",
    interactiveEffect: "shine",
    speaker: "-",
    focusPoint: { lat: 25, lng: 32, scale: 1.5 }
  },
  {
    id: 4,
    title: "Scene 4: Pesona Komersial",
    subtitle: "Monolog Promosi ke Kamera",
    narrative: "Ia menoleh sedikit ke arah kamera, tersenyum ramah dan meyakinkan, lalu menyampaikan kelebihan parfum A.R.",
    dialog: "Rasakan pesona kemewahan di setiap semprotan… parfum A.R ini memberikan aroma elegan yang tahan lama dan memikat. Cocok untuk setiap momen spesial kamu.",
    duration: 8,
    cameraAction: "Medium Close-Up (MCU) - Lip Sync Natural & Eye Contact",
    interactiveEffect: "subtitles",
    speaker: "Wanita",
    focusPoint: { lat: 25, lng: 35, scale: 1.25 }
  },
  {
    id: 5,
    title: "Scene 5: Kemewahan Produk",
    subtitle: "Sentuhan Ukiran & Varian Botol",
    narrative: "Kamera perlahan melakukan melakukan zoom-in ringan mengarah ke meja kecil berukiran emas mewah yang menyusun varian warna botol parfum A.R.",
    dialog: "A.R Parfume - Pesona Kemewahan di Setiap Detik Berharga Anda.",
    duration: 5,
    cameraAction: "Zoom-In Ringan ke Arah Meja Produk",
    interactiveEffect: "zoomProducts",
    speaker: "Voice Over",
    focusPoint: { lat: 60, lng: 75, scale: 1.6 }
  }
];

export const PERFUME_VARIANTS: PerfumeVariant[] = [
  {
    id: "pink",
    name: "Romantic Blossom",
    sku: "AR-RB01",
    color: "from-pink-400 to-rose-600",
    glowColor: "shadow-pink-500/50",
    notes: "Sweet Rose, Lily, & Fresh Pear",
    character: "Romantic, Sweet, Uplifting",
    volume: "50ml",
    accentHex: "#ec4899",
    gradientFrom: "rgba(244,63,94,0.8)",
    gradientTo: "rgba(251,113,133,0.3)"
  },
  {
    id: "green",
    name: "Emerald Tropic",
    sku: "AR-ET02",
    color: "from-emerald-400 to-teal-700",
    glowColor: "shadow-emerald-500/50",
    notes: "Green Tea, Bergamot, & Vetiver",
    character: "Fresh, Energetic, Crisp",
    volume: "50ml",
    accentHex: "#10b981",
    gradientFrom: "rgba(16,185,129,0.8)",
    gradientTo: "rgba(110,231,183,0.3)"
  },
  {
    id: "gold",
    name: "Golden Dawn",
    sku: "AR-GD03",
    color: "from-amber-400 to-yellow-600",
    glowColor: "shadow-amber-500/50",
    notes: "Amber, Luxury Oud, & Warm Vanilla",
    character: "Sensual, Exotic, Royal",
    volume: "50ml",
    accentHex: "#f59e0b",
    gradientFrom: "rgba(245,158,11,0.8)",
    gradientTo: "rgba(252,211,77,0.3)"
  },
  {
    id: "purple",
    name: "Amethyst Mystique",
    sku: "AR-AM04",
    color: "from-purple-500 to-indigo-800",
    glowColor: "shadow-purple-500/50",
    notes: "Lavender, Black Currant, & Musk",
    character: "Mysterious, Elegant, Deep",
    volume: "50ml",
    accentHex: "#8b5cf6",
    gradientFrom: "rgba(139,92,246,0.8)",
    gradientTo: "rgba(196,181,253,0.3)"
  },
  {
    id: "red",
    name: "Crimson Passion",
    sku: "AR-CP05",
    color: "from-rose-500 to-red-800",
    glowColor: "shadow-red-500/50",
    notes: "Dark Cherry, Spicy Cinnamon, & Cedarwood",
    character: "Intense, Bold, Seductive",
    volume: "50ml",
    accentHex: "#ef4444",
    gradientFrom: "rgba(239,68,68,0.8)",
    gradientTo: "rgba(252,165,165,0.3)"
  }
];
