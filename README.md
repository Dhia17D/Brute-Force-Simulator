# Brute Force Simulator

An interactive cybersecurity education tool that demonstrates password strength analysis, brute force attacks, and hash cracking techniques.

## Features

- **Password Strength Analyzer** — Real-time entropy calculation and time-to-crack estimates across multiple attack speeds (online, offline GPU cluster, etc.)
- **Live Brute Force Simulator** — Watch a simulated brute force attack attempt every combination against a target password with visual feedback and attack logs
- **SHA-256 Hash Cracker** — Generate hashes and run dictionary attacks against them to demonstrate how weak passwords fall to wordlist-based attacks
- **Entropy & Complexity Explorer** — Slide through password length and character sets to see how entropy and crack time change in real time

## Tech Stack

- [Next.js](https://nextjs.org/) — React framework
- [TypeScript](https://www.typescriptlang.org/) — Type-safe code
- [Tailwind CSS](https://tailwindcss.com/) — Styling
- [Lucide React](https://lucide.dev/) — Icons

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Security Notice

This tool is built strictly for **educational purposes**. Never attempt brute force or password cracking on systems you do not own or have explicit written authorization to test.

## License

MIT
