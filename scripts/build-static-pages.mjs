import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageHtml } from './static-page-shell.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, '..', 'public');

const SITE = 'https://free-text-to-speech.web-free.site';

function scriptJsonLd(obj) {
  return `<script type="application/ld+json">${JSON.stringify(obj)}</script>`;
}

/** @param {{ q: string; a: string }[]} faqs */
function faqPageLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

function breadcrumbLd(crumbName, path) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: crumbName,
        item: `${SITE}${path}`,
      },
    ],
  };
}

/** @param {{ q: string; a: string }[]} faqs */
function faqHtml(faqs) {
  return faqs
    .map(({ q, aHtml, a }) => `<dt>${q}</dt><dd>${aHtml ?? a}</dd>`)
    .join('\n        ');
}

function guideExtraLd(path, crumbName, faqs, moreLd = '') {
  return [
    scriptJsonLd(faqPageLd(faqs.map(({ q, a }) => ({ q, a })))),
    scriptJsonLd(breadcrumbLd(crumbName, path)),
    moreLd,
  ]
    .filter(Boolean)
    .join('\n  ');
}

const browserGuideFaqs = [
  {
    q: 'Is my text sent to a server?',
    a: 'No. After voice models download from Hugging Face, synthesis runs entirely in your browser in a Web Worker. The words you type are not uploaded to our servers for text-to-speech.',
    aHtml:
      'No. After voice models download from Hugging Face, synthesis runs entirely in your browser in a Web Worker. The words you type are not uploaded to our servers for text-to-speech.',
  },
  {
    q: 'Why is the first generation slow?',
    a: 'Each Piper voice is an ONNX neural model (often 20–60 MB plus a small JSON config). The first time you pick a voice, the browser downloads and stores it in IndexedDB. Later visits reuse the cache, so generation is much faster.',
    aHtml:
      'Each Piper voice is an ONNX neural model (often 20–60 MB plus a small JSON config). The first time you pick a voice, the browser downloads and stores it in IndexedDB. Later visits reuse the cache, so generation is much faster.',
  },
  {
    q: 'Which voices can I use on this site?',
    a: 'English (US) LJ Speech (public domain), English (US) Joe (CC0), and French (FR) MLS (CC BY 4.0). All three are on Piper’s commercial-use list. Use the preview button to hear a short sample before generating a long script.',
    aHtml:
      'English (US) LJ Speech (public domain), English (US) Joe (CC0), and French (FR) MLS (CC BY 4.0). All three are on Piper’s commercial-use list. Use the preview button to hear a short sample before generating a long script.',
  },
  {
    q: 'What browsers and devices work best?',
    a: 'Current Chrome, Firefox, Safari, and Edge on desktop work well. Mobile browsers are supported but have less memory; try shorter passages if the tab reloads or audio stutters. You need JavaScript enabled.',
    aHtml:
      'Current Chrome, Firefox, Safari, and Edge on desktop work well. Mobile browsers are supported but have less memory; try shorter passages if the tab reloads or audio stutters. You need JavaScript enabled.',
  },
  {
    q: 'Why is there no sound after I press Play?',
    a: 'Check that your system volume and browser tab are unmuted. Wait until synthesis finishes for very long text. If you changed voice or speed, press Generate again. Try headphones to rule out speaker routing issues.',
    aHtml:
      'Check that your system volume and browser tab are unmuted. Wait until synthesis finishes for very long text. If you changed voice or speed, press <strong>Generate</strong> again. Try headphones to rule out speaker routing issues.',
  },
  {
    q: 'What if the model download fails or stalls?',
    a: 'A slow or blocked connection to Hugging Face can interrupt downloads. Refresh the page, disable strict blockers for this site temporarily, or try another network. Clearing site data and retrying forces a fresh download if a partial file was cached.',
    aHtml:
      'A slow or blocked connection to Hugging Face can interrupt downloads. Refresh the page, disable strict blockers for this site temporarily, or try another network. Clearing site data and retrying forces a fresh download if a partial file was cached.',
  },
];

const wavGuideFaqs = [
  {
    q: 'What format is the downloaded file?',
    a: 'The tool exports 16-bit PCM WAV (uncompressed audio). The default filename is speech.wav on the home tool; rename it after saving if you organize clips by project.',
    aHtml:
      'The tool exports 16-bit PCM WAV (uncompressed audio). The default filename is <code>speech.wav</code> on the home tool; rename it after saving if you organize clips by project.',
  },
  {
    q: 'How large will my WAV file be?',
    a: 'Roughly 176 KB per second of mono speech at 16-bit 44.1 kHz PCM (about 10 MB per minute). Long narrations add up quickly, which is normal for uncompressed audio; video editors compress audio when you export the final video.',
    aHtml:
      'Roughly 176 KB per second of mono speech at 16-bit 44.1 kHz PCM (about 10 MB per minute). Long narrations add up quickly, which is normal for uncompressed audio; video editors compress audio when you export the final video.',
  },
  {
    q: 'Can I use the file commercially?',
    a: 'The WAV file is yours to edit, but the voice carries a dataset license (public domain, CC0, or CC BY for MLS French). Read our About page and Piper commercial-use notes before monetizing videos or products that include the audio.',
    aHtml:
      'The WAV file is yours to edit, but the voice carries a dataset license (public domain, CC0, or CC BY for MLS French). Read our <a href="/about/">About</a> page and Piper commercial-use notes before monetizing videos or products that include the audio.',
  },
  {
    q: 'Does download work on mobile?',
    a: 'Yes on current mobile browsers. Use a shorter test phrase if storage or memory is tight, wait until synthesis completes, then use your browser’s download folder or share sheet to save or open the file.',
    aHtml:
      'Yes on current mobile browsers. Use a shorter test phrase if storage or memory is tight, wait until synthesis completes, then use your browser’s download folder or share sheet to save or open the file.',
  },
  {
    q: 'WAV versus MP3 — which should I choose?',
    a: 'WAV preserves full quality and is ideal for editing timelines. MP3 is smaller for email or web players. This site exports WAV; you can convert to MP3 with Audacity, FFmpeg, or your editor’s export settings if you need a smaller file.',
    aHtml:
      'WAV preserves full quality and is ideal for editing timelines. MP3 is smaller for email or web players. This site exports WAV; you can convert to MP3 with Audacity, FFmpeg, or your editor’s export settings if you need a smaller file.',
  },
  {
    q: 'The Download button stays disabled — what now?',
    a: 'Generate speech first and wait until all chunks finish synthesizing. If you changed text, voice, or speed after a run, press Generate again. On slow hardware, very long pasted text can take several minutes before download unlocks.',
    aHtml:
      'Generate speech first and wait until all chunks finish synthesizing. If you changed text, voice, or speed after a run, press <strong>Generate</strong> again. On slow hardware, very long pasted text can take several minutes before download unlocks.',
  },
];

