exports.id=6439,exports.ids=[6439],exports.modules={3586:(a,b,c)=>{"use strict";c.d(b,{T1:()=>h,Zc:()=>g,if:()=>f});var d=c(41347);let e=new Map;function f(a,b,c,d){let f=`${b}:${a}`,g=Date.now(),h=e.get(f);return!h||g>h.resetAt?(h={count:1,resetAt:g+d},e.set(f,h),{success:!0,remaining:c-1,limit:c,resetAt:h.resetAt}):h.count>=c?{success:!1,remaining:0,limit:c,resetAt:h.resetAt}:(h.count++,{success:!0,remaining:c-h.count,limit:c,resetAt:h.resetAt})}function g(a){let b=Math.ceil((a.resetAt-Date.now())/1e3);return d.NextResponse.json({error:"Too many requests",message:"Rate limit exceeded. Please try again later.",retryAfter:b},{status:429,headers:{"Retry-After":String(b),"X-RateLimit-Limit":String(a.limit),"X-RateLimit-Remaining":"0","X-RateLimit-Reset":String(Math.ceil(a.resetAt/1e3))}})}function h(a){let b=a instanceof Request?a.headers:new Headers;return b.get("x-forwarded-for")?.split(",")[0]?.trim()??b.get("x-real-ip")??"unknown"}"undefined"!=typeof setInterval&&setInterval(()=>{let a=Date.now();for(let[b,c]of e.entries())a>c.resetAt&&e.delete(b)},3e5)},11814:(a,b,c)=>{"use strict";c.d(b,{h:()=>e});let d={debug:0,info:1,warn:2,error:3};function e(a){let b=(b,c,e)=>{let{err:f,data:g}=e?e instanceof Error?{err:{message:e.message,stack:e.stack}}:{data:e}:{};var h={ts:new Date().toISOString(),level:b,ctx:a,msg:c,...g?{data:g}:{},...f?{err:f}:{}};if(!(d[h.level]<d.info)){let a=JSON.stringify(h);"error"===h.level?console.error(a):"warn"===h.level?console.warn(a):console.log(a)}};return{debug:(a,c)=>b("debug",a,c),info:(a,c)=>b("info",a,c),warn:(a,c)=>b("warn",a,c),error:(a,c)=>b("error",a,c)}}e("app")},15194:(a,b,c)=>{"use strict";c.d(b,{M:()=>m,i:()=>l});let d="Mentzer HD Tracker",e=process.env.NEXTAUTH_URL??"https://mentzer-architecture-foundation.replit.app";function f(a){return`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${d}</title>
</head>
<body style="margin:0;padding:0;background:#0a0a0f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0f;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#111118;border:1px solid #1e1e2e;border-radius:12px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);padding:28px 32px;border-bottom:1px solid #1e1e2e;">
              <p style="margin:0;font-size:20px;font-weight:700;color:#f1f5f9;letter-spacing:-0.3px;">
                ⚡ ${d}
              </p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              ${a}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px;border-top:1px solid #1e1e2e;background:#0d0d17;">
              <p style="margin:0;font-size:12px;color:#475569;text-align:center;">
                ${d} \xb7 Built on Mike Mentzer's Heavy Duty principles
                <br/>
                <a href="${e}" style="color:#6366f1;text-decoration:none;">${e}</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`}function g(a){return`<h1 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#f1f5f9;letter-spacing:-0.3px;">${a}</h1>`}function h(a){return`<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#94a3b8;">${a}</p>`}function i(a,b){return`
  <table cellpadding="0" cellspacing="0" style="margin:24px 0;">
    <tr>
      <td style="border-radius:8px;background:#6366f1;">
        <a href="${b}" style="display:inline-block;padding:12px 28px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px;letter-spacing:0.1px;">
          ${a}
        </a>
      </td>
    </tr>
  </table>`}function j(){return'<hr style="border:none;border-top:1px solid #1e1e2e;margin:20px 0;" />'}function k(a){return`<p style="margin:0;font-size:12px;color:#475569;line-height:1.5;">${a}</p>`}function l({name:a,verifyUrl:b}){return{subject:`Verify your email — ${d}`,html:f(`
      ${g(`Welcome, ${a}! 👋`)}
      ${h("Thanks for signing up. Verify your email address to activate your account and start tracking your Heavy Duty workouts.")}
      ${i("Verify my email",b)}
      ${j()}
      ${k("This link expires in 24 hours. If you didn't create an account, you can safely ignore this email.")}
      ${k(`Or copy this link into your browser:<br/><span style="color:#6366f1;word-break:break-all;">${b}</span>`)}
    `)}}function m({name:a,email:b,signedInAt:c}){return{subject:`New sign-in to your ${d} account`,html:f(`
      ${g("New sign-in detected")}
      ${h(`Hi ${a}, we noticed a new sign-in to your account.`)}
      <table style="margin:0 0 20px;background:#0d0d17;border:1px solid #1e1e2e;border-radius:8px;padding:16px;width:100%;box-sizing:border-box;" cellpadding="0" cellspacing="0">
        <tr>
          <td style="padding:6px 0;">
            <span style="font-size:13px;color:#475569;">Account</span><br/>
            <span style="font-size:14px;color:#e2e8f0;">${b}</span>
          </td>
        </tr>
        <tr>
          <td style="padding:6px 0;border-top:1px solid #1e1e2e;">
            <span style="font-size:13px;color:#475569;">Date &amp; time</span><br/>
            <span style="font-size:14px;color:#e2e8f0;">${c}</span>
          </td>
        </tr>
      </table>
      ${h("If this was you, no action is needed. If you don't recognise this sign-in, change your password immediately.")}
      ${i("Review account security",`${e}/settings`)}
      ${j()}
      ${k("You're receiving this because security notifications are enabled for your account.")}
    `)}}},28572:(a,b,c)=>{"use strict";c.d(b,{Y9:()=>m,j2:()=>n});var d=c(56367),e=c(39951),f=c(3048),g=c(79842),h=c(74729),i=c(71090),j=c(48536),k=c(15194);let l=i.Ik({email:i.Yj().email(),password:i.Yj().min(8)}),{handlers:m,auth:n,signIn:o,signOut:p}=(0,d.Ay)({trustHost:!0,adapter:(0,e.y)(g.z),providers:[(0,f.A)({name:"credentials",credentials:{email:{label:"Email",type:"email",placeholder:"you@example.com"},password:{label:"Password",type:"password"}},async authorize(a){let b=l.safeParse(a);if(!b.success)return null;let{email:c,password:d}=b.data,e=await g.z.user.findUnique({where:{email:c}});return e&&e.password&&await (0,h.compare)(d,e.password)?{id:e.id,email:e.email,name:e.name,image:e.image,role:e.role,plan:e.plan}:null}})],session:{strategy:"jwt"},pages:{signIn:"/login",newUser:"/register",error:"/login"},events:{async signIn({user:a}){if(!a.email)return;let b=new Date().toLocaleString("en-US",{dateStyle:"long",timeStyle:"short",timeZone:"UTC"})+" UTC",{subject:c,html:d}=(0,k.M)({name:a.name??a.email,email:a.email,signedInAt:b});(0,j.Z)({to:a.email,subject:c,html:d}).catch(console.error)}},callbacks:{jwt:async({token:a,user:b})=>(b&&(a.id=b.id,a.role=b.role,a.plan=b.plan),a),session:async({session:a,token:b})=>(a.user&&(a.user.id=b.id,a.user.role=b.role,a.user.plan=b.plan),a)}})},35443:(a,b,c)=>{"use strict";Object.defineProperty(b,"I",{enumerable:!0,get:function(){return g}});let d=c(87947),e=c(33850),f=c(68233);async function g(a,b,c,g){if((0,d.isNodeNextResponse)(b)){var h;b.statusCode=c.status,b.statusMessage=c.statusText;let d=["set-cookie","www-authenticate","proxy-authenticate","vary"];null==(h=c.headers)||h.forEach((a,c)=>{if("x-middleware-set-cookie"!==c.toLowerCase())if("set-cookie"===c.toLowerCase())for(let d of(0,f.splitCookiesString)(a))b.appendHeader(c,d);else{let e=void 0!==b.getHeader(c);(d.includes(c.toLowerCase())||!e)&&b.appendHeader(c,a)}});let{originalResponse:i}=b;c.body&&"HEAD"!==a.method?await (0,e.pipeToNodeResponse)(c.body,i,g):i.end()}}},36677:()=>{},44290:(a,b,c)=>{"use strict";a.exports=c(44870)},48536:(a,b,c)=>{"use strict";c.d(b,{Z:()=>f});let d=new(c(99287)).P,e=process.env.RESEND_FROM_EMAIL??"Mentzer HD <onboarding@resend.dev>";async function f({to:a,subject:b,html:c}){try{let f=await d.proxy("resend","/emails",{method:"POST",body:JSON.stringify({from:e,to:a,subject:b,html:c})});if(!f.ok){let a=await f.text().catch(()=>"(unreadable body)");console.error(`[email] Resend error ${f.status}:`,a)}}catch(a){console.error("[email] Failed to send email:",a)}}},73125:()=>{},79842:(a,b,c)=>{"use strict";c.d(b,{z:()=>e});var d=c(96330);let e=global.prisma??new d.PrismaClient({log:["error"]})}};