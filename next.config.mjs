// A static site: the build writes plain files to out/, which Vercel serves as they are.
/** @type {import('next').NextConfig} */
export default { output: 'export', reactStrictMode: false, images: { unoptimized: true }, devIndicators: false };
