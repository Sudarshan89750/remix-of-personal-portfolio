import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProfileForm } from "@/components/profile/profile-form";
export const metadata={title:"Your creator profile"};
export default function ProfilePage(){return <div className="min-h-screen bg-[#f1f3f0]"><Header/><main id="main-content" className="mx-auto max-w-[900px] px-5 pb-24 pt-10 sm:px-8 lg:pt-14"><Link href="/workspace" className="inline-flex items-center gap-2 text-xs font-semibold text-[#6c796f]"><ArrowLeft className="size-3.5"/>Workspace</Link><p className="mt-8 text-[10px] font-bold uppercase tracking-[.18em] text-[#668c76]">Your public presence</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.06em] text-[#1c261f] sm:text-5xl">Make your work discoverable.</h1><p className="mb-8 mt-3 max-w-xl text-sm leading-6 text-[#778078]">Build a clear profile so clients and collaborators understand your craft, experience and style.</p><ProfileForm/></main><Footer/></div>}
