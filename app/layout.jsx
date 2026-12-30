import { Alegreya_Sans, IM_Fell_English, Kalam } from 'next/font/google'; // downloaded at build time and kept in the game's own files
import './globals.css';
const plain = Alegreya_Sans({ weight: ['400', '500', '700'], subsets: ['latin'], variable: '--plain', display: 'swap' });
const fell = IM_Fell_English({ weight: '400', subsets: ['latin'], variable: '--fell', display: 'swap' });
const hand = Kalam({ weight: '400', subsets: ['latin'], variable: '--hand', display: 'swap', preload: false }); // the handwriting on letters and diary pages
export const metadata = { title: 'The House That Remembers', description: 'A first-person horror story in eight chapters. You enter an old burnt villa, the door shuts behind you, and somebody is already inside.', other: { 'claude:search': 'A first-person 3D horror game in the browser. Chapter 1: walk through a garden at night into an old burnt villa, find three fuses with a torch, bring the power back and collect clues. Dark, realistic look, with sudden scares. For computer and phone.' } };
export const viewport = { width: 'device-width', initialScale: 1, maximumScale: 1, userScalable: false, viewportFit: 'cover', themeColor: '#05070a' };
export default function Layout({ children }) { return <html lang="en" className={`${plain.variable} ${fell.variable} ${hand.variable}`}><body>{children}</body></html>; }
