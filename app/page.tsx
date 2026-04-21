"use client";

import { useState, useCallback, useRef } from "react";
import {
  Shield,
  Lock,
  Unlock,
  Zap,
  Clock,
  Hash,
  Terminal,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Cpu,
  Eye,
  EyeOff,
  Flame,
  Search,
  Database,
  KeyRound,
  ChevronRight,
} from "lucide-react";

// --- Utility Functions ---

function calculateEntropy(password: string): number {
  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) poolSize += 32;
  if (poolSize === 0) return 0;
  return Math.log2(Math.pow(poolSize, password.length));
}

function formatTime(seconds: number): string {
  if (seconds < 1e-6) return "instant";
  if (seconds < 1) return `${(seconds * 1000).toFixed(2)} ms`;
  if (seconds < 60) return `${seconds.toFixed(2)} seconds`;
  if (seconds < 3600) return `${(seconds / 60).toFixed(2)} minutes`;
  if (seconds < 86400) return `${(seconds / 3600).toFixed(2)} hours`;
  if (seconds < 31536000) return `${(seconds / 86400).toFixed(2)} days`;
  if (seconds < 3153600000) return `${(seconds / 31536000).toFixed(2)} years`;
  if (seconds < 315360000000) return `${(seconds / 31536000 / 100).toFixed(2)} centuries`;
  return "millennia+";
}

function getPasswordStrength(password: string): { label: string; color: string; score: number } {
  const entropy = calculateEntropy(password);
  if (password.length === 0) return { label: "Empty", color: "#6b7280", score: 0 };
  if (entropy < 25) return { label: "Very Weak", color: "#ff3366", score: 1 };
  if (entropy < 40) return { label: "Weak", color: "#ff6633", score: 2 };
  if (entropy < 60) return { label: "Moderate", color: "#ffcc00", score: 3 };
  if (entropy < 80) return { label: "Strong", color: "#00ccff", score: 4 };
  return { label: "Very Strong", color: "#00ff88", score: 5 };
}

function estimateCrackTime(password: string, speed: number): number {
  const entropy = calculateEntropy(password);
  const combinations = Math.pow(2, entropy);
  return combinations / speed / 2;
}

async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// --- Types ---

interface LogEntry {
  id: number;
  time: string;
  type: "info" | "success" | "error" | "warning";
  message: string;
}

// --- Sub-Components ---

