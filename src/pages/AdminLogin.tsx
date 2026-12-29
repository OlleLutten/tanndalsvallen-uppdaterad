import {useState} from "react";
import {Navigate} from "react-router-dom";
import {useAuth} from "@/hooks/useAuth";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Mountain} from "lucide-react";
export default function AdminLogin(){
 const auth=useAuth(),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[code,setCode]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 if(auth.loading)return <div className="p-12 text-center">Laddar...</div>;
 if(auth.isAdmin)return <Navigate to="/admin" replace/>;
 return <div className="min-h-screen flex items-center justify-center bg-secondary px-5"><div className="max-w-md w-full space-y-5"><div className="flex items-center justify-center gap-2 text-primary font-heading text-xl font-bold"><Mountain/>Tänndalsvallen – Admin</div>
 <form className="space-y-4 rounded-2xl bg-card border p-7 shadow-sm" onSubmit={async e=>{e.preventDefault();setBusy(true);setError("");try{await auth.signIn(email,password,auth.needsSetup?code:undefined);}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}>
 <h1 className="font-heading text-2xl font-semibold">{auth.needsSetup?"Skapa administratör":"Logga in"}</h1>
 {auth.needsSetup&&<><p className="text-sm text-muted-foreground">Första installationen. Hämta engångskoden i API-containerns logg i Portainer och välj ditt eget lösenord (minst 12 tecken).</p><label className="block text-sm">Engångskod<Input autoComplete="off" value={code} onChange={e=>setCode(e.target.value)} required/></label></>}
 {(error||auth.error)&&<p role="alert" className="text-sm text-destructive">{error||auth.error}</p>}
 <label className="block text-sm">E-post<Input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
 <label className="block text-sm">Lösenord<Input type="password" autoComplete={auth.needsSetup?"new-password":"current-password"} minLength={auth.needsSetup?12:undefined} value={password} onChange={e=>setPassword(e.target.value)} required/></label>
 <Button className="w-full" disabled={busy||!!auth.error} type="submit">{busy?"Vänta…":auth.needsSetup?"Skapa konto":"Logga in"}</Button><a className="block text-center text-sm text-muted-foreground" href="/">Tillbaka till hemsidan</a>
 </form></div></div>;
}
