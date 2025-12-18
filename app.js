/* Terminal-style GhostRelay CTF
   - Pure client-side (static) for GitHub Pages.
   - Students decode 5 messages (3 Caesar, 2 Base64).
*/

// --- challenge pack (matches detective.py) ---
const challenges = [
  {
    file: 'file1',
    type: 'caesar',
    shift: 3,
    encoded: 'Phhw dw grfn dw 9sp ehklqg wkh frog yhqwv.',
    expected: 'Meet at dock at 9pm behind the cold vents.',
  },
  {
    file: 'file2',
    type: 'base64',
    encoded: 'RE9OT1QgVFJVU1QgVEhFIFBVQkxJQyBXSUZJ',
    expected: 'DONOT TRUST THE PUBLIC WIFI',
  },
  {
    file: 'file3',
    type: 'caesar',
    shift: 5,
    encoded: 'Yjxy nx sty ymj ifbs. Hmfy qtlx lty fqq.',
    expected: 'Door is out the dawn. Chat logs got all.',
  },
  {
    file: 'file4',
    type: 'base64',
    encoded: 'RkxBR3t3aGF0c2FwcF9jdGZfZGVjb2RlcjEwfQ==',
    expected: 'FLAG{whatsapp_ctf_decoder10}',
  },
  {
    file: 'file5',
    type: 'caesar',
    shift: 7,
    encoded: 'Aopz pz h wylalja. Alza aol jlzzhnl, uva aol wlyzvu.',
    expected: 'This is a project. Test the message, not the person.',
  },
];

const hackerA = 'NyxRoot';
const hackerB = 'CipherVanta';

// --- DOM ---
const screen = document.getElementById('screen');
const input = document.getElementById('commandInput');
const sendBtn = document.getElementById('sendBtn');

// --- helpers ---
function normalize(s) {
  return (s ?? '').trim().replace(/\s+/g, ' ');
}

function scrollToBottom() {
  screen.scrollTop = screen.scrollHeight;
}

function lineHTML(text, tone = 'dim') {
  const toneClass = {
    dim: 'text-terminal-dim',
    green: 'text-terminal-green',
    cyan: 'text-terminal-cyan',
    warn: 'text-terminal-warn',
    bad: 'text-terminal-bad',
    white: 'text-white/90',
  }[tone] || 'text-terminal-dim';

  const div = document.createElement('div');
  div.className = `whitespace-pre-wrap leading-relaxed ${toneClass}`;
  div.textContent = text;
  return div;
}

function pushLine(text, tone = 'dim') {
  screen.appendChild(lineHTML(text, tone));
  scrollToBottom();
}

function pushPromptEcho(cmd) {
  const div = document.createElement('div');
  div.className = 'whitespace-pre-wrap leading-relaxed';
  div.innerHTML = `<span class="text-terminal-cyan">&gt; </span><span class="text-terminal-green"></span><span class="text-terminal-green"></span>`;
  // safer: set textContent on a child
  const spans = div.querySelectorAll('span');
  spans[1].textContent = cmd;
  screen.appendChild(div);
  scrollToBottom();
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function caesarDecode(text, shift) {
  const a = 'a'.charCodeAt(0);
  const A = 'A'.charCodeAt(0);
  const out = [];
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 97 && code <= 122) {
      out.push(String.fromCharCode((((code - a) - shift) % 26 + 26) % 26 + a));
    } else if (code >= 65 && code <= 90) {
      out.push(String.fromCharCode((((code - A) - shift) % 26 + 26) % 26 + A));
    } else {
      out.push(ch);
    }
  }
  return out.join('');
}

function base64Decode(b64) {
  // handle utf-8 safely
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (m) => m.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
}

// --- state ---
const state = {
  phase: 'intro',
  cybername: '',
  idx: 0,
  awaiting: null, // null | 'cybername' | 'command:file1' | 'command:next' | 'answer'
  studentAnswers: {},
  decodedMessages: {},
};

function currentChallenge() {
  return challenges[state.idx] || null;
}

async function runIntro() {
  input.disabled = true;
  sendBtn.disabled = true;

  pushLine('=== securelink://ghostrelay ===', 'cyan');
  await sleep(550);
  pushLine(`[${hackerA}] :: channel handshake OK`, 'white');
  await sleep(450);
  pushLine(`[${hackerB}] :: encrypted tunnel stable`, 'white');
  await sleep(450);
  pushLine(`[${hackerA}] :: you bring the drops?`, 'white');
  await sleep(450);
  pushLine(`[${hackerB}] :: 5 files. mixed encodings. don't open in the clear.`, 'white');
  await sleep(550);
  pushLine(`[${hackerA}] :: if anyone grabs this log, they're done.`, 'white');
  await sleep(550);
  pushLine(`[${hackerB}] :: ...unless they can decode.`, 'white');
  await sleep(450);
  pushLine('', 'dim');

  pushLine('Welcome, trainee.', 'green');
  pushLine('Choose your cybername to proceed:', 'dim');

  state.phase = 'onboarding';
  state.awaiting = 'cybername';
  input.disabled = false;
  sendBtn.disabled = false;
  input.focus();
}

