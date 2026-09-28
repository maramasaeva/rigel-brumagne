// All text, photos and links on the site live in this file.
//
// A page is a list of blocks. Block types:
//   { type: "text", html: "..." }                 a paragraph or several (HTML allowed)
//   { type: "heading", text: "..." }              a sub-series title
//   { type: "photo", src: "...", alt: "..." }     a single photo
//   { type: "slideshow", srcs: [...], alt: "..." } photos you click through
//   { type: "video", src: "...", poster: "..." }  a video file (mp4)
//   { type: "embed", html: "<iframe ...>" }       e.g. a Bandcamp or YouTube player
//   { type: "request" }                           access request form (protected albums)
// Optional on photo/slideshow/video: caption, link (e.g. "#/margins"), size ("s", "m", "l").

const img = (album, n) => `images/${album}/${String(n).padStart(2, "0")}.jpg`;
const imgs = (album, from, to) => {
  const list = [];
  for (let n = from; n <= to; n++) list.push(img(album, n));
  return list;
};
const photos = (album, from, to) => imgs(album, from, to).map((src) => ({ type: "photo", src }));

window.SITE = {
  name: "Rigel Brumagne",
  email: "myriasterr@gmail.com",

  links: [
    { label: "Instagram", href: "https://www.instagram.com/shibojigen/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/rigel-brumagne-74ba3035a/" },
    { label: "Bandcamp", href: "https://myrlia.bandcamp.com" },
    { label: "E-mail", href: "mailto:myriasterr@gmail.com" },
  ],

  overview: {
    title: "Overview",
    blocks: [
      {
        type: "text",
        html: `<p>I'm Rigel Brumagne, a photographer and musician.
          [Placeholder: education, e.g. "I studied … at … in …".]</p>
          <p>My photography moves between still life, texture and live music:
          the slow surfaces of plants, water and fabric, and the fast light of
          concerts and festivals such as Sonic City, MOMO and De Roma.
          Alongside photography I make music, which you can find on Bandcamp.</p>`,
      },
      { type: "photo", src: img("natex", 4), link: "#/natex", caption: "Na:Tex" },
      { type: "photo", src: img("margins", 19), link: "#/margins", caption: "Margins", size: "s" },
      {
        type: "slideshow",
        srcs: imgs("bcnr", 3, 7),
        link: "#/bcnr",
        caption: "BC,NR (live)",
      },
      { type: "photo", src: img("synoeca", 15), link: "#/synoeca", caption: "Synoeca", size: "s" },
      { type: "photo", src: "images/lakefabric/cover.jpg", link: "#/lakefabric", caption: "Lake Fabric" },
      { type: "photo", src: img("synoeca", 20), link: "#/synoeca", caption: "Synoeca" },
      { type: "photo", src: img("bcnr", 16), link: "#/bcnr", caption: "BC,NR (live)", size: "s" },
    ],
  },

  albums: [
    {
      slug: "margins",
      title: "Margins",
      blocks: [
        { type: "text", html: "<p>[Placeholder: a short description of Margins.]</p>" },
        { type: "heading", text: "Verbeke Foundation" },
        ...photos("margins", 1, 4),
        { type: "slideshow", srcs: imgs("margins", 5, 9) },
        ...photos("margins", 10, 13),
        { type: "slideshow", srcs: imgs("margins", 14, 17) },
        ...photos("margins", 18, 20),
        { type: "heading", text: "A,E" },
        ...photos("margins", 21, 21),
      ],
    },
    {
      slug: "natex",
      title: "Na:Tex",
      blocks: [
        { type: "text", html: "<p>[Placeholder: a short description of Na:Tex.]</p>" },
        { type: "heading", text: "Nature, morte – vivante – texturée" },
        ...photos("natex", 1, 3),
        { type: "slideshow", srcs: imgs("natex", 4, 7) },
        ...photos("natex", 8, 11),
        { type: "slideshow", srcs: imgs("natex", 12, 14) },
        ...photos("natex", 15, 16),
      ],
    },
    {
      slug: "bcnr",
      title: "BC,NR (live)",
      blocks: [
        { type: "text", html: "<p>[Placeholder: a short description of BC,NR (live).]</p>" },
        { type: "heading", text: "Sonic City (2022); Kortrijk, Belgium" },
        ...photos("bcnr", 1, 2),
        { type: "heading", text: "MOMO Festival (2023); Rotterdam, the Netherlands" },
        ...photos("bcnr", 3, 4),
        { type: "slideshow", srcs: imgs("bcnr", 5, 9) },
        ...photos("bcnr", 10, 12),
        { type: "heading", text: "De Roma (2023); Antwerp, Belgium" },
        ...photos("bcnr", 13, 17),
      ],
    },
    {
      slug: "lakefabric",
      title: "Lake Fabric",
      protected: true,
      blocks: [
        { type: "photo", src: "images/lakefabric/cover.jpg" },
        {
          type: "text",
          html: `<p>[Placeholder: a short description of Lake Fabric.]</p>
            <p>This album is private. Leave your name and e-mail to request access,
            and Rigel will get back to you.</p>`,
        },
        { type: "request" },
      ],
    },
    {
      slug: "synoeca",
      title: "Synoeca",
      blocks: [
        { type: "text", html: "<p>[Placeholder: a short description of Synoeca.]</p>" },
        { type: "heading", text: "US" },
        ...photos("synoeca", 1, 3),
        { type: "slideshow", srcs: imgs("synoeca", 4, 8) },
        ...photos("synoeca", 9, 13),
        { type: "heading", text: "EU" },
        ...photos("synoeca", 14, 17),
        { type: "slideshow", srcs: imgs("synoeca", 18, 22) },
        ...photos("synoeca", 23, 28),
      ],
    },
  ],
};
