(()=>{var a={};a.id=6575,a.ids=[6575],a.modules={261:a=>{"use strict";a.exports=require("next/dist/shared/lib/router/utils/app-paths")},3295:a=>{"use strict";a.exports=require("next/dist/server/app-render/after-task-async-storage.external.js")},10846:a=>{"use strict";a.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},15194:(a,b,c)=>{"use strict";c.d(b,{M:()=>m,i:()=>l});let d="Mentzer HD Tracker",e=process.env.NEXTAUTH_URL??"https://mentzer-architecture-foundation.replit.app";function f(a){return`<!DOCTYPE html>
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
    `)}}},19121:a=>{"use strict";a.exports=require("next/dist/server/app-render/action-async-storage.external.js")},28572:(a,b,c)=>{"use strict";c.d(b,{Y9:()=>m,j2:()=>n});var d=c(56367),e=c(39951),f=c(3048),g=c(79842),h=c(74729),i=c(71090),j=c(48536),k=c(15194);let l=i.Ik({email:i.Yj().email(),password:i.Yj().min(8)}),{handlers:m,auth:n,signIn:o,signOut:p}=(0,d.Ay)({trustHost:!0,adapter:(0,e.y)(g.z),providers:[(0,f.A)({name:"credentials",credentials:{email:{label:"Email",type:"email",placeholder:"you@example.com"},password:{label:"Password",type:"password"}},async authorize(a){let b=l.safeParse(a);if(!b.success)return null;let{email:c,password:d}=b.data,e=await g.z.user.findUnique({where:{email:c}});return e&&e.password&&await (0,h.compare)(d,e.password)?{id:e.id,email:e.email,name:e.name,image:e.image,role:e.role,plan:e.plan}:null}})],session:{strategy:"jwt"},pages:{signIn:"/login",newUser:"/register",error:"/login"},events:{async signIn({user:a}){if(!a.email)return;let b=new Date().toLocaleString("en-US",{dateStyle:"long",timeStyle:"short",timeZone:"UTC"})+" UTC",{subject:c,html:d}=(0,k.M)({name:a.name??a.email,email:a.email,signedInAt:b});(0,j.Z)({to:a.email,subject:c,html:d}).catch(console.error)}},callbacks:{jwt:async({token:a,user:b})=>(b&&(a.id=b.id,a.role=b.role,a.plan=b.plan),a),session:async({session:a,token:b})=>(a.user&&(a.user.id=b.id,a.user.role=b.role,a.user.plan=b.plan),a)}})},29294:a=>{"use strict";a.exports=require("next/dist/server/app-render/work-async-storage.external.js")},31345:(a,b,c)=>{"use strict";c.r(b),c.d(b,{handler:()=>H,patchFetch:()=>G,routeModule:()=>C,serverHooks:()=>F,workAsyncStorage:()=>D,workUnitAsyncStorage:()=>E});var d={};c.r(d),c.d(d,{GET:()=>z,POST:()=>B});var e=c(44290),f=c(34427),g=c(80762),h=c(20284),i=c(78946),j=c(261),k=c(32372),l=c(79678),m=c(64310),n=c(40677),o=c(35443),p=c(68233),q=c(35519),r=c(69528),s=c(86439),t=c(95974),u=c(28572),v=c(79842);async function w(a={}){let{query:b,muscleGroup:c,category:d,userId:e}=a;return v.z.exercise.findMany({where:{AND:[{OR:[{isSystem:!0},...e?[{userId:e}]:[]]},c?{muscleGroup:c}:{},d?{category:d}:{},b?{name:{contains:b,mode:"insensitive"}}:{}]},orderBy:[{muscleGroup:"asc"},{name:"asc"}]})}async function x(a,b){return v.z.exercise.create({data:{name:b.name.trim(),category:b.category,muscleGroup:b.muscleGroup,equipment:b.equipment??"OTHER",instructions:b.instructions?.trim()??null,isSystem:!1,userId:a}})}var y=c(71090);async function z(a){let b=await (0,u.j2)();if(!b?.user?.id)return Response.json({error:"Unauthorized"},{status:401});let{searchParams:c}=new URL(a.url),d=c.get("q")??void 0,e=c.get("muscleGroup")??void 0,f=c.get("category")??void 0,g=await w({query:d,muscleGroup:e,category:f,userId:b.user.id});return Response.json({data:g})}let A=y.Ik({name:y.Yj().min(1).max(100),category:y.k5(["COMPOUND","ISOLATION"]),muscleGroup:y.k5(["CHEST","BACK","SHOULDERS","TRICEPS","BICEPS","FOREARMS","LEGS","GLUTES","CALVES","CORE"]),equipment:y.k5(["BARBELL","DUMBBELL","CABLE","MACHINE","BODYWEIGHT","KETTLEBELL","BANDS","OTHER"]).optional(),instructions:y.Yj().max(1e3).optional()});async function B(a){let b=await (0,u.j2)();if(!b?.user?.id)return Response.json({error:"Unauthorized"},{status:401});let c=await a.json().catch(()=>null);if(!c)return Response.json({error:"Invalid JSON"},{status:400});let d=A.safeParse(c);if(!d.success)return Response.json({error:"Validation error",details:d.error.flatten()},{status:422});let e=await x(b.user.id,d.data);return Response.json({data:e},{status:201})}let C=new e.AppRouteRouteModule({definition:{kind:f.RouteKind.APP_ROUTE,page:"/api/exercises/route",pathname:"/api/exercises",filename:"route",bundlePath:"app/api/exercises/route"},distDir:".next",relativeProjectDir:"",resolvedPagePath:"/home/runner/workspace/artifacts/mentzer-hd/src/app/api/exercises/route.ts",nextConfigOutput:"",userland:d}),{workAsyncStorage:D,workUnitAsyncStorage:E,serverHooks:F}=C;function G(){return(0,g.patchFetch)({workAsyncStorage:D,workUnitAsyncStorage:E})}async function H(a,b,c){var d;let e="/api/exercises/route";"/index"===e&&(e="/");let g=await C.prepare(a,b,{srcPage:e,multiZoneDraftMode:!1});if(!g)return b.statusCode=400,b.end("Bad Request"),null==c.waitUntil||c.waitUntil.call(c,Promise.resolve()),null;let{buildId:u,params:v,nextConfig:w,isDraftMode:x,prerenderManifest:y,routerServerContext:z,isOnDemandRevalidate:A,revalidateOnlyGenerated:B,resolvedPathname:D}=g,E=(0,j.normalizeAppPath)(e),F=!!(y.dynamicRoutes[E]||y.routes[D]);if(F&&!x){let a=!!y.routes[D],b=y.dynamicRoutes[E];if(b&&!1===b.fallback&&!a)throw new s.NoFallbackError}let G=null;!F||C.isDev||x||(G="/index"===(G=D)?"/":G);let H=!0===C.isDev||!F,I=F&&!H,J=a.method||"GET",K=(0,i.getTracer)(),L=K.getActiveScopeSpan(),M={params:v,prerenderManifest:y,renderOpts:{experimental:{cacheComponents:!!w.experimental.cacheComponents,authInterrupts:!!w.experimental.authInterrupts},supportsDynamicResponse:H,incrementalCache:(0,h.getRequestMeta)(a,"incrementalCache"),cacheLifeProfiles:null==(d=w.experimental)?void 0:d.cacheLife,isRevalidate:I,waitUntil:c.waitUntil,onClose:a=>{b.on("close",a)},onAfterTaskError:void 0,onInstrumentationRequestError:(b,c,d)=>C.onRequestError(a,b,d,z)},sharedContext:{buildId:u}},N=new k.NodeNextRequest(a),O=new k.NodeNextResponse(b),P=l.NextRequestAdapter.fromNodeNextRequest(N,(0,l.signalFromNodeResponse)(b));try{let d=async c=>C.handle(P,M).finally(()=>{if(!c)return;c.setAttributes({"http.status_code":b.statusCode,"next.rsc":!1});let d=K.getRootSpanAttributes();if(!d)return;if(d.get("next.span_type")!==m.BaseServerSpan.handleRequest)return void console.warn(`Unexpected root span type '${d.get("next.span_type")}'. Please report this Next.js issue https://github.com/vercel/next.js`);let e=d.get("next.route");if(e){let a=`${J} ${e}`;c.setAttributes({"next.route":e,"http.route":e,"next.span_name":a}),c.updateName(a)}else c.updateName(`${J} ${a.url}`)}),g=async g=>{var i,j;let k=async({previousCacheEntry:f})=>{try{if(!(0,h.getRequestMeta)(a,"minimalMode")&&A&&B&&!f)return b.statusCode=404,b.setHeader("x-nextjs-cache","REVALIDATED"),b.end("This page could not be found"),null;let e=await d(g);a.fetchMetrics=M.renderOpts.fetchMetrics;let i=M.renderOpts.pendingWaitUntil;i&&c.waitUntil&&(c.waitUntil(i),i=void 0);let j=M.renderOpts.collectedTags;if(!F)return await (0,o.I)(N,O,e,M.renderOpts.pendingWaitUntil),null;{let a=await e.blob(),b=(0,p.toNodeOutgoingHttpHeaders)(e.headers);j&&(b[r.NEXT_CACHE_TAGS_HEADER]=j),!b["content-type"]&&a.type&&(b["content-type"]=a.type);let c=void 0!==M.renderOpts.collectedRevalidate&&!(M.renderOpts.collectedRevalidate>=r.INFINITE_CACHE)&&M.renderOpts.collectedRevalidate,d=void 0===M.renderOpts.collectedExpire||M.renderOpts.collectedExpire>=r.INFINITE_CACHE?void 0:M.renderOpts.collectedExpire;return{value:{kind:t.CachedRouteKind.APP_ROUTE,status:e.status,body:Buffer.from(await a.arrayBuffer()),headers:b},cacheControl:{revalidate:c,expire:d}}}}catch(b){throw(null==f?void 0:f.isStale)&&await C.onRequestError(a,b,{routerKind:"App Router",routePath:e,routeType:"route",revalidateReason:(0,n.c)({isRevalidate:I,isOnDemandRevalidate:A})},z),b}},l=await C.handleResponse({req:a,nextConfig:w,cacheKey:G,routeKind:f.RouteKind.APP_ROUTE,isFallback:!1,prerenderManifest:y,isRoutePPREnabled:!1,isOnDemandRevalidate:A,revalidateOnlyGenerated:B,responseGenerator:k,waitUntil:c.waitUntil});if(!F)return null;if((null==l||null==(i=l.value)?void 0:i.kind)!==t.CachedRouteKind.APP_ROUTE)throw Object.defineProperty(Error(`Invariant: app-route received invalid cache entry ${null==l||null==(j=l.value)?void 0:j.kind}`),"__NEXT_ERROR_CODE",{value:"E701",enumerable:!1,configurable:!0});(0,h.getRequestMeta)(a,"minimalMode")||b.setHeader("x-nextjs-cache",A?"REVALIDATED":l.isMiss?"MISS":l.isStale?"STALE":"HIT"),x&&b.setHeader("Cache-Control","private, no-cache, no-store, max-age=0, must-revalidate");let m=(0,p.fromNodeOutgoingHttpHeaders)(l.value.headers);return(0,h.getRequestMeta)(a,"minimalMode")&&F||m.delete(r.NEXT_CACHE_TAGS_HEADER),!l.cacheControl||b.getHeader("Cache-Control")||m.get("Cache-Control")||m.set("Cache-Control",(0,q.getCacheControlHeader)(l.cacheControl)),await (0,o.I)(N,O,new Response(l.value.body,{headers:m,status:l.value.status||200})),null};L?await g(L):await K.withPropagatedContext(a.headers,()=>K.trace(m.BaseServerSpan.handleRequest,{spanName:`${J} ${a.url}`,kind:i.SpanKind.SERVER,attributes:{"http.method":J,"http.target":a.url}},g))}catch(b){if(b instanceof s.NoFallbackError||await C.onRequestError(a,b,{routerKind:"App Router",routePath:E,routeType:"route",revalidateReason:(0,n.c)({isRevalidate:I,isOnDemandRevalidate:A})}),F)throw b;return await (0,o.I)(N,O,new Response(null,{status:500})),null}}},31421:a=>{"use strict";a.exports=require("node:child_process")},35443:(a,b,c)=>{"use strict";Object.defineProperty(b,"I",{enumerable:!0,get:function(){return g}});let d=c(87947),e=c(33850),f=c(68233);async function g(a,b,c,g){if((0,d.isNodeNextResponse)(b)){var h;b.statusCode=c.status,b.statusMessage=c.statusText;let d=["set-cookie","www-authenticate","proxy-authenticate","vary"];null==(h=c.headers)||h.forEach((a,c)=>{if("x-middleware-set-cookie"!==c.toLowerCase())if("set-cookie"===c.toLowerCase())for(let d of(0,f.splitCookiesString)(a))b.appendHeader(c,d);else{let e=void 0!==b.getHeader(c);(d.includes(c.toLowerCase())||!e)&&b.appendHeader(c,a)}});let{originalResponse:i}=b;c.body&&"HEAD"!==a.method?await (0,e.pipeToNodeResponse)(c.body,i,g):i.end()}}},36677:()=>{},44290:(a,b,c)=>{"use strict";a.exports=c(44870)},44870:a=>{"use strict";a.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},48536:(a,b,c)=>{"use strict";c.d(b,{Z:()=>f});let d=new(c(99287)).P,e=process.env.RESEND_FROM_EMAIL??"Mentzer HD <onboarding@resend.dev>";async function f({to:a,subject:b,html:c}){try{let f=await d.proxy("resend","/emails",{method:"POST",body:JSON.stringify({from:e,to:a,subject:b,html:c})});if(!f.ok){let a=await f.text().catch(()=>"(unreadable body)");console.error(`[email] Resend error ${f.status}:`,a)}}catch(a){console.error("[email] Failed to send email:",a)}}},55511:a=>{"use strict";a.exports=require("crypto")},57975:a=>{"use strict";a.exports=require("node:util")},63033:a=>{"use strict";a.exports=require("next/dist/server/app-render/work-unit-async-storage.external.js")},73125:()=>{},74729:a=>{"use strict";a.exports=require("bcryptjs")},79842:(a,b,c)=>{"use strict";c.d(b,{z:()=>e});var d=c(96330);let e=global.prisma??new d.PrismaClient({log:["error"]})},86439:a=>{"use strict";a.exports=require("next/dist/shared/lib/no-fallback-error.external")},96330:a=>{"use strict";a.exports=require("@prisma/client")}};var b=require("../../../webpack-runtime.js");b.C(a);var c=b.X(0,[1083,7892,2680],()=>b(b.s=31345));module.exports=c})();