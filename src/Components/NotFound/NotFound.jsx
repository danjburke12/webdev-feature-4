import { Link } from "react-router";
import { Button } from "@/Components/ui/button";

// Shown for any address that does not match a page.
const NotFound = () => (
  <main className="mx-auto flex min-h-svh w-full max-w-md flex-col items-center justify-center gap-6 px-4 py-10 text-center">
    <h1 className="loud-title text-[clamp(8rem,40vw,18rem)] leading-none">404</h1>
    <p className="text-lg font-semibold">We could not find that page.</p>
    <Button asChild>
      <Link to="/home">Go to Home</Link>
    </Button>
  </main>
);

export default NotFound;
