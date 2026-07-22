exports.id=6513,exports.ids=[6513],exports.modules={8849:(a,b,c)=>{Promise.resolve().then(c.bind(c,53962))},13413:(a,b,c)=>{"use strict";c.d(b,{Providers:()=>d});let d=(0,c(96872).registerClientReference)(function(){throw Error("Attempted to call Providers() from the server but Providers is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.")},"/home/runner/workspace/artifacts/mentzer-hd/src/components/providers.tsx","Providers")},15194:(a,b,c)=>{"use strict";c.d(b,{M:()=>m,i:()=>l});let d="Mentzer HD Tracker",e=process.env.NEXTAUTH_URL??"https://mentzer-architecture-foundation.replit.app";function f(a){return`<!DOCTYPE html>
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
    `)}}},16596:(a,b,c)=>{Promise.resolve().then(c.bind(c,13413))},19280:(a,b,c)=>{"use strict";c.r(b),c.d(b,{default:()=>h});var d=c(20740),e=c(33127),f=c.n(e),g=c(90682);function h(){return(0,d.jsxs)("div",{className:"flex min-h-screen flex-col items-center justify-center gap-4 text-center",children:[(0,d.jsx)("p",{className:"text-6xl font-black text-primary",children:"404"}),(0,d.jsx)("h1",{className:"text-2xl font-bold text-foreground",children:"Page not found"}),(0,d.jsx)("p",{className:"max-w-sm text-sm text-muted-foreground",children:"The page you're looking for doesn't exist or has been moved."}),(0,d.jsx)(f(),{href:"/",children:(0,d.jsx)(g.$,{className:"mt-2",children:"Go home"})})]})}},23309:(a,b,c)=>{Promise.resolve().then(c.bind(c,79798))},28572:(a,b,c)=>{"use strict";c.d(b,{Y9:()=>m,j2:()=>n});var d=c(56367),e=c(39951),f=c(3048),g=c(79842),h=c(74729),i=c(71090),j=c(48536),k=c(15194);let l=i.Ik({email:i.Yj().email(),password:i.Yj().min(8)}),{handlers:m,auth:n,signIn:o,signOut:p}=(0,d.Ay)({trustHost:!0,adapter:(0,e.y)(g.z),providers:[(0,f.A)({name:"credentials",credentials:{email:{label:"Email",type:"email",placeholder:"you@example.com"},password:{label:"Password",type:"password"}},async authorize(a){let b=l.safeParse(a);if(!b.success)return null;let{email:c,password:d}=b.data,e=await g.z.user.findUnique({where:{email:c}});return e&&e.password&&await (0,h.compare)(d,e.password)?{id:e.id,email:e.email,name:e.name,image:e.image,role:e.role,plan:e.plan}:null}})],session:{strategy:"jwt"},pages:{signIn:"/login",newUser:"/register",error:"/login"},events:{async signIn({user:a}){if(!a.email)return;let b=new Date().toLocaleString("en-US",{dateStyle:"long",timeStyle:"short",timeZone:"UTC"})+" UTC",{subject:c,html:d}=(0,k.M)({name:a.name??a.email,email:a.email,signedInAt:b});(0,j.Z)({to:a.email,subject:c,html:d}).catch(console.error)}},callbacks:{jwt:async({token:a,user:b})=>(b&&(a.id=b.id,a.role=b.role,a.plan=b.plan),a),session:async({session:a,token:b})=>(a.user&&(a.user.id=b.id,a.user.role=b.role,a.user.plan=b.plan),a)}})},34336:(a,b,c)=>{"use strict";c.r(b),c.d(b,{default:()=>e});var d=c(75018);function e({error:a,reset:b}){return(0,d.jsx)("html",{lang:"en",children:(0,d.jsx)("body",{style:{margin:0,fontFamily:"system-ui, sans-serif",background:"#0a0a0f",color:"#f4f4f5",display:"flex",alignItems:"center",justifyContent:"center",minHeight:"100vh"},children:(0,d.jsxs)("div",{style:{textAlign:"center",padding:"2rem"},children:[(0,d.jsx)("h1",{style:{fontSize:"1.5rem",marginBottom:"0.5rem"},children:"Critical Error"}),(0,d.jsx)("p",{style:{color:"#9ca3af",marginBottom:"1.5rem"},children:"The application encountered a fatal error."}),a.digest&&(0,d.jsxs)("p",{style:{fontFamily:"monospace",fontSize:"0.75rem",color:"#6b7280",marginBottom:"1.5rem"},children:["Error ID: ",a.digest]}),(0,d.jsx)("button",{onClick:b,style:{background:"#f97316",color:"white",border:"none",padding:"0.6rem 1.5rem",borderRadius:"0.5rem",cursor:"pointer",fontWeight:600},children:"Reload"})]})})})}c(11155)},35156:(a,b,c)=>{Promise.resolve().then(c.bind(c,74763))},38464:(a,b,c)=>{Promise.resolve().then(c.t.bind(c,37427,23)),Promise.resolve().then(c.t.bind(c,27999,23)),Promise.resolve().then(c.t.bind(c,87986,23)),Promise.resolve().then(c.t.bind(c,76662,23)),Promise.resolve().then(c.t.bind(c,3642,23)),Promise.resolve().then(c.t.bind(c,54946,23)),Promise.resolve().then(c.t.bind(c,4679,23)),Promise.resolve().then(c.t.bind(c,8226,23))},39844:(a,b,c)=>{"use strict";c.r(b),c.d(b,{default:()=>i});var d=c(75018);c(11155);var e=c(69694),f=c(69084),g=c(93897),h=c.n(g);function i({error:a,reset:b}){return(0,d.jsx)("div",{className:"flex min-h-screen items-center justify-center bg-background p-4",children:(0,d.jsxs)("div",{className:"w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center",children:[(0,d.jsx)("div",{className:"mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10",children:(0,d.jsx)(e.A,{className:"h-7 w-7 text-destructive"})}),(0,d.jsx)("h1",{className:"mb-2 text-xl font-bold text-foreground",children:"Something went wrong"}),(0,d.jsx)("p",{className:"mb-1 text-sm text-muted-foreground",children:"An unexpected error occurred. Our team has been notified."}),a.digest&&(0,d.jsxs)("p",{className:"mb-6 font-mono text-xs text-muted-foreground/60",children:["Error ID: ",a.digest]}),(0,d.jsxs)("div",{className:"flex items-center justify-center gap-3",children:[(0,d.jsxs)("button",{onClick:b,className:"flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90",children:[(0,d.jsx)(f.A,{className:"h-3.5 w-3.5"}),"Try again"]}),(0,d.jsx)(h(),{href:"/dashboard",className:"rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",children:"Go home"})]})]})})}},47277:(a,b,c)=>{Promise.resolve().then(c.bind(c,39844))},48536:(a,b,c)=>{"use strict";c.d(b,{Z:()=>f});let d=new(c(99287)).P,e=process.env.RESEND_FROM_EMAIL??"Mentzer HD <onboarding@resend.dev>";async function f({to:a,subject:b,html:c}){try{let f=await d.proxy("resend","/emails",{method:"POST",body:JSON.stringify({from:e,to:a,subject:b,html:c})});if(!f.ok){let a=await f.text().catch(()=>"(unreadable body)");console.error(`[email] Resend error ${f.status}:`,a)}}catch(a){console.error("[email] Failed to send email:",a)}}},51488:(a,b,c)=>{Promise.resolve().then(c.t.bind(c,66773,23)),Promise.resolve().then(c.t.bind(c,74933,23)),Promise.resolve().then(c.t.bind(c,72860,23)),Promise.resolve().then(c.t.bind(c,70884,23)),Promise.resolve().then(c.t.bind(c,34680,23)),Promise.resolve().then(c.t.bind(c,26576,23)),Promise.resolve().then(c.t.bind(c,47801,23)),Promise.resolve().then(c.bind(c,59952))},53962:(a,b,c)=>{"use strict";c.r(b),c.d(b,{default:()=>d});let d=(0,c(96872).registerClientReference)(function(){throw Error("Attempted to call the default export of \"/home/runner/workspace/artifacts/mentzer-hd/src/app/global-error.tsx\" from the server, but it's on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.")},"/home/runner/workspace/artifacts/mentzer-hd/src/app/global-error.tsx","default")},56495:(a,b,c)=>{Promise.resolve().then(c.t.bind(c,33127,23))},56941:()=>{},57372:(a,b,c)=>{"use strict";c.r(b),c.d(b,{default:()=>k,metadata:()=>i,viewport:()=>j});var d=c(20740),e=c(42331),f=c.n(e),g=c(28572),h=c(13413);c(56941);let i={title:{default:"Mentzer HD Tracker",template:"%s | Mentzer HD Tracker"},description:"The professional strength training tracker built on Heavy Duty principles. Track, analyze, and dominate your workouts.",keywords:["strength training","workout tracker","heavy duty","Mike Mentzer","HIT training"],authors:[{name:"Mentzer HD"}],openGraph:{title:"Mentzer HD Tracker",description:"Professional strength training tracker — Heavy Duty method.",type:"website"}},j={themeColor:[{media:"(prefers-color-scheme: light)",color:"#ffffff"},{media:"(prefers-color-scheme: dark)",color:"#0a0a0f"}]};async function k({children:a}){let b=await (0,g.j2)();return(0,d.jsx)("html",{lang:"en",suppressHydrationWarning:!0,children:(0,d.jsx)("body",{className:f().variable,children:(0,d.jsx)(h.Providers,{session:b,children:a})})})}},64743:(a,b,c)=>{Promise.resolve().then(c.t.bind(c,93897,23))},69917:(a,b,c)=>{"use strict";c.d(b,{cn:()=>f});var d=c(54600),e=c(82336);function f(...a){return(0,e.QP)((0,d.$)(a))}},74763:(a,b,c)=>{"use strict";c.d(b,{Providers:()=>k});var d=c(75018),e=c(29214),f=c(44505),g=c(9091),h=c(50351),i=c(62594),j=c(11155);function k({children:a,session:b}){let c=(0,j.useRef)(null);return c.current||(c.current=new g.E({defaultOptions:{queries:{staleTime:6e4,retry:1}}})),(0,d.jsx)(e.CP,{session:b,children:(0,d.jsx)(h.Ht,{client:c.current,children:(0,d.jsxs)(f.N,{attribute:"class",defaultTheme:"dark",enableSystem:!0,disableTransitionOnChange:!0,children:[a,(0,d.jsx)(i.l$,{position:"bottom-right",toastOptions:{classNames:{toast:"bg-card text-card-foreground border border-border shadow-lg",error:"border-destructive/50",success:"border-primary/50"}}})]})})})}},79798:(a,b,c)=>{"use strict";c.r(b),c.d(b,{default:()=>d});let d=(0,c(96872).registerClientReference)(function(){throw Error("Attempted to call the default export of \"/home/runner/workspace/artifacts/mentzer-hd/src/app/error.tsx\" from the server, but it's on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.")},"/home/runner/workspace/artifacts/mentzer-hd/src/app/error.tsx","default")},79842:(a,b,c)=>{"use strict";c.d(b,{z:()=>e});var d=c(96330);let e=global.prisma??new d.PrismaClient({log:["error"]})},90682:(a,b,c)=>{"use strict";c.d(b,{$:()=>i});var d=c(20740),e=c(87229),f=c(7914),g=c(69917);let h=(0,c(76592).F)("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover-elevate active-elevate-2",{variants:{variant:{default:"bg-primary text-primary-foreground border border-primary-border",destructive:"bg-destructive text-destructive-foreground shadow-sm border-destructive-border",outline:" border [border-color:var(--button-outline)] shadow-xs active:shadow-none ",secondary:"border bg-secondary text-secondary-foreground border border-secondary-border ",ghost:"border border-transparent",link:"text-primary underline-offset-4 hover:underline"},size:{default:"min-h-9 px-4 py-2",sm:"min-h-8 rounded-md px-3 text-xs",lg:"min-h-10 rounded-md px-8",icon:"h-9 w-9"}},defaultVariants:{variant:"default",size:"default"}}),i=e.forwardRef(({className:a,variant:b,size:c,asChild:e=!1,...i},j)=>{let k=e?f.DX:"button";return(0,d.jsx)(k,{className:(0,g.cn)(h({variant:b,size:c,className:a})),ref:j,...i})});i.displayName="Button"},99121:(a,b,c)=>{Promise.resolve().then(c.bind(c,34336))}};