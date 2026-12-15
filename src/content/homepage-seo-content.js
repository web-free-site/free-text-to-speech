/** Shared English homepage copy for Vue UI and static prerender (keep in sync). */

export const PAGE_H1 =
  'Free Text to Speech — Read Text Aloud Online and Download WAV, No Sign-Up';

export const PAGE_TAGLINE =
  'Neural voices in your browser · English and French · save as WAV';

export const DEFAULT_DEMO_TEXT =
  'Paste a paragraph here to hear it spoken aloud. You can change the voice, adjust how fast it reads, and download the result as a WAV file when you are done.';

export const META_DESCRIPTION =
  'Read text aloud in your browser with free neural voices in English and French. Adjust speed, listen instantly, and download a WAV file—no account or API key required.';

export const WEB_APP_JSON_LD_DESCRIPTION =
  'In-browser text-to-speech with Piper neural voices, adjustable speed, and free WAV download for English and French.';

/** @type {{ question: string; answer: string }[]} */
export const FAQ_ITEMS = [
  {
    question: 'Does this site upload my text to generate speech?',
    answer:
      'Speech is synthesized on your device in a Web Worker. Voice model files are downloaded from Hugging Face the first time you pick a voice, then cached in IndexedDB. The words you type are not sent to our servers for TTS.',
  },
  {
    question: 'Which languages and voices are available?',
    answer:
      'You can choose English (US) LJ Speech, English (US) Joe, or French (FR) MLS. These models come from Piper’s commercial-use voice list. Use the preview control to hear a short sample before generating a long passage.',
  },
  {
    question: 'What audio format do I get when I download?',
    answer:
      'The Download WAV button saves a 16-bit PCM WAV file named speech.wav after synthesis completes. Most video editors, podcast tools, and phones open WAV without extra conversion.',
  },
  {
    question: 'How fast or slow can the reader go?',
    answer:
      'The speed slider runs from 0.5× (slower, clearer) to 2.0× (faster). If you change speed or switch voices after generating, press Generate again so the audio matches your new settings.',
  },
  {
    question: 'Is there a sign-up, quota, or API key?',
    answer:
      'No registration is required. The page is free to use in a modern browser with JavaScript enabled. Very long pasted text is split into sentence-sized chunks so playback can start before the entire passage is finished.',
  },
  {
    question: 'May I use the audio in paid or commercial work?',
    answer:
      'Each voice carries its own license (public domain, CC0, or CC BY for MLS French). Read the About page for attribution notes before you monetize a video, course, or product that includes exported audio.',
  },
];

export function faqPageJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

