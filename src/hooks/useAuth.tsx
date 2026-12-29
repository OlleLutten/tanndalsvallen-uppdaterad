import {createContext,useContext,useEffect,useState,type ReactNode} from "react";
import {api} from "@/lib/api";
type Session={authenticated:boolean;needsSetup:boolean;email?:string};
type Auth={user:{email:string}|null;isAdmin:boolean;loading:boolean;needsSetup:boolean;error:string;signIn:(email:string,password:string,code?:string)=>Promise<void>;signOut:()=>Promise<void>};
const Context=createContext<Auth|null>(null);
export function AuthProvider({children}:{children:ReactNode}){
 const [session,setSession]=useState<Session>({authenticated:false,needsSetup:false});
 const [loading,setLoading]=useState(true),[error,setError]=useState("");
 const refresh=async()=>{setSession(await api<Session>("/auth/session"));};
 useEffect(()=>{let active=true;api<Session>("/auth/session").then(s=>{if(active)setSession(s);}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);
 async function signIn(email:string,password:string,code?:string){await api(code!==undefined?"/auth/setup":"/auth/login","POST",{email,password,code});await refresh();}
 async function signOut(){await api("/auth/logout","POST",{});setSession({authenticated:false,needsSetup:false});}
 return <Context.Provider value={{user:session.authenticated?{email:session.email||""}:null,isAdmin:session.authenticated,needsSetup:session.needsSetup,loading,error,signIn,signOut}}>{children}</Context.Provider>;
}
export function useAuth(){const a=useContext(Context);if(!a)throw new Error("AuthProvider saknas");return a;}
