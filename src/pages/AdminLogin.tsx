import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mountain } from "lucide-react";

const AdminLogin = () => {
  const { signIn, isAdmin, loading, user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Laddar...</div>;
  if (user && isAdmin) return <Navigate to="/admin" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const { error } = await signIn(email, password);
    if (error) {
      setError("Fel e-post eller lösenord.");
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary px-6">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-8">
          <Mountain className="h-6 w-6 text-primary" />
          <span className="font-heading text-xl font-bold text-primary">Admin</span>
        </div>
        <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-8 shadow-md space-y-5">
          <h1 className="font-heading text-xl font-bold text-foreground text-center">Logga in</h1>
          {error && <p className="text-sm text-destructive text-center">{error}</p>}
          {user && !isAdmin && (
            <p className="text-sm text-destructive text-center">Du har inte admin-behörighet.</p>
          )}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground font-body">E-post</label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground font-body">Lösenord</label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Loggar in..." : "Logga in"}
          </Button>
          <a href="/" className="block text-center text-sm text-muted-foreground hover:underline mt-2">
            ← Tillbaka till hemsidan
          </a>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
