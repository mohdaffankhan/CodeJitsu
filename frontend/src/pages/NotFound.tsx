import { Link } from "react-router-dom";
import { LogoMark } from "../components/ui";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <LogoMark className="mx-auto h-10 w-10" />
        <p className="mt-6 font-mono text-sm text-ember-400">404</p>
        <h1 className="mt-2 text-2xl font-semibold">This page left the dojo.</h1>
        <p className="mt-2 text-sm text-ink-400">The link may be broken, or the page may have moved.</p>
        <Link to="/" className="btn btn-secondary mt-6">Back to training</Link>
      </div>
    </div>
  );
}
