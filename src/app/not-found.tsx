import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center gap-4 py-28 text-center">
      <p className="font-serif text-7xl italic text-champagne">404</p>
      <h1 className="text-4xl">This page has gone to the reception</h1>
      <p className="text-taupe">The page you were looking for doesn&apos;t exist or has moved.</p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">Back to home</Link>
        <Link href="/vendors" className="btn btn-outline">Browse vendors</Link>
      </div>
    </div>
  );
}
