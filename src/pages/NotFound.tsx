import { Link } from "react-router-dom";
const NotFound = () => <div className="min-h-[65vh] flex flex-col items-center justify-center p-8 text-center">
  <h1 className="font-heading text-4xl font-bold mb-4">Sidan hittades inte</h1>
  <p className="text-muted-foreground mb-7">Adressen kan ha ändrats. Hitta tillbaka till Tänndalsvallen.</p>
  <div className="flex flex-wrap gap-4"><Link className="rounded-lg bg-accent text-accent-foreground px-6 py-3" to="/">Till startsidan</Link><Link className="rounded-lg border px-6 py-3" to="/stugor">Se boenden</Link></div>
</div>;
export default NotFound;