function PasswordAnalyzer() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const strength = getPasswordStrength(password);
  const speeds = [
    { label: "Online (100 req/s)", speed: 100 },
    { label: "Offline - Slow Hash (10K/s)", speed: 10000 },
    { label: "Offline - Fast Hash (1B/s)", speed: 1000000000 },
    { label: "GPU Cluster (100T/s)", speed: 100000000000000 },
  ];

  const checks = [
    { label: "Length >= 8", test: (p: string) => p.length >= 8 },
    { label: "Length >= 12", test: (p: string) => p.length >= 12 },
    { label: "Uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
    { label: "Lowercase letter", test: (p: string) => /[a-z]/.test(p) },
    { label: "Digit", test: (p: string) => /[0-9]/.test(p) },
    { label: "Special character", test: (p: string) => /[^a-zA-Z0-9]/.test(p) },
    { label: "No common patterns", test: (p: string) => !/^(password|123456|qwerty|admin|letmein|welcome)$/i.test(p) && p.length > 0 },
  ];

  return (
    <div className="cyber-card p-6">
      <div className="flex items-center gap-3 mb-6">
        <Shield className="w-6 h-6 text-cyber-accent" />
        <h2 className="text-xl font-bold text-white">Password Strength Analyzer</h2>
      </div>

      <div className="relative mb-6">
        <input
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter a password to analyze..."
          className="cyber-input w-full px-4 py-3 pr-12 text-lg"
        />
        <button
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-cyber-muted hover:text-cyber-accent transition-colors"
        >
          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      </div>

      {password && (
        <>
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-cyber-muted">Entropy: {calculateEntropy(password).toFixed(1)} bits</span>
              <span className="text-sm font-semibold" style={{ color: strength.color }}>{strength.label}</span>
            </div>
            <div className="h-3 bg-cyber-dark rounded-full overflow-hidden border border-cyber-border">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${(strength.score / 5) * 100}%`,
                  backgroundColor: strength.color,
                  boxShadow: `0 0 10px ${strength.color}`,
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-6">
            {checks.map((check) => (
              <div
                key={check.label}
                className="flex items-center gap-2 text-sm px-3 py-2 rounded-lg bg-cyber-dark/50"
              >
                {check.test(password) ? (
                  <CheckCircle className="w-4 h-4 text-cyber-accent flex-shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-cyber-danger flex-shrink-0" />
                )}
                <span className={check.test(password) ? "text-cyber-accent" : "text-cyber-muted"}>
                  {check.label}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-cyber-accent flex items-center gap-2">
              <Clock className="w-4 h-4" /> Estimated Time to Crack
            </h3>
            {speeds.map((s) => (
              <div key={s.label} className="flex justify-between items-center text-sm px-3 py-2 rounded-lg bg-cyber-dark/50">
                <span className="text-cyber-muted">{s.label}</span>
                <span className="font-mono text-cyber-accent2">{formatTime(estimateCrackTime(password, s.speed))}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function BruteForceSimulator() {
  const [targetPassword, setTargetPassword] = useState("abc");
  const [showTarget, setShowTarget] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [currentGuess, setCurrentGuess] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [found, setFound] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [recentGuesses, setRecentGuesses] = useState<{ guess: string; status: string }[]>([]);
  const abortRef = useRef(false);
  const logIdRef = useRef(0);

  const addLog = useCallback((type: LogEntry["type"], message: string) => {
    const id = ++logIdRef.current;
    setLogs((prev) => [...prev.slice(-50), { id, time: new Date().toLocaleTimeString(), type, message }]);
  }, []);

  const runBruteForce = useCallback(async () => {
    if (!targetPassword) return;
    setIsRunning(true);
    setFound(false);
    setAttempts(0);
    setCurrentGuess("");
    setRecentGuesses([]);
    setLogs([]);
    abortRef.current = false;
    logIdRef.current = 0;

    addLog("info", `Starting brute force attack on target: ${"*".repeat(targetPassword.length)}`);
    addLog("info", `Character set: lowercase a-z`);
    addLog("info", `Max speed: ${speed.toLocaleString()} attempts/second`);

    const chars = "abcdefghijklmnopqrstuvwxyz";
    let totalAttempts = 0;
    const startTime = performance.now();
    const updateBatchSize = Math.max(1, Math.floor(speed / 20));

    for (let len = 1; len <= targetPassword.length + 2; len++) {
      if (abortRef.current) break;
      addLog("info", `Trying length ${len}...`);
      const totalForLen = Math.pow(chars.length, len);
      for (let i = 0; i < totalForLen; i++) {
        if (abortRef.current) break;
        let guess = "";
        let temp = i;
        for (let j = 0; j < len; j++) {
          guess = chars[temp % chars.length] + guess;
          temp = Math.floor(temp / chars.length);
        }
        totalAttempts++;
        if (guess === targetPassword) {
          const elapsed = (performance.now() - startTime) / 1000;
          setCurrentGuess(guess);
          setFound(true);
          setAttempts(totalAttempts);
          addLog("success", `CRACKED! Password found: "${guess}"`);
          addLog("success", `Total attempts: ${totalAttempts.toLocaleString()} in ${elapsed.toFixed(3)}s`);
          setRecentGuesses((prev) => [{ guess, status: "success" }, ...prev.slice(0, 9)]);
          setIsRunning(false);
          return;
        }
        if (totalAttempts % updateBatchSize === 0) {
          setCurrentGuess(guess);
          setAttempts(totalAttempts);
          if (totalAttempts % (updateBatchSize * 5) === 0) {
            setRecentGuesses((prev) => [{ guess, status: "checking" }, ...prev.slice(0, 9)]);
          }
          await new Promise((r) => setTimeout(r, 0));
        }
      }
    }

    if (!abortRef.current) addLog("error", "Password not found within search space");
    else addLog("warning", "Attack aborted by user");
    setIsRunning(false);
  }, [targetPassword, speed, addLog]);

  const stopAttack = () => { abortRef.current = true; };

  return (
    <div className="cyber-card p-6">
      <div className="flex items-center gap-3 mb-6">
        <Zap className="w-6 h-6 text-cyber-warning" />
        <h2 className="text-xl font-bold text-white">Live Brute Force Simulator</h2>
      </div>

      <div className="mb-4 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-yellow-200/80">
          <strong>Educational Only:</strong> This simulates a brute force attack using lowercase a-z only.
          Real attacks use much larger character sets and are significantly faster with specialized hardware.
        </p>
      </div>

      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <input
            type={showTarget ? "text" : "password"}
            value={targetPassword}
            onChange={(e) => !isRunning && setTargetPassword(e.target.value.toLowerCase().replace(/[^a-z]/g, ""))}
            placeholder="Target password (a-z only)"
            disabled={isRunning}
            className="cyber-input w-full px-4 py-3 pr-12"
            maxLength={5}
          />
          <button
            onClick={() => setShowTarget(!showTarget)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-cyber-muted hover:text-cyber-accent transition-colors"
          >
            {showTarget ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        <select
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          disabled={isRunning}
          className="cyber-input px-4 py-3"
        >
          <option value={100}>Slow (100/s)</option>
          <option value={1000}>Normal (1K/s)</option>
          <option value={10000}>Fast (10K/s)</option>
          <option value={100000}>Very Fast (100K/s)</option>
        </select>
      </div>

      <div className="flex gap-3 mb-6">
        {!isRunning ? (
          <button
            onClick={runBruteForce}
            disabled={!targetPassword}
            className="cyber-btn cyber-btn-danger flex-1 py-3 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Flame className="w-5 h-5" /> Start Attack
          </button>
        ) : (
          <button onClick={stopAttack} className="cyber-btn-secondary flex-1 py-3 flex items-center justify-center gap-2">
            <XCircle className="w-5 h-5" /> Stop Attack
          </button>
        )}
      </div>

      {isRunning && (
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-cyber-muted">Current Attempt</span>
            <span className="text-sm font-mono text-cyber-accent">{attempts.toLocaleString()} attempts</span>
          </div>
          <div className="font-mono text-2xl text-center py-4 bg-cyber-dark rounded-lg border border-cyber-border">
            <span className="text-cyber-danger">{currentGuess}</span>
            <span className="animate-pulse text-cyber-accent">_</span>
          </div>
          {recentGuesses.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {recentGuesses.map((g, i) => (
                <span
                  key={i}
                  className={`font-mono text-xs px-2 py-1 rounded ${
                    g.status === "success"
                      ? "bg-green-500/20 text-green-400 border border-green-500/30"
                      : "bg-cyber-dark text-cyber-muted border border-cyber-border"
                  }`}
                >
                  {g.guess}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {found && (
        <div className="mb-6 p-4 rounded-lg bg-green-500/10 border border-green-500/30 flex items-center gap-3">
          <Unlock className="w-6 h-6 text-green-400" />
          <div>
            <p className="text-green-400 font-semibold">Password Cracked!</p>
            <p className="text-sm text-green-300/70">Found after {attempts.toLocaleString()} attempts</p>
          </div>
        </div>
      )}

      {logs.length > 0 && (
        <div className="bg-cyber-dark rounded-lg border border-cyber-border p-4">
          <div className="flex items-center gap-2 mb-3">
            <Terminal className="w-4 h-4 text-cyber-accent" />
            <span className="text-sm font-semibold text-cyber-accent">Attack Log</span>
          </div>
          <div className="max-h-48 overflow-y-auto space-y-1">
            {logs.map((log) => (
              <div key={log.id} className="terminal-line">
                <span className="timestamp">[{log.time}]</span>
                <span className={log.type}>{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function HashCracker() {
  const [input, setInput] = useState("password123");
  const [hash, setHash] = useState("");
  const [isHashing, setIsHashing] = useState(false);
  const [wordlist, setWordlist] = useState("password\n123456\nqwerty\nadmin\nletmein\nwelcome\nmonkey\n1234567890\nabc123\nfootball\n");
  const [isCracking, setIsCracking] = useState(false);
  const [crackResult, setCrackResult] = useState<string | null>(null);
  const [crackAttempts, setCrackAttempts] = useState(0);

  const generateHash = async () => {
    setIsHashing(true);
    const h = await sha256(input);
    setHash(h);
    setIsHashing(false);
    setCrackResult(null);
    setCrackAttempts(0);
  };

  const crackHash = async () => {
    if (!hash) return;
    setIsCracking(true);
    setCrackResult(null);
    setCrackAttempts(0);
    const words = wordlist.split("\n").map((w) => w.trim()).filter(Boolean);
    for (let i = 0; i < words.length; i++) {
      setCrackAttempts(i + 1);
      const testHash = await sha256(words[i]);
      if (testHash === hash) {
        setCrackResult(words[i]);
        setIsCracking(false);
        return;
      }
      if (i % 10 === 0) await new Promise((r) => setTimeout(r, 10));
    }
    setCrackResult("NOT FOUND");
    setIsCracking(false);
  };

  return (
    <div className="cyber-card p-6">
      <div className="flex items-center gap-3 mb-6">
        <Hash className="w-6 h-6 text-cyber-accent2" />
        <h2 className="text-xl font-bold text-white">Hash Cracker (Dictionary Attack)</h2>
      </div>
      <div className="space-y-4 mb-6">
        <div>
          <label className="text-sm text-cyber-muted mb-2 block">Input String</label>
          <div className="flex gap-2">
            <input value={input} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value)} className="cyber-input flex-1 px-4 py-3" placeholder="Enter text to hash..." />
            <button onClick={generateHash} disabled={isHashing} className="cyber-btn px-6 py-3 flex items-center gap-2">
              <Database className="w-4 h-4" /> Hash
            </button>
          </div>
        </div>
        {hash && (
          <div className="p-3 rounded-lg bg-cyber-dark border border-cyber-border">
            <span className="text-xs text-cyber-muted block mb-1">SHA-256 Hash</span>
            <span className="font-mono text-sm text-cyber-accent2 break-all">{hash}</span>
          </div>
        )}
      </div>
      <div className="mb-4">
        <label className="text-sm text-cyber-muted mb-2 block">Dictionary / Wordlist</label>
        <textarea value={wordlist} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setWordlist(e.target.value)} className="cyber-input w-full px-4 py-3 h-32 font-mono text-sm resize-none" placeholder="Enter words to test, one per line..." />
      </div>
      <button onClick={crackHash} disabled={isCracking || !hash} className="cyber-btn cyber-btn-danger w-full py-3 flex items-center justify-center gap-2 disabled:opacity-50">
        <Search className="w-5 h-5" />
        {isCracking ? `Cracking... (${crackAttempts} tested)` : "Run Dictionary Attack"}
      </button>
      {crackResult && (
        <div className={`mt-4 p-4 rounded-lg border flex items-center gap-3 ${crackResult === "NOT FOUND" ? "bg-red-500/10 border-red-500/30" : "bg-green-500/10 border-green-500/30"}`}>
          {crackResult === "NOT FOUND" ? <XCircle className="w-6 h-6 text-red-400" /> : <CheckCircle className="w-6 h-6 text-green-400" />}
          <div>
            <p className={`font-semibold ${crackResult === "NOT FOUND" ? "text-red-400" : "text-green-400"}`}>
              {crackResult === "NOT FOUND" ? "Hash not in dictionary" : `Found: "${crackResult}"`}
            </p>
            <p className="text-sm text-cyber-muted">Tested {crackAttempts} entries</p>
          </div>
        </div>
      )}
    </div>
  );
}

function EntropyExplorer() {
  const [length, setLength] = useState(8);
  const [hasLower, setHasLower] = useState(true);
  const [hasUpper, setHasUpper] = useState(true);
  const [hasDigits, setHasDigits] = useState(true);
  const [hasSpecial, setHasSpecial] = useState(false);

  let pool = 0;
  if (hasLower) pool += 26;
  if (hasUpper) pool += 26;
  if (hasDigits) pool += 10;
  if (hasSpecial) pool += 32;
  const entropy = pool > 0 ? Math.log2(Math.pow(pool, length)) : 0;

  function estimate(entropyVal: number, speed: number): number {
    return Math.pow(2, entropyVal) / speed / 2;
  }

  const timeAt1B = estimate(entropy, 1e9);
  const timeAt100T = estimate(entropy, 1e14);

  const options = [
    { label: "Lowercase (a-z)", checked: hasLower, onChange: setHasLower },
    { label: "Uppercase (A-Z)", checked: hasUpper, onChange: setHasUpper },
    { label: "Digits (0-9)", checked: hasDigits, onChange: setHasDigits },
    { label: "Special (!@#$%)", checked: hasSpecial, onChange: setHasSpecial },
  ];

  return (
    <div className="cyber-card p-6">
      <div className="flex items-center gap-3 mb-6">
        <Cpu className="w-6 h-6 text-cyber-accent2" />
        <h2 className="text-xl font-bold text-white">Entropy & Complexity Explorer</h2>
      </div>
      <div className="mb-6">
        <label className="text-sm text-cyber-muted mb-2 block">Password Length: {length}</label>
        <input type="range" min={1} max={32} value={length} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLength(Number(e.target.value))} className="w-full h-2 bg-cyber-dark rounded-lg appearance-none cursor-pointer accent-cyber-accent" />
      </div>
      <div className="grid grid-cols-2 gap-3 mb-6">
        {options.map((item) => (
          <button key={item.label} onClick={() => item.onChange(!item.checked)} className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all ${item.checked ? "bg-cyber-accent/10 border-cyber-accent/30 text-cyber-accent" : "bg-cyber-dark border-cyber-border text-cyber-muted"}`}>
            {item.checked ? <CheckCircle className="w-4 h-4" /> : <div className="w-4 h-4 rounded-full border border-cyber-muted" />}
            {item.label}
          </button>
        ))}
      </div>
      <div className="text-center mb-4">
        <div className="text-4xl font-bold font-mono text-cyber-accent mb-1">{entropy.toFixed(1)}</div>
        <div className="text-sm text-cyber-muted">bits of entropy</div>
      </div>
      <div className="space-y-3">
        <div className="flex justify-between items-center text-sm px-3 py-2 rounded-lg bg-cyber-dark/50">
          <span className="text-cyber-muted">Character pool size</span>
          <span className="font-mono text-cyber-accent2">{pool}</span>
        </div>
        <div className="flex justify-between items-center text-sm px-3 py-2 rounded-lg bg-cyber-dark/50">
          <span className="text-cyber-muted">Possible combinations</span>
          <span className="font-mono text-cyber-accent2">{pool > 0 ? Math.pow(pool, length).toExponential(2) : "0"}</span>
        </div>
        <div className="flex justify-between items-center text-sm px-3 py-2 rounded-lg bg-cyber-dark/50">
          <span className="text-cyber-muted">Crack time (1B/s)</span>
          <span className="font-mono text-cyber-accent2">{formatTime(timeAt1B)}</span>
        </div>
        <div className="flex justify-between items-center text-sm px-3 py-2 rounded-lg bg-cyber-dark/50">
          <span className="text-cyber-muted">Crack time (100T/s)</span>
          <span className="font-mono text-cyber-accent2">{formatTime(timeAt100T)}</span>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-cyber-border bg-cyber-panel/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cyber-accent/10 border border-cyber-accent/20 flex items-center justify-center">
              <Lock className="w-5 h-5 text-cyber-accent" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white leading-tight">Brute Force Simulator</h1>
              <p className="text-xs text-cyber-muted">Cybersecurity Education Tool</p>
            </div>
          </div>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-sm text-cyber-muted hover:text-cyber-accent transition-colors flex items-center gap-2">
            <KeyRound className="w-4 h-4" /> GitHub
          </a>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Understand <span className="text-cyber-accent">Password Security</span>
          </h2>
          <p className="text-cyber-muted max-w-2xl mx-auto">
            An interactive educational tool to explore password strength, brute force attacks,
            and hash cracking. Learn how to protect yourself by understanding the threats.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PasswordAnalyzer />
          <BruteForceSimulator />
          <HashCracker />
          <EntropyExplorer />
        </div>

        <div className="cyber-card p-6 mt-8">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-cyber-accent" /> Security Recommendations
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { title: "Use a Password Manager", desc: "Generate and store unique, random passwords for every account." },
              { title: "Enable 2FA/MFA", desc: "Add an extra layer of security beyond just your password." },
              { title: "Avoid Common Patterns", desc: "Don't use dictionary words, sequential numbers, or personal info." },
              { title: "Aim for 16+ Characters", desc: "Length is the single most important factor in password strength." },
            ].map((tip) => (
              <div key={tip.title} className="flex items-start gap-3 p-3 rounded-lg bg-cyber-dark/50">
                <ChevronRight className="w-5 h-5 text-cyber-accent flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-white">{tip.title}</p>
                  <p className="text-sm text-cyber-muted">{tip.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <footer className="text-center text-sm text-cyber-muted pt-8 pb-4">
          <p>Built for educational purposes. Never use these techniques without explicit authorization.</p>
        </footer>
      </div>
    </main>
  );
}