async function afterCybername(name) {
  state.cybername = name;
  pushLine('', 'dim');
  pushLine(`[${hackerA}] :: new handle detected: ${state.cybername}`, 'white');
  await sleep(450);
  pushLine(`[${hackerB}] :: ${state.cybername}... prove you can read what shouldn't be readable.`, 'white');
  await sleep(550);
  pushLine(`[${hackerA}] :: pro tip: cyberchef might have all the ingredients you need!!!`, 'white');
  await sleep(650);
  pushLine('', 'dim');
  pushLine(`[${hackerB}] :: to start, type 'file1'.`, 'white');

  state.phase = 'progression';
  state.awaiting = 'command:file1';
}

function computeReferenceDecode(ch) {
  let decoded = '';
  if (ch.type === 'caesar') decoded = caesarDecode(ch.encoded, ch.shift);
  else if (ch.type === 'base64') decoded = base64Decode(ch.encoded);
  else decoded = '<unknown encoding>';
  state.decodedMessages[ch.file] = decoded;
}

async function showDrop(ch) {
  pushLine('', 'dim');
  pushLine(`[${hackerB}] :: DROP::${ch.file}`, 'white');
  await sleep(350);
  pushLine(`[${hackerB}] :: encoding = ${ch.type}`, 'white');
  if (ch.type === 'caesar') {
    await sleep(250);
    pushLine(`[${hackerB}] :: hint = caesar shift ${ch.shift}`, 'white');
  }
  await sleep(250);
  pushLine(`[${hackerB}] :: payload =`, 'white');
  pushLine(ch.encoded, 'cyan');
  pushLine('', 'dim');
  pushLine(`Paste the decoded plaintext for ${ch.file}, then press Enter:`, 'dim');

  computeReferenceDecode(ch);
  state.awaiting = 'answer';
}

async function handleAnswer(ans) {
  const ch = currentChallenge();
  if (!ch) return;

  state.studentAnswers[ch.file] = ans;

  const ok = normalize(ans).toLowerCase() === normalize(ch.expected).toLowerCase();
  if (ok) {
    pushLine(`[${hackerA}] :: ✅ clean decode.`, 'green');
    state.idx += 1;

    if (state.idx >= challenges.length) {
      await finish();
      return;
    }

    await sleep(350);
    pushLine(`[${hackerA}] :: type 'next' for the next drop.`, 'white');
    state.awaiting = 'command:next';
    return;
  }

  pushLine(`[${hackerB}] :: ❌ wrong plaintext. try again.`, 'bad');
  pushLine(`[${hackerA}] :: remember: copy exactly. punctuation matters.`, 'warn');
  state.awaiting = 'answer';
}

async function finish() {
  state.phase = 'done';
  state.awaiting = null;

  await sleep(450);
  pushLine('', 'dim');
  pushLine('[system] :: verifying chain...', 'white');
  await sleep(650);
  pushLine('[system] :: hashes match. access granted.', 'white');
  await sleep(450);
  pushLine('', 'dim');

  pushLine('==============================================', 'cyan');
  pushLine(`CONGRATULATIONS, ${state.cybername}. You decoded all 5 messages.`, 'green');
  pushLine('Your next mission—should you choose to accept—', 'white');
  pushLine('join the Nyansapo Boot Camp and improve your skills even better.', 'white');
  pushLine('==============================================', 'cyan');

  input.disabled = true;
  sendBtn.disabled = true;
}

async function handleCommand(raw) {
  const cmd = normalize(raw);
  if (!cmd) return;

  const awaiting = state.awaiting;

  if (awaiting === 'cybername') {
    await afterCybername(cmd);
    return;
  }

  if (awaiting === 'command:file1') {
    if (cmd.toLowerCase() !== 'file1') {
      pushLine("Type 'file1' to continue.", 'warn');
      return;
    }
    await showDrop(currentChallenge());
    return;
  }

  if (awaiting === 'command:next') {
    if (cmd.toLowerCase() !== 'next') {
      pushLine("Type 'next' to continue.", 'warn');
      return;
    }
    await showDrop(currentChallenge());
    return;
  }

  if (awaiting === 'answer') {
    await handleAnswer(cmd);
    return;
  }

  // fallback
  pushLine('No active prompt. Refresh to restart.', 'warn');
}

function onSend() {
  const value = input.value;
  input.value = '';
  input.focus();

  pushPromptEcho(value);
  handleCommand(value);
}

sendBtn.addEventListener('click', onSend);
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') onSend();
});

// boot
runIntro();
