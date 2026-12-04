import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { InboxPanel } from "@/components/workspace/inbox-panel";
export const metadata={title:"Messages"};
export default function InboxPage(){return <div className="min-h-screen bg-[#f1f3f0]"><Header/><main id="main-content" className="mx-auto max-w-[1200px] px-5 pb-24 pt-12 sm:px-8 lg:pt-16"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#668c76]">Your conversations</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.06em] text-[#1c261f] sm:text-5xl">Inbox.</h1><p className="mb-8 mt-3 text-sm leading-6 text-[#778078]">Keep project conversations and collaboration details in one place.</p><InboxPanel/></main><Footer/></div>}