const mp3GuideFaqs = [
  {
    q: 'Does Free Text to Speech download MP3 files directly?',
    a: 'No. The home tool synthesizes speech in your browser with Piper voices and exports 16-bit PCM WAV (speech.wav). MP3 is a separate compression step you can do for free in the browser after you have the WAV.',
    aHtml:
      'No. The <a href="/">home tool</a> synthesizes speech in your browser with Piper voices and exports 16-bit PCM WAV (<code>speech.wav</code>). MP3 is a separate compression step you can do for free in the browser after you have the WAV.',
  },
  {
    q: 'Is converting text to MP3 with this workflow completely free?',
    a: 'Yes. Speech generation on this site and WAV-to-MP3 conversion on Free Audio Converter are free browser tools with no account required. Your only costs are normal internet use and local storage for voice models cached on your device.',
    aHtml:
      'Yes. Speech generation on this site and WAV-to-MP3 conversion on <a href="https://free-audio-converter.web-free.site/wav-to-mp3" rel="noopener">Free Audio Converter</a> are free browser tools with no account required. Your only costs are normal internet use and local storage for voice models cached on your device.',
  },
  {
    q: 'What MP3 bitrate should I use for spoken word?',
    a: 'For clear narration, 96–128 kbps mono MP3 is usually enough. Use 128–192 kbps if you hear artifacts on sibilants or if you mixed light background music under the voice. Keep the WAV master until you are finished editing.',
    aHtml:
      'For clear narration, <strong>96–128 kbps</strong> mono MP3 is usually enough. Use <strong>128–192 kbps</strong> if you hear artifacts on sibilants or if you mixed light background music under the voice. Keep the WAV master until you are finished editing.',
  },
  {
    q: 'Is my text uploaded to a server for text-to-speech?',
    a: 'No. After Piper voice models download from Hugging Face, synthesis runs locally in a Web Worker. The pasted text is not sent to our servers for TTS. The optional WAV-to-MP3 step on Free Audio Converter also runs in your browser.',
    aHtml:
      'No. After Piper voice models download from Hugging Face, synthesis runs locally in a Web Worker. The pasted text is not sent to our servers for TTS. The optional WAV-to-MP3 step on <a href="https://free-audio-converter.web-free.site/wav-to-mp3" rel="noopener">Free Audio Converter</a> also runs in your browser.',
  },
  {
    q: 'Why is the first generation slower than later ones?',
    a: 'Each voice is an ONNX model (often 20–60 MB plus a JSON config). The browser downloads it once, stores it in IndexedDB, and reuses it on return visits. Plan a short wait on first use; later MP3 batches feel much snappier.',
    aHtml:
      'Each voice is an ONNX model (often 20–60 MB plus a JSON config). The browser downloads it once, stores it in IndexedDB, and reuses it on return visits. Plan a short wait on first use; later MP3 batches feel much snappier.',
  },
  {
    q: 'Can I listen to the MP3 on my phone?',
    a: 'Yes. After you save the MP3 from the converter, transfer it like any other audio file (cloud drive, messaging app, or cable sync). MP3 is widely supported on iOS and Android music players compared with large uncompressed WAV files.',
    aHtml:
      'Yes. After you save the MP3 from the converter, transfer it like any other audio file (cloud drive, messaging app, or cable sync). MP3 is widely supported on iOS and Android music players compared with large uncompressed WAV files.',
  },
];

const proofreadGuideFaqs = [
  {
    q: 'Can text to speech help me proofread an essay or email?',
    a: 'Yes. Hearing your draft read aloud forces a slower pass than skimming on screen. Missing words, doubled phrases, awkward rhythm, and some typos stand out when a neutral voice reads exactly what is on the page—not what your brain assumes you wrote.',
    aHtml:
      'Yes. Hearing your draft read aloud forces a slower pass than skimming on screen. Missing words, doubled phrases, awkward rhythm, and some typos stand out when a neutral voice reads exactly what is on the page—not what your brain assumes you wrote.',
  },
  {
    q: 'Is it free to read my writing aloud in the browser?',
    a: 'Yes. Free Text to Speech runs in your browser with Piper neural voices at no charge and no account. Paste your text, generate speech, and listen on the page; optional WAV download is free if you want to proof on headphones away from the desk.',
    aHtml:
      'Yes. <a href="/">Free Text to Speech</a> runs in your browser with Piper neural voices at no charge and no account. Paste your text, generate speech, and listen on the page; optional WAV download is free if you want to proof on headphones away from the desk.',
  },
  {
    q: 'What mistakes does listening catch that silent reading misses?',
    a: 'Repeated words (“the the”), skipped articles, homophone typos that still look valid (“their” versus “there”), clunky sentences that run too long, and missing punctuation that causes two ideas to blur together. You also notice when a paragraph sounds flat or out of order even if the grammar is technically fine.',
    aHtml:
      'Repeated words (“the the”), skipped articles, homophone typos that still look valid (“their” versus “there”), clunky sentences that run too long, and missing punctuation that causes two ideas to blur together. You also notice when a paragraph sounds flat or out of order even if the grammar is technically fine.',
  },
  {
    q: 'Is my text uploaded to a server for proofreading playback?',
    a: 'No. After Piper voice models download from Hugging Face, synthesis runs locally in a Web Worker. The words you paste are not sent to our servers for text-to-speech. Network use is mostly static files, model CDN traffic on first voice use, and advertising scripts described in our privacy policy.',
    aHtml:
      'No. After Piper voice models download from Hugging Face, synthesis runs locally in a Web Worker. The words you paste are not sent to our servers for text-to-speech. Network use is mostly static files, model CDN traffic on first voice use, and advertising scripts described in our <a href="/privacy/">privacy policy</a>.',
  },
  {
    q: 'What reading speed works best for proofreading?',
    a: 'Start near 0.85×–1.0× so you can follow along without rushing. Drop to 0.7×–0.8× for dense dissertations or if English is not your first language. Use 1.1×–1.2× only for a second pass when you already fixed major issues and want a brisk rhythm check.',
    aHtml:
      'Start near <strong>0.85×–1.0×</strong> so you can follow along without rushing. Drop to <strong>0.7×–0.8×</strong> for dense dissertations or if English is not your first language. Use <strong>1.1×–1.2×</strong> only for a second pass when you already fixed major issues and want a brisk rhythm check.',
  },
  {
    q: 'Does text to speech replace a grammar checker or human editor?',
    a: 'No. TTS reads your words as written; it does not flag subject-verb agreement, cite sources, or judge tone for your audience. It also mispronounces some names, acronyms, and field jargon. Use listening as one editing pass, then run a grammar tool or peer review for rules and facts you cannot hear.',
    aHtml:
      'No. TTS reads your words as written; it does not flag subject-verb agreement, cite sources, or judge tone for your audience. It also mispronounces some names, acronyms, and field jargon. Use listening as one editing pass, then run a grammar tool or peer review for rules and facts you cannot hear.',
  },
];

const voiceoverGuideFaqs = [
  {
    q: 'Is my script uploaded?',
    a: 'No. The voice is generated on your device; only the voice model is downloaded once from Hugging Face.',
    aHtml:
      'No. The voice is generated on your device; only the voice model is downloaded once from Hugging Face.',
  },
  {
    q: 'Can I export MP3 instead of WAV?',
    a: 'This tool exports WAV. Most video editors accept WAV directly on the timeline, so conversion is optional. Export MP3 from your editor or a converter if you need a smaller deliverable.',
    aHtml:
      'This tool exports WAV. Most video editors accept WAV directly on the timeline, so conversion is optional. Export MP3 from your editor or a converter if you need a smaller deliverable.',
  },
  {
    q: 'How do I keep narration consistent across scenes?',
    a: 'Use the same voice and speed for every paragraph, and generate each scene as its own WAV file. Rename files in order, for example 01-intro.wav and 02-step.wav, so imports stay organized in your editor.',
    aHtml:
      'Use the same voice and speed for every paragraph, and generate each scene as its own WAV file. Rename files in order, for example 01-intro.wav and 02-step.wav, so imports stay organized in your editor.',
  },
  {
    q: 'Which video editors import these WAV files?',
    a: 'DaVinci Resolve, CapCut, iMovie, Shotcut, Kdenlive, Clipchamp, and most NLEs import 16-bit PCM WAV without conversion. Drag each clip onto an audio track and trim silence at the ends.',
    aHtml:
      'DaVinci Resolve, CapCut, iMovie, Shotcut, Kdenlive, Clipchamp, and most NLEs import 16-bit PCM WAV without conversion. Drag each clip onto an audio track and trim silence at the ends.',
  },
  {
    q: 'Can I use the voiceover on YouTube or client work?',
    a: 'Check each voice’s license on the About page. LJ Speech and Joe are permissive; MLS French requires attribution under CC BY. Disclosing synthetic narration is good practice for trust and platform policies.',
    aHtml:
      'Check each voice’s license on the <a href="/about/">About</a> page. LJ Speech and Joe are permissive; MLS French requires attribution under CC BY. Disclosing synthetic narration is good practice for trust and platform policies.',
  },
  {
    q: 'What if a word sounds wrong?',
    a: 'Change spelling, add punctuation, or spell out numbers and abbreviations the way they should be spoken. Regenerate only the affected paragraph so the rest of your timeline stays unchanged.',
    aHtml:
      'Change spelling, add punctuation, or spell out numbers and abbreviations the way they should be spoken. Regenerate only the affected paragraph so the rest of your timeline stays unchanged.',
  },
];

