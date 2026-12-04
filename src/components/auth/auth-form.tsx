"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Camera } from "lucide-react";

export function AuthForm({mode}:{mode:"login"|"signup"}) {
 const router=useRouter();
 const [firstName,setFirstName]=useState("");
 const [lastName,setLastName]=useState("");
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [error,setError]=useState("");
 const [success,setSuccess]=useState("");
 const [loading,setLoading]=useState(false);
 const signup=mode==="signup";
 async function submit(event:React.FormEvent<HTMLFormElement>) {
  event.preventDefault();setError("");setLoading(true);
  try {
   const response=await fetch("/api/auth/"+(signup?"register":"login"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password,...(signup?{firstName,lastName}:{})})});
   const data=await response.json();
   if(!response.ok) throw new Error(data.error||"Unable to continue.");
   if (signup) { setSuccess(data.message || "Check your email to verify your account."); return; }
   router.push("/workspace");router.refresh();
  } catch(e) { setError(e instanceof Error?e.message:"Something went wrong."); }
  finally {setLoading(false);}
 }
 const field="w-full rounded-xl border border-[#e3e9e3] bg-[#fbfcfa] px-4 py-3 text-sm text-[#202a23] outline-none transition focus:border-[#6b9b80] focus:ring-2 focus:ring-[#dcebe1]";
 return <div className="min-h-screen bg-[#f1f3f0] px-5 py-10"><div className="mx-auto flex max-w-[1080px] overflow-hidden rounded-[30px] border border-[#e4e9e4] bg-white shadow-[0_18px_65px_rgba(24,39,30,.08)]"><aside className="hidden w-[42%] flex-col justify-between bg-[#174f45] p-10 text-white lg:flex"><Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight"><Camera className="size-5"/>PhotoGigs.</Link><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#b9d9cb]">A creative community</p><h1 className="mt-5 text-5xl font-medium leading-[1.03] tracking-[-.06em]">Your next chapter starts <span className="font-serif italic text-[#b9d9cb]">here.</span></h1><p className="mt-5 max-w-sm text-sm leading-7 text-white/70">Meet collaborators, find creative briefs and make your work visible.</p></div><p className="text-[10px] text-white/45">PhotoGigs · Built for visual storytellers</p></aside><main className="w-full p-6 sm:p-10 lg:w-[58%] lg:p-14"><Link href="/" className="flex items-center gap-2 text-sm font-bold text-[#26352b] lg:hidden"><Camera className="size-5 text-[#367b65]"/>PhotoGigs.</Link><div className="mx-auto max-w-md py-7 lg:py-10"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#668c76]">{signup?"Join the community":"Welcome back"}</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.05em] text-[#1c261f]">{signup?"Create your account":"Sign in to PhotoGigs"}</h2><p className="mt-2 text-sm leading-6 text-[#778078]">{signup?"Start building your creative presence.":"Pick up where your creative work left off."}</p><form onSubmit={submit} className="mt-8 space-y-4">{signup&&<div className="grid gap-3 sm:grid-cols-2"><label className="block text-xs font-semibold text-[#66736a]">First name<input className={field+" mt-2"} required maxLength={100} value={firstName} onChange={e=>setFirstName(e.target.value)} autoComplete="given-name"/></label><label className="block text-xs font-semibold text-[#66736a]">Last name<input className={field+" mt-2"} required maxLength={100} value={lastName} onChange={e=>setLastName(e.target.value)} autoComplete="family-name"/></label></div>}<label className="block text-xs font-semibold text-[#66736a]">Email address<input className={field+" mt-2"} required type="email" maxLength={255} value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label><label className="block text-xs font-semibold text-[#66736a]">Password<input className={field+" mt-2"} required type="password" minLength={signup?8:1} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={signup?"new-password":"current-password"}/>{signup&&<span className="mt-1 block text-[10px] font-normal text-[#89928b]">Use at least 8 characters.</span>}</label>{success&&<p role="status" className="rounded-xl border border-[#d8e9dc] bg-[#f4faf5] px-4 py-3 text-xs text-[#32694a]">{success}</p>}{error&&<p role="alert" className="rounded-xl border border-[#efd8d3] bg-[#fff7f5] px-4 py-3 text-xs text-[#9b5142]">{error}</p>}<button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#111713] px-5 py-3.5 text-xs font-bold text-white transition hover:bg-[#285c49] disabled:opacity-60">{loading?"Please wait…":signup?"Create account":"Sign in"}<ArrowUpRight className="size-4"/></button></form>{!signup&&<div className="mt-4 flex flex-wrap gap-4"><Link href="/forgot-password" className="text-xs font-semibold text-[#285c49] hover:underline">Forgot your password?</Link><Link href="/resend-verification" className="text-xs font-semibold text-[#285c49] hover:underline">Resend verification email</Link></div>}<p className="mt-6 text-center text-xs text-[#78827a]">{signup?"Already have an account?":"New to PhotoGigs?"} <Link className="font-bold text-[#285c49] hover:underline" href={signup?"/login":"/signup"}>{signup?"Sign in":"Create an account"}</Link></p><p className="mt-8 text-center text-[10px] leading-5 text-[#9aa39c]">By continuing, you agree to use PhotoGigs respectfully. Keep your account credentials private.</p></div></main></div></div>;
}
