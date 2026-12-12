import { Link } from "react-router";
import { Card, CardTag } from "@/Components/ui/card";
import { games } from "./gameCatalog";

export default function Games() {
  return (
    <div className="flex flex-col gap-9">
      <h1 className="loud-title mt-3 text-4xl sm:text-6xl">Games</h1>
      <ul className="grid w-full max-w-5xl gap-9 sm:grid-cols-2 lg:grid-cols-3">
        {games.map(({ name, slug, logo }, index) => (
          <li key={slug} className="min-w-0">
            <Card
              asChild
              tone={index % 2 ? "secondary" : "accent"}
              className="aspect-[4/3] overflow-hidden p-0 outline-none transition-transform hover:-translate-y-0.5 active:translate-y-px focus-visible:ring-4 focus-visible:ring-ring"
            >
              <Link to={slug}>
                <CardTag className="absolute top-3 left-3 mt-0">{name}</CardTag>
                <img src={logo} alt="" className="h-full w-full object-cover" />
              </Link>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