const pages = [
  {
    dir: 'how-to-convert-text-to-speech-in-the-browser',
    path: '/how-to-convert-text-to-speech-in-the-browser/',
    title: 'How to Convert Text to Speech in the Browser | Free Text to Speech',
    description:
      'Step-by-step guide to turning typed text into natural speech with Piper ONNX models that run entirely in your web browser.',
    jsonLd: guideExtraLd(
      '/how-to-convert-text-to-speech-in-the-browser/',
      'How to convert text to speech in the browser',
      browserGuideFaqs,
    ),
    body: `
      <h1>How to convert text to speech in the browser</h1>
      <p>
        You can hear written text spoken aloud without installing desktop software or sending your script to a cloud API.
        <a href="/">Free Text to Speech</a> loads Piper neural voice models into your browser, runs synthesis with ONNX Runtime and WebAssembly, and plays or
        <a href="/how-to-download-text-to-speech-as-a-wav-file/">downloads a WAV file</a> on your device. This guide explains how that pipeline works, how to get good results on the first try, and what to do when something goes wrong.
      </p>

      <h2>How in-browser neural TTS works on this site</h2>
      <p>
        Piper is an open-source text-to-speech engine that uses small ONNX neural models trained on recorded speech datasets. When you open the tool, the page loads a Web Worker that hosts the inference code and ONNX Runtime WebAssembly modules (the same family of technology used for on-device ML in the browser). Your typed text is cleaned, split into sentence-sized chunks, and passed to the selected voice model. The model outputs raw audio samples that the page stitches together for playback and optional export.
      </p>
      <p>
        Nothing in that synthesis step requires our servers to see your words. Network traffic is limited to loading the site’s HTML, CSS, and JavaScript, fetching the voice model files from Hugging Face the first time you use a voice, and the advertising scripts that support hosting (see the <a href="/privacy/">privacy policy</a>). After models are cached, you can generate speech offline from cached assets until you clear site data.
      </p>

      <h2>First visit: model download and IndexedDB cache</h2>
      <p>
        Each voice is a pair of files: an <code>.onnx</code> model (tens of megabytes) and a small JSON config that describes sample rate and phoneme settings. The first time you pick a voice—or press preview—you will see a progress indicator such as “Downloading voice model…”. The browser stores completed downloads in IndexedDB so the next session reuses them instead of re-downloading.
      </p>
      <p>
        Plan a minute or two on a typical broadband connection for the first English voice; French MLS is similar in size. If you switch between English (US) LJ Speech, English (US) Joe, and French (FR) MLS, each unused voice downloads once on first use. Clearing “site data” or “storage” for this origin removes cached models and forces a fresh download—useful if a file was corrupted or you need disk space back.
      </p>

      <h2>Step-by-step: convert text to speech</h2>
      <ol>
        <li>Open <a href="/">Free Text to Speech</a> in a current version of Chrome, Firefox, Safari, or Edge with JavaScript enabled.</li>
        <li>Paste or type your text in the editor. Word and character counts help you judge length before generating.</li>
        <li>Choose a voice from the dropdown: <strong>English (US) — LJ Speech</strong> (neutral female US), <strong>English (US) — Joe</strong> (male US), or <strong>French (FR) — MLS</strong> (European French). Tap the preview icon to hear “Hello, this is a voice preview.” without processing your full script.</li>
        <li>Set reading speed between 0.5× and 2.0×. Learners often prefer 0.8×–0.9×; quick reviews may use 1.1×–1.3×. Changing speed after a successful run requires pressing <strong>Generate</strong> again.</li>
        <li>Click <strong>Generate</strong> (or Play on repeat runs with the same settings). Audio streams in chunks so playback can start before the entire passage finishes.</li>
        <li>When synthesis completes, use <strong>Download WAV</strong> for a 16-bit PCM file, or continue listening in the tab. For export details, see <a href="/how-to-download-text-to-speech-as-a-wav-file/">how to download text to speech as a WAV file</a>.</li>
      </ol>

      <h2>Choosing a voice and speed</h2>
      <p>
        LJ Speech is a reliable default for tutorials, articles, and accessibility listening: clear consonants and a steady pace at 1.0×. Joe suits informal US narration or when you want a male voice without tuning a different model. French MLS reads European French homework, bilingual labels, or translated paragraphs; remember it is CC BY licensed, so attribution may apply if you redistribute audio commercially.
      </p>
      <p>
        Speed interacts with punctuation. At 1.5× and above, commas and periods still create pauses but the overall delivery feels brisk; at 0.7×, the same script sounds deliberate and is easier to follow for language practice. Always regenerate after you change voice or speed so playback and download stay in sync.
      </p>

      <h2>Punctuation, numbers, and pronunciation tips</h2>
      <p>
        Neural voices follow punctuation cues. Periods and question marks yield longer pauses; commas yield shorter ones. Split very long sentences so the engine can breathe between clauses. Write numbers the way you want them spoken (“twenty twenty-six” instead of “2026”) when the default reading sounds wrong. Expand abbreviations on first use (“A P I” or “application programming interface”) for technical scripts.
      </p>
      <p>
        Emojis and most non-Latin characters are stripped before synthesis to avoid garbled phonemes. Code with slashes and symbols may sound awkward; rephrase critical lines in plain words. Lines without ending punctuation may run together—add a final period so chunking treats them as complete sentences.
      </p>

      <h2>Privacy: your text stays on your device</h2>
      <p>
        Synthesis runs locally in a Web Worker. We do not operate a login or a backend that stores pasted text for TTS. The only third-party content required for voices is the Hugging Face CDN hosting Piper’s open models. If you need a compliance summary for school or work, link stakeholders to our <a href="/privacy/">privacy policy</a> and <a href="/about/">About</a> page for voice licenses.
      </p>

      <h2>Browser, device, and length limits</h2>
      <p>
        Desktop browsers with at least a few gigabytes of free RAM handle multi-minute scripts well. Mobile Safari and Chrome work but are more sensitive to memory: try paragraph-sized tests before pasting an entire chapter. Extremely long input is split along sentence boundaries (hundreds of characters per chunk) so playback can start early and the tab stays stable. There is no paid tier or API key—only practical limits from your hardware and patience while chunks render.
      </p>

      <h2>Troubleshooting</h2>
      <ul>
        <li><strong>No sound:</strong> Unmute the tab and system volume, wait for synthesis to finish, and press Generate again after changing voice or speed.</li>
        <li><strong>Slow first run:</strong> Expected while the ONNX model downloads; later runs use IndexedDB cache.</li>
        <li><strong>Download disabled:</strong> Wait until all chunks finish; regenerate if you edited text after starting.</li>
        <li><strong>Model download fails:</strong> Refresh, try another network, or temporarily relax blockers that interfere with Hugging Face.</li>
        <li><strong>Garbled words:</strong> Simplify spelling, add punctuation, or spell out symbols and numbers.</li>
      </ul>
      <p>
        Building a <a href="/how-to-make-a-voiceover-for-a-video-with-text-to-speech/">voiceover for video</a>? Generate one paragraph per scene, download WAV clips, and align them in your editor after you are happy with voice and speed here.
      </p>

      <p>Related guides: <a href="/how-to-proofread-your-writing-with-text-to-speech/">how to proofread your writing with text to speech</a>, <a href="/how-to-download-text-to-speech-as-a-wav-file/">how to download text to speech as a WAV file</a>, <a href="/how-to-convert-text-to-mp3-for-free/">how to convert text to MP3 for free</a>, and <a href="/how-to-make-a-voiceover-for-a-video-with-text-to-speech/">how to make a voiceover for a video with text to speech</a>.</p>

      <h2>FAQ</h2>
      <dl class="faq">
        ${faqHtml(browserGuideFaqs)}
      </dl>
    `,
  },
  {
    dir: 'how-to-download-text-to-speech-as-a-wav-file',
    path: '/how-to-download-text-to-speech-as-a-wav-file/',
    title: 'How to Download Text to Speech as a WAV File | Free Text to Speech',
    description:
      'Export browser-generated speech as a standard WAV audio file after synthesizing with Piper TTS.',
    jsonLd: guideExtraLd(
      '/how-to-download-text-to-speech-as-a-wav-file/',
      'How to download text to speech as a WAV file',
      wavGuideFaqs,
    ),
    body: `
      <h1>How to download text to speech as a WAV file</h1>
      <p>
        After you synthesize speech on the <a href="/">Free Text to Speech</a> home page, the tool merges audio chunks into one waveform and encodes a standard WAV file your browser saves like any other download. WAV is uncompressed, widely supported, and ideal for video timelines, podcast drafts, and accessibility archives. This guide covers the export steps, what is inside the file, how big it will be, and how to import it into editors—or convert to MP3 when you need a smaller deliverable.
      </p>

      <h2>What you are downloading: 16-bit PCM WAV</h2>
      <p>
        WAV (Waveform Audio File Format) stores pulse-code modulation (PCM) samples: each moment of sound is represented as a numeric amplitude. This site exports <strong>16-bit</strong> PCM, which is the same depth most editors expect for voiceovers. The sample rate follows the Piper voice config (typically 22.05 kHz or 44.1 kHz depending on the model). You get mono speech audio—perfect for narration tracks under video.
      </p>
      <p>
        Because WAV is uncompressed, quality is preserved from synthesis to import. That also means file sizes are larger than MP3 or AAC at similar perceived quality. For editing, uncompressed WAV is a feature: you can trim, normalize, and compress once in your video export instead of re-encoding lossy audio twice.
      </p>

      <h2>WAV versus MP3</h2>
      <p>
        MP3 and AAC use psychoacoustic compression to shrink files for streaming and email. WAV keeps every sample, so a three-minute narration might be a few megabytes as MP3 but tens of megabytes as WAV. Choose WAV when you are lining up clips on a timeline, running filters, or archiving a master. Choose MP3 after editing if you need a small attachment or a web player that prefers compressed formats.
      </p>
      <p>
        This tool exports WAV only. Converting later is straightforward: Audacity (File → Export), FFmpeg (<code>ffmpeg -i speech.wav -q:a 2 speech.mp3</code>), or your video editor’s “export audio” dialog can produce MP3 or AAC from the downloaded file without re-synthesizing speech.
      </p>

      <h2>Step-by-step: generate and download</h2>
      <ol>
        <li>Open the <a href="/">home page</a> and paste your script. If you are new to in-browser synthesis, read <a href="/how-to-convert-text-to-speech-in-the-browser/">how to convert text to speech in the browser</a> for voice, speed, and model-cache tips.</li>
        <li>Pick a voice and speed, then click <strong>Generate</strong>. Wait until all chunks finish—long passages show progressive playback but download stays disabled until the full merge is ready.</li>
        <li>Click <strong>Download WAV</strong>. The browser saves <code>speech.wav</code> (or prompts you to choose a location on desktop). On mobile, use the download manager or share sheet to move the file to Files or cloud storage.</li>
        <li>Rename immediately if you organize by project, for example <code>chapter-01-intro.wav</code> or <code>client-a-scene-3.wav</code>. Consistent names make multi-scene video work easier.</li>
      </ol>

      <h2>Estimating file size</h2>
      <p>
        A useful rule for mono 16-bit PCM at 44.1 kHz is about <strong>88 KB per second</strong> (176 KB per second for stereo, which this tool does not export). Five minutes of narration is often in the 25–30 MB range at 44.1 kHz; at 22.05 kHz, sizes are roughly half. Exact bytes depend on the voice model’s sample rate and how much silence the synthesizer includes at chunk boundaries. If disk space is tight, split very long scripts into paragraph downloads and archive older takes outside the browser.
      </p>

      <h2>Renaming and organizing downloads</h2>
      <p>
        Browsers default to <code>speech.wav</code> for every export, so downloads folder collisions are common. Rename on save where your browser allows it, or batch-rename in your file manager with scene numbers and dates. For video voiceovers, numbered files (<code>01-hook.wav</code>, <code>02-demo.wav</code>) match the workflow in our
        <a href="/how-to-make-a-voiceover-for-a-video-with-text-to-speech/">video voiceover guide</a>. Keep voice and speed notes in a text file beside the audio if you may need to regenerate a single scene later.
      </p>

      <h2>Import into video editors</h2>
      <p>
        Modern non-linear editors treat WAV as a first-class format:
      </p>
      <ul>
        <li><strong>DaVinci Resolve:</strong> Media Pool → Import, drag clips to an audio track under the picture.</li>
        <li><strong>CapCut (desktop or mobile):</strong> Import audio, place on the timeline, trim handles to match cuts.</li>
        <li><strong>iMovie:</strong> Import Media → select your WAV, drop below the video strip.</li>
        <li><strong>Shotcut and Kdenlive:</strong> Project → Add clip, then align on the audio track; both are common on Linux and Windows.</li>
      </ul>
      <p>
        Trim leading and trailing silence in the editor so scene transitions stay tight. Duck background music a few decibels under the voice so narration stays intelligible after you export H.264 or HEVC video (the editor compresses audio in the final render).
      </p>

      <h2>Presentation and learning tools</h2>
      <p>
        PowerPoint, Google Slides (upload to Drive then insert audio), Keynote, and LibreOffice Impress accept WAV for slide narration. LMS platforms and accessibility workflows often prefer uncompressed audio for clarity. Test one slide with headphones before batch-exporting an entire deck—WAV’s quality makes sibilance and pacing issues obvious, which helps you fix the script on the <a href="/">home tool</a> before rebuilding all slides.
      </p>

      <h2>Converting WAV to MP3 when needed</h2>
      <p>
        After editing, export MP3 from your NLE or use a dedicated converter. For voice, a medium bitrate (128–192 kbps MP3) is usually transparent. Keep the original WAV as a master until the project is delivered so you do not accumulate generation loss from multiple lossy encodes.
      </p>

      <h2>Troubleshooting downloads</h2>
      <ul>
        <li><strong>Button stays gray:</strong> Wait for full synthesis; regenerate if text, voice, or speed changed mid-run.</li>
        <li><strong>Mobile storage errors:</strong> Free space, shorten the script, or download scene by scene.</li>
        <li><strong>Editor rejects the file:</strong> Confirm the file extension is <code>.wav</code> and re-download if the file is zero bytes.</li>
        <li><strong>Wrong speed or voice in the file:</strong> The download reflects the last successful Generate—adjust controls and run again.</li>
      </ul>

      <p>Related guides: <a href="/how-to-proofread-your-writing-with-text-to-speech/">how to proofread your writing with text to speech</a>, <a href="/how-to-convert-text-to-speech-in-the-browser/">how to convert text to speech in the browser</a>, <a href="/how-to-convert-text-to-mp3-for-free/">how to convert text to MP3 for free</a>, and <a href="/how-to-make-a-voiceover-for-a-video-with-text-to-speech/">how to make a voiceover for a video with text to speech</a>.</p>

      <h2>FAQ</h2>
      <dl class="faq">
        ${faqHtml(wavGuideFaqs)}
      </dl>
    `,
  },
  {
    dir: 'how-to-make-a-voiceover-for-a-video-with-text-to-speech',
    path: '/how-to-make-a-voiceover-for-a-video-with-text-to-speech/',
    title: 'How to Make a Voiceover for a Video with Text to Speech | Free Text to Speech',
    description:
      'Write a script, generate a natural voice in your browser, download WAV files and line them up with your video in any editor. Free, no account.',
    jsonLd: guideExtraLd(
      '/how-to-make-a-voiceover-for-a-video-with-text-to-speech/',
      'How to make a voiceover for a video with text to speech',
      voiceoverGuideFaqs,
      scriptJsonLd({
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: 'How to make a voiceover for a video with text to speech',
        description:
          'Write a script, generate a natural voice in your browser, download WAV files and line them up with your video in any editor. Free, no account.',
        inLanguage: 'en',
        url: `${SITE}/how-to-make-a-voiceover-for-a-video-with-text-to-speech/`,
        tool: [
          { '@type': 'HowToTool', name: 'Free Text to Speech' },
          { '@type': 'HowToTool', name: 'A video editor' },
        ],
        step: [
          {
            '@type': 'HowToStep',
            position: 1,
            name: 'Write the script per scene',
            text: 'Split your narration into short paragraphs, one per scene or slide.',
          },
          {
            '@type': 'HowToStep',
            position: 2,
            name: 'Pick a voice and speed',
            text: 'Choose an English or French voice and set the reading speed, then test a short line.',
          },
          {
            '@type': 'HowToStep',
            position: 3,
            name: 'Generate and download WAV',
            text: 'Generate each paragraph and click Download WAV, renaming the files in order.',
          },
          {
            '@type': 'HowToStep',
            position: 4,
            name: 'Place the audio in your editor',
            text: 'Import the WAV files into your video editor and align each one with its scene.',
          },
        ],
      }),
    ),
    body: `
      <h1>How to make a voiceover for a video with text to speech</h1>
      <p>A synthetic voice is a quick way to narrate a tutorial, a slideshow, a product demo or a social clip when you cannot record yourself. Free Text to Speech generates the audio in your browser and saves it as WAV, which every common video editor can import.</p>
      <h2>1. Write the script for the ear</h2>
      <ul>
        <li>Split the narration into short paragraphs, <strong>one per scene or slide</strong>. Short pieces are easier to re-generate and to align later.</li>
        <li>Use short sentences and punctuation: commas and full stops create the natural pauses in the voice.</li>
        <li>Write numbers, abbreviations and brand names the way they should be spoken (for example “twenty twenty-six” or “A P I”) if the first try sounds wrong.</li>
      </ul>
      <h2>2. Choose a voice and a speed</h2>
      <p>On the <a href="/">home page</a>, pick an English (US) or French voice and set the speed (0.5× to 2×). Test with one sentence first: the first generation for a voice downloads the model, later ones are faster because it is cached on your device.</p>
      <h2>3. Generate and download each part</h2>
      <ol>
        <li>Paste the first paragraph and click <strong>Generate</strong>, then listen.</li>
        <li>If a word sounds wrong, change the spelling or punctuation and generate again.</li>
        <li>Click <strong>Download WAV</strong> and rename the file in order, for example <code>01-intro.wav</code>, <code>02-step-one.wav</code>.</li>
        <li>Repeat for every paragraph with the same voice and speed so the narration stays consistent.</li>
      </ol>
      <h2>4. Put the audio under your video</h2>
      <p>Import the WAV files into your editor (for example Shotcut, Kdenlive, DaVinci Resolve, iMovie, CapCut or Clipchamp), drop each one on the audio track under its scene, and trim the silence at the ends. Lower the background music a little so the voice stays clear, then export the video as usual. WAV files are large; your editor compresses the audio when it exports the final video.</p>
      <h2>5. Check the voice license before publishing</h2>
      <p>Each voice comes from a dataset with its own license, and some require attribution. See the <a href="/about/">About</a> page before you publish a video commercially, and consider telling viewers that the narration is synthetic.</p>
      <h2>FAQ</h2>
      <dl class="faq">
        ${faqHtml(voiceoverGuideFaqs)}
      </dl>
      <p>Related guides: <a href="/how-to-proofread-your-writing-with-text-to-speech/">how to proofread your writing with text to speech</a>, <a href="/how-to-convert-text-to-speech-in-the-browser/">how to convert text to speech in the browser</a>, <a href="/how-to-download-text-to-speech-as-a-wav-file/">how to download text to speech as a WAV file</a>, and <a href="/how-to-convert-text-to-mp3-for-free/">how to convert text to MP3 for free</a>.</p>
    `,
  },
  {
    dir: 'how-to-convert-text-to-mp3-for-free',
    path: '/how-to-convert-text-to-mp3-for-free/',
    title: 'How to Convert Text to MP3 for Free | Free Text to Speech',
    description:
      'Generate speech as WAV in your browser, then convert to MP3 free with a second browser tool. Honest two-step guide with Piper voices—no account.',
    jsonLd: guideExtraLd(
      '/how-to-convert-text-to-mp3-for-free/',
      'How to convert text to MP3 for free',
      mp3GuideFaqs,
      scriptJsonLd({
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: 'How to convert text to MP3 for free',
        description:
          'Generate speech as WAV in your browser, then convert to MP3 free with a second browser tool. Honest two-step guide with Piper voices—no account.',
        inLanguage: 'en',
        url: `${SITE}/how-to-convert-text-to-mp3-for-free/`,
        tool: [
          { '@type': 'HowToTool', name: 'Free Text to Speech' },
          { '@type': 'HowToTool', name: 'Free Audio Converter (WAV to MP3)' },
        ],
        step: [
          {
            '@type': 'HowToStep',
            position: 1,
            name: 'Generate speech and download WAV',
            text: 'Paste text on Free Text to Speech, pick a Piper voice and speed, generate, then download the WAV file.',
          },
          {
            '@type': 'HowToStep',
            position: 2,
            name: 'Convert WAV to MP3 in the browser',
            text: 'Open Free Audio Converter WAV to MP3, upload the WAV, choose a speech-friendly bitrate, and save the MP3.',
          },
        ],
      }),
    ),
    body: `
      <h1>How to convert text to MP3 for free</h1>
      <p>
        Many people search for “text to MP3 free” because they want a small audio file they can email, drop into a podcast app, or play on a phone without burning mobile data.
        <a href="/">Free Text to Speech</a> helps with the first half of that job: it turns written text into natural-sounding speech using Piper neural voices that run entirely in your browser, then downloads a <strong>WAV</strong> file—not MP3 directly.
        That honesty matters: WAV is uncompressed and ideal for editing; MP3 is compressed and easier to share. This guide walks through a simple, free, two-step workflow to get from typed text to MP3 without paid APIs or desktop installs.
      </p>

      <h2>What this site does and does not export</h2>
      <p>
        On the home tool you paste text, choose English (US) LJ Speech, English (US) Joe, or French (FR) MLS, set speed between 0.5× and 2.0×, and press <strong>Generate</strong>.
        When synthesis finishes, <strong>Download WAV</strong> saves <code>speech.wav</code>—16-bit PCM audio that every major editor and converter understands.
        There is no “Export MP3” button here by design: encoding MP3 in the browser adds licensing and quality trade-offs, and a dedicated audio converter handles compression more predictably.
        If you only need to listen on this page, you can stop after step one; if you need MP3, continue to step two below.
      </p>
      <p>
        New to in-browser synthesis? Read <a href="/how-to-convert-text-to-speech-in-the-browser/">how to convert text to speech in the browser</a> for model downloads, privacy, and troubleshooting.
        For WAV export details and file sizes, see <a href="/how-to-download-text-to-speech-as-a-wav-file/">how to download text to speech as a WAV file</a>.
      </p>

      <h2>Step 1: Generate speech and download WAV</h2>
      <ol>
        <li>Open <a href="/">Free Text to Speech</a> in Chrome, Firefox, Safari, or Edge with JavaScript enabled.</li>
        <li>Paste or type your script. For long articles, split into paragraphs—you can generate one MP3 per chapter later.</li>
        <li>Select a voice and tap preview if you want a quick sample before processing the full text.</li>
        <li>Set reading speed. Learners often use 0.8×–0.9×; brisk review listening may use 1.1×–1.3×. Regenerate after any voice or speed change.</li>
        <li>Click <strong>Generate</strong> and wait until all chunks finish. The first time you use a voice, the browser downloads the Piper ONNX model (tens of megabytes) and caches it in IndexedDB; later runs are much faster.</li>
        <li>Click <strong>Download WAV</strong> and rename the file if you are batching several sections, for example <code>chapter-01.wav</code>.</li>
      </ol>
      <p>
        Your text is processed locally in a Web Worker; we do not operate a backend that stores pasted content for TTS.
        Network traffic is mostly static site files, Hugging Face model downloads on first use, and advertising scripts described in our <a href="/privacy/">privacy policy</a>.
      </p>

      <h2>Step 2: Convert WAV to MP3 for free in the browser</h2>
      <p>
        After you have <code>speech.wav</code> (or several scene files), open
        <a href="https://free-audio-converter.web-free.site/wav-to-mp3" rel="noopener">Free Audio Converter — WAV to MP3</a> in the same browser.
        Upload your WAV, pick an MP3 bitrate suited to speech, and download the smaller file. Processing runs client-side like this site’s TTS step—no account required for basic conversion.
      </p>
      <ol>
        <li>Go to the WAV to MP3 page linked above.</li>
        <li>Add your downloaded <code>speech.wav</code> (or drag it into the upload area).</li>
        <li>Choose a bitrate—see the next section for speech-specific suggestions.</li>
        <li>Start conversion and save the MP3 to your downloads folder or cloud storage.</li>
        <li>Listen once with headphones before you delete the WAV if this clip is going into a course, podcast, or client deliverable.</li>
      </ol>

      <h2>WAV versus MP3: when to keep each format</h2>
      <p>
        <strong>WAV</strong> stores uncompressed samples. A few minutes of mono speech can be tens of megabytes, but you keep full quality for trimming, normalization, and re-editing in DaVinci Resolve, Audacity, or your phone’s multitrack app.
        <strong>MP3</strong> uses lossy compression tuned for human hearing; files are often ten times smaller, which helps email attachments, LMS uploads with size caps, and offline listening on cellular data.
      </p>
      <p>
        A practical rule: keep WAV as your master until the project is final, then distribute MP3 copies for listening.
        If you are lining up narration under video, WAV on the timeline is still the smoother path—your video export will compress audio anyway.
        For phone-only listening or sharing with classmates, MP3 is the friendlier deliverable.
      </p>

      <h2>Suggested MP3 bitrates for speech</h2>
      <p>
        Spoken word tolerates lower bitrates than music because there are fewer simultaneous instruments masking compression artifacts.
        Mono MP3 at <strong>96 kbps</strong> is often transparent for plain narration; <strong>128 kbps</strong> is a safe default when you are unsure.
        If you hear crispy “s” sounds or muddy consonants after conversion, bump to <strong>160–192 kbps</strong> or re-export from the WAV without extra edits in between.
        Music beds under voice may need the higher end of that range so the mix does not swim when compressed twice.
      </p>

      <h2>Tips for long texts and natural pauses</h2>
      <p>
        Very long pastes are split along sentence boundaries inside the tool so memory stays stable. Help the voice sound human with punctuation: commas shorten pauses, periods and question marks lengthen them.
        Break giant paragraphs into chunks you generate separately if a tab feels sluggish on mobile hardware.
        Write numbers the way they should be spoken (“twenty twenty-six” instead of “2026”) and expand abbreviations on first mention when clarity matters.
        If one sentence mispronounces a brand name, tweak spelling or hyphenation and regenerate only that paragraph before you convert the WAV batch to MP3.
      </p>

      <h2>Use cases where MP3 helps</h2>
      <ul>
        <li><strong>Audiobook and course drafts:</strong> Export chapter WAVs, convert to MP3 for reviewers on phones.</li>
        <li><strong>Study notes:</strong> Turn readings into small MP3 playlists instead of huge WAV folders.</li>
        <li><strong>Podcast intros:</strong> Draft openings with Joe or LJ Speech, then compress for upload limits.</li>
        <li><strong>Phone listening:</strong> Share MP3s when cellular data or storage makes WAV impractical.</li>
      </ul>

      <h2>Privacy, caching, and limitations</h2>
      <p>
        Speech synthesis runs on your device after voice models are fetched from Hugging Face and cached locally; pasted text is not uploaded to our servers for TTS.
        The WAV-to-MP3 step uses <a href="https://free-audio-converter.web-free.site/wav-to-mp3" rel="noopener">Free Audio Converter</a>, another browser utility—review its privacy notes for sensitive scripts.
        Only the Piper voices on the <a href="/about/">About</a> page are available; French MLS may require CC BY attribution for commercial redistribution.
        First-load model downloads need a stable connection, and very long single pastes are slower on phones—paragraph-sized generation stays most reliable.
      </p>

      <h2>FAQ</h2>
      <dl class="faq">
        ${faqHtml(mp3GuideFaqs)}
      </dl>
      <p>Related guides: <a href="/how-to-proofread-your-writing-with-text-to-speech/">how to proofread your writing with text to speech</a>, <a href="/how-to-convert-text-to-speech-in-the-browser/">how to convert text to speech in the browser</a>, <a href="/how-to-download-text-to-speech-as-a-wav-file/">how to download text to speech as a WAV file</a>, and <a href="/how-to-make-a-voiceover-for-a-video-with-text-to-speech/">how to make a voiceover for a video with text to speech</a>.</p>
    `,
  },
  {
    dir: 'how-to-proofread-your-writing-with-text-to-speech',
    path: '/how-to-proofread-your-writing-with-text-to-speech/',
    title: 'How to Proofread Your Writing with Text to Speech (Free) | Free Text to Speech',
    description:
      'Read your essay, email, article, or CV aloud free in the browser to catch typos, missing words, and awkward sentences. Step-by-step proofreading-by-listening workflow.',
    jsonLd: guideExtraLd(
      '/how-to-proofread-your-writing-with-text-to-speech/',
      'How to proofread your writing with text to speech',
      proofreadGuideFaqs,
      scriptJsonLd({
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: 'How to proofread your writing with text to speech',
        description:
          'Read your essay, email, article, or CV aloud free in the browser to catch typos, missing words, and awkward sentences. Step-by-step proofreading-by-listening workflow.',
        inLanguage: 'en',
        url: `${SITE}/how-to-proofread-your-writing-with-text-to-speech/`,
        tool: [{ '@type': 'HowToTool', name: 'Free Text to Speech' }],
        step: [
          {
            '@type': 'HowToStep',
            position: 1,
            name: 'Paste your draft and choose a voice',
            text: 'Open Free Text to Speech, paste one section of your writing, and select English (US) LJ Speech or Joe (or French MLS for French text).',
          },
          {
            '@type': 'HowToStep',
            position: 2,
            name: 'Set a proofreading speed',
            text: 'Move the speed slider to about 0.85×–1.0× for a first pass, or slower for dense academic prose.',
          },
          {
            '@type': 'HowToStep',
            position: 3,
            name: 'Generate and follow along',
            text: 'Press Generate, read the on-screen text while you listen, and note typos, repeats, and sentences that sound wrong.',
          },
          {
            '@type': 'HowToStep',
            position: 4,
            name: 'Edit and re-listen',
            text: 'Fix issues in your document, paste the updated section, regenerate, and repeat until the section sounds clean.',
          },
        ],
      }),
    ),
    body: `
      <h1>How to proofread your writing with text to speech</h1>
      <p>
        If you want to <strong>read my essay out loud</strong> without recording yourself, or you are searching for <strong>text to speech proofreading</strong> that costs nothing, you can use the browser as a second pair of ears.
        Professional editors and teachers have long recommended reading drafts aloud; a neural voice on <a href="/">Free Text to Speech</a> does the reading while you stay focused on whether each sentence sounds right.
        This guide is only about editing and proofreading—not exporting MP3, building video voiceovers, or learning the technical side of in-browser synthesis.
        Those topics have their own walkthroughs linked below.
      </p>

      <h2>Why listening catches errors that silent reading misses</h2>
      <p>
        When you reread your own work on screen, your brain predicts the next word from memory. You see what you <em>meant</em> to write, not always what is there.
        A text-to-speech voice has no memory of your intent—it vocalizes the characters on the page.
        That mismatch is useful: a missing “not,” a doubled “and and,” or “form” where you meant “from” often sounds glaring when spoken, even if your eyes glide past them.
      </p>
      <p>
        Listening also exposes rhythm problems. A sentence that looks fine may leave you gasping for breath at 1.0× because three clauses stack up without commas.
        You hear when transitions are abrupt, when jargon appears twice in a row, or when a paragraph would make more sense in a different order.
        Text to speech is not magic—it will not teach you style—but it adds a sensory channel that pure visual proofreading lacks.
      </p>

      <h2>What you need before you start</h2>
      <p>
        Use a recent Chrome, Firefox, Safari, or Edge tab with JavaScript enabled.
        The first time you pick a voice, the browser downloads a Piper ONNX model from Hugging Face (tens of megabytes) and caches it in IndexedDB; later sessions start faster.
        Headphones help you catch quiet doubled words and sibilants.
        Have your draft in a separate window or printed copy so you can edit while audio plays.
        For tool basics—preview, chunking, troubleshooting—see <a href="/how-to-convert-text-to-speech-in-the-browser/">how to convert text to speech in the browser</a>.
      </p>

      <h2>Step-by-step proofreading workflow</h2>
      <ol>
        <li><strong>Open the tool</strong> at <a href="/">Free Text to Speech</a> and paste <em>one section</em> at a time (a single email, one essay section, or one cover-letter paragraph). Long pastes still work, but paragraph-sized chunks keep your attention sharp.</li>
        <li><strong>Choose a voice.</strong> English (US) LJ Speech is a clear default for essays and articles; English (US) Joe is an alternative male US voice. Use French (FR) MLS only when your draft is in French. Tap preview if you have not used that voice before.</li>
        <li><strong>Set speed for editing.</strong> Start at <strong>0.85×–1.0×</strong> on the slider (0.5×–2.0× is available). Slower speeds help with dense arguments; slightly faster speeds can work on a second pass once obvious typos are gone.</li>
        <li><strong>Press Generate</strong> and follow the highlighted flow of audio in the tab. Keep your eyes on the pasted text while you listen—do not multitask the first pass.</li>
        <li><strong>Mark problems</strong> in your real document: typos, missing words, repeated phrases, punctuation gaps, and sentences to split or merge. Pause playback if your browser allows, or stop and fix before continuing.</li>
        <li><strong>Update the paste</strong> with your corrections for that section, press <strong>Generate</strong> again (voice or speed changes always need a fresh run), and listen until the section sounds smooth.</li>
        <li><strong>Repeat section by section</strong> for dissertations, manuals, or newsletters. Consistent voice and speed across sections make comparisons easier.</li>
      </ol>
      <p>
        You do not need to download audio to proofread; playback in the tab is enough.
        If you want to listen while walking away from the desk, generate a section and use <a href="/how-to-download-text-to-speech-as-a-wav-file/">download as WAV</a>, or see <a href="/how-to-convert-text-to-mp3-for-free/">text to MP3</a> if you need a smaller file for a phone.
      </p>

      <h2>What to listen for: proofreading checklist</h2>
      <ul>
        <li><strong>Typos and wrong words:</strong> homophones, swapped letters, autocorrect surprises.</li>
        <li><strong>Repeated words:</strong> “the the,” “in in,” or the same adjective twice in one sentence.</li>
        <li><strong>Missing words:</strong> articles (“a,” “the”), auxiliaries (“have,” “will”), or short prepositions.</li>
        <li><strong>Punctuation:</strong> comma splices, missing periods, question marks on statements, or walls of text without breaks.</li>
        <li><strong>Awkward rhythm:</strong> sentences that are too long, lists without parallel structure, or passive chains that hide the subject.</li>
        <li><strong>Consistency:</strong> the same term spelled two ways, shifting tense, or headings that do not match the body.</li>
        <li><strong>Facts you can hear but not verify:</strong> TTS will read a wrong date aloud as confidently as a right one—double-check numbers and names separately.</li>
      </ul>

      <h2>Speed settings for different drafts</h2>
      <p>
        <strong>First pass (find errors):</strong> 0.85×–1.0×. You need time to align eyes and ears.
        <strong>Dense academic prose:</strong> 0.7×–0.8× for literature reviews, methods sections, and long compound sentences.
        <strong>Emails and cover letters:</strong> 0.9×–1.0×; short texts finish quickly but still benefit from a neutral voice.
        <strong>Second pass (flow only):</strong> 1.0×–1.2× after typos are fixed, to hear whether the piece moves or drags.
        If you change speed, regenerate—cached audio does not update automatically.
      </p>

      <h2>Students: essays, coursework, and dissertations</h2>
      <p>
        Before you submit, paste each major section—not the whole thesis in one go unless your laptop handles it comfortably.
        Listening helps catch formatting debris (citation placeholders left as “[?],” section labels read aloud as body text) and sloppy transitions between paragraphs.
        It does <em>not</em> check citations, plagiarism, or assignment rubrics; pair this pass with your style guide and any required grammar software your school provides.
        For group projects, one person can listen while another reads the Google Doc to split attention between sound and layout.
      </p>

      <h2>Non-native English writers</h2>
      <p>
        If you learned English visually, hearing a draft reveals unnatural collocations (“strong rain” instead of “heavy rain”) and article mistakes your eye normalized.
        Use slower speeds and English (US) LJ Speech or Joe consistently so you compare apples to apples across revisions.
        When a line sounds wrong but you are unsure why, read it yourself once, then let TTS read it—you will often feel the stress on the wrong syllable or word.
        This is practice, not judgment: keep a list of phrases the voice handles badly and fix spelling or hyphenation (see limitations below).
      </p>

      <h2>Emails, CVs, and cover letters</h2>
      <p>
        Short high-stakes text benefits disproportionately from listening.
        Paste the body of an email (not the subject line only) and listen for a harsh tone, missing “please,” or a name spelled wrong in the salutation.
        For CV bullet points, one paste per role keeps pacing clear; listen for parallel verbs and whether acronyms should be expanded on first mention.
        Cover letters should sound like one person speaking to another—if the voice trips on a jargon heap, simplify the sentence before sending.
      </p>

      <h2>Accessibility and dyslexia-friendly editing</h2>
      <p>
        Many people with dyslexia or visual fatigue already use read-aloud tools to access content; the same technique works in reverse for authorship.
        Hearing your text while highlighting on screen can reduce the load of tracking every letter while you judge meaning.
        This site does not replace assistive technology certified for exams or workplace accommodations, but a free browser pass can be part of a personal editing routine when writing fatigue sets in.
      </p>

      <h2>Long documents: split by section</h2>
      <p>
        The tool splits very long input along sentence boundaries so memory stays stable, but your attention does not.
        Treat chapters, H2 sections, or email threads as separate listening sessions.
        Name your mental checklist per section: introduction (thesis clear?), methods (steps in order?), conclusion (no new claims?).
        Between sections, stand up, reset speed if needed, and avoid paste-and-forget marathons that dull your ear.
      </p>

      <h2>Privacy while you proofread sensitive drafts</h2>
      <p>
        Synthesis runs locally in a Web Worker after voice models are fetched from Hugging Face and cached on your device.
        We do not operate a backend that receives pasted text for TTS.
        That matters when drafts include unpublished research, client names, or personal statements—your words are not uploaded for speech generation on our side.
        Network traffic still includes normal page loads, optional model downloads, and advertising scripts outlined in the <a href="/privacy/">privacy policy</a>.
        Clear site data if you need to remove cached models from a shared computer.
      </p>

      <h2>Honest limitations</h2>
      <p>
        <strong>No grammar or fact checking:</strong> the voice reads incorrect grammar fluently. Use a dedicated checker or human reviewer for rules, logic, and citations.
        <strong>Names, acronyms, and jargon:</strong> Piper may mispronounce uncommon proper nouns, read “API” letter by letter or as a word depending on spelling, or stumble on field-specific tokens. Spell phonetically or add hyphens for a cleaner listen, then fix the display spelling in your final document.
        <strong>Not a replacement for a human editor:</strong> tone, audience fit, and structural arguments need judgment TTS cannot provide.
        <strong>Hardware limits:</strong> very long single pastes on low-memory phones may stutter; section splits remain the reliable approach.
      </p>

      <h2>FAQ</h2>
      <dl class="faq">
        ${faqHtml(proofreadGuideFaqs)}
      </dl>
      <p>Related guides: <a href="/how-to-convert-text-to-speech-in-the-browser/">how to convert text to speech in the browser</a>, <a href="/how-to-download-text-to-speech-as-a-wav-file/">how to download text to speech as a WAV file</a>, <a href="/how-to-convert-text-to-mp3-for-free/">how to convert text to MP3 for free</a>, and <a href="/how-to-make-a-voiceover-for-a-video-with-text-to-speech/">how to make a voiceover for a video with text to speech</a>.</p>
    `,
  },
  {
    dir: 'about',
    path: '/about/',
    title: 'About Free Text to Speech',
    description:
      'Browser-based Piper TTS rebrand with commercial-use English and French voices, Apache-2.0 upstream demo, and web-free.site hub.',
    body: `
      <h1>About</h1>
      <p><strong>Free Text to Speech</strong> (<a href="https://free-text-to-speech.web-free.site">free-text-to-speech.web-free.site</a>) lets you type text, hear it, and download WAV audio with no account and no server-side synthesis.</p>
      <h2>Upstream project</h2>
      <p>This site is derived from <a href="https://github.com/clowerweb/piper-tts-web-demo">clowerweb/piper-tts-web-demo</a>, licensed under the <a href="https://www.apache.org/licenses/LICENSE-2.0">Apache License 2.0</a>. The original LICENSE file is included in our repository.</p>
      <h2>Voices we offer</h2>
      <ul>
        <li><strong>en_US-ljspeech-medium</strong> — public domain (LJ Speech). <a href="https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/ljspeech/medium">Hugging Face</a></li>
        <li><strong>en_US-joe-medium</strong> — CC0. <a href="https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/joe/medium">Hugging Face</a></li>
        <li><strong>fr_FR-mls-medium</strong> — CC BY 4.0 (MLS). Attribution in MODEL_CARD when redistributing audio derived from training data.</li>
      </ul>
      <p>We do not ship lessac-, libritts-, or Swahili (lanfrica) voices because they are not on Piper&apos;s commercial-use list.</p>
      <h2>Piper &amp; datasets</h2>
      <p>Neural inference uses <a href="https://github.com/OHF-Voice/piper1-gpl">Piper</a> and models from <a href="https://huggingface.co/rhasspy/piper-voices">rhasspy/piper-voices</a>. See <a href="https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/COMMERCIAL_USE.md">commercial-use documentation</a> for licensing context.</p>
      <p>Part of the <a href="https://web-free.site">web-free.site</a> collection of free browser tools.</p>
    `,
  },
  {
    dir: 'contact',
    path: '/contact/',
    title: 'Contact | Free Text to Speech',
    description: 'How to reach the maintainers of Free Text to Speech on web-free.site.',
    body: `
      <h1>Contact</h1>
      <p>Free Text to Speech is maintained as part of the <a href="https://web-free.site">web-free.site</a> project hub.</p>
      <p>For bugs in the upstream web demo, see <a href="https://github.com/clowerweb/piper-tts-web-demo/issues">piper-tts-web-demo issues</a>. For voice licensing questions, consult Piper&apos;s <a href="https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md">licensing guide</a> and each voice MODEL_CARD on Hugging Face.</p>
      <p>Hosting and site issues: open an issue in the <code>web-free-site/free-text-to-speech</code> repository on GitHub if you have access, or use the contact options listed on <a href="https://web-free.site">web-free.site</a>.</p>
    `,
  },
  {
    dir: 'privacy',
    path: '/privacy/',
    title: 'Privacy Policy | Free Text to Speech',
    description: 'Privacy practices for Free Text to Speech: local synthesis, IndexedDB cache, and third-party ads.',
    body: `
      <h1>Privacy policy</h1>
      <p><em>Last updated: November 2026</em></p>
      <h2>Text and audio</h2>
      <p>Your typed text is processed in the browser for speech synthesis. We do not operate a backend that receives your content for TTS.</p>
      <h2>Local storage</h2>
      <p>Downloaded Piper model files may be stored in IndexedDB on your device to speed up repeat visits. You can clear site data in your browser to remove them.</p>
      <h2>Third parties</h2>
      <p>We use Adsterra for advertising; those partners may set cookies or collect usage data under their policies. Voice models are fetched from Hugging Face when you first use a voice.</p>
      <h2>Contact</h2>
      <p>Questions: see our <a href="/contact/">contact page</a>.</p>
    `,
  },
  {
    dir: 'terms',
    path: '/terms/',
    title: 'Terms of Use | Free Text to Speech',
    description: 'Terms for using Free Text to Speech, voice licenses, and acceptable use.',
    body: `
      <h1>Terms of use</h1>
      <p>By using Free Text to Speech you agree to use the tool lawfully. The service is provided &quot;as is&quot; without warranties.</p>
      <h2>Voice output</h2>
      <p>You are responsible for complying with the licenses of the Piper voices you select. Some datasets require attribution (for example CC BY).</p>
      <h2>Prohibited use</h2>
      <p>Do not use generated audio for fraud, harassment, or impersonation without consent. Do not attempt to disrupt the site or abuse ad inventory.</p>
      <h2>Upstream software</h2>
      <p>Apache-2.0 and other open-source licenses apply to included software; see the repository LICENSE and voice MODEL_CARD files.</p>
    `,
  },
];

for (const p of pages) {
  const outDir = path.join(publicDir, p.dir);
  fs.mkdirSync(outDir, { recursive: true });
  const html = pageHtml({
    title: p.title,
    description: p.description,
    path: p.path,
    bodyHtml: p.body,
    extraJsonLd: p.jsonLd || '',
  });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  console.log('Wrote', p.dir);
}