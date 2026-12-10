/**
 * Curated wedding song suggestions by moment of a Malaysian wedding.
 * Titles and artists only: no lyrics or audio. Couples open a search link to listen.
 */
export type Moment = { id: string; en: string; ms: string; hint_en: string; hint_ms: string };

export const MOMENTS: Moment[] = [
  { id: "arrival", en: "Guest arrival", ms: "Ketibaan tetamu", hint_en: "Soft, welcoming background while guests settle in.", hint_ms: "Muzik lembut menyambut tetamu." },
  { id: "akad", en: "After the akad", ms: "Selepas akad", hint_en: "Calm, grateful songs and nasheed after the solemnisation.", hint_ms: "Nasyid dan lagu syahdu selepas akad nikah." },
  { id: "entrance", en: "Grand entrance", ms: "Ketibaan pengantin", hint_en: "The couple's walk in or to the pelamin. Pair with kompang.", hint_ms: "Perarakan pengantin ke pelamin, bersama kompang." },
  { id: "first-dance", en: "Couple moment", ms: "Momen pengantin", hint_en: "Slow songs for the first dance, photos or a slideshow.", hint_ms: "Lagu perlahan untuk momen berdua, sesi foto atau tayangan slaid." },
  { id: "dining", en: "Makan beradab & dining", ms: "Makan beradab & jamuan", hint_en: "Easy listening that keeps conversation going.", hint_ms: "Lagu santai semasa jamuan." },
  { id: "cake", en: "Cake cutting", ms: "Potong kek", hint_en: "Short, upbeat and fun.", hint_ms: "Ceria dan ringkas." },
  { id: "send-off", en: "Send-off", ms: "Penutup majlis", hint_en: "Feel-good songs to end the day.", hint_ms: "Lagu ceria untuk menutup majlis." },
];

export type Song = { title: string; artist: string; lang: "Malay" | "Indonesian" | "English" | "Arabic" | "Instrumental"; moments: string[] };

export const SONGS: Song[] = [
  // Malay & nusantara
  { title: "Selamat Pengantin Baru", artist: "Saloma", lang: "Malay", moments: ["entrance", "dining"] },
  { title: "Bunga-Bunga Cinta", artist: "Misha Omar", lang: "Malay", moments: ["arrival", "first-dance"] },
  { title: "Sampai Syurga", artist: "Faizal Tahir", lang: "Malay", moments: ["akad", "first-dance"] },
  { title: "Kau Ilhamku", artist: "Man Bai", lang: "Malay", moments: ["first-dance", "dining"] },
  { title: "Lelaki Ini", artist: "Anuar Zain", lang: "Malay", moments: ["first-dance"] },
  { title: "Terukir di Bintang", artist: "Yuna", lang: "Malay", moments: ["arrival", "dining"] },
  { title: "Cinta Muka Buku", artist: "Najwa Latif", lang: "Malay", moments: ["cake", "send-off"] },
  { title: "Sempurna", artist: "Andra and the Backbone", lang: "Indonesian", moments: ["entrance", "first-dance"] },
  { title: "Akad", artist: "Payung Teduh", lang: "Indonesian", moments: ["akad", "arrival"] },
  { title: "Menikahimu", artist: "Kahitna", lang: "Indonesian", moments: ["entrance", "first-dance"] },
  { title: "Janji Suci", artist: "Yovie & Nuno", lang: "Indonesian", moments: ["akad", "entrance"] },
  { title: "Kupinang Kau dengan Bismillah", artist: "Ungu", lang: "Indonesian", moments: ["akad"] },
  { title: "Lebih Indah", artist: "Adera", lang: "Indonesian", moments: ["arrival", "dining"] },
  { title: "Dealova", artist: "Once", lang: "Indonesian", moments: ["first-dance"] },
  { title: "Barakallahu Lakuma", artist: "Maher Zain", lang: "Arabic", moments: ["akad", "entrance"] },
  // English
  { title: "Perfect", artist: "Ed Sheeran", lang: "English", moments: ["first-dance", "entrance"] },
  { title: "Thinking Out Loud", artist: "Ed Sheeran", lang: "English", moments: ["first-dance"] },
  { title: "A Thousand Years", artist: "Christina Perri", lang: "English", moments: ["entrance", "first-dance"] },
  { title: "All of Me", artist: "John Legend", lang: "English", moments: ["first-dance"] },
  { title: "Beautiful in White", artist: "Shane Filan", lang: "English", moments: ["entrance"] },
  { title: "Can't Help Falling in Love", artist: "Elvis Presley", lang: "English", moments: ["first-dance", "dining"] },
  { title: "Make You Feel My Love", artist: "Adele", lang: "English", moments: ["first-dance"] },
  { title: "Until I Found You", artist: "Stephen Sanchez", lang: "English", moments: ["first-dance", "arrival"] },
  { title: "Lucky", artist: "Jason Mraz & Colbie Caillat", lang: "English", moments: ["dining", "arrival"] },
  { title: "Better Together", artist: "Jack Johnson", lang: "English", moments: ["dining"] },
  { title: "Fly Me to the Moon", artist: "Frank Sinatra", lang: "English", moments: ["dining"] },
  { title: "L-O-V-E", artist: "Nat King Cole", lang: "English", moments: ["cake", "dining"] },
  { title: "Everything", artist: "Michael Bublé", lang: "English", moments: ["cake", "dining"] },
  { title: "Marry You", artist: "Bruno Mars", lang: "English", moments: ["entrance", "send-off"] },
  { title: "Sugar", artist: "Maroon 5", lang: "English", moments: ["cake", "send-off"] },
  { title: "Signed, Sealed, Delivered I'm Yours", artist: "Stevie Wonder", lang: "English", moments: ["send-off"] },
  { title: "September", artist: "Earth, Wind & Fire", lang: "English", moments: ["send-off"] },
  { title: "Best Day of My Life", artist: "American Authors", lang: "English", moments: ["send-off", "cake"] },
  // Instrumental
  { title: "Canon in D", artist: "Johann Pachelbel", lang: "Instrumental", moments: ["arrival", "entrance"] },
  { title: "Married Life", artist: "Michael Giacchino", lang: "Instrumental", moments: ["arrival", "dining"] },
];

export const searchLinks = (s: { title: string; artist: string }) => {
  const q = encodeURIComponent(`${s.title} ${s.artist}`);
  return { youtube: `https://www.youtube.com/results?search_query=${q}`, spotify: `https://open.spotify.com/search/${q}` };
};