/** HTML fragment inside the homepage guide article (prerender + Vue v-html). */
export const GUIDE_BODY_HTML = `
<h2 id="seo-guide-heading">How to turn written text into spoken audio on this page</h2>
<p>
  This page is a self-contained reader: you supply the words, pick how they should sound, and listen
  without installing desktop software or opening a paid API dashboard. Everything runs after the page
  loads, which makes it useful for quick proofreads, accessibility checks, language drills, and
  one-off narration drafts. The output is a standard WAV file you can drop into an editor or share
  with a colleague.
</p>

<h3>Before you start</h3>
<p>
  Use a current version of Chrome, Firefox, Safari, or Edge with JavaScript turned on. The first time
  you select a voice you have not used before, the browser downloads that voice’s neural model (tens of
  megabytes) from Hugging Face and stores it locally so later visits are faster. Keep the tab open while
  a long passage synthesizes; closing it cancels in-progress work. Headphones help when you are tuning
  speed or comparing English and French voices side by side.
</p>

<h3>Step-by-step workflow</h3>
<ol>
  <li>
    <strong>Enter your text</strong> in the large box at the top. Paste from a document, email, or
    webpage, or type directly. Word and character counts update as you edit so you can gauge length
    before generating.
  </li>
  <li>
    <strong>Select a voice.</strong> English (US) LJ Speech is clear and neutral; English (US) Joe is a
    male US voice; French (FR) MLS reads European French. Tap preview on any option to hear a one-line
    sample without processing your full script.
  </li>
  <li>
    <strong>Adjust speed</strong> between 0.5× and 2.0×. Learners often prefer 0.8×–0.9×; skim listening
    for news-style copy may work around 1.2×. Extreme speeds can make punctuation cues less obvious.
  </li>
  <li>
    <strong>Press Generate</strong> (shown as Play on subsequent passes with the same settings). Audio
    streams in chunks, so playback can begin before the entire script is rendered. Wait until synthesis
    finishes if you plan to download.
  </li>
  <li>
    <strong>Download WAV</strong> when the button enables. The file is named <code>speech.wav</code>
    and uses 16-bit PCM, which most video and audio apps import without conversion. For export tips, see
    <a href="/how-to-download-text-to-speech-as-a-wav-file/">how to download text to speech as a WAV file</a>.
  </li>
</ol>
<p>
  A fuller walkthrough with troubleshooting notes lives in
  <a href="/how-to-convert-text-to-speech-in-the-browser/">how to convert text to speech in the browser</a>.
  If you need a smaller file for a phone or podcast app, see
  <a href="/how-to-convert-text-to-mp3-for-free/">how to convert text to MP3 for free</a> (WAV first, then a free browser converter).
  For a full editing pass with checklists and speed tips, see
  <a href="/how-to-proofread-your-writing-with-text-to-speech/">how to proofread your writing with text to speech</a>.
</p>

<h3>Choosing a voice and speed that fit your task</h3>
<p>
  Narration for slides or short clips usually benefits from a steady, mid-range speed near 1.0× and a
  voice that matches your audience’s expectations (Joe for a more informal US tone, LJ Speech for
  neutral delivery). French MLS is helpful when you want to hear homework, bilingual labels, or
  translated paragraphs while following along on screen. If a sentence sounds rushed, lower the slider
  slightly rather than rewriting—then regenerate once you are satisfied.
</p>
<p>
  Switching voice or speed after a successful run does not automatically update the cached audio. Press
  Generate again whenever those controls change so playback and download stay aligned with your
  choices. For aligning speech to picture, read
  <a href="/how-to-make-a-voiceover-for-a-video-with-text-to-speech/">how to make a voiceover for a video with text to speech</a>.
</p>

<h3>Tips for more natural pronunciation</h3>
<p>
  Neural voices follow punctuation. Periods, question marks, and exclamation points create pauses; commas
  shorten them. Break very long sentences with punctuation or line breaks so the engine can breathe
  between clauses. Spell out numbers that should be spoken as words (“twenty twenty-six” instead of
  “2026”) when the default reading sounds wrong. Expand abbreviations the first time they appear (“U S
  Food and Drug Administration” instead of “FDA”) if clarity matters more than brevity.
</p>
<p>
  Emojis and most non-Latin characters are stripped before synthesis to avoid garbled output. Slashes
  and symbols in code snippets may be spoken awkwardly; rephrase technical lines in plain words when
  you need a clean listen. Adding a final period to lines that lack ending punctuation helps the chunker
  treat them as complete thoughts.
</p>

<h3>Practical use cases</h3>
<ul>
  <li>
    <strong>Proofreading and editing:</strong> Hearing a draft catches repeated words, missing commas,
    and stiff phrasing that silent reading skips. See
    <a href="/how-to-proofread-your-writing-with-text-to-speech/">how to proofread your writing with text to speech</a>
    for a step-by-step listen-and-edit workflow.
  </li>
  <li>
    <strong>Accessibility:</strong> Listen to articles, syllabus pages, or internal notes when screen
    reading is tiring or when you are away from the desk.
  </li>
  <li>
    <strong>Language learning:</strong> Compare English and French voices at slower speeds while reading
    the on-screen text, then try faster speeds as comprehension improves.
  </li>
  <li>
    <strong>Article and newsletter listening:</strong> Paste long-form text to preview how it sounds as
    spoken word before recording yourself or publishing audio.
  </li>
  <li>
    <strong>Low-friction voiceover drafts:</strong> Export a WAV placeholder for storyboards, client
    reviews, or timing cuts in a video timeline before final talent is booked.
  </li>
</ul>

<h3>Privacy, processing, and limits</h3>
<p>
  Synthesis happens locally in your browser via a Web Worker and ONNX Runtime WebAssembly. We do not
  operate a login or store your pasted text in a user database on our side. Network activity includes
  loading this site’s static files, fetching voice models from Hugging Face when needed, and the
  advertising scripts that support hosting—described further in the
  <a href="/privacy/">privacy policy</a>. Clearing site data removes cached models if you need disk
  space back.
</p>
<p>
  Long input is split into chunks roughly along sentence boundaries (hundreds of characters per
  piece) so memory stays stable and playback can start early. There is no hard paid tier, but extremely
  large pastes may take noticeable time on older hardware. Commercial reuse of exported audio depends on
  each voice’s license; review the <a href="/about/">About</a> page before selling or monetizing
  content that includes these voices.
</p>
`.trim();