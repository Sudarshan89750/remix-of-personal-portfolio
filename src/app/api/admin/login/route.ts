import { NextResponse } from "next/server";
import { createAdminToken, verifyAdminPassword } from "@/lib/admin-auth";
import { consumeRateLimit } from "@/lib/rate-limit";
export async function POST(request:Request){
 try{const body=await request.json().catch(()=>null);const password=body&&typeof body==="object"?body.password:null;
 if(typeof password!=="string"||password.length===0||password.length>256)return NextResponse.json({error:"Enter a valid password."},{status:400});
 if(!process.env.ADMIN_PASSWORD||(process.env.ADMIN_SALT?.length||0)<32)return NextResponse.json({error:"Admin sign-in is not configured securely."},{status:503});
 if(!(await consumeRateLimit(request,"admin-login",5,900)))return NextResponse.json({error:"Too many attempts. Try again in 15 minutes."},{status:429});
 if(!verifyAdminPassword(password))return NextResponse.json({error:"Invalid password."},{status:401});
 const response=NextResponse.json({success:true});response.cookies.set("admin_token",createAdminToken(),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:12*60*60});return response;
 }catch(error){console.error("Admin login failed",error);return NextResponse.json({error:"Unable to sign in right now."},{status:500});}
}