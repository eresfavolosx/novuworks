(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))i(r);new MutationObserver(r=>{for(const s of r)if(s.type==="childList")for(const a of s.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function n(r){const s={};return r.integrity&&(s.integrity=r.integrity),r.referrerPolicy&&(s.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?s.credentials="include":r.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function i(r){if(r.ep)return;r.ep=!0;const s=n(r);fetch(r.href,s)}})();function Cr(t,e){const n=e.createElement("aside");n.className="save-notice",n.hidden=!0;const i=e.createElement("p");i.setAttribute("role","alert");const r=e.createElement("button");r.type="button";const s={unavailable:"saveFailure",changed:"saveConflict",unreadable:"saveUnreadable"};let a;const c=u=>{if(clearTimeout(a),!u){if(n.hidden)return;i.setAttribute("role","status"),i.textContent=t.t("localSaveOK"),r.hidden=!0,n.classList.add("resolved"),a=setTimeout(()=>{n.hidden=!0},3500);return}n.classList.remove("resolved"),n.hidden=!1,i.setAttribute("role","alert"),i.textContent=t.t(s[u]),r.textContent=t.t("retryLocalSave"),r.hidden=u!=="unavailable"};r.addEventListener("click",()=>{!t.saveNow()&&t.storageIssue==="unavailable"&&(i.textContent=t.t("saveFailure"))}),n.append(i,r),e.body.append(n);const o=t.onStorageIssue(c),l=t.subscribe(()=>{t.storageIssue&&c(t.storageIssue)});return()=>{clearTimeout(a),o(),l(),n.remove()}}var be;(function(t){t.Unimplemented="UNIMPLEMENTED",t.Unavailable="UNAVAILABLE"})(be||(be={}));class gt extends Error{constructor(e,n,i){super(e),this.message=e,this.code=n,this.data=i}}const Tr=t=>{var e,n;return t?.androidBridge?"android":!((n=(e=t?.webkit)===null||e===void 0?void 0:e.messageHandlers)===null||n===void 0)&&n.bridge?"ios":"web"},Sr=t=>{const e=t.CapacitorCustomPlatform||null,n=t.Capacitor||{},i=n.Plugins=n.Plugins||{},r=()=>e!==null?e.name:Tr(t),s=()=>r()!=="web",a=d=>{const g=l.get(d);return!!(g?.platforms.has(r())||c(d))},c=d=>{var g;return(g=n.PluginHeaders)===null||g===void 0?void 0:g.find(h=>h.name===d)},o=d=>t.console.error(d),l=new Map,u=(d,g={})=>{const h=l.get(d);if(h)return console.warn(`Capacitor plugin "${d}" already registered. Cannot register plugins twice.`),h.proxy;const y=r(),_=c(d);let x;const b=async()=>(!x&&y in g?x=typeof g[y]=="function"?x=await g[y]():x=g[y]:e!==null&&!x&&"web"in g&&(x=typeof g.web=="function"?x=await g.web():x=g.web),x),E=(k,v)=>{var I,T;if(_){const S=_?.methods.find(A=>v===A.name);if(S)return S.rtype==="promise"?A=>n.nativePromise(d,v.toString(),A):(A,B)=>n.nativeCallback(d,v.toString(),A,B);if(k)return(I=k[v])===null||I===void 0?void 0:I.bind(k)}else{if(k)return(T=k[v])===null||T===void 0?void 0:T.bind(k);throw new gt(`"${d}" plugin is not implemented on ${y}`,be.Unimplemented)}},L=k=>{let v;const I=(...T)=>{const S=b().then(A=>{const B=E(A,k);if(B){const O=B(...T);return v=O?.remove,O}else throw new gt(`"${d}.${k}()" is not implemented on ${y}`,be.Unimplemented)});return k==="addListener"&&(S.remove=async()=>v()),S};return I.toString=()=>`${k.toString()}() { [capacitor code] }`,Object.defineProperty(I,"name",{value:k,writable:!1,configurable:!1}),I},P=L("addListener"),$=L("removeListener"),C=(k,v)=>{const I=P({eventName:k},v).then(A=>A),T=async()=>{const A=await I;await $({eventName:k,callbackId:A})},S=new Promise(A=>I.then(()=>A({remove:T})));return S.remove=async()=>{console.warn("Using addListener() without 'await' is deprecated."),await T()},S},N=new Proxy({},{get(k,v){switch(v){case"$$typeof":return;case"toJSON":return()=>({});case"addListener":return _?C:P;case"removeListener":return $;default:return L(v)}}});return i[d]=N,l.set(d,{name:d,proxy:N,platforms:new Set([...Object.keys(g),..._?[y]:[]])}),N};return n.convertFileSrc||(n.convertFileSrc=d=>d),n.getPlatform=r,n.handleError=o,n.isNativePlatform=s,n.isPluginAvailable=a,n.registerPlugin=u,n.Exception=gt,n.DEBUG=!!n.DEBUG,n.isLoggingEnabled=!!n.isLoggingEnabled,n},Ir=t=>t.Capacitor=Sr(t),xe=Ir(typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{}),Ee=xe.registerPlugin;class an{constructor(){this.listeners={},this.retainedEventArguments={},this.windowListeners={}}addListener(e,n){let i=!1;this.listeners[e]||(this.listeners[e]=[],i=!0),this.listeners[e].push(n);const s=this.windowListeners[e];s&&!s.registered&&this.addWindowListener(s),i&&this.sendRetainedArgumentsForEvent(e);const a=async()=>this.removeListener(e,n);return Promise.resolve({remove:a})}async removeAllListeners(){this.listeners={};for(const e in this.windowListeners)this.removeWindowListener(this.windowListeners[e]);this.windowListeners={}}notifyListeners(e,n,i){const r=this.listeners[e];if(!r){if(i){let s=this.retainedEventArguments[e];s||(s=[]),s.push(n),this.retainedEventArguments[e]=s}return}r.forEach(s=>s(n))}hasListeners(e){var n;return!!(!((n=this.listeners[e])===null||n===void 0)&&n.length)}registerWindowListener(e,n){this.windowListeners[n]={registered:!1,windowEventName:e,pluginEventName:n,handler:i=>{this.notifyListeners(n,i)}}}unimplemented(e="not implemented"){return new xe.Exception(e,be.Unimplemented)}unavailable(e="not available"){return new xe.Exception(e,be.Unavailable)}async removeListener(e,n){const i=this.listeners[e];if(!i)return;const r=i.indexOf(n);r!==-1&&this.listeners[e].splice(r,1),this.listeners[e].length||this.removeWindowListener(this.windowListeners[e])}addWindowListener(e){window.addEventListener(e.windowEventName,e.handler),e.registered=!0}removeWindowListener(e){e&&(window.removeEventListener(e.windowEventName,e.handler),e.registered=!1)}sendRetainedArgumentsForEvent(e){const n=this.retainedEventArguments[e];n&&(delete this.retainedEventArguments[e],n.forEach(i=>{this.notifyListeners(e,i)}))}}const kn=t=>encodeURIComponent(t).replace(/%(2[346B]|5E|60|7C)/g,decodeURIComponent).replace(/[()]/g,escape),An=t=>t.replace(/(%[\dA-F]{2})+/gi,decodeURIComponent);class Lr extends an{async getCookies(){const e=document.cookie,n={};return e.split(";").forEach(i=>{if(i.length<=0)return;let[r,s]=i.replace(/=/,"CAP_COOKIE").split("CAP_COOKIE");r=An(r).trim(),s=An(s).trim(),n[r]=s}),n}async setCookie(e){try{const n=kn(e.key),i=kn(e.value),r=e.expires?`; expires=${e.expires.replace("expires=","")}`:"",s=(e.path||"/").replace("path=",""),a=e.url!=null&&e.url.length>0?`domain=${e.url}`:"";document.cookie=`${n}=${i||""}${r}; path=${s}; ${a};`}catch(n){return Promise.reject(n)}}async deleteCookie(e){try{document.cookie=`${e.key}=; Max-Age=0`}catch(n){return Promise.reject(n)}}async clearCookies(){try{const e=document.cookie.split(";")||[];for(const n of e)document.cookie=n.replace(/^ +/,"").replace(/=.*/,`=;expires=${new Date().toUTCString()};path=/`)}catch(e){return Promise.reject(e)}}async clearAllCookies(){try{await this.clearCookies()}catch(e){return Promise.reject(e)}}}Ee("CapacitorCookies",{web:()=>new Lr});const Nr=async t=>new Promise((e,n)=>{const i=new FileReader;i.onload=()=>{const r=i.result;e(r.indexOf(",")>=0?r.split(",")[1]:r)},i.onerror=r=>n(r),i.readAsDataURL(t)}),Pr=(t={})=>{const e=Object.keys(t);return Object.keys(t).map(r=>r.toLocaleLowerCase()).reduce((r,s,a)=>(r[s]=t[e[a]],r),{})},xr=(t,e=!0)=>t?Object.entries(t).reduce((i,r)=>{const[s,a]=r;let c,o;return Array.isArray(a)?(o="",a.forEach(l=>{c=e?encodeURIComponent(l):l,o+=`${s}=${c}&`}),o.slice(0,-1)):(c=e?encodeURIComponent(a):a,o=`${s}=${c}`),`${i}&${o}`},"").substr(1):null,Br=(t,e={})=>{const n=Object.assign({method:t.method||"GET",headers:t.headers},e),r=Pr(t.headers)["content-type"]||"";if(typeof t.data=="string")n.body=t.data;else if(r.includes("application/x-www-form-urlencoded")){const s=new URLSearchParams;for(const[a,c]of Object.entries(t.data||{}))s.set(a,c);n.body=s.toString()}else if(r.includes("multipart/form-data")||t.data instanceof FormData){const s=new FormData;if(t.data instanceof FormData)t.data.forEach((c,o)=>{s.append(o,c)});else for(const c of Object.keys(t.data))s.append(c,t.data[c]);n.body=s;const a=new Headers(n.headers);a.delete("content-type"),n.headers=a}else(r.includes("application/json")||typeof t.data=="object")&&(n.body=JSON.stringify(t.data));return n};class Rr extends an{async request(e){const n=Br(e,e.webFetchExtra),i=xr(e.params,e.shouldEncodeUrlParams),r=i?`${e.url}?${i}`:e.url,s=await fetch(r,n),a=s.headers.get("content-type")||"";let{responseType:c="text"}=s.ok?e:{};a.includes("application/json")&&(c="json");let o,l;switch(c){case"arraybuffer":case"blob":l=await s.blob(),o=await Nr(l);break;case"json":o=await s.json();break;default:o=await s.text()}const u={};return s.headers.forEach((d,g)=>{u[g]=d}),{data:o,headers:u,status:s.status,url:s.url}}async get(e){return this.request(Object.assign(Object.assign({},e),{method:"GET"}))}async post(e){return this.request(Object.assign(Object.assign({},e),{method:"POST"}))}async put(e){return this.request(Object.assign(Object.assign({},e),{method:"PUT"}))}async patch(e){return this.request(Object.assign(Object.assign({},e),{method:"PATCH"}))}async delete(e){return this.request(Object.assign(Object.assign({},e),{method:"DELETE"}))}}Ee("CapacitorHttp",{web:()=>new Rr});var Cn;(function(t){t.Dark="DARK",t.Light="LIGHT",t.Default="DEFAULT"})(Cn||(Cn={}));var Tn;(function(t){t.StatusBar="StatusBar",t.NavigationBar="NavigationBar"})(Tn||(Tn={}));class Dr extends an{async setStyle(){this.unavailable("not available for web")}async setAnimation(){this.unavailable("not available for web")}async show(){this.unavailable("not available for web")}async hide(){this.unavailable("not available for web")}}Ee("SystemBars",{web:()=>new Dr});const $r="modulepreload",Mr=function(t,e){return new URL(t,e).href},Sn={},at=function(e,n,i){let r=Promise.resolve();if(n&&n.length>0){let l=function(u){return Promise.all(u.map(d=>Promise.resolve(d).then(g=>({status:"fulfilled",value:g}),g=>({status:"rejected",reason:g}))))};const a=document.getElementsByTagName("link"),c=document.querySelector("meta[property=csp-nonce]"),o=c?.nonce||c?.getAttribute("nonce");r=l(n.map(u=>{if(u=Mr(u,i),u in Sn)return;Sn[u]=!0;const d=u.endsWith(".css"),g=d?'[rel="stylesheet"]':"";if(i)for(let y=a.length-1;y>=0;y--){const _=a[y];if(_.href===u&&(!d||_.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${u}"]${g}`))return;const h=document.createElement("link");if(h.rel=d?"stylesheet":$r,d||(h.as="script"),h.crossOrigin="",h.href=u,o&&h.setAttribute("nonce",o),document.head.appendChild(h),d)return new Promise((y,_)=>{h.addEventListener("load",y),h.addEventListener("error",()=>_(new Error(`Unable to preload CSS for ${u}`)))})}))}function s(a){const c=new Event("vite:preloadError",{cancelable:!0});if(c.payload=a,window.dispatchEvent(c),!c.defaultPrevented)throw a}return r.then(a=>{for(const c of a||[])c.status==="rejected"&&s(c.reason);return e().catch(s)})};function Fr(t){t.CapacitorUtils.Synapse=new Proxy({},{get(e,n){return new Proxy({},{get(i,r){return(s,a,c)=>{const o=t.Capacitor.Plugins[n];if(o===void 0){c(new Error(`Capacitor plugin ${n} not found`));return}if(typeof o[r]!="function"){c(new Error(`Method ${r} not found in Capacitor plugin ${n}`));return}(async()=>{try{const l=await o[r](s);a(l)}catch(l){c(l)}})()}}})}})}function Ur(t){t.CapacitorUtils.Synapse=new Proxy({},{get(e,n){return t.cordova.plugins[n]}})}function Or(t=!1){typeof window>"u"||(window.CapacitorUtils=window.CapacitorUtils||{},window.Capacitor!==void 0&&!t?Fr(window):window.cordova!==void 0&&Ur(window))}const Hr=Ee("Geolocation",{web:()=>at(()=>import("./web-DRc-LwQH.js"),[],import.meta.url).then(t=>new t.GeolocationWeb)});Or();const zr=()=>{};var In={};const Ri=function(t){const e=[];let n=0;for(let i=0;i<t.length;i++){let r=t.charCodeAt(i);r<128?e[n++]=r:r<2048?(e[n++]=r>>6|192,e[n++]=r&63|128):(r&64512)===55296&&i+1<t.length&&(t.charCodeAt(i+1)&64512)===56320?(r=65536+((r&1023)<<10)+(t.charCodeAt(++i)&1023),e[n++]=r>>18|240,e[n++]=r>>12&63|128,e[n++]=r>>6&63|128,e[n++]=r&63|128):(e[n++]=r>>12|224,e[n++]=r>>6&63|128,e[n++]=r&63|128)}return e},qr=function(t){const e=[];let n=0,i=0;for(;n<t.length;){const r=t[n++];if(r<128)e[i++]=String.fromCharCode(r);else if(r>191&&r<224){const s=t[n++];e[i++]=String.fromCharCode((r&31)<<6|s&63)}else if(r>239&&r<365){const s=t[n++],a=t[n++],c=t[n++],o=((r&7)<<18|(s&63)<<12|(a&63)<<6|c&63)-65536;e[i++]=String.fromCharCode(55296+(o>>10)),e[i++]=String.fromCharCode(56320+(o&1023))}else{const s=t[n++],a=t[n++];e[i++]=String.fromCharCode((r&15)<<12|(s&63)<<6|a&63)}}return e.join("")},Di={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(t,e){if(!Array.isArray(t))throw Error("encodeByteArray takes an array as a parameter");this.init_();const n=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,i=[];for(let r=0;r<t.length;r+=3){const s=t[r],a=r+1<t.length,c=a?t[r+1]:0,o=r+2<t.length,l=o?t[r+2]:0,u=s>>2,d=(s&3)<<4|c>>4;let g=(c&15)<<2|l>>6,h=l&63;o||(h=64,a||(g=64)),i.push(n[u],n[d],n[g],n[h])}return i.join("")},encodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(t):this.encodeByteArray(Ri(t),e)},decodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(t):qr(this.decodeStringToByteArray(t,e))},decodeStringToByteArray(t,e){this.init_();const n=e?this.charToByteMapWebSafe_:this.charToByteMap_,i=[];for(let r=0;r<t.length;){const s=n[t.charAt(r++)],c=r<t.length?n[t.charAt(r)]:0;++r;const l=r<t.length?n[t.charAt(r)]:64;++r;const d=r<t.length?n[t.charAt(r)]:64;if(++r,s==null||c==null||l==null||d==null)throw new Vr;const g=s<<2|c>>4;if(i.push(g),l!==64){const h=c<<4&240|l>>2;if(i.push(h),d!==64){const y=l<<6&192|d;i.push(y)}}}return i},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let t=0;t<this.ENCODED_VALS.length;t++)this.byteToCharMap_[t]=this.ENCODED_VALS.charAt(t),this.charToByteMap_[this.byteToCharMap_[t]]=t,this.byteToCharMapWebSafe_[t]=this.ENCODED_VALS_WEBSAFE.charAt(t),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[t]]=t,t>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(t)]=t,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(t)]=t)}}};class Vr extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const Wr=function(t){const e=Ri(t);return Di.encodeByteArray(e,!0)},$i=function(t){return Wr(t).replace(/\./g,"")},Mi=function(t){try{return Di.decodeString(t,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};function jr(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}const Gr=()=>jr().__FIREBASE_DEFAULTS__,Kr=()=>{if(typeof process>"u"||typeof In>"u")return;const t=In.__FIREBASE_DEFAULTS__;if(t)return JSON.parse(t)},Jr=()=>{if(typeof document>"u")return;let t;try{t=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=t&&Mi(t[1]);return e&&JSON.parse(e)},Yr=()=>{try{return zr()||Gr()||Kr()||Jr()}catch(t){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${t}`);return}},Qr=t=>Yr()?.[`_${t}`];function W(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function Xr(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(W())}function Zr(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function es(){const t=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof t=="object"&&t.id!==void 0}function ts(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function ns(){try{return typeof indexedDB=="object"}catch{return!1}}function is(){return new Promise((t,e)=>{try{let n=!0;const i="validate-browser-context-for-indexeddb-analytics-module",r=self.indexedDB.open(i);r.onsuccess=()=>{r.result.close(),n||self.indexedDB.deleteDatabase(i),t(!0)},r.onupgradeneeded=()=>{n=!1},r.onerror=()=>{e(r.error?.message||"")}}catch(n){e(n)}})}const rs="FirebaseError";class de extends Error{constructor(e,n,i){super(n),this.code=e,this.customData=i,this.name=rs,Object.setPrototypeOf(this,de.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,Fe.prototype.create)}}class Fe{constructor(e,n,i){this.service=e,this.serviceName=n,this.errors=i}create(e,...n){const i=n[0]||{},r=`${this.service}/${e}`,s=this.errors[e],a=s?ss(s,i):"Error",c=`${this.serviceName}: ${a} (${r}).`;return new de(r,c,i)}}function ss(t,e){try{let n=0,i="";for(;n<t.length;){const r=t.indexOf("{$",n);if(r===-1){i+=t.substring(n);break}const s=t.indexOf("}",r+2);if(s===-1){i+=t.substring(n);break}const a=t.substring(r+2,s),c=e[a];i+=t.substring(n,r)+(c!=null?String(c):`<${a}?>`),n=s+1}return i}catch{return t}}function Fi(t){const e=[];for(const[n,i]of Object.entries(t))Array.isArray(i)?i.forEach(r=>{e.push(encodeURIComponent(n)+"="+encodeURIComponent(r))}):e.push(encodeURIComponent(n)+"="+encodeURIComponent(i));return e.length?"&"+e.join("&"):""}function as(t,e){const n=new os(t,e);return n.subscribe.bind(n)}class os{constructor(e,n){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=n,this.task.then(()=>{e(this)}).catch(i=>{this.error(i)})}next(e){this.forEachObserver(n=>{n.next(e)})}error(e){this.forEachObserver(n=>{n.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,n,i){let r;if(e===void 0&&n===void 0&&i===void 0)throw new Error("Missing Observer.");cs(e,["next","error","complete"])?r=e:r={next:e,error:n,complete:i},r.next===void 0&&(r.next=pt),r.error===void 0&&(r.error=pt),r.complete===void 0&&(r.complete=pt);const s=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?r.error(this.finalError):r.complete()}catch{}}),this.observers.push(r),s}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let n=0;n<this.observers.length;n++)this.sendOne(n,e)}sendOne(e,n){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{n(this.observers[e])}catch(i){typeof console<"u"&&console.error&&console.error(i)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function cs(t,e){if(typeof t!="object"||t===null)return!1;for(const n of e)if(n in t&&typeof t[n]=="function")return!0;return!1}function pt(){}function ot(t){return t&&t._delegate?t._delegate:t}function Ui(t){try{return(t.startsWith("http://")||t.startsWith("https://")?new URL(t).hostname:t).endsWith(".cloudworkstations.dev")}catch{return!1}}class Be{constructor(e,n,i){this.name=e,this.instanceFactory=n,this.type=i,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}var D;(function(t){t[t.DEBUG=0]="DEBUG",t[t.VERBOSE=1]="VERBOSE",t[t.INFO=2]="INFO",t[t.WARN=3]="WARN",t[t.ERROR=4]="ERROR",t[t.SILENT=5]="SILENT"})(D||(D={}));const ls={debug:D.DEBUG,verbose:D.VERBOSE,info:D.INFO,warn:D.WARN,error:D.ERROR,silent:D.SILENT},ds=D.INFO,us={[D.DEBUG]:"log",[D.VERBOSE]:"log",[D.INFO]:"info",[D.WARN]:"warn",[D.ERROR]:"error"},fs=(t,e,...n)=>{if(e<t.logLevel)return;const i=new Date().toISOString(),r=us[e];if(r)console[r](`[${i}]  ${t.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class Oi{constructor(e){this.name=e,this._logLevel=ds,this._logHandler=fs,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in D))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?ls[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,D.DEBUG,...e),this._logHandler(this,D.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,D.VERBOSE,...e),this._logHandler(this,D.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,D.INFO,...e),this._logHandler(this,D.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,D.WARN,...e),this._logHandler(this,D.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,D.ERROR,...e),this._logHandler(this,D.ERROR,...e)}}const gs=(t,e)=>e.some(n=>t instanceof n);let Ln,Nn;function ps(){return Ln||(Ln=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function hs(){return Nn||(Nn=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const Hi=new WeakMap,Gt=new WeakMap,zi=new WeakMap,ht=new WeakMap,on=new WeakMap;function ms(t){const e=new Promise((n,i)=>{const r=()=>{t.removeEventListener("success",s),t.removeEventListener("error",a)},s=()=>{n(ie(t.result)),r()},a=()=>{i(t.error),r()};t.addEventListener("success",s),t.addEventListener("error",a)});return e.then(n=>{n instanceof IDBCursor&&Hi.set(n,t)}).catch(()=>{}),on.set(e,t),e}function ys(t){if(Gt.has(t))return;const e=new Promise((n,i)=>{const r=()=>{t.removeEventListener("complete",s),t.removeEventListener("error",a),t.removeEventListener("abort",a)},s=()=>{n(),r()},a=()=>{i(t.error||new DOMException("AbortError","AbortError")),r()};t.addEventListener("complete",s),t.addEventListener("error",a),t.addEventListener("abort",a)});Gt.set(t,e)}let Kt={get(t,e,n){if(t instanceof IDBTransaction){if(e==="done")return Gt.get(t);if(e==="objectStoreNames")return t.objectStoreNames||zi.get(t);if(e==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return ie(t[e])},set(t,e,n){return t[e]=n,!0},has(t,e){return t instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in t}};function bs(t){Kt=t(Kt)}function vs(t){return t===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...n){const i=t.call(mt(this),e,...n);return zi.set(i,e.sort?e.sort():[e]),ie(i)}:hs().includes(t)?function(...e){return t.apply(mt(this),e),ie(Hi.get(this))}:function(...e){return ie(t.apply(mt(this),e))}}function ws(t){return typeof t=="function"?vs(t):(t instanceof IDBTransaction&&ys(t),gs(t,ps())?new Proxy(t,Kt):t)}function ie(t){if(t instanceof IDBRequest)return ms(t);if(ht.has(t))return ht.get(t);const e=ws(t);return e!==t&&(ht.set(t,e),on.set(e,t)),e}const mt=t=>on.get(t);function Es(t,e,{blocked:n,upgrade:i,blocking:r,terminated:s}={}){const a=indexedDB.open(t,e),c=ie(a);return i&&a.addEventListener("upgradeneeded",o=>{i(ie(a.result),o.oldVersion,o.newVersion,ie(a.transaction),o)}),n&&a.addEventListener("blocked",o=>n(o.oldVersion,o.newVersion,o)),c.then(o=>{s&&o.addEventListener("close",()=>s()),r&&o.addEventListener("versionchange",l=>r(l.oldVersion,l.newVersion,l))}).catch(()=>{}),c}const _s=["get","getKey","getAll","getAllKeys","count"],ks=["put","add","delete","clear"],yt=new Map;function Pn(t,e){if(!(t instanceof IDBDatabase&&!(e in t)&&typeof e=="string"))return;if(yt.get(e))return yt.get(e);const n=e.replace(/FromIndex$/,""),i=e!==n,r=ks.includes(n);if(!(n in(i?IDBIndex:IDBObjectStore).prototype)||!(r||_s.includes(n)))return;const s=async function(a,...c){const o=this.transaction(a,r?"readwrite":"readonly");let l=o.store;return i&&(l=l.index(c.shift())),(await Promise.all([l[n](...c),r&&o.done]))[0]};return yt.set(e,s),s}bs(t=>({...t,get:(e,n,i)=>Pn(e,n)||t.get(e,n,i),has:(e,n)=>!!Pn(e,n)||t.has(e,n)}));class As{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(Cs(n)){const i=n.getImmediate();return`${i.library}/${i.version}`}else return null}).filter(n=>n).join(" ")}}function Cs(t){return t.getComponent()?.type==="VERSION"}const Jt="@firebase/app",xn="0.16.7";const X=new Oi("@firebase/app"),Ts="@firebase/app-compat",Ss="@firebase/analytics-compat",Is="@firebase/analytics",Ls="@firebase/app-check-compat",Ns="@firebase/app-check",Ps="@firebase/auth",xs="@firebase/auth-compat",Bs="@firebase/crashlytics",Rs="@firebase/database",Ds="@firebase/data-connect",$s="@firebase/database-compat",Ms="@firebase/functions",Fs="@firebase/functions-compat",Us="@firebase/installations",Os="@firebase/installations-compat",Hs="@firebase/messaging",zs="@firebase/messaging-compat",qs="@firebase/performance",Vs="@firebase/performance-compat",Ws="@firebase/remote-config",js="@firebase/remote-config-compat",Gs="@firebase/storage",Ks="@firebase/storage-compat",Js="@firebase/firestore",Ys="@firebase/ai",Qs="@firebase/firestore-compat",Xs="firebase",Zs="13.4.0",ea={[Jt]:"fire-core",[Ts]:"fire-core-compat",[Is]:"fire-analytics",[Ss]:"fire-analytics-compat",[Ns]:"fire-app-check",[Ls]:"fire-app-check-compat",[Ps]:"fire-auth",[xs]:"fire-auth-compat",[Bs]:"fire-cls",[Rs]:"fire-rtdb",[Ds]:"fire-data-connect",[$s]:"fire-rtdb-compat",[Ms]:"fire-fn",[Fs]:"fire-fn-compat",[Us]:"fire-iid",[Os]:"fire-iid-compat",[Hs]:"fire-fcm",[zs]:"fire-fcm-compat",[qs]:"fire-perf",[Vs]:"fire-perf-compat",[Ws]:"fire-rc",[js]:"fire-rc-compat",[Gs]:"fire-gcs",[Ks]:"fire-gcs-compat",[Js]:"fire-fst",[Qs]:"fire-fst-compat",[Ys]:"fire-vertex","fire-js":"fire-js",[Xs]:"fire-js-all"};const ta=new Map,na=new Map,Bn=new Map;function Rn(t,e){try{t.container.addComponent(e)}catch(n){X.debug(`Component ${e.name} failed to register with FirebaseApp ${t.name}`,n)}}function Re(t){const e=t.name;if(Bn.has(e))return X.debug(`There were multiple attempts to register component ${e}.`),!1;Bn.set(e,t);for(const n of ta.values())Rn(n,t);for(const n of na.values())Rn(n,t);return!0}function he(t){return t==null?!1:t.settings!==void 0}const ia={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},cn=new Fe("app","Firebase",ia);const ln=Zs;function me(t,e,n){let i=ea[t]??t;n&&(i+=`-${n}`);const r=i.match(/\s|\//),s=e.match(/\s|\//);if(r||s){const a=[`Unable to register library "${i}" with version "${e}":`];r&&a.push(`library name "${i}" contains illegal characters (whitespace or "/")`),r&&s&&a.push("and"),s&&a.push(`version name "${e}" contains illegal characters (whitespace or "/")`),X.warn(a.join(" "));return}Re(new Be(`${i}-version`,()=>({library:i,version:e}),"VERSION"))}const ra="firebase-heartbeat-database",sa=1,De="firebase-heartbeat-store";let bt=null;function qi(){return bt||(bt=Es(ra,sa,{upgrade:(t,e)=>{switch(e){case 0:try{t.createObjectStore(De)}catch(n){console.warn(n)}}}}).catch(t=>{throw cn.create("idb-open",{originalErrorMessage:t.message})})),bt}async function aa(t){try{const n=(await qi()).transaction(De),i=await n.objectStore(De).get(Vi(t));return await n.done,i}catch(e){if(e instanceof de)X.warn(e.message);else{const n=cn.create("idb-get",{originalErrorMessage:e?.message});X.warn(n.message)}}}async function Dn(t,e){try{const i=(await qi()).transaction(De,"readwrite");await i.objectStore(De).put(e,Vi(t)),await i.done}catch(n){if(n instanceof de)X.warn(n.message);else{const i=cn.create("idb-set",{originalErrorMessage:n?.message});X.warn(i.message)}}}function Vi(t){return`${t.name}!${t.options.appId}`}const oa=1024,ca=30;class la{constructor(e){this.container=e,this._heartbeatsCache=null;const n=this.container.getProvider("app").getImmediate();this._storage=new ua(n),this._heartbeatsCachePromise=this._storage.read().then(i=>(this._heartbeatsCache=i,i))}async triggerHeartbeat(){try{const n=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),i=$n();if(this._heartbeatsCache?.heartbeats==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null)||this._heartbeatsCache.lastSentHeartbeatDate===i||this._heartbeatsCache.heartbeats.some(r=>r.date===i))return;if(this._heartbeatsCache.heartbeats.push({date:i,agent:n}),this._heartbeatsCache.heartbeats.length>ca){const r=fa(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(r,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(e){X.warn(e)}}async getHeartbeatsHeader(){try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null||this._heartbeatsCache.heartbeats.length===0)return"";const e=$n(),{heartbeatsToSend:n,unsentEntries:i}=da(this._heartbeatsCache.heartbeats),r=$i(JSON.stringify({version:2,heartbeats:n}));return this._heartbeatsCache.lastSentHeartbeatDate=e,i.length>0?(this._heartbeatsCache.heartbeats=i,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),r}catch(e){return X.warn(e),""}}}function $n(){return new Date().toISOString().substring(0,10)}function da(t,e=oa){const n=[];let i=t.slice();for(const r of t){const s=n.find(a=>a.agent===r.agent);if(s){if(s.dates.push(r.date),Mn(n)>e){s.dates.pop();break}}else if(n.push({agent:r.agent,dates:[r.date]}),Mn(n)>e){n.pop();break}i=i.slice(1)}return{heartbeatsToSend:n,unsentEntries:i}}class ua{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return ns()?is().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const n=await aa(this.app);return n?.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){if(await this._canUseIndexedDBPromise){const i=await this.read();return Dn(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??i.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){if(await this._canUseIndexedDBPromise){const i=await this.read();return Dn(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??i.lastSentHeartbeatDate,heartbeats:[...i.heartbeats,...e.heartbeats]})}else return}}function Mn(t){return $i(JSON.stringify({version:2,heartbeats:t})).length}function fa(t){if(t.length===0)return-1;let e=0,n=t[0].date;for(let i=1;i<t.length;i++)t[i].date<n&&(n=t[i].date,e=i);return e}function ga(t){Re(new Be("platform-logger",e=>new As(e),"PRIVATE")),Re(new Be("heartbeat",e=>new la(e),"PRIVATE")),me(Jt,xn,t),me(Jt,xn,"esm2020"),me("fire-js","")}ga("");var pa="firebase",ha="12.19.0";me(pa,ha,"app");function Wi(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const ma=Wi,ji=new Fe("auth","Firebase",Wi());const Ye=new Oi("@firebase/auth");function vt(t,...e){Ye.logLevel<=D.WARN&&Ye.warn(`Auth (${ln}): ${t}`,...e)}function Ve(t,...e){Ye.logLevel<=D.ERROR&&Ye.error(`Auth (${ln}): ${t}`,...e)}function Fn(t,...e){throw un(t,...e)}function Gi(t,...e){return un(t,...e)}function dn(t,e,n){const i={...ma(),[e]:n};return new Fe("auth","Firebase",i).create(e,{appName:t.name})}function We(t){return dn(t,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function un(t,...e){if(typeof t!="string"){const n=e[0],i=[...e.slice(1)];return i[0]&&(i[0].appName=t.name),t._errorFactory.create(n,...i)}return ji.create(t,...e)}function R(t,e,...n){if(!t)throw un(e,...n)}function Se(t){const e="INTERNAL ASSERTION FAILED: "+t;throw Ve(e),new Error(e)}function Qe(t,e){t||Se(e)}function ya(){return Un()==="http:"||Un()==="https:"}function Un(){return typeof self<"u"&&self.location?.protocol||null}function ba(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(ya()||es()||"connection"in navigator)?navigator.onLine:!0}function va(){if(typeof navigator>"u")return null;const t=navigator;return t.languages&&t.languages[0]||t.language||null}class Ue{constructor(e,n){this.shortDelay=e,this.longDelay=n,Qe(n>e,"Short delay should be less than long delay!"),this.isMobile=Xr()||ts()}get(){return ba()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}function wa(t,e){Qe(t.emulator,"Emulator should always be set here");const{url:n}=t.emulator;return e?`${n}${e.startsWith("/")?e.slice(1):e}`:n}class Ki{static initialize(e,n,i){this.fetchImpl=e,n&&(this.headersImpl=n),i&&(this.responseImpl=i)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;Se("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;Se("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;Se("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}const Ea={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};const _a=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],ka=new Ue(3e4,6e4);function Ji(t,e){return t.tenantId&&!e.tenantId?{...e,tenantId:t.tenantId}:e}async function ct(t,e,n,i,r={}){return Yi(t,r,async()=>{let s={},a={};i&&(e==="GET"?a=i:s={body:JSON.stringify(i)});const c=Fi({...a,key:t.config.apiKey}).slice(1),o=await t._getAdditionalHeaders();o["Content-Type"]="application/json",t.languageCode&&(o["X-Firebase-Locale"]=t.languageCode);const l={method:e,headers:o,...s};return Zr()||(l.referrerPolicy="strict-origin-when-cross-origin"),t.emulatorConfig&&Ui(t.emulatorConfig.host)&&(l.credentials="include"),Ki.fetch()(await Qi(t,t.config.apiHost,n,c),l)})}async function Yi(t,e,n){t._canInitEmulator=!1;const i={...Ea,...e};try{const r=new Aa(t),s=await Promise.race([n(),r.promise]);r.clearNetworkTimeout();const a=await s.json();if("needConfirmation"in a)throw He(t,"account-exists-with-different-credential",a);if(s.ok&&!("errorMessage"in a))return a;{const c=s.ok?a.errorMessage:a.error.message,[o,l]=c.split(" : ");if(o==="FEDERATED_USER_ID_ALREADY_LINKED")throw He(t,"credential-already-in-use",a);if(o==="EMAIL_EXISTS")throw He(t,"email-already-in-use",a);if(o==="USER_DISABLED")throw He(t,"user-disabled",a);const u=i[o]||o.toLowerCase().replace(/[_\s]+/g,"-");if(l)throw dn(t,u,l);Fn(t,u)}}catch(r){if(r instanceof de)throw r;Fn(t,"network-request-failed",{message:String(r)})}}async function Qi(t,e,n,i){const r=`${e}${n}?${i}`,s=t,a=s.config.emulator?wa(t.config,r):`${t.config.apiScheme}://${r}`;return _a.includes(n)&&(await s._persistenceManagerAvailable,s._getPersistenceType()==="COOKIE")?s._getPersistence()._getFinalTarget(a).toString():a}class Aa{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((n,i)=>{this.timer=setTimeout(()=>i(Gi(this.auth,"network-request-failed")),ka.get())})}}function He(t,e,n){const i={appName:t.name};n.email&&(i.email=n.email),n.phoneNumber&&(i.phoneNumber=n.phoneNumber);const r=Gi(t,e,i);return r.customData._tokenResponse=n,r}async function Ca(t,e){return ct(t,"POST","/v1/accounts:delete",e)}async function Xe(t,e){return ct(t,"POST","/v1/accounts:lookup",e)}function Ie(t){if(t)try{const e=new Date(Number(t));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}async function Ta(t,e=!1){const n=ot(t),i=await n.getIdToken(e),r=Xi(i);R(r&&r.exp&&r.auth_time&&r.iat,n.auth,"internal-error");const s=typeof r.firebase=="object"?r.firebase:void 0,a=s?.sign_in_provider;return{claims:r,token:i,authTime:Ie(wt(r.auth_time)),issuedAtTime:Ie(wt(r.iat)),expirationTime:Ie(wt(r.exp)),signInProvider:a||null,signInSecondFactor:s?.sign_in_second_factor||null}}function wt(t){return Number(t)*1e3}function Xi(t){const[e,n,i]=t.split(".");if(e===void 0||n===void 0||i===void 0)return Ve("JWT malformed, contained fewer than 3 sections"),null;try{const r=Mi(n);return r?JSON.parse(r):(Ve("Failed to decode base64 JWT payload"),null)}catch(r){return Ve("Caught error parsing JWT payload as JSON",r?.toString()),null}}function On(t){const e=Xi(t);return R(e,"internal-error"),R(typeof e.exp<"u","internal-error"),R(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}async function Yt(t,e,n=!1){if(n)return e;try{return await e}catch(i){throw i instanceof de&&Sa(i)&&t.auth.currentUser===t&&await t.auth.signOut(),i}}function Sa({code:t}){return t==="auth/user-disabled"||t==="auth/user-token-expired"}class Ia{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){if(e){const n=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),n}else{this.errorBackoff=3e4;const i=(this.user.stsTokenManager.expirationTime??0)-Date.now()-3e5;return Math.max(0,i)}}schedule(e=!1){if(!this.isRunning)return;const n=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},n)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){e?.code==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}}class Qt{constructor(e,n){this.createdAt=e,this.lastLoginAt=n,this._initializeTime()}_initializeTime(){this.lastSignInTime=Ie(this.lastLoginAt),this.creationTime=Ie(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}async function Ze(t){const e=t.auth,n=await t.getIdToken(),i=await Yt(t,Xe(e,{idToken:n}));R(i?.users.length,e,"internal-error");const r=i.users[0];t._notifyReloadListener(r);const s=r.providerUserInfo?.length?Zi(r.providerUserInfo):[],a=Na(t.providerData,s),c=t.isAnonymous,o=!(t.email&&r.passwordHash)&&!a?.length,l=c?o:!1,u={uid:r.localId,displayName:r.displayName||null,photoURL:r.photoUrl||null,email:r.email||null,emailVerified:r.emailVerified||!1,phoneNumber:r.phoneNumber||null,tenantId:r.tenantId||null,providerData:a,metadata:new Qt(r.createdAt,r.lastLoginAt),isAnonymous:l};Object.assign(t,u)}async function La(t){const e=ot(t);await Ze(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function Na(t,e){return[...t.filter(i=>!e.some(r=>r.providerId===i.providerId)),...e]}function Zi(t){return t.map(({providerId:e,...n})=>({providerId:e,uid:n.rawId||"",displayName:n.displayName||null,email:n.email||null,phoneNumber:n.phoneNumber||null,photoURL:n.photoUrl||null}))}async function Pa(t,e){const n=await Yi(t,{},async()=>{const i=Fi({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:r,apiKey:s}=t.config,a=await Qi(t,r,"/v1/token",`key=${s}`),c=await t._getAdditionalHeaders();c["Content-Type"]="application/x-www-form-urlencoded";const o={method:"POST",headers:c,body:i};return t.emulatorConfig&&Ui(t.emulatorConfig.host)&&(o.credentials="include"),Ki.fetch()(a,o)});return{accessToken:n.access_token,expiresIn:n.expires_in,refreshToken:n.refresh_token}}async function xa(t,e){return ct(t,"POST","/v2/accounts:revokeToken",Ji(t,e))}class ye{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e4}updateFromServerResponse(e){R(e.idToken,"internal-error"),R(typeof e.idToken<"u","internal-error"),R(typeof e.refreshToken<"u","internal-error");const n="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):On(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,n)}updateFromIdToken(e){R(e.length!==0,"internal-error");const n=On(e);this.updateTokensAndExpiration(e,null,n)}async getToken(e,n=!1){return!n&&this.accessToken&&!this.isExpired?this.accessToken:(R(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,n){const{accessToken:i,refreshToken:r,expiresIn:s}=await Pa(e,n);this.updateTokensAndExpiration(i,r,Number(s))}updateTokensAndExpiration(e,n,i){this.refreshToken=n||null,this.accessToken=e||null,this.expirationTime=Date.now()+i*1e3}static fromJSON(e,n){const{refreshToken:i,accessToken:r,expirationTime:s}=n,a=new ye;return i&&(R(typeof i=="string","internal-error",{appName:e}),a.refreshToken=i),r&&(R(typeof r=="string","internal-error",{appName:e}),a.accessToken=r),s&&(R(typeof s=="number","internal-error",{appName:e}),a.expirationTime=s),a}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new ye,this.toJSON())}_performRefresh(){return Se("not implemented")}}function Z(t,e){R(typeof t=="string"||typeof t>"u","internal-error",{appName:e})}class V{constructor({uid:e,auth:n,stsTokenManager:i,...r}){this.providerId="firebase",this.proactiveRefresh=new Ia(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=e,this.auth=n,this.stsTokenManager=i,this.accessToken=i.accessToken,this.displayName=r.displayName||null,this.email=r.email||null,this.emailVerified=r.emailVerified||!1,this.phoneNumber=r.phoneNumber||null,this.photoURL=r.photoURL||null,this.isAnonymous=r.isAnonymous||!1,this.tenantId=r.tenantId||null,this.providerData=r.providerData?[...r.providerData]:[],this.metadata=new Qt(r.createdAt||void 0,r.lastLoginAt||void 0)}async getIdToken(e){const n=await Yt(this,this.stsTokenManager.getToken(this.auth,e));return R(n,this.auth,"internal-error"),this.accessToken!==n&&(this.accessToken=n,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),n}getIdTokenResult(e){return Ta(this,e)}reload(){return La(this)}_assign(e){this!==e&&(R(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(n=>({...n})),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){const n=new V({...this,auth:e,stsTokenManager:this.stsTokenManager._clone()});return n.metadata._copy(this.metadata),n}_onReload(e){R(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,n=!1){let i=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),i=!0),n&&await Ze(this),await this.auth._persistUserIfCurrent(this),i&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(he(this.auth.app))return Promise.reject(We(this.auth));const e=await this.getIdToken();return await Yt(this,Ca(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return{uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>({...e})),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId,...this.metadata.toJSON(),apiKey:this.auth.config.apiKey,appName:this.auth.name}}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,n){const i=n.displayName??void 0,r=n.email??void 0,s=n.phoneNumber??void 0,a=n.photoURL??void 0,c=n.tenantId??void 0,o=n._redirectEventId??void 0,l=n.createdAt??void 0,u=n.lastLoginAt??void 0,{uid:d,emailVerified:g,isAnonymous:h,providerData:y,stsTokenManager:_}=n;R(d&&_,e,"internal-error");const x=ye.fromJSON(this.name,_);R(typeof d=="string",e,"internal-error"),Z(i,e.name),Z(r,e.name),R(typeof g=="boolean",e,"internal-error"),R(typeof h=="boolean",e,"internal-error"),Z(s,e.name),Z(a,e.name),Z(c,e.name),Z(o,e.name),Z(l,e.name),Z(u,e.name);const b=new V({uid:d,auth:e,email:r,emailVerified:g,displayName:i,isAnonymous:h,photoURL:a,phoneNumber:s,tenantId:c,stsTokenManager:x,createdAt:l,lastLoginAt:u});return y&&Array.isArray(y)&&(b.providerData=y.map(E=>({...E}))),o&&(b._redirectEventId=o),b}static async _fromIdTokenResponse(e,n,i=!1){const r=new ye;r.updateFromServerResponse(n);const s=new V({uid:n.localId,auth:e,stsTokenManager:r,isAnonymous:i});return await Ze(s),s}static async _fromGetAccountInfoResponse(e,n,i){const r=n.users[0];R(r.localId!==void 0,"internal-error");const s=r.providerUserInfo!==void 0?Zi(r.providerUserInfo):[],a=!(r.email&&r.passwordHash)&&!s?.length,c=new ye;c.updateFromIdToken(i);const o=new V({uid:r.localId,auth:e,stsTokenManager:c,isAnonymous:a}),l={uid:r.localId,displayName:r.displayName||null,photoURL:r.photoUrl||null,email:r.email||null,emailVerified:r.emailVerified||!1,phoneNumber:r.phoneNumber||null,tenantId:r.tenantId||null,providerData:s,metadata:new Qt(r.createdAt,r.lastLoginAt),isAnonymous:!(r.email&&r.passwordHash)&&!s?.length};return Object.assign(o,l),o}}const Hn=new Map;function oe(t){Qe(t instanceof Function,"Expected a class definition");let e=Hn.get(t);return e?(Qe(e instanceof t,"Instance stored in cache mismatched with class"),e):(e=new t,Hn.set(t,e),e)}class er{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,n){this.storage[e]=n}async _get(e){const n=this.storage[e];return n===void 0?null:n}async _remove(e){delete this.storage[e]}_addListener(e,n){}_removeListener(e,n){}}er.type="NONE";const zn=er;function Et(t,e,n){return`firebase:${t}:${e}:${n}`}class ce{constructor(e,n,i){this.persistence=e,this.auth=n,this.userKey=i;const{config:r,name:s}=this.auth;this.fullUserKey=Et(this.userKey,r.apiKey,s),this.fullPersistenceKey=Et("persistence",r.apiKey,s),this.boundEventHandler=n._onStorageEvent.bind(n);try{this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}catch{}}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){const e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){const n=await Xe(this.auth,{idToken:e}).catch(()=>{});return n?V._fromGetAccountInfoResponse(this.auth,n,e):null}return V._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;const n=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,n)return this.setCurrentUser(n)}delete(){try{this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}catch{}}static async create(e,n,i="authUser"){if(!n.length)return new ce(oe(zn),e,i);const r=(await Promise.all(n.map(async l=>{try{if(await l._isAvailable())return l}catch{return}}))).filter(l=>l);let s=r[0]||oe(zn);const a=Et(i,e.config.apiKey,e.name);let c=null;for(const l of n)try{const u=await l._get(a);if(u){let d;if(typeof u=="string"){const g=await Xe(e,{idToken:u}).catch(()=>{});if(!g)break;d=await V._fromGetAccountInfoResponse(e,g,u)}else d=V._fromJSON(e,u);l!==s&&(c=d),s=l;break}}catch{}const o=r.filter(l=>l._shouldAllowMigration);return!s._shouldAllowMigration||!o.length?new ce(s,e,i):(s=o[0],c&&await s._set(a,c.toJSON()),await Promise.all(n.map(async l=>{if(l!==s)try{await l._remove(a)}catch{}})),new ce(s,e,i))}}function qn(t){const e=t.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if($a(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(Ba(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(Fa(e))return"Blackberry";if(Ua(e))return"Webos";if(Ra(e))return"Safari";if((e.includes("chrome/")||Da(e))&&!e.includes("edge/"))return"Chrome";if(Ma(e))return"Android";{const n=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,i=t.match(n);if(i?.length===2)return i[1]}return"Other"}function Ba(t=W()){return/firefox\//i.test(t)}function Ra(t=W()){const e=t.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function Da(t=W()){return/crios\//i.test(t)}function $a(t=W()){return/iemobile/i.test(t)}function Ma(t=W()){return/android/i.test(t)}function Fa(t=W()){return/blackberry/i.test(t)}function Ua(t=W()){return/webos/i.test(t)}function tr(t,e=[]){let n;switch(t){case"Browser":n=qn(W());break;case"Worker":n=`${qn(W())}-${t}`;break;default:n=t}const i=e.length?e.join(","):"FirebaseCore-web";return`${n}/JsCore/${ln}/${i}`}class Oa{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,n){const i=s=>new Promise((a,c)=>{try{const o=e(s);a(o)}catch(o){c(o)}});i.onAbort=n,this.queue.push(i);const r=this.queue.length-1;return()=>{this.queue[r]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;const n=[];try{for(const i of this.queue)await i(e),i.onAbort&&n.push(i.onAbort)}catch(i){n.reverse();for(const r of n)try{r()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:i?.message})}}}async function Ha(t,e={}){return ct(t,"GET","/v2/passwordPolicy",Ji(t,e))}const za=6;class qa{constructor(e){const n=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=n.minPasswordLength??za,n.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=n.maxPasswordLength),n.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=n.containsLowercaseCharacter),n.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=n.containsUppercaseCharacter),n.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=n.containsNumericCharacter),n.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=n.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=e.allowedNonAlphanumericCharacters?.join("")??"",this.forceUpgradeOnSignin=e.forceUpgradeOnSignin??!1,this.schemaVersion=e.schemaVersion}validatePassword(e){const n={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,n),this.validatePasswordCharacterOptions(e,n),n.isValid&&(n.isValid=n.meetsMinPasswordLength??!0),n.isValid&&(n.isValid=n.meetsMaxPasswordLength??!0),n.isValid&&(n.isValid=n.containsLowercaseLetter??!0),n.isValid&&(n.isValid=n.containsUppercaseLetter??!0),n.isValid&&(n.isValid=n.containsNumericCharacter??!0),n.isValid&&(n.isValid=n.containsNonAlphanumericCharacter??!0),n}validatePasswordLengthOptions(e,n){const i=this.customStrengthOptions.minPasswordLength,r=this.customStrengthOptions.maxPasswordLength;i&&(n.meetsMinPasswordLength=e.length>=i),r&&(n.meetsMaxPasswordLength=e.length<=r)}validatePasswordCharacterOptions(e,n){this.updatePasswordCharacterOptionsStatuses(n,!1,!1,!1,!1);let i;for(let r=0;r<e.length;r++)i=e.charAt(r),this.updatePasswordCharacterOptionsStatuses(n,i>="a"&&i<="z",i>="A"&&i<="Z",i>="0"&&i<="9",this.allowedNonAlphanumericCharacters.includes(i))}updatePasswordCharacterOptionsStatuses(e,n,i,r,s){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=n)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=i)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=r)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=s))}}class Va{constructor(e,n,i,r){this.app=e,this.heartbeatServiceProvider=n,this.appCheckServiceProvider=i,this.config=r,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new Vn(this),this.idTokenSubscription=new Vn(this),this.beforeStateQueue=new Oa(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=ji,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=r.sdkClientVersion,this._persistenceManagerAvailable=new Promise(s=>this._resolvePersistenceManagerAvailable=s)}_initializeWithPersistence(e,n){return n&&(this._popupRedirectResolver=oe(n)),this._initializationPromise=this.queue(async()=>{if(!this._deleted){try{this.persistenceManager=await ce.create(this,e)}catch(i){vt(`Failed to initialize persistence: ${i}`),this.persistenceManager=await ce.create(this,[])}finally{this._resolvePersistenceManagerAvailable?.()}if(!this._deleted){if(this._popupRedirectResolver?._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}try{await this.initializeCurrentUser(n)}catch(i){vt(`Failed to initialize current user: ${i}`),await this.directlySetCurrentUser(null).catch(()=>{})}this.lastNotifiedUid=this.currentUser?.uid||null,!this._deleted&&(this._isInitialized=!0)}}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{const n=await Xe(this,{idToken:e}),i=await V._fromGetAccountInfoResponse(this,n,e);await this.directlySetCurrentUser(i)}catch(n){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",n),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){if(he(this.app)){const s=this.app.settings.authIdToken;return s?new Promise(a=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(s).then(a,a))}):this.directlySetCurrentUser(null)}const n=await this.assertedPersistence.getCurrentUser();let i=n,r=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const s=this.redirectUser?._redirectEventId,a=i?._redirectEventId,c=await this.tryRedirectSignIn(e);(!s||s===a)&&c?.user&&(i=c.user,r=!0)}if(!i)return this.directlySetCurrentUser(null);if(!i._redirectEventId){if(r)try{await this.beforeStateQueue.runMiddleware(i)}catch(s){i=n,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(s))}return i?this.reloadAndSetCurrentUserOrClear(i):this.directlySetCurrentUser(null)}return R(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===i._redirectEventId?this.directlySetCurrentUser(i):this.reloadAndSetCurrentUserOrClear(i)}async tryRedirectSignIn(e){let n=null;try{n=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return n}async reloadAndSetCurrentUserOrClear(e){try{await Ze(e)}catch(n){if(n?.code!=="auth/network-request-failed")return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=va()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(he(this.app))return Promise.reject(We(this));const n=e?ot(e):null;return n&&R(n.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(n&&n._clone(this))}async _updateCurrentUser(e,n=!1){if(!this._deleted)return e&&R(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),n||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return he(this.app)?Promise.reject(We(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return he(this.app)?Promise.reject(We(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(oe(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const n=this._getPasswordPolicyInternal();return n.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):n.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const e=await Ha(this),n=new qa(e);this.tenantId===null?this._projectPasswordPolicy=n:this._tenantPasswordPolicies[this.tenantId]=n}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new Fe("auth","Firebase",e())}onAuthStateChanged(e,n,i){return this.registerStateListener(this.authStateSubscription,e,n,i)}beforeAuthStateChanged(e,n){return this.beforeStateQueue.pushCallback(e,n)}onIdTokenChanged(e,n,i){return this.registerStateListener(this.idTokenSubscription,e,n,i)}authStateReady(){return new Promise((e,n)=>{if(this.currentUser)e();else{const i=this.onAuthStateChanged(()=>{i(),e()},n)}})}async revokeAccessToken(e){if(this.currentUser){const n=await this.currentUser.getIdToken(),i={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:n};this.tenantId!=null&&(i.tenantId=this.tenantId),await xa(this,i)}}toJSON(){return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:this._currentUser?.toJSON()}}async _setRedirectUser(e,n){const i=await this.getOrInitRedirectPersistenceManager(n);return e===null?i.removeCurrentUser():i.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){const n=e&&oe(e)||this._popupRedirectResolver;R(n,this,"argument-error"),this.redirectPersistenceManager=await ce.create(this,[oe(n._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){return this._isInitialized&&await this.queue(async()=>{}),this._currentUser?._redirectEventId===e?this._currentUser:this.redirectUser?._redirectEventId===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const e=this.currentUser?.uid??null;this.lastNotifiedUid!==e&&(this.lastNotifiedUid=e,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,n,i,r){if(this._deleted)return()=>{};const s=typeof n=="function"?n:n.next.bind(n);let a=!1;const c=this._isInitialized?Promise.resolve():this._initializationPromise;if(R(c,this,"internal-error"),c.then(()=>{a||s(this.currentUser)}).catch(o=>{if(!a)if(typeof n!="function"&&n.error)n.error(o);else if(i)i(o);else throw o}),typeof n=="function"){const o=e.addObserver(n,i,r);return()=>{a=!0,o()}}else{const o=e.addObserver(n);return()=>{a=!0,o()}}}async directlySetCurrentUser(e){if(this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,this.persistenceManager)try{e?await this.persistenceManager.setCurrentUser(e):await this.persistenceManager.removeCurrentUser()}catch(n){const i=n?.message||String(n),r=dn(this,"internal-error",`An internal AuthError has occurred: ${i}`);throw r.customData={originalError:n},r}}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return R(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=tr(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){const e={"X-Client-Version":this.clientVersion};this.app.options.appId&&(e["X-Firebase-gmpid"]=this.app.options.appId);const n=await this.heartbeatServiceProvider.getImmediate({optional:!0})?.getHeartbeatsHeader();n&&(e["X-Firebase-Client"]=n);const i=await this._getAppCheckToken();return i&&(e["X-Firebase-AppCheck"]=i),e}async _getAppCheckToken(){if(he(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const e=await this.appCheckServiceProvider.getImmediate({optional:!0})?.getToken();return e?.error&&vt(`Error while retrieving App Check token: ${e.error}`),e?.token}}function Wa(t){return ot(t)}class Vn{constructor(e){this.auth=e,this.observer=null,this.addObserver=as(n=>this.observer=n)}get next(){return R(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}function ja(t,e){const n=e?.persistence||[],i=(Array.isArray(n)?n:[n]).map(oe);e?.errorMap&&t._updateErrorMap(e.errorMap),t._initializeWithPersistence(i,e?.popupRedirectResolver)}new Ue(3e4,6e4);new Ue(2e3,1e4);new Ue(3e4,6e4);new Ue(5e3,15e3);var Wn="@firebase/auth",jn="1.13.6";class Ga{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){return this.assertAuthConfigured(),this.auth.currentUser?.uid||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;const n=this.auth.onIdTokenChanged(i=>{e(i?.stsTokenManager.accessToken||null)});this.internalListeners.set(e,n),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();const n=this.internalListeners.get(e);n&&(this.internalListeners.delete(e),n(),this.updateProactiveRefresh())}assertAuthConfigured(){R(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}}function Ka(t){switch(t){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function Ja(t){Re(new Be("auth",(e,{options:n})=>{const i=e.getProvider("app").getImmediate(),r=e.getProvider("heartbeat"),s=e.getProvider("app-check-internal"),{apiKey:a,authDomain:c}=i.options;R(a&&!a.includes(":"),"invalid-api-key",{appName:i.name});const o={apiKey:a,authDomain:c,clientPlatform:t,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:tr(t)},l=new Va(i,r,s,o);return ja(l,n),l},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,n,i)=>{e.getProvider("auth-internal").initialize()})),Re(new Be("auth-internal",e=>{const n=Wa(e.getProvider("auth").getImmediate());return(i=>new Ga(i))(n)},"PRIVATE").setInstantiationMode("EXPLICIT")),me(Wn,jn,Ka(t)),me(Wn,jn,"esm2020")}const Ya=300;Qr("authIdTokenMaxAge");Ja("Browser");let Xt=null,Qa=null;function Xa(t,e){return Promise.reject(new Error("Firebase Auth is not configured."))}async function Za(t){}function eo(t,e,n){return queueMicrotask(()=>e(null)),()=>{}}const to=Ee("CapacitorNfc",{web:()=>at(()=>import("./web-ZU5tbSy9.js"),[],import.meta.url).then(t=>new t.CapacitorNfcWeb)});var Gn;(function(t){t.Heavy="HEAVY",t.Medium="MEDIUM",t.Light="LIGHT"})(Gn||(Gn={}));var et;(function(t){t.Success="SUCCESS",t.Warning="WARNING",t.Error="ERROR"})(et||(et={}));const no=Ee("Haptics",{web:()=>at(()=>import("./web-BJFEWWH2.js"),[],import.meta.url).then(t=>new t.HapticsWeb)}),ze=["","http://www.","https://www.","http://","https://","tel:","mailto:","ftp://anonymous:anonymous@","ftp://ftp.","ftps://","sftp://","smb://","nfs://","ftp://","dav://","news:","telnet://","imap:","rtsp://","urn:","pop:","sip:","sips:","tftp:","btspp://","btl2cap://","btgoep://","tcpobex://","irdaobex://","file://","urn:epc:id:","urn:epc:tag:","urn:epc:pat:","urn:epc:raw:","urn:nfc:wkt:","urn:nfc:ext:"],Kn=3e4,Q={_deps:{Capacitor:xe,CapacitorNfc:to,Haptics:no},isNative(){return this._deps.Capacitor.isNativePlatform()},async isSupported(){if(this.isNative())try{const{supported:t}=await this._deps.CapacitorNfc.isSupported();return t}catch{return!1}return typeof window<"u"&&"NDEFReader"in window},isIOS(){return this.isNative()?this._deps.Capacitor.getPlatform()==="ios":typeof navigator>"u"||typeof window>"u"?!1:/iPad|iPhone|iPod/.test(navigator.userAgent)&&!window.MSStream},async writeTag(t,e={}){if(this.isNative())return this._writeTagNative(t,e);if(typeof window>"u"||!("NDEFReader"in window))throw new Error("Web NFC is not supported in this browser. Please use Chrome on Android.");try{return await new window.NDEFReader().write({records:[{recordType:"url",data:t}]}),{success:!0,url:t}}catch(n){throw n.name==="NotAllowedError"?new Error("NFC permission was denied. Please allow NFC access."):n.name==="NotReadableError"?new Error("Could not read the NFC tag. Make sure the tag is close enough."):new Error(`Failed to write NFC tag: ${n.message}`)}},async _runNativeNfcSession(t,e,n){const{CapacitorNfc:i}=this._deps;let r=null,s=null,a=!1;const c=async()=>{if(s!==null&&(clearTimeout(s),s=null),r){const o=r;r=null;try{await o.remove()}catch{}}try{await i.stopScanning()}catch{}};return new Promise((o,l)=>{(async()=>{try{if(r=await i.addListener("nfcEvent",async u=>{if(!a){a=!0;try{const d=await n(u);await c(),o(d)}catch(d){await c(),l(d)}}}),a){await c();return}s=setTimeout(async()=>{a||(a=!0,await c(),l(new Error(e)))},Kn),await i.startScanning({alertMessage:t,invalidateAfterFirstRead:!0})}catch(u){a||(a=!0,await c(),l(u))}})()})},async _writeTagNative(t,e={}){const{Capacitor:n,CapacitorNfc:i,Haptics:r}=this._deps;try{return await this._runNativeNfcSession("Hold your NFC tag near the phone to write.","NFC write timed out.",async()=>{try{const s=this._createUrlRecord(t);return await i.write({records:[s]}),e.lock&&await i.makeReadOnly(),n.isNativePlatform()&&await r.notification({type:et.Success}).catch(()=>{}),{success:!0,url:t}}catch(s){throw n.isNativePlatform()&&await r.notification({type:et.Error}).catch(()=>{}),s}})}catch(s){throw new Error(`Native NFC write failed: ${s.message}`)}},_createUrlRecord(t){let e=0,n=t;for(let a=1;a<ze.length;a++)if(t.startsWith(ze[a])){e=a,n=t.substring(ze[a].length);break}const r=new TextEncoder().encode(n),s=[e,...r];return{tnf:1,type:[85],id:[],payload:s}},async readTag(){if(this.isNative())return this._readTagNative();if(typeof window>"u"||!("NDEFReader"in window))throw new Error("Web NFC is not supported in this browser. Please use Chrome on Android.");return new Promise((t,e)=>{const n=new window.NDEFReader,i=new AbortController,r=setTimeout(()=>{i.abort(),e(new Error("NFC scan timed out. Please try again."))},Kn);n.scan({signal:i.signal}).then(()=>{n.addEventListener("reading",({serialNumber:s,message:a})=>{clearTimeout(r),i.abort();let c=null;for(const o of a.records)if(o.recordType==="url"){c=new TextDecoder().decode(o.data);break}t({serialNumber:s,url:c,records:a.records})}),n.addEventListener("readingerror",()=>{clearTimeout(r),i.abort(),e(new Error("Error reading NFC tag. Please try again."))})}).catch(s=>{clearTimeout(r),e(s)})})},async _readTagNative(){try{return await this._runNativeNfcSession("Hold your NFC tag near the phone to read.","NFC read timed out.",async t=>{const e=t?.tag||{};let n=null;if(e.ndefMessage){for(const i of e.ndefMessage)if(i.type?.length===1&&i.type[0]===85){const r=i.payload[0],s=ze[r]||"",a=i.payload.slice(1),c=new TextDecoder;n=s+c.decode(new Uint8Array(a));break}}return{serialNumber:e.id?e.id.map(i=>i.toString(16).padStart(2,"0")).join(":"):null,url:n,records:e.ndefMessage}})}catch(t){throw new Error(`Native NFC read failed: ${t.message}`)}},async getCompatibilityInfo(){const t=await this.isSupported(),e=this.isNative();if(t)return{supported:!0,message:null,platform:e?"native":"web",canWriteOnIOS:e&&this.isIOS()};if(this.isIOS()&&!e)return{supported:!1,platform:"ios-web",canRead:!0,message:"iPhones can read NFC tags natively. To write tags, use Chrome on Android or the native app.",readNote:"Your iPhone reads NDEF tags automatically. To enable writing, run this app as a native iOS application."};const n=(typeof navigator<"u"?navigator.userAgent:"").toLowerCase();return/firefox|safari/.test(n)&&!/chrome/.test(n)?{supported:!1,platform:"unsupported-browser",canRead:!1,message:"Web NFC is only supported in Chrome on Android. Please switch to Chrome."}:/android/.test(n)?{supported:!1,platform:"android-other",canRead:!1,message:"Please make sure you are using Chrome 89+ and NFC is enabled on your device."}:{supported:!1,platform:"desktop",canRead:!1,message:"Web NFC requires Chrome on an Android device. The admin console works on any browser."}},async getCompatibilityMessage(){return(await this.getCompatibilityInfo()).message},async getNativeBiometric(){if(!this.isNative())return null;try{return(await at(()=>import("./index-B_P0Oi7j.js"),[],import.meta.url)).NativeBiometric||null}catch{return null}},async isBiometricAvailable(){if(!this.isNative())return!1;try{const t=await this.getNativeBiometric();return t?!!(await t.isAvailable())?.isAvailable:!1}catch{return!1}},async authenticateWithBiometrics(){if(!this.isNative())return!1;try{const t=await this.getNativeBiometric();return t?(await t.verifyIdentity({reason:"Unlock NFC Tag Manager",title:"Authentication Required",subtitle:"Use FaceID/TouchID to access admin settings",description:"This ensures only you can manage tags."}),!0):!1}catch(t){return console.error("Biometric Auth failed:",t),!1}}},io={es:{saveFailure:"No se guardaron los cambios. Mantén esta pestaña abierta y revisa el espacio y los permisos del navegador.",saveConflict:"Hay otra versión guardada. Copia tus cambios pendientes antes de recargar esta pestaña.",saveUnreadable:"No se pudo leer la copia guardada. Se conservó el original. Revisa el almacenamiento antes de continuar.",retryLocalSave:"Reintentar",localSaveOK:"Cambios guardados en este navegador.",settingsSaved:"Ajustes guardados en este navegador.",dashboard:"Inicio",tags:"Tags",links:"Links",analytics:"Stats",templates:"Docs",profile:"Perfil",admin:"Admin",logout:"Salir",welcome_back:"Bienvenido de nuevo",active_links:"Enlaces Activos",registered_tags:"Etiquetas Registradas",total_taps:"Escaneos Totales",recent_activity:"Actividad Reciente",no_activity:"No hay actividad reciente en tu cuenta.",quick_actions:"Acciones Rápidas y Simulador NFC",simulate_tap:"⚡ Simular Toque NFC (0.4s)",tap_simulated:"¡Toque NFC de 0.4s simulado con éxito!",admin_console:"Consola de Administrador",manage_global:"Gestionar Sistema Global de Etiquetas",global_tags:"Etiquetas Globales",global_links:"Enlaces Globales",assign_to_client:"Asignar a Cliente",select_client:"Seleccionar un cliente existente",new_client_email:"O registrar un nuevo email de cliente:",assign_and_provision:"Asignar y Provisionar",new_tag_detected:"Nueva Etiqueta Tocaito",unclaimed_desc:"Esta etiqueta aún no ha sido reclamada. Haz clic abajo para asociarla a tu cuenta.",login_to_activate:"Iniciar Sesión para Activar",claim_tag:"Reclamar y Activar Etiqueta",provisioned_welcome:"Etiqueta Provisionada Encontrada",provisioned_desc:"Hemos detectado que esta etiqueta te pertenece. Actívala ahora o hazlo más tarde en el panel.",activate_tag:"Activar Etiqueta",cancel:"Cancelar",tag_registered:"¡Etiqueta registrada en tu cuenta!",link_assigned:"¡Enlace asignado con éxito!",your_links:"Tus Enlaces",confirm:"Confirmar Asignación",success:"¡Éxito!",error:"Error de operación. Inténtalo de nuevo.",warning:"Aviso",settings:"Ajustes",tag_id:"ID de Etiqueta",access_denied:"Acceso Denegado",already_provisioned:"Esta etiqueta ya está asignada a otro cliente.",redirecting:"Redirigiendo...",returning_in:"Redirigiendo a tu destino en",go_now:"🚀 Ir Ahora",edit_destination:"✏️ Editar Destino",write_nfc:"Programar Etiqueta NFC",tap_phone:"Acerca la Etiqueta al Teléfono",keep_holding:"Mantenla cerca hasta completar",tag_written:"¡Etiqueta Programada con Éxito!",login_subtitle:"Gestión Profesional de Etiquetas NFC",sign_in_google:"Iniciar sesión con Google",login_hint:"Gestión Segura en la Nube para Experiencias Físico-Digitales",manage_tags:"Gestiona tus etiquetas NFC",search_tags:"Buscar etiquetas...",register_tag:"Registrar Etiqueta",no_tags:"No hay etiquetas registradas",no_tags_desc:"Registra una etiqueta NFC para empezar a asignar enlaces.",sn:"SN",no_link_assigned:"Sin enlace asignado",locked:"Bloqueada",geo_tagged:"Geo-etiquetada",reassign:"Reasignar",assign_link:"Asignar Enlace",my_links:"Mis Enlaces",manage_links:"Gestiona los enlaces dinámicos de tus etiquetas",create_link:"Crear Enlace",no_links:"No has creado enlaces",no_links_desc:"Crea un enlace para dirigir tus etiquetas NFC a cualquier URL.",delete:"Eliminar",edit:"Editar",profile_sub:"Gestiona tu cuenta y plan",user_account:"Cuenta de Usuario",current_plan:"Plan Actual",pro_trial:"Prueba Pro",free_tier:"Plan Gratuito",free_desc:"Actualmente estás en el plan gratuito limitado.",pro_desc:"Tienes acceso a todas las funciones premium.",upgrade_pro:"Actualizar a Pro ($9.99/mes)",start_trial:"Comenzar Prueba Gratuita de 14 días",refer_friend:"Recomendar a un Amigo",refer_desc:"¡Comparte Tocaito! Cuando se registren usando tu enlace, extenderemos tu prueba premium.",copy_link:"Copiar Enlace",plan_comparison:"Comparación de Planes"},en:{saveFailure:"Changes are unsaved. Keep this tab open and check browser storage space and permissions.",saveConflict:"Another version was saved. Copy any pending edits before reloading this tab.",saveUnreadable:"The saved copy could not be read. The original was preserved. Check browser storage before continuing.",retryLocalSave:"Retry save",localSaveOK:"Changes saved in this browser.",settingsSaved:"Settings saved in this browser.",dashboard:"Home",tags:"Tags",links:"Links",analytics:"Stats",templates:"Docs",profile:"Profile",admin:"Admin",logout:"Sign Out",welcome_back:"Welcome back",active_links:"Active Links",registered_tags:"Registered Tags",total_taps:"Total Scans/Taps",recent_activity:"Recent Activity",no_activity:"No recent activity on your account.",quick_actions:"Quick Actions & NFC Simulator",simulate_tap:"⚡ Simulate NFC Tap (0.4s)",tap_simulated:"0.4s Contactless NFC Tap simulated!",admin_console:"Super Admin Console",manage_global:"Manage Global Tag System",global_tags:"Global Tags",global_links:"Global Links",assign_to_client:"Assign to Client",select_client:"Select existing client",new_client_email:"Or register new client email:",assign_and_provision:"Assign & Provision",new_tag_detected:"New Tocaito Tag Detected",unclaimed_desc:"This tag has not been claimed yet. Click below to add it to your account.",login_to_activate:"Login to Activate",claim_tag:"Claim and Activate Tag",provisioned_welcome:"Provisioned Tag Found",provisioned_desc:"We detected this tag belongs to you. Activate it now or do it later from your dashboard.",activate_tag:"Activate Tag",cancel:"Cancel",tag_registered:"Tag registered to your account!",link_assigned:"Link assigned successfully!",your_links:"Your Links",confirm:"Confirm Assignment",success:"Success!",error:"Operation failed. Please try again.",warning:"Warning",settings:"Settings",tag_id:"Tag ID",access_denied:"Access Denied",already_provisioned:"This tag is already provisioned to another client.",redirecting:"Redirecting...",returning_in:"Returning to your destination in",go_now:"🚀 Go Now",edit_destination:"✏️ Edit Destination",write_nfc:"Write NFC Tag",tap_phone:"Hold Tag Against Phone",keep_holding:"Keep it there until done",tag_written:"Tag Written Successfully!",login_subtitle:"Professional Physical-Digital NFC Tag Management",sign_in_google:"Sign in with Google",login_hint:"Cloud-Managed Contactless Experiences & Dynamic Redirects",manage_tags:"Manage your physical NFC tags",search_tags:"Search tags...",register_tag:"Register Tag",no_tags:"No tags registered yet",no_tags_desc:"Register an NFC tag to start assigning dynamic cloud links.",sn:"SN",no_link_assigned:"No link assigned",locked:"Locked",geo_tagged:"Geo-tagged",reassign:"Reassign",assign_link:"Assign Link",my_links:"My Links",manage_links:"Manage dynamic destination links for your tags",create_link:"Create Link",no_links:"No links created yet",no_links_desc:"Create a dynamic link to route your NFC tags to any destination URL.",delete:"Delete",edit:"Edit",profile_sub:"Manage your account and subscription plan",user_account:"User Account",current_plan:"Current Plan",pro_trial:"Pro Trial",free_tier:"Free Tier",free_desc:"You are currently on the limited free tier.",pro_desc:"You have full access to all premium NFC management features.",upgrade_pro:"Upgrade to Pro ($9.99/mo)",start_trial:"Start 14-Day Free Trial",refer_friend:"Refer a Friend",refer_desc:"Share Tocaito! When friends sign up with your link, we extend your premium trial.",copy_link:"Copy Link",plan_comparison:"Plan Comparison"}};function p(t){return t==null?"":String(t).replace(/[&<>"']/g,function(e){switch(e){case"&":return"&amp;";case"<":return"&lt;";case">":return"&gt;";case'"':return"&quot;";case"'":return"&#39;";default:return e}})}function z(t){if(!t)return!1;try{const e=new URL(t);return e.protocol==="http:"||e.protocol==="https:"}catch{return!1}}const Zt="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567",tt="nfc_2fa_session_verified",Le="nfc_2fa_trusted_devices_v1",ro=[1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298];function so(t){const e=String(t??"");if(typeof TextEncoder<"u")return Array.from(new TextEncoder().encode(e));const n=[];for(let i=0;i<e.length;i++){let r=e.charCodeAt(i);if(r<128)n.push(r);else if(r<2048)n.push(192|r>>6,128|r&63);else if(r>=55296&&r<=56319&&i+1<e.length){const s=e.charCodeAt(++i),a=65536+(r-55296<<10|s-56320);n.push(240|a>>18,128|a>>12&63,128|a>>6&63,128|a&63)}else n.push(224|r>>12,128|r>>6&63,128|r&63)}return n}function ao(t){const e=so(t),n=e.length*8;for(e.push(128);(e.length+8)%64!==0;)e.push(0);const i=Math.floor(n/4294967296),r=n>>>0;for(let o=3;o>=0;o--)e.push(i>>>o*8&255);for(let o=3;o>=0;o--)e.push(r>>>o*8&255);const s=[1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225],a=new Array(64),c=(o,l)=>o>>>l|o<<32-l;for(let o=0;o<e.length;o+=64){for(let b=0;b<16;b++){const E=o+b*4;a[b]=(e[E]<<24|e[E+1]<<16|e[E+2]<<8|e[E+3])>>>0}for(let b=16;b<64;b++){const E=c(a[b-15],7)^c(a[b-15],18)^a[b-15]>>>3,L=c(a[b-2],17)^c(a[b-2],19)^a[b-2]>>>10;a[b]=a[b-16]+E+a[b-7]+L>>>0}let[l,u,d,g,h,y,_,x]=s;for(let b=0;b<64;b++){const E=c(h,6)^c(h,11)^c(h,25),L=h&y^~h&_,P=x+E+L+ro[b]+a[b]>>>0,$=c(l,2)^c(l,13)^c(l,22),C=l&u^l&d^u&d,N=$+C>>>0;x=_,_=y,y=h,h=g+P>>>0,g=d,d=u,u=l,l=P+N>>>0}s[0]=s[0]+l>>>0,s[1]=s[1]+u>>>0,s[2]=s[2]+d>>>0,s[3]=s[3]+g>>>0,s[4]=s[4]+h>>>0,s[5]=s[5]+y>>>0,s[6]=s[6]+_>>>0,s[7]=s[7]+x>>>0}return s.map(o=>(o>>>0).toString(16).padStart(8,"0")).join("")}function fn(t){if(t!==void 0)return t;try{if(typeof window<"u"&&window.sessionStorage)return window.sessionStorage;if(typeof globalThis<"u"&&globalThis.sessionStorage)return globalThis.sessionStorage}catch{}return null}function gn(t){if(t!==void 0)return t;try{if(typeof window<"u"&&window.localStorage)return window.localStorage;if(typeof globalThis<"u"&&globalThis.localStorage)return globalThis.localStorage}catch{}return null}function nr(t){if(typeof globalThis>"u"||!globalThis.crypto?.getRandomValues)throw new Error("Cryptographically secure random generator (crypto.getRandomValues) is unavailable.");const e=new Uint8Array(t);return globalThis.crypto.getRandomValues(e),e}function oo(t=32){const e=nr(t);let n="";for(let i=0;i<t;i++)n+=Zt[e[i]%Zt.length];return n}function ir(t=""){const e=String(t??"").toUpperCase().replace(/[^A-Z2-7]/g,""),n=[];let i=0,r=0;for(let s=0;s<e.length;s++){const a=Zt.indexOf(e[s]);a!==-1&&(r=r<<5|a,i+=5,i>=8&&(n.push(r>>>i-8&255),i-=8))}return new Uint8Array(n)}async function co(t,e=Date.now()){const n=ir(t);if(n.length===0)throw new Error("Invalid TOTP secret");const i=Math.floor(e/1e3/30),r=new Uint8Array(8);let s=i;for(let d=7;d>=0;d--)r[d]=s&255,s=Math.floor(s/256);const a=await globalThis.crypto.subtle.importKey("raw",n.slice(),{name:"HMAC",hash:"SHA-1"},!1,["sign"]),c=await globalThis.crypto.subtle.sign("HMAC",a,r),o=new Uint8Array(c),l=o[o.length-1]&15,u=(o[l]&127)<<24|(o[l+1]&255)<<16|(o[l+2]&255)<<8|o[l+3]&255;return String(u%1e6).padStart(6,"0")}async function rr(t,e,n=1,i=Date.now()){if(!t||!e)return!1;const r=String(e).replace(/\D/g,"");if(!/^\d{6}$/.test(r)||ir(t).length===0)return!1;for(let s=-n;s<=n;s++)try{if(await co(t,i+s*3e4)===r)return!0}catch{}return!1}function lo(t=8){const e="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",n=[],i=nr(t*8);for(let r=0;r<t;r++){let s="",a="";for(let c=0;c<4;c++)s+=e[i[r*8+c]%e.length],a+=e[i[r*8+c+4]%e.length];n.push(`${s}-${a}`)}return n}function uo(t,e=[]){if(!t||!Array.isArray(e)||e.length===0)return{valid:!1,remainingCodes:e};const n=String(t).toUpperCase().replace(/[^A-Z0-9]/g,""),i=e.findIndex(s=>String(s).toUpperCase().replace(/[^A-Z0-9]/g,"")===n);if(i===-1)return{valid:!1,remainingCodes:e};const r=[...e];return r.splice(i,1),{valid:!0,remainingCodes:r}}function fo(t,e="user",n="Tocaito"){const i=String(t??"").toUpperCase().replace(/[^A-Z2-7]/g,""),r=String(n??"").trim()||"Tocaito",s=String(e??"").trim()||"user",a=`${encodeURIComponent(r)}:${encodeURIComponent(s)}`,c=new URLSearchParams({secret:i,issuer:r,algorithm:"SHA1",digits:"6",period:"30"});return`otpauth://totp/${a}?${c.toString()}`}function Jn(t=Date.now()){return 30-Math.floor(t/1e3)%30}function pn(t){return t?`${tt}:${t}`:tt}function sr(t=null,e=void 0){const n=fn(e);if(!n)return!1;try{return n.getItem(pn(t))==="true"}catch{return!1}}function je(t=null,e=void 0){const n=fn(e);if(n)try{n.setItem(pn(t),"true")}catch{}}function Ne(t=null,e=void 0){const n=fn(e);if(n)try{if(t)n.removeItem(pn(t));else for(let i=n.length-1;i>=0;i--){const r=n.key(i);(r===tt||r?.startsWith(`${tt}:`))&&n.removeItem(r)}}catch{}}function hn(t){if(!t)return{};try{const e=t.getItem(Le);if(!e)return{};const n=JSON.parse(e);return!n||typeof n!="object"||Array.isArray(n)?{}:n}catch{return{}}}function ar(t,e){const n=typeof t=="string"?t.trim():"",i=typeof e?.secret=="string"?e.secret.trim():"";if(!n||!e?.enabled||!i)return null;const r=typeof e?.enabledAt=="string"?e.enabledAt.trim():"";return ao(`tocaito:2fa-device-trust:v1:${n}:${i}:${r}`)}function or(t,e,n=void 0){const i=gn(n),r=ar(t,e);if(!i||!r)return null;const a=hn(i)[t];return!a||typeof a!="object"||typeof a.fingerprint!="string"||a.fingerprint!==r?null:{trustedAt:typeof a.trustedAt=="string"?a.trustedAt:null}}function cr(t,e,n=void 0){return!!or(t,e,n)}function Yn(t,e,n=void 0){const i=gn(n),r=ar(t,e);if(!i||!r)return!1;try{const s=hn(i);return s[t]={version:1,fingerprint:r,trustedAt:new Date().toISOString()},i.setItem(Le,JSON.stringify(s)),n===void 0&&je(t),!0}catch{return!1}}function Ae(t=null,e=void 0){const n=gn(e);if(n)try{if(!t){n.removeItem(Le);return}const i=hn(n);Object.prototype.hasOwnProperty.call(i,t)&&(delete i[t],Object.keys(i).length===0?n.removeItem(Le):n.setItem(Le,JSON.stringify(i)))}catch{}}function go(t,e,{sessionStorage:n,localStorage:i}={}){return sr(t,n)||cr(t,e,i)}const en="nfc_tag_manager",po="fabian.velez1996@gmail.com",ho=Object.freeze([]);class mo extends Map{get(e){return super.get(e)||ho}}const lr={settings:{brandName:"Tocaito",restaurantMode:!0,restaurantName:"",isAuthenticated:!1,user:null,nfcCompat:{supported:!1,platform:"loading"},useBiometrics:!1,dynamicRedirection:!0,theme:"system",language:"es",security2FA:{}},subscription:{tier:"free",trialStartedAt:null,trialEndsAt:null,status:"active"},links:[],tags:[],activity:[],analytics:[],clients:[]};function Qn(t){const e=String(t??"");return`"${(/^[=+\-@\t\r]/.test(e)?`'${e}`:e).replace(/"/g,'""')}"`}let nt=null,le=null;const tn=new Set;function _t(t){le!==t&&(le=t,tn.forEach(e=>e(t)))}function yo(){const t=structuredClone(lr);try{const e=localStorage.getItem(en);if(nt=e,e!==null){const n=JSON.parse(e);if(!n||typeof n!="object"||Array.isArray(n)||["links","tags","analytics","activity","clients"].some(s=>s in n&&!Array.isArray(n[s]))||["settings","subscription"].some(s=>s in n&&(!n[s]||typeof n[s]!="object"||Array.isArray(n[s]))))throw new Error("Invalid stored record");const i={...t,...n,settings:{...t.settings,...n?.settings||{}},subscription:{...t.subscription,...n?.subscription||{}},links:Array.isArray(n?.links)?n.links:[],tags:Array.isArray(n?.tags)?n.tags:[],activity:Array.isArray(n?.activity)?n.activity:[],analytics:Array.isArray(n?.analytics)?n.analytics:[],clients:Array.isArray(n?.clients)?n.clients:[]},r=i.settings.security2FA;if(!r||typeof r!="object"||Array.isArray(r))i.settings.security2FA={};else if("enabled"in r&&"secret"in r){const s=i.settings.user?.id;i.settings.security2FA=s?{[s]:r}:{}}return i}}catch{le=nt===null?"unavailable":"unreadable"}return t}function $e(){if(!rt)return!le;if(clearTimeout(it),it=null,le==="unreadable")return!1;let t;try{t=JSON.stringify(m);const e=localStorage.getItem(en);if(e!==nt&&e!==t)return _t("changed"),!1;e!==t&&localStorage.setItem(en,t)}catch{return _t("unavailable"),!1}return nt=t,rt=!1,_t(null),!0}let m=yo();const kt=new Set;let it,rt=!1;const bo=500;let dr=!1,ur;const vo=new Promise(t=>{ur=t});function wo(){rt=!0,clearTimeout(it),it=setTimeout($e,bo)}typeof window<"u"&&(window.addEventListener("pagehide",$e),window.addEventListener("beforeunload",t=>{rt&&!$e()&&t&&(t.preventDefault(),t.returnValue=!0)}));typeof document<"u"&&document.addEventListener("visibilitychange",()=>{document.visibilityState==="hidden"&&$e()});const f={_cache:{},saveNow:$e,get storageIssue(){return le},onStorageIssue(t){return tn.add(t),t(le),()=>tn.delete(t)},subscribe(t){return kt.add(t),()=>kt.delete(t)},_notify(){this._cache={},wo(),kt.forEach(t=>t(m))},get isAuthenticated(){return!!m.settings.user},get isAuthReady(){return dr},waitForAuthReady(){return vo},async loginWithGoogle(){try{const t=await Xa(Xt,Qa);return m.settings.isAuthenticated=!0,m.settings.user={id:t.user.uid,email:t.user.email,displayName:t.user.displayName,photoURL:t.user.photoURL},this._notify(),!0}catch(t){throw console.error("Google Sign-In Error:",t),t}},async logout(){const t=m.settings.user?.id||null;try{await Za(Xt)}catch(e){console.error("Logout Error:",e)}finally{m.settings.isAuthenticated=!1,m.settings.user=null,Ne(t),this._notify()}},get security2FA(){const t=m.settings.user?.id;if(!t)return null;const e=m.settings.security2FA;return!e||typeof e!="object"||Array.isArray(e)?null:e[t]||null},get is2FAEnabled(){const t=this.security2FA;return!!(t?.enabled&&t?.secret)},enable2FA(t,e,{trustDevice:n=!1}={}){const i=m.settings.user?.id;if(!i)throw new Error("Cannot enable 2FA without an authenticated user.");Ae(i),(!m.settings.security2FA||typeof m.settings.security2FA!="object"||Array.isArray(m.settings.security2FA)||"secret"in m.settings.security2FA)&&(m.settings.security2FA={});const r={enabled:!0,secret:t,backupCodes:Array.isArray(e)?[...e]:[],enabledAt:new Date().toISOString()};m.settings.security2FA[i]=r,je(i),n&&Yn(i,r),this._notify()},disable2FA(){const t=m.settings.user?.id;t&&m.settings.security2FA&&typeof m.settings.security2FA=="object"&&delete m.settings.security2FA[t],Ne(t||null),Ae(t||null),this._notify()},async verify2FACode(t){const e=this.security2FA;return!e?.enabled||!e?.secret?!1:await rr(e.secret,t)},verify2FABackupCode(t){const e=this.security2FA;if(!e?.enabled||!e?.secret)return!1;const n=uo(t,e.backupCodes||[]);return n.valid?(e.backupCodes=n.remainingCodes,this._notify(),!0):!1},isSession2FAVerified(){const t=m.settings.user?.id;return t?sr(t):!1},markSession2FAVerified(){const t=m.settings.user?.id;t&&je(t)},is2FAVerified(){const t=m.settings.user?.id;return t?go(t,this.security2FA):!1},isTrusted2FADevice(){const t=m.settings.user?.id;return t?cr(t,this.security2FA):!1},getTrusted2FADeviceInfo(){const t=m.settings.user?.id;return t?or(t,this.security2FA):null},trustCurrentDevice(){const t=m.settings.user?.id;return t?Yn(t,this.security2FA):!1},clearTrustedDevice(){const t=m.settings.user?.id;t&&Ae(t)},revokeAllTrustedDevices(){const t=m.settings.user?.id,e=this.security2FA;if(!t||!e?.enabled||!e?.secret)return!1;const n=Date.now(),i=Date.parse(e.enabledAt||""),r=Number.isFinite(i)&&n<=i?i+1:n;return e.enabledAt=new Date(r).toISOString(),Ae(t),je(t),this._notify(),!0},get user(){return m.settings.user},get nfcCompat(){return m.settings.nfcCompat},async refreshNfcCompat(){m.settings.nfcCompat=await Q.getCompatibilityInfo(),this._notify()},isSuperAdmin(){return m.settings.user?.email?.toLowerCase()===po.toLowerCase()},setLanguage(t){["es","en"].includes(t)&&(m.settings.language=t,this._notify())},t(t){const e=m.settings.language||"es";return io[e][t]||t},async init(){m.settings.adminPin&&delete m.settings.adminPin;try{await this.refreshNfcCompat()}catch(t){console.error("Store init: failed to refresh nfcCompat",t),m.settings.nfcCompat={supported:!1,platform:"error",message:"NFC support check failed"}}this._notify()},get settings(){return{...m.settings}},updateSettings(t){m.settings={...m.settings,...t},this._notify()},get linksById(){return this._cache.linksById||(this._cache.linksById=new Map(m.links.map(t=>[t.id,t]))),this._cache.linksById},get tagsById(){return this._cache.tagsById||(this._cache.tagsById=new Map(m.tags.map(t=>[t.id,t]))),this._cache.tagsById},get tagsByLinkId(){if(!this._cache.tagsByLinkId){const t=new mo;for(const e of m.tags)e.assignedLinkId&&(t.has(e.assignedLinkId)||t.set(e.assignedLinkId,[]),t.get(e.assignedLinkId).push(e));this._cache.tagsByLinkId=t}return this._cache.tagsByLinkId},get links(){if(!this._cache.links)if(this.isSuperAdmin())this._cache.links=[...m.links];else{const t=this.user?.email?.toLowerCase();this._cache.links=m.links.filter(e=>e.ownerEmail?.toLowerCase()===t||!e.ownerEmail)}return this._cache.links},getLink(t){const e=this.linksById.get(t);if(this.isSuperAdmin())return e||null;const n=this.user?.email?.toLowerCase();return e&&(e.ownerEmail?.toLowerCase()===n||!e.ownerEmail)?e:null},getPublicLink(t){return this.linksById.get(t)||null},get subscription(){return m.subscription},isPremium(){return!0},startTrial(){if(m.subscription.trialStartedAt)return;const t=new Date,e=new Date;e.setDate(t.getDate()+14),m.subscription.trialStartedAt=t.toISOString(),m.subscription.trialEndsAt=e.toISOString(),this._addActivity("trial_started","Started 14-day premium trial"),this._notify()},upgrade(){m.subscription.tier="pro",this._addActivity("subscription_upgraded","Upgraded to Professional plan"),this._notify()},canCreateTag(){return this.isPremium()?!0:m.tags.length<3},createLink({title:t,url:e,category:n="general",icon:i="🔗"}){if(e&&!z(e))throw new Error("Invalid URL protocol. Only http and https are allowed.");const r={id:crypto.randomUUID(),title:t,url:e,category:n,icon:i,clicks:0,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),ownerEmail:this.user?.email?.toLowerCase()||null};return m.links.unshift(r),this._addActivity("link_created",`Created link "${t}"`),this._notify(),r},updateLink(t,e){if(e.url&&!z(e.url))throw new Error("Invalid URL protocol. Only http and https are allowed.");const n=m.links.findIndex(i=>i.id===t);return n===-1?null:(m.links[n]={...m.links[n],...e,updatedAt:new Date().toISOString()},this._addActivity("link_updated",`Updated link "${m.links[n].title}"`),this._notify(),m.links[n])},deleteLink(t){const e=m.links.find(n=>n.id===t);return e?(m.links=m.links.filter(n=>n.id!==t),m.tags.forEach(n=>{n.assignedLinkId===t&&(n.assignedLinkId=null)}),this._addActivity("link_deleted",`Deleted link "${e.title}"`),this._notify(),!0):!1},incrementClicks(t,e=null){const n=m.links.find(i=>i.id===t);n&&(n.clicks=(n.clicks||0)+1,m.analytics.unshift({linkId:n.id,tagId:e,timestamp:new Date().toISOString()}),this._notify())},get tags(){if(!this._cache.tags)if(this.isSuperAdmin())this._cache.tags=[...m.tags];else{const t=this.user?.email?.toLowerCase();this._cache.tags=m.tags.filter(e=>e.ownerEmail?.toLowerCase()===t||!e.ownerEmail)}return this._cache.tags},getTag(t){const e=this.tagsById.get(t);if(this.isSuperAdmin())return e||null;const n=this.user?.email?.toLowerCase();return e&&(e.ownerEmail?.toLowerCase()===n||!e.ownerEmail)?e:null},getPublicTag(t){return this.tagsById.get(t)||null},createTag({id:t=null,label:e,serialNumber:n=null,ownerEmail:i=null}){if(!this.isSuperAdmin()&&!this.canCreateTag())throw new Error("Tag limit reached. Upgrade to Pro for unlimited tags.");const r=i?.toLowerCase?.().trim()||null,s=r||(this.isSuperAdmin()?null:this.user?.email?.toLowerCase()||null),a={id:t||crypto.randomUUID(),label:e,serialNumber:n,assignedLinkId:null,lastWritten:new Date().toISOString(),location:null,isLocked:!1,createdAt:new Date().toISOString(),ownerEmail:s,status:r?"provisioned":"active"};return m.tags.unshift(a),this._addActivity("tag_created",`Registered tag "${e}"`),this._notify(),a},assignTagToUser(t,e){if(!this.isSuperAdmin())throw new Error("Unauthorized");const n=this.getTag(t);return n?(n.ownerEmail=e.toLowerCase().trim(),n.status="provisioned",this._notify(),!0):!1},createBulkTags(t,e,n=1,i=null){if(!this.isSuperAdmin()&&!this.isPremium()&&m.tags.length+e>3)throw new Error("Bulk creation exceeds limit. Upgrade to Pro for more tags.");const r=[],s=new Date().toISOString(),a=i?.toLowerCase?.().trim()||null,c=a||(this.isSuperAdmin()?null:this.user?.email?.toLowerCase()||null),o=a?"provisioned":"active";for(let l=0;l<e;l++){const u=n+l,d={id:crypto.randomUUID(),label:`${t} ${u}`,serialNumber:null,assignedLinkId:null,lastWritten:null,location:null,isLocked:!1,createdAt:s,ownerEmail:c,status:o};r.push(d)}return m.tags=r.slice().reverse().concat(m.tags),this._addActivity("tag_created",`Registered ${e} bulk tags starting with "${t}"`),this._notify(),r},updateTag(t,e){const n=m.tags.findIndex(i=>i.id===t);return n===-1?null:(m.tags[n]={...m.tags[n],...e},this._notify(),m.tags[n])},assignLinkToTag(t,e){const n=m.tags.find(s=>s.id===t),i=m.links.find(s=>s.id===e);if(!n)return!1;n.assignedLinkId=e,n.lastWritten=new Date().toISOString();let r=i?.url;return m.settings.dynamicRedirection&&(r=`${typeof window<"u"&&window.location?window.location.origin:"https://nfc.novu.works"}/#/r/${n.id}`),xe.isNativePlatform()&&Hr.getCurrentPosition().then(s=>{n.location={lat:s.coords.latitude,lng:s.coords.longitude},this._notify()}).catch(s=>{console.warn("Geolocation failed:",s)}),this._addActivity("tag_assigned",`Assigned "${i?.title||"link"}" to tag "${n.label}"`),this._notify(),r||!0},simulateTap(){let t=this.links[0];t||(t=this.createLink({title:"Tocaito Live Showcase",url:"https://nfc.novu.works",category:"general",icon:"📡"})),t.clicks=(t.clicks||0)+1;const e=this.tags[0];return m.analytics.unshift({linkId:t.id,tagId:e?e.id:"sim-ndef-01",timestamp:new Date().toISOString()}),this._addActivity("visit",`0.4s NFC Tap → "${t.title}" (${e?e.label:"NDEF Token #01"})`),this._notify(),t},deleteTag(t){const e=m.tags.find(n=>n.id===t);return e?(m.tags=m.tags.filter(n=>n.id!==t),this._addActivity("tag_deleted",`Deleted tag "${e.label}"`),this._notify(),!0):!1},getTagsForLink(t){return this.tagsByLinkId.get(t)||[]},get analytics(){return[...m.analytics]},exportToCSV(){const t=this.analytics;if(t.length===0)return"";const e=["Timestamp","Link Title","Link URL","Tag Label","Tag ID"],n=t.map(i=>{const r=this.getLink(i.linkId)||this.getPublicLink(i.linkId),s=i.tagId?this.getTag(i.tagId)||this.getPublicTag(i.tagId):null;return[i.timestamp,r?.title||"Unknown",r?.url||"",s?.label||"Direct Link",i.tagId||""].map(Qn).join(",")});return[e.map(Qn).join(","),...n].join(`
`)},get activity(){return[...m.activity].slice(0,50)},_addActivity(t,e){m.activity.unshift({id:crypto.randomUUID(),type:t,message:e,description:e,timestamp:new Date().toISOString()}),m.activity.length>100&&(m.activity=m.activity.slice(0,100))},get allClientEmails(){if(!this._cache.allClientEmails){const t=new Set;m.clients.forEach(e=>t.add(e.toLowerCase().trim())),m.tags.forEach(e=>{e.ownerEmail&&t.add(e.ownerEmail.toLowerCase().trim())}),m.links.forEach(e=>{e.ownerEmail&&t.add(e.ownerEmail.toLowerCase().trim())}),m.settings.user?.email&&t.add(m.settings.user.email.toLowerCase().trim()),this._cache.allClientEmails=Array.from(t).filter(Boolean).sort()}return this._cache.allClientEmails},get stats(){if(!this._cache.stats){const t=this.tags,e=this.links;this._cache.stats={totalTags:t.length,totalLinks:e.length,totalClicks:e.reduce((n,i)=>n+(i.clicks||0),0),activeTags:t.filter(n=>n.assignedLinkId).length,recentActivity:[...m.activity].slice(0,10)}}return this._cache.stats},reset(){m=structuredClone(lr),Ne(),Ae(),this._notify()}};eo(Xt,t=>{const e=m.settings.user?.id||null;let n=!1;t?(e&&e!==t.uid&&Ne(e),m.settings.isAuthenticated=!0,m.settings.user={id:t.uid,email:t.email,displayName:t.displayName,photoURL:t.photoURL},n=!0):(m.settings.user||m.settings.isAuthenticated)&&(m.settings.isAuthenticated=!1,m.settings.user=null,Ne(e),n=!0),dr=!0,ur(t||null),n&&f._notify()});let J=null;function Eo(){return(!J||!document.body.contains(J))&&(J=document.getElementById("toast-container"),J||(J=document.createElement("div"),J.className="toast-container",J.id="toast-container",document.body.appendChild(J))),J}const Xn={success:"✅",error:"❌",warning:"⚠️",info:"ℹ️"};function w(t,e="info",n=3500){const i=Eo(),r=document.createElement("div");r.className=`toast toast-${e} animate-fade-up`,r.setAttribute("role",e==="error"||e==="warning"?"alert":"status"),r.setAttribute("aria-live",e==="error"||e==="warning"?"assertive":"polite"),r.innerHTML=`
    <span class="toast-icon" aria-hidden="true">${Xn[e]||Xn.info}</span>
    <span class="toast-message"></span>
    <button class="toast-close" aria-label="Close">✕</button>
  `,r.querySelector(".toast-message").textContent=String(t??""),i.appendChild(r);const s=()=>{r.parentElement&&(r.style.animation="fadeInUp 0.3s ease reverse",setTimeout(()=>r.remove(),280))};r.querySelector(".toast-close").addEventListener("click",s),setTimeout(s,n)}function re(t,e=""){return`
    <header class="page-header">
      <div class="page-header-content">
        <h1 class="page-title">${p(t)}</h1>
        ${e?`<p class="page-subtitle">${p(e)}</p>`:""}
      </div>
    </header>
  `}function M(t){window.location.hash=t}let ee=null,Pe=null,nn=null,Ge=null,ne=null;function mn(){return(!ee||!document.body.contains(ee))&&(ee=document.getElementById("modal-container"),ee||(ee=document.createElement("div"),ee.id="modal-container",document.body.appendChild(ee))),ee}function rn(){if(Pe&&(document.removeEventListener("keydown",Pe),Pe=null),Ge){const t=Ge;Ge=null;try{t()}catch(e){console.warn("Modal cleanup failed:",e)}}nn=null}function U({title:t,content:e,onSubmit:n,onClose:i=null,onCleanup:r=null,submitLabel:s="Save",cancelLabel:a="Cancel",showCancel:c=!0,dismissible:o=!0}){ne&&(clearTimeout(ne),ne=null),rn(),nn=typeof i=="function"?i:null,Ge=typeof r=="function"?r:null;const l=mn();l.innerHTML=`
    <div class="modal-backdrop" id="modalBackdrop">
      <div class="modal animate-scale-in" role="dialog" aria-labelledby="modalTitle">
        <div class="modal-header">
          <h3 id="modalTitle">${p(t)}</h3>
          ${o?'<button class="btn-icon btn-ghost modal-close" id="modalClose" aria-label="Close">✕</button>':""}
        </div>
        <form id="modalForm">
          <div class="modal-body" id="modalBody">
            ${e}
          </div>
          <div class="modal-footer">
            ${c?`<button type="button" class="btn btn-secondary" id="modalCancel">${p(a)}</button>`:""}
            ${n?'<button type="submit" class="btn btn-primary" id="modalSubmit"></button>':""}
          </div>
        </form>
      </div>
    </div>
  `;const u=l.querySelector("#modalTitle");if(u&&(u.textContent=t),n){const g=l.querySelector("#modalSubmit");g&&(g.textContent=s)}l.style.display="block",document.body.style.overflow="hidden";const d=()=>{const g=nn;rn(),g&&g(),F(!0)};document.getElementById("modalClose")?.addEventListener("click",d),document.getElementById("modalCancel")?.addEventListener("click",d),document.getElementById("modalBackdrop")?.addEventListener("click",g=>{o&&g.target.id==="modalBackdrop"&&d()}),document.getElementById("modalForm")?.addEventListener("submit",g=>{g.preventDefault(),n&&n(g)}),setTimeout(()=>{l.querySelector("input, select, textarea")?.focus()},100),Pe=g=>{o&&g.key==="Escape"&&d()},document.addEventListener("keydown",Pe)}function F(t=!1){rn();const e=mn(),n=e.querySelector(".modal");ne&&(clearTimeout(ne),ne=null),n&&!t?(n.style.animation="scaleIn 0.2s ease reverse",ne=setTimeout(()=>{ne=null,e.innerHTML="",e.style.display="none",document.body.style.overflow=""},180)):(e.innerHTML="",e.style.display="none",document.body.style.overflow="")}function st(){const e=mn().querySelector(".modal-body");if(!e)return{};const n={};return e.querySelectorAll("[name]").forEach(i=>{n[i.name]=i.value}),n}const se={};let Ce=null;function H(t,e){se[t]=e}function j(){return window.location.hash.slice(1)}function Zn(){const t=async()=>{let e=j();e.startsWith("/")||(e="/"+e),e.length>1&&e.endsWith("/")&&(e=e.slice(0,-1)),e===""&&(e="/"),console.log(`[Router] Navigating to: ${e}`);let n=null,i={};if(se[e])n=se[e];else for(const r in se)if(r.includes(":")){const s=r.replace(/:[^\s/]+/g,"([^/]+)"),a=e.match(new RegExp(`^${s}$`));if(a){n=se[r],i=(r.match(/:[^\s/]+/g)||[]).map(o=>o.slice(1)).reduce((o,l,u)=>({...o,[l]:a[u+1]}),{});break}}!n&&e==="/"&&(n=se[""]),n||(console.warn(`[Router] 404 - No match for: ${e}`),n=se["/404"]),Ce&&typeof Ce=="function"&&(Ce(),Ce=null),F(!0),n&&(Ce=await n(i))};return window.addEventListener("hashchange",t),t(),()=>window.removeEventListener("hashchange",t)}let ei=null;function _o(){const t=j(),e=r=>f.t(r),n=document.createElement("nav");n.id="bottom-nav",n.className="bottom-nav";const i=[{path:"/dashboard",icon:"📊",label:e("dashboard")},{path:"/links",icon:"🔗",label:e("links")},{path:"/tags",icon:"💳",label:e("tags")},{path:"/templates",icon:"📋",label:e("templates")},{path:"/profile",icon:"👤",label:e("profile")}];return f.isSuperAdmin()&&i.splice(3,0,{path:"/admin",icon:"🛡️",label:e("admin")}),n.innerHTML=`
        <div class="bottom-nav-container">
            ${i.map(r=>`
                <a href="#${r.path}" 
                   class="bottom-nav-item ${t===r.path?"active":""}" 
                   data-path="${r.path}">
                    <span class="bottom-nav-icon" aria-hidden="true">${r.icon}</span>
                    <span class="bottom-nav-label">${p(r.label)}</span>
                </a>
            `).join("")}
        </div>
    `,n}function ko(){const t=j(),e=o=>f.t(o),n=document.createElement("aside");n.id="sidebar",n.className="sidebar";const i=f.settings,r=i.brandName||"Tocaito",s=i.language||"es",a=[{path:"/dashboard",icon:"📊",label:e("dashboard")},{path:"/links",icon:"🔗",label:e("links")},{path:"/tags",icon:"💳",label:e("tags")},{path:"/analytics",icon:"📈",label:e("analytics"),premium:!0},{path:"/templates",icon:"📋",label:e("templates"),premium:!0},{path:"/settings",icon:"⚙️",label:e("settings")},{path:"/profile",icon:"👤",label:e("profile")}];n.innerHTML=`
    <div class="sidebar-brand">
      <div class="sidebar-brand-icon">🍊</div>
      <div style="display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 2px;">
        <span class="sidebar-brand-text">${p(r)}</span>
        ${f.isSuperAdmin()?`<span class="beta-badge-label">🛡️ ${p(e("admin").toUpperCase())}</span>`:""}
      </div>
      <button class="sidebar-toggle" id="sidebarToggle" aria-label="Toggle sidebar">
        <span class="toggle-icon">◀</span>
      </button>
    </div>

    <nav class="sidebar-nav">
      ${a.map(o=>`
        <a href="#${o.path}"
           class="sidebar-nav-item ${t===o.path?"active":""} ${o.premium&&!f.isPremium()?"nav-locked":""}"
           data-path="${o.path}"
           ${o.premium&&!f.isPremium()?'aria-disabled="true" tabindex="-1"':""}>
          <span class="nav-icon" aria-hidden="true">${o.icon}</span>
          <span class="nav-label">${p(o.label)}</span>
        </a>
      `).join("")}
      ${f.isSuperAdmin()?`
        <div class="sidebar-divider" style="height: 1px; background: var(--border-color); margin: 0.5rem 1rem; opacity: 0.3;"></div>
        <a href="#/admin"
           class="sidebar-nav-item ${t==="/admin"?"active":""}"
           data-path="/admin">
          <span class="nav-icon">🛡️</span>
          <span class="nav-label">${p(e("admin_console"))}</span>
        </a>
      `:""}
    </nav>

    <div class="sidebar-footer">
      <div style="padding: 0 1rem 1rem; display: flex; gap: 0.5rem;">
        <button class="btn-lang ${s==="es"?"active":""}" id="lang-es">ES</button>
        <button class="btn-lang ${s==="en"?"active":""}" id="lang-en">EN</button>
      </div>
      <button class="sidebar-nav-item" id="logoutBtn">
        <span class="nav-icon">🚪</span>
        <span class="nav-label">${p(e("logout"))}</span>
      </button>
    </div>
  `;const c=_o();return{sidebar:n,bottomNav:c}}function Ao(){const t=document.getElementById("sidebar"),e=document.getElementById("sidebarToggle"),n=document.getElementById("logoutBtn"),i=document.querySelector(".main-content"),r=document.getElementById("lang-es"),s=document.getElementById("lang-en");ei?.(),ei=f.subscribe(a=>{const c=document.querySelector(".sidebar-brand-text");c&&(c.textContent=a.settings?.brandName||"Tocaito")}),e&&e.addEventListener("click",()=>{t.classList.toggle("collapsed"),i&&i.classList.toggle("sidebar-collapsed")}),n&&n.addEventListener("click",async()=>{await f.logout(),M("/login")}),r&&r.addEventListener("click",()=>{f.setLanguage("es"),location.reload()}),s&&s.addEventListener("click",()=>{f.setLanguage("en"),location.reload()})}function ve(t){document.querySelectorAll(".sidebar-nav-item[data-path]").forEach(e=>{e.classList.toggle("active",e.dataset.path===t)}),document.querySelectorAll(".bottom-nav-item[data-path]").forEach(e=>{e.classList.toggle("active",e.dataset.path===t)})}function Co(t){return t&&t.__esModule&&Object.prototype.hasOwnProperty.call(t,"default")?t.default:t}var pe={},At,ti;function To(){return ti||(ti=1,At=function(){return typeof Promise=="function"&&Promise.prototype&&Promise.prototype.then}),At}var Ct={},te={},ni;function ue(){if(ni)return te;ni=1;let t;const e=[0,26,44,70,100,134,172,196,242,292,346,404,466,532,581,655,733,815,901,991,1085,1156,1258,1364,1474,1588,1706,1828,1921,2051,2185,2323,2465,2611,2761,2876,3034,3196,3362,3532,3706];return te.getSymbolSize=function(i){if(!i)throw new Error('"version" cannot be null or undefined');if(i<1||i>40)throw new Error('"version" should be in range from 1 to 40');return i*4+17},te.getSymbolTotalCodewords=function(i){return e[i]},te.getBCHDigit=function(n){let i=0;for(;n!==0;)i++,n>>>=1;return i},te.setToSJISFunction=function(i){if(typeof i!="function")throw new Error('"toSJISFunc" is not a valid function.');t=i},te.isKanjiModeEnabled=function(){return typeof t<"u"},te.toSJIS=function(i){return t(i)},te}var Tt={},ii;function yn(){return ii||(ii=1,(function(t){t.L={bit:1},t.M={bit:0},t.Q={bit:3},t.H={bit:2};function e(n){if(typeof n!="string")throw new Error("Param is not a string");switch(n.toLowerCase()){case"l":case"low":return t.L;case"m":case"medium":return t.M;case"q":case"quartile":return t.Q;case"h":case"high":return t.H;default:throw new Error("Unknown EC Level: "+n)}}t.isValid=function(i){return i&&typeof i.bit<"u"&&i.bit>=0&&i.bit<4},t.from=function(i,r){if(t.isValid(i))return i;try{return e(i)}catch{return r}}})(Tt)),Tt}var St,ri;function So(){if(ri)return St;ri=1;function t(){this.buffer=[],this.length=0}return t.prototype={get:function(e){const n=Math.floor(e/8);return(this.buffer[n]>>>7-e%8&1)===1},put:function(e,n){for(let i=0;i<n;i++)this.putBit((e>>>n-i-1&1)===1)},getLengthInBits:function(){return this.length},putBit:function(e){const n=Math.floor(this.length/8);this.buffer.length<=n&&this.buffer.push(0),e&&(this.buffer[n]|=128>>>this.length%8),this.length++}},St=t,St}var It,si;function Io(){if(si)return It;si=1;function t(e){if(!e||e<1)throw new Error("BitMatrix size must be defined and greater than 0");this.size=e,this.data=new Uint8Array(e*e),this.reservedBit=new Uint8Array(e*e)}return t.prototype.set=function(e,n,i,r){const s=e*this.size+n;this.data[s]=i,r&&(this.reservedBit[s]=!0)},t.prototype.get=function(e,n){return this.data[e*this.size+n]},t.prototype.xor=function(e,n,i){this.data[e*this.size+n]^=i},t.prototype.isReserved=function(e,n){return this.reservedBit[e*this.size+n]},It=t,It}var Lt={},ai;function Lo(){return ai||(ai=1,(function(t){const e=ue().getSymbolSize;t.getRowColCoords=function(i){if(i===1)return[];const r=Math.floor(i/7)+2,s=e(i),a=s===145?26:Math.ceil((s-13)/(2*r-2))*2,c=[s-7];for(let o=1;o<r-1;o++)c[o]=c[o-1]-a;return c.push(6),c.reverse()},t.getPositions=function(i){const r=[],s=t.getRowColCoords(i),a=s.length;for(let c=0;c<a;c++)for(let o=0;o<a;o++)c===0&&o===0||c===0&&o===a-1||c===a-1&&o===0||r.push([s[c],s[o]]);return r}})(Lt)),Lt}var Nt={},oi;function No(){if(oi)return Nt;oi=1;const t=ue().getSymbolSize,e=7;return Nt.getPositions=function(i){const r=t(i);return[[0,0],[r-e,0],[0,r-e]]},Nt}var Pt={},ci;function Po(){return ci||(ci=1,(function(t){t.Patterns={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7};const e={N1:3,N2:3,N3:40,N4:10};t.isValid=function(r){return r!=null&&r!==""&&!isNaN(r)&&r>=0&&r<=7},t.from=function(r){return t.isValid(r)?parseInt(r,10):void 0},t.getPenaltyN1=function(r){const s=r.size;let a=0,c=0,o=0,l=null,u=null;for(let d=0;d<s;d++){c=o=0,l=u=null;for(let g=0;g<s;g++){let h=r.get(d,g);h===l?c++:(c>=5&&(a+=e.N1+(c-5)),l=h,c=1),h=r.get(g,d),h===u?o++:(o>=5&&(a+=e.N1+(o-5)),u=h,o=1)}c>=5&&(a+=e.N1+(c-5)),o>=5&&(a+=e.N1+(o-5))}return a},t.getPenaltyN2=function(r){const s=r.size;let a=0;for(let c=0;c<s-1;c++)for(let o=0;o<s-1;o++){const l=r.get(c,o)+r.get(c,o+1)+r.get(c+1,o)+r.get(c+1,o+1);(l===4||l===0)&&a++}return a*e.N2},t.getPenaltyN3=function(r){const s=r.size;let a=0,c=0,o=0;for(let l=0;l<s;l++){c=o=0;for(let u=0;u<s;u++)c=c<<1&2047|r.get(l,u),u>=10&&(c===1488||c===93)&&a++,o=o<<1&2047|r.get(u,l),u>=10&&(o===1488||o===93)&&a++}return a*e.N3},t.getPenaltyN4=function(r){let s=0;const a=r.data.length;for(let o=0;o<a;o++)s+=r.data[o];return Math.abs(Math.ceil(s*100/a/5)-10)*e.N4};function n(i,r,s){switch(i){case t.Patterns.PATTERN000:return(r+s)%2===0;case t.Patterns.PATTERN001:return r%2===0;case t.Patterns.PATTERN010:return s%3===0;case t.Patterns.PATTERN011:return(r+s)%3===0;case t.Patterns.PATTERN100:return(Math.floor(r/2)+Math.floor(s/3))%2===0;case t.Patterns.PATTERN101:return r*s%2+r*s%3===0;case t.Patterns.PATTERN110:return(r*s%2+r*s%3)%2===0;case t.Patterns.PATTERN111:return(r*s%3+(r+s)%2)%2===0;default:throw new Error("bad maskPattern:"+i)}}t.applyMask=function(r,s){const a=s.size;for(let c=0;c<a;c++)for(let o=0;o<a;o++)s.isReserved(o,c)||s.xor(o,c,n(r,o,c))},t.getBestMask=function(r,s){const a=Object.keys(t.Patterns).length;let c=0,o=1/0;for(let l=0;l<a;l++){s(l),t.applyMask(l,r);const u=t.getPenaltyN1(r)+t.getPenaltyN2(r)+t.getPenaltyN3(r)+t.getPenaltyN4(r);t.applyMask(l,r),u<o&&(o=u,c=l)}return c}})(Pt)),Pt}var qe={},li;function fr(){if(li)return qe;li=1;const t=yn(),e=[1,1,1,1,1,1,1,1,1,1,2,2,1,2,2,4,1,2,4,4,2,4,4,4,2,4,6,5,2,4,6,6,2,5,8,8,4,5,8,8,4,5,8,11,4,8,10,11,4,9,12,16,4,9,16,16,6,10,12,18,6,10,17,16,6,11,16,19,6,13,18,21,7,14,21,25,8,16,20,25,8,17,23,25,9,17,23,34,9,18,25,30,10,20,27,32,12,21,29,35,12,23,34,37,12,25,34,40,13,26,35,42,14,28,38,45,15,29,40,48,16,31,43,51,17,33,45,54,18,35,48,57,19,37,51,60,19,38,53,63,20,40,56,66,21,43,59,70,22,45,62,74,24,47,65,77,25,49,68,81],n=[7,10,13,17,10,16,22,28,15,26,36,44,20,36,52,64,26,48,72,88,36,64,96,112,40,72,108,130,48,88,132,156,60,110,160,192,72,130,192,224,80,150,224,264,96,176,260,308,104,198,288,352,120,216,320,384,132,240,360,432,144,280,408,480,168,308,448,532,180,338,504,588,196,364,546,650,224,416,600,700,224,442,644,750,252,476,690,816,270,504,750,900,300,560,810,960,312,588,870,1050,336,644,952,1110,360,700,1020,1200,390,728,1050,1260,420,784,1140,1350,450,812,1200,1440,480,868,1290,1530,510,924,1350,1620,540,980,1440,1710,570,1036,1530,1800,570,1064,1590,1890,600,1120,1680,1980,630,1204,1770,2100,660,1260,1860,2220,720,1316,1950,2310,750,1372,2040,2430];return qe.getBlocksCount=function(r,s){switch(s){case t.L:return e[(r-1)*4+0];case t.M:return e[(r-1)*4+1];case t.Q:return e[(r-1)*4+2];case t.H:return e[(r-1)*4+3];default:return}},qe.getTotalCodewordsCount=function(r,s){switch(s){case t.L:return n[(r-1)*4+0];case t.M:return n[(r-1)*4+1];case t.Q:return n[(r-1)*4+2];case t.H:return n[(r-1)*4+3];default:return}},qe}var xt={},Te={},di;function xo(){if(di)return Te;di=1;const t=new Uint8Array(512),e=new Uint8Array(256);return(function(){let i=1;for(let r=0;r<255;r++)t[r]=i,e[i]=r,i<<=1,i&256&&(i^=285);for(let r=255;r<512;r++)t[r]=t[r-255]})(),Te.log=function(i){if(i<1)throw new Error("log("+i+")");return e[i]},Te.exp=function(i){return t[i]},Te.mul=function(i,r){return i===0||r===0?0:t[e[i]+e[r]]},Te}var ui;function Bo(){return ui||(ui=1,(function(t){const e=xo();t.mul=function(i,r){const s=new Uint8Array(i.length+r.length-1);for(let a=0;a<i.length;a++)for(let c=0;c<r.length;c++)s[a+c]^=e.mul(i[a],r[c]);return s},t.mod=function(i,r){let s=new Uint8Array(i);for(;s.length-r.length>=0;){const a=s[0];for(let o=0;o<r.length;o++)s[o]^=e.mul(r[o],a);let c=0;for(;c<s.length&&s[c]===0;)c++;s=s.slice(c)}return s},t.generateECPolynomial=function(i){let r=new Uint8Array([1]);for(let s=0;s<i;s++)r=t.mul(r,new Uint8Array([1,e.exp(s)]));return r}})(xt)),xt}var Bt,fi;function Ro(){if(fi)return Bt;fi=1;const t=Bo();function e(n){this.genPoly=void 0,this.degree=n,this.degree&&this.initialize(this.degree)}return e.prototype.initialize=function(i){this.degree=i,this.genPoly=t.generateECPolynomial(this.degree)},e.prototype.encode=function(i){if(!this.genPoly)throw new Error("Encoder not initialized");const r=new Uint8Array(i.length+this.degree);r.set(i);const s=t.mod(r,this.genPoly),a=this.degree-s.length;if(a>0){const c=new Uint8Array(this.degree);return c.set(s,a),c}return s},Bt=e,Bt}var Rt={},Dt={},$t={},gi;function gr(){return gi||(gi=1,$t.isValid=function(e){return!isNaN(e)&&e>=1&&e<=40}),$t}var q={},pi;function pr(){if(pi)return q;pi=1;const t="[0-9]+",e="[A-Z $%*+\\-./:]+";let n="(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";n=n.replace(/u/g,"\\u");const i="(?:(?![A-Z0-9 $%*+\\-./:]|"+n+`)(?:.|[\r
]))+`;q.KANJI=new RegExp(n,"g"),q.BYTE_KANJI=new RegExp("[^A-Z0-9 $%*+\\-./:]+","g"),q.BYTE=new RegExp(i,"g"),q.NUMERIC=new RegExp(t,"g"),q.ALPHANUMERIC=new RegExp(e,"g");const r=new RegExp("^"+n+"$"),s=new RegExp("^"+t+"$"),a=new RegExp("^[A-Z0-9 $%*+\\-./:]+$");return q.testKanji=function(o){return r.test(o)},q.testNumeric=function(o){return s.test(o)},q.testAlphanumeric=function(o){return a.test(o)},q}var hi;function fe(){return hi||(hi=1,(function(t){const e=gr(),n=pr();t.NUMERIC={id:"Numeric",bit:1,ccBits:[10,12,14]},t.ALPHANUMERIC={id:"Alphanumeric",bit:2,ccBits:[9,11,13]},t.BYTE={id:"Byte",bit:4,ccBits:[8,16,16]},t.KANJI={id:"Kanji",bit:8,ccBits:[8,10,12]},t.MIXED={bit:-1},t.getCharCountIndicator=function(s,a){if(!s.ccBits)throw new Error("Invalid mode: "+s);if(!e.isValid(a))throw new Error("Invalid version: "+a);return a>=1&&a<10?s.ccBits[0]:a<27?s.ccBits[1]:s.ccBits[2]},t.getBestModeForData=function(s){return n.testNumeric(s)?t.NUMERIC:n.testAlphanumeric(s)?t.ALPHANUMERIC:n.testKanji(s)?t.KANJI:t.BYTE},t.toString=function(s){if(s&&s.id)return s.id;throw new Error("Invalid mode")},t.isValid=function(s){return s&&s.bit&&s.ccBits};function i(r){if(typeof r!="string")throw new Error("Param is not a string");switch(r.toLowerCase()){case"numeric":return t.NUMERIC;case"alphanumeric":return t.ALPHANUMERIC;case"kanji":return t.KANJI;case"byte":return t.BYTE;default:throw new Error("Unknown mode: "+r)}}t.from=function(s,a){if(t.isValid(s))return s;try{return i(s)}catch{return a}}})(Dt)),Dt}var mi;function Do(){return mi||(mi=1,(function(t){const e=ue(),n=fr(),i=yn(),r=fe(),s=gr(),a=7973,c=e.getBCHDigit(a);function o(g,h,y){for(let _=1;_<=40;_++)if(h<=t.getCapacity(_,y,g))return _}function l(g,h){return r.getCharCountIndicator(g,h)+4}function u(g,h){let y=0;return g.forEach(function(_){const x=l(_.mode,h);y+=x+_.getBitsLength()}),y}function d(g,h){for(let y=1;y<=40;y++)if(u(g,y)<=t.getCapacity(y,h,r.MIXED))return y}t.from=function(h,y){return s.isValid(h)?parseInt(h,10):y},t.getCapacity=function(h,y,_){if(!s.isValid(h))throw new Error("Invalid QR Code version");typeof _>"u"&&(_=r.BYTE);const x=e.getSymbolTotalCodewords(h),b=n.getTotalCodewordsCount(h,y),E=(x-b)*8;if(_===r.MIXED)return E;const L=E-l(_,h);switch(_){case r.NUMERIC:return Math.floor(L/10*3);case r.ALPHANUMERIC:return Math.floor(L/11*2);case r.KANJI:return Math.floor(L/13);case r.BYTE:default:return Math.floor(L/8)}},t.getBestVersionForData=function(h,y){let _;const x=i.from(y,i.M);if(Array.isArray(h)){if(h.length>1)return d(h,x);if(h.length===0)return 1;_=h[0]}else _=h;return o(_.mode,_.getLength(),x)},t.getEncodedBits=function(h){if(!s.isValid(h)||h<7)throw new Error("Invalid QR Code version");let y=h<<12;for(;e.getBCHDigit(y)-c>=0;)y^=a<<e.getBCHDigit(y)-c;return h<<12|y}})(Rt)),Rt}var Mt={},yi;function $o(){if(yi)return Mt;yi=1;const t=ue(),e=1335,n=21522,i=t.getBCHDigit(e);return Mt.getEncodedBits=function(s,a){const c=s.bit<<3|a;let o=c<<10;for(;t.getBCHDigit(o)-i>=0;)o^=e<<t.getBCHDigit(o)-i;return(c<<10|o)^n},Mt}var Ft={},Ut,bi;function Mo(){if(bi)return Ut;bi=1;const t=fe();function e(n){this.mode=t.NUMERIC,this.data=n.toString()}return e.getBitsLength=function(i){return 10*Math.floor(i/3)+(i%3?i%3*3+1:0)},e.prototype.getLength=function(){return this.data.length},e.prototype.getBitsLength=function(){return e.getBitsLength(this.data.length)},e.prototype.write=function(i){let r,s,a;for(r=0;r+3<=this.data.length;r+=3)s=this.data.substr(r,3),a=parseInt(s,10),i.put(a,10);const c=this.data.length-r;c>0&&(s=this.data.substr(r),a=parseInt(s,10),i.put(a,c*3+1))},Ut=e,Ut}var Ot,vi;function Fo(){if(vi)return Ot;vi=1;const t=fe(),e=["0","1","2","3","4","5","6","7","8","9","A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"," ","$","%","*","+","-",".","/",":"];function n(i){this.mode=t.ALPHANUMERIC,this.data=i}return n.getBitsLength=function(r){return 11*Math.floor(r/2)+6*(r%2)},n.prototype.getLength=function(){return this.data.length},n.prototype.getBitsLength=function(){return n.getBitsLength(this.data.length)},n.prototype.write=function(r){let s;for(s=0;s+2<=this.data.length;s+=2){let a=e.indexOf(this.data[s])*45;a+=e.indexOf(this.data[s+1]),r.put(a,11)}this.data.length%2&&r.put(e.indexOf(this.data[s]),6)},Ot=n,Ot}var Ht,wi;function Uo(){if(wi)return Ht;wi=1;const t=fe();function e(n){this.mode=t.BYTE,typeof n=="string"?this.data=new TextEncoder().encode(n):this.data=new Uint8Array(n)}return e.getBitsLength=function(i){return i*8},e.prototype.getLength=function(){return this.data.length},e.prototype.getBitsLength=function(){return e.getBitsLength(this.data.length)},e.prototype.write=function(n){for(let i=0,r=this.data.length;i<r;i++)n.put(this.data[i],8)},Ht=e,Ht}var zt,Ei;function Oo(){if(Ei)return zt;Ei=1;const t=fe(),e=ue();function n(i){this.mode=t.KANJI,this.data=i}return n.getBitsLength=function(r){return r*13},n.prototype.getLength=function(){return this.data.length},n.prototype.getBitsLength=function(){return n.getBitsLength(this.data.length)},n.prototype.write=function(i){let r;for(r=0;r<this.data.length;r++){let s=e.toSJIS(this.data[r]);if(s>=33088&&s<=40956)s-=33088;else if(s>=57408&&s<=60351)s-=49472;else throw new Error("Invalid SJIS character: "+this.data[r]+`
Make sure your charset is UTF-8`);s=(s>>>8&255)*192+(s&255),i.put(s,13)}},zt=n,zt}var qt={exports:{}},_i;function Ho(){return _i||(_i=1,(function(t){var e={single_source_shortest_paths:function(n,i,r){var s={},a={};a[i]=0;var c=e.PriorityQueue.make();c.push(i,0);for(var o,l,u,d,g,h,y,_,x;!c.empty();){o=c.pop(),l=o.value,d=o.cost,g=n[l]||{};for(u in g)g.hasOwnProperty(u)&&(h=g[u],y=d+h,_=a[u],x=typeof a[u]>"u",(x||_>y)&&(a[u]=y,c.push(u,y),s[u]=l))}if(typeof r<"u"&&typeof a[r]>"u"){var b=["Could not find a path from ",i," to ",r,"."].join("");throw new Error(b)}return s},extract_shortest_path_from_predecessor_list:function(n,i){for(var r=[],s=i;s;)r.push(s),n[s],s=n[s];return r.reverse(),r},find_path:function(n,i,r){var s=e.single_source_shortest_paths(n,i,r);return e.extract_shortest_path_from_predecessor_list(s,r)},PriorityQueue:{make:function(n){var i=e.PriorityQueue,r={},s;n=n||{};for(s in i)i.hasOwnProperty(s)&&(r[s]=i[s]);return r.queue=[],r.sorter=n.sorter||i.default_sorter,r},default_sorter:function(n,i){return n.cost-i.cost},push:function(n,i){var r={value:n,cost:i};this.queue.push(r),this.queue.sort(this.sorter)},pop:function(){return this.queue.shift()},empty:function(){return this.queue.length===0}}};t.exports=e})(qt)),qt.exports}var ki;function zo(){return ki||(ki=1,(function(t){const e=fe(),n=Mo(),i=Fo(),r=Uo(),s=Oo(),a=pr(),c=ue(),o=Ho();function l(b){return unescape(encodeURIComponent(b)).length}function u(b,E,L){const P=[];let $;for(;($=b.exec(L))!==null;)P.push({data:$[0],index:$.index,mode:E,length:$[0].length});return P}function d(b){const E=u(a.NUMERIC,e.NUMERIC,b),L=u(a.ALPHANUMERIC,e.ALPHANUMERIC,b);let P,$;return c.isKanjiModeEnabled()?(P=u(a.BYTE,e.BYTE,b),$=u(a.KANJI,e.KANJI,b)):(P=u(a.BYTE_KANJI,e.BYTE,b),$=[]),E.concat(L,P,$).sort(function(N,k){return N.index-k.index}).map(function(N){return{data:N.data,mode:N.mode,length:N.length}})}function g(b,E){switch(E){case e.NUMERIC:return n.getBitsLength(b);case e.ALPHANUMERIC:return i.getBitsLength(b);case e.KANJI:return s.getBitsLength(b);case e.BYTE:return r.getBitsLength(b)}}function h(b){return b.reduce(function(E,L){const P=E.length-1>=0?E[E.length-1]:null;return P&&P.mode===L.mode?(E[E.length-1].data+=L.data,E):(E.push(L),E)},[])}function y(b){const E=[];for(let L=0;L<b.length;L++){const P=b[L];switch(P.mode){case e.NUMERIC:E.push([P,{data:P.data,mode:e.ALPHANUMERIC,length:P.length},{data:P.data,mode:e.BYTE,length:P.length}]);break;case e.ALPHANUMERIC:E.push([P,{data:P.data,mode:e.BYTE,length:P.length}]);break;case e.KANJI:E.push([P,{data:P.data,mode:e.BYTE,length:l(P.data)}]);break;case e.BYTE:E.push([{data:P.data,mode:e.BYTE,length:l(P.data)}])}}return E}function _(b,E){const L={},P={start:{}};let $=["start"];for(let C=0;C<b.length;C++){const N=b[C],k=[];for(let v=0;v<N.length;v++){const I=N[v],T=""+C+v;k.push(T),L[T]={node:I,lastCount:0},P[T]={};for(let S=0;S<$.length;S++){const A=$[S];L[A]&&L[A].node.mode===I.mode?(P[A][T]=g(L[A].lastCount+I.length,I.mode)-g(L[A].lastCount,I.mode),L[A].lastCount+=I.length):(L[A]&&(L[A].lastCount=I.length),P[A][T]=g(I.length,I.mode)+4+e.getCharCountIndicator(I.mode,E))}}$=k}for(let C=0;C<$.length;C++)P[$[C]].end=0;return{map:P,table:L}}function x(b,E){let L;const P=e.getBestModeForData(b);if(L=e.from(E,P),L!==e.BYTE&&L.bit<P.bit)throw new Error('"'+b+'" cannot be encoded with mode '+e.toString(L)+`.
 Suggested mode is: `+e.toString(P));switch(L===e.KANJI&&!c.isKanjiModeEnabled()&&(L=e.BYTE),L){case e.NUMERIC:return new n(b);case e.ALPHANUMERIC:return new i(b);case e.KANJI:return new s(b);case e.BYTE:return new r(b)}}t.fromArray=function(E){return E.reduce(function(L,P){return typeof P=="string"?L.push(x(P,null)):P.data&&L.push(x(P.data,P.mode)),L},[])},t.fromString=function(E,L){const P=d(E,c.isKanjiModeEnabled()),$=y(P),C=_($,L),N=o.find_path(C.map,"start","end"),k=[];for(let v=1;v<N.length-1;v++)k.push(C.table[N[v]].node);return t.fromArray(h(k))},t.rawSplit=function(E){return t.fromArray(d(E,c.isKanjiModeEnabled()))}})(Ft)),Ft}var Ai;function qo(){if(Ai)return Ct;Ai=1;const t=ue(),e=yn(),n=So(),i=Io(),r=Lo(),s=No(),a=Po(),c=fr(),o=Ro(),l=Do(),u=$o(),d=fe(),g=zo();function h(C,N){const k=C.size,v=s.getPositions(N);for(let I=0;I<v.length;I++){const T=v[I][0],S=v[I][1];for(let A=-1;A<=7;A++)if(!(T+A<=-1||k<=T+A))for(let B=-1;B<=7;B++)S+B<=-1||k<=S+B||(A>=0&&A<=6&&(B===0||B===6)||B>=0&&B<=6&&(A===0||A===6)||A>=2&&A<=4&&B>=2&&B<=4?C.set(T+A,S+B,!0,!0):C.set(T+A,S+B,!1,!0))}}function y(C){const N=C.size;for(let k=8;k<N-8;k++){const v=k%2===0;C.set(k,6,v,!0),C.set(6,k,v,!0)}}function _(C,N){const k=r.getPositions(N);for(let v=0;v<k.length;v++){const I=k[v][0],T=k[v][1];for(let S=-2;S<=2;S++)for(let A=-2;A<=2;A++)S===-2||S===2||A===-2||A===2||S===0&&A===0?C.set(I+S,T+A,!0,!0):C.set(I+S,T+A,!1,!0)}}function x(C,N){const k=C.size,v=l.getEncodedBits(N);let I,T,S;for(let A=0;A<18;A++)I=Math.floor(A/3),T=A%3+k-8-3,S=(v>>A&1)===1,C.set(I,T,S,!0),C.set(T,I,S,!0)}function b(C,N,k){const v=C.size,I=u.getEncodedBits(N,k);let T,S;for(T=0;T<15;T++)S=(I>>T&1)===1,T<6?C.set(T,8,S,!0):T<8?C.set(T+1,8,S,!0):C.set(v-15+T,8,S,!0),T<8?C.set(8,v-T-1,S,!0):T<9?C.set(8,15-T-1+1,S,!0):C.set(8,15-T-1,S,!0);C.set(v-8,8,1,!0)}function E(C,N){const k=C.size;let v=-1,I=k-1,T=7,S=0;for(let A=k-1;A>0;A-=2)for(A===6&&A--;;){for(let B=0;B<2;B++)if(!C.isReserved(I,A-B)){let O=!1;S<N.length&&(O=(N[S]>>>T&1)===1),C.set(I,A-B,O),T--,T===-1&&(S++,T=7)}if(I+=v,I<0||k<=I){I-=v,v=-v;break}}}function L(C,N,k){const v=new n;k.forEach(function(B){v.put(B.mode.bit,4),v.put(B.getLength(),d.getCharCountIndicator(B.mode,C)),B.write(v)});const I=t.getSymbolTotalCodewords(C),T=c.getTotalCodewordsCount(C,N),S=(I-T)*8;for(v.getLengthInBits()+4<=S&&v.put(0,4);v.getLengthInBits()%8!==0;)v.putBit(0);const A=(S-v.getLengthInBits())/8;for(let B=0;B<A;B++)v.put(B%2?17:236,8);return P(v,C,N)}function P(C,N,k){const v=t.getSymbolTotalCodewords(N),I=c.getTotalCodewordsCount(N,k),T=v-I,S=c.getBlocksCount(N,k),A=v%S,B=S-A,O=Math.floor(v/S),ke=Math.floor(T/S),_r=ke+1,wn=O-ke,kr=new o(wn);let lt=0;const Oe=new Array(S),En=new Array(S);let dt=0;const Ar=new Uint8Array(C.buffer);for(let ge=0;ge<S;ge++){const ft=ge<B?ke:_r;Oe[ge]=Ar.slice(lt,lt+ft),En[ge]=kr.encode(Oe[ge]),lt+=ft,dt=Math.max(dt,ft)}const ut=new Uint8Array(v);let _n=0,G,K;for(G=0;G<dt;G++)for(K=0;K<S;K++)G<Oe[K].length&&(ut[_n++]=Oe[K][G]);for(G=0;G<wn;G++)for(K=0;K<S;K++)ut[_n++]=En[K][G];return ut}function $(C,N,k,v){let I;if(Array.isArray(C))I=g.fromArray(C);else if(typeof C=="string"){let O=N;if(!O){const ke=g.rawSplit(C);O=l.getBestVersionForData(ke,k)}I=g.fromString(C,O||40)}else throw new Error("Invalid data");const T=l.getBestVersionForData(I,k);if(!T)throw new Error("The amount of data is too big to be stored in a QR Code");if(!N)N=T;else if(N<T)throw new Error(`
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: `+T+`.
`);const S=L(N,k,I),A=t.getSymbolSize(N),B=new i(A);return h(B,N),y(B),_(B,N),b(B,k,0),N>=7&&x(B,N),E(B,S),isNaN(v)&&(v=a.getBestMask(B,b.bind(null,B,k))),a.applyMask(v,B),b(B,k,v),{modules:B,version:N,errorCorrectionLevel:k,maskPattern:v,segments:I}}return Ct.create=function(N,k){if(typeof N>"u"||N==="")throw new Error("No input text");let v=e.M,I,T;return typeof k<"u"&&(v=e.from(k.errorCorrectionLevel,e.M),I=l.from(k.version),T=a.from(k.maskPattern),k.toSJISFunc&&t.setToSJISFunction(k.toSJISFunc)),$(N,I,v,T)},Ct}var Vt={},Wt={},Ci;function hr(){return Ci||(Ci=1,(function(t){function e(n){if(typeof n=="number"&&(n=n.toString()),typeof n!="string")throw new Error("Color should be defined as hex string");let i=n.slice().replace("#","").split("");if(i.length<3||i.length===5||i.length>8)throw new Error("Invalid hex color: "+n);(i.length===3||i.length===4)&&(i=Array.prototype.concat.apply([],i.map(function(s){return[s,s]}))),i.length===6&&i.push("F","F");const r=parseInt(i.join(""),16);return{r:r>>24&255,g:r>>16&255,b:r>>8&255,a:r&255,hex:"#"+i.slice(0,6).join("")}}t.getOptions=function(i){i||(i={}),i.color||(i.color={});const r=typeof i.margin>"u"||i.margin===null||i.margin<0?4:i.margin,s=i.width&&i.width>=21?i.width:void 0,a=i.scale||4;return{width:s,scale:s?4:a,margin:r,color:{dark:e(i.color.dark||"#000000ff"),light:e(i.color.light||"#ffffffff")},type:i.type,rendererOpts:i.rendererOpts||{}}},t.getScale=function(i,r){return r.width&&r.width>=i+r.margin*2?r.width/(i+r.margin*2):r.scale},t.getImageWidth=function(i,r){const s=t.getScale(i,r);return Math.floor((i+r.margin*2)*s)},t.qrToImageData=function(i,r,s){const a=r.modules.size,c=r.modules.data,o=t.getScale(a,s),l=Math.floor((a+s.margin*2)*o),u=s.margin*o,d=[s.color.light,s.color.dark];for(let g=0;g<l;g++)for(let h=0;h<l;h++){let y=(g*l+h)*4,_=s.color.light;if(g>=u&&h>=u&&g<l-u&&h<l-u){const x=Math.floor((g-u)/o),b=Math.floor((h-u)/o);_=d[c[x*a+b]?1:0]}i[y++]=_.r,i[y++]=_.g,i[y++]=_.b,i[y]=_.a}}})(Wt)),Wt}var Ti;function Vo(){return Ti||(Ti=1,(function(t){const e=hr();function n(r,s,a){r.clearRect(0,0,s.width,s.height),s.style||(s.style={}),s.height=a,s.width=a,s.style.height=a+"px",s.style.width=a+"px"}function i(){try{return document.createElement("canvas")}catch{throw new Error("You need to specify a canvas element")}}t.render=function(s,a,c){let o=c,l=a;typeof o>"u"&&(!a||!a.getContext)&&(o=a,a=void 0),a||(l=i()),o=e.getOptions(o);const u=e.getImageWidth(s.modules.size,o),d=l.getContext("2d"),g=d.createImageData(u,u);return e.qrToImageData(g.data,s,o),n(d,l,u),d.putImageData(g,0,0),l},t.renderToDataURL=function(s,a,c){let o=c;typeof o>"u"&&(!a||!a.getContext)&&(o=a,a=void 0),o||(o={});const l=t.render(s,a,o),u=o.type||"image/png",d=o.rendererOpts||{};return l.toDataURL(u,d.quality)}})(Vt)),Vt}var jt={},Si;function Wo(){if(Si)return jt;Si=1;const t=hr();function e(r,s){const a=r.a/255,c=s+'="'+r.hex+'"';return a<1?c+" "+s+'-opacity="'+a.toFixed(2).slice(1)+'"':c}function n(r,s,a){let c=r+s;return typeof a<"u"&&(c+=" "+a),c}function i(r,s,a){let c="",o=0,l=!1,u=0;for(let d=0;d<r.length;d++){const g=Math.floor(d%s),h=Math.floor(d/s);!g&&!l&&(l=!0),r[d]?(u++,d>0&&g>0&&r[d-1]||(c+=l?n("M",g+a,.5+h+a):n("m",o,0),o=0,l=!1),g+1<s&&r[d+1]||(c+=n("h",u),u=0)):o++}return c}return jt.render=function(s,a,c){const o=t.getOptions(a),l=s.modules.size,u=s.modules.data,d=l+o.margin*2,g=o.color.light.a?"<path "+e(o.color.light,"fill")+' d="M0 0h'+d+"v"+d+'H0z"/>':"",h="<path "+e(o.color.dark,"stroke")+' d="'+i(u,l,o.margin)+'"/>',y='viewBox="0 0 '+d+" "+d+'"',x='<svg xmlns="http://www.w3.org/2000/svg" '+(o.width?'width="'+o.width+'" height="'+o.width+'" ':"")+y+' shape-rendering="crispEdges">'+g+h+`</svg>
`;return typeof c=="function"&&c(null,x),x},jt}var Ii;function jo(){if(Ii)return pe;Ii=1;const t=To(),e=qo(),n=Vo(),i=Wo();function r(s,a,c,o,l){const u=[].slice.call(arguments,1),d=u.length,g=typeof u[d-1]=="function";if(!g&&!t())throw new Error("Callback required as last argument");if(g){if(d<2)throw new Error("Too few arguments provided");d===2?(l=c,c=a,a=o=void 0):d===3&&(a.getContext&&typeof l>"u"?(l=o,o=void 0):(l=o,o=c,c=a,a=void 0))}else{if(d<1)throw new Error("Too few arguments provided");return d===1?(c=a,a=o=void 0):d===2&&!a.getContext&&(o=c,c=a,a=void 0),new Promise(function(h,y){try{const _=e.create(c,o);h(s(_,a,o))}catch(_){y(_)}})}try{const h=e.create(c,o);l(null,s(h,a,o))}catch(h){l(h)}}return pe.create=e.create,pe.toCanvas=r.bind(null,n.render),pe.toDataURL=r.bind(null,n.renderToDataURL),pe.toString=r.bind(null,function(s,a,c){return i.render(s,c)}),pe}var Go=jo();const Ko=Co(Go);function bn({title:t,heading:e,description:n,submitLabel:i,cancelLabel:r="Cancel",dismissible:s=!0,warningBanner:a="",showTrustDeviceOption:c=!1,onVerified:o,onCancel:l=null}){let u=!1,d=!0,g=null;const h=()=>c?`
            <div class="trust-device-box">
                <div class="trust-device-row">
                    <input type="checkbox" class="trust-device-checkbox" id="nfcTrustDeviceCheckbox" name="trustDevice" ${d?"checked":""} aria-describedby="nfcTrustDeviceHelp">
                    <label class="trust-device-label" for="nfcTrustDeviceCheckbox"><span>Don't ask for 2FA again on this device</span></label>
                </div>
                <p class="trust-device-help" id="nfcTrustDeviceHelp">Saves a hashed trust token in this browser so you can sign back in without entering 2FA again. You can revoke device trust anytime in Settings or Profile.</p>
            </div>
        `:"",y=()=>{const x=Jn();return u?`
            ${a}
            <div style="text-align: center; margin-bottom: 1.5rem;">
                <div style="width: 56px; height: 56px; border-radius: 16px; background: rgba(59, 130, 246, 0.15); color: #3b82f6; display: inline-flex; align-items: center; justify-content: center; font-size: 24px; margin-bottom: 12px;">🛡️</div>
                <h4 style="margin: 0 0 6px 0; font-size: 1.15rem;">Emergency Backup Code</h4>
                <p style="margin: 0; font-size: 0.85rem; opacity: 0.7;">Enter one of your 8-character single-use recovery codes.</p>
            </div>
            <div class="form-group">
                <label class="form-label" for="nfc2faInput">Recovery Code</label>
                <input class="form-input" id="nfc2faInput" name="totpCode" type="text" placeholder="e.g. ABCD-1234" autocomplete="one-time-code" autocorrect="off" autocapitalize="none" spellcheck="false" autofocus style="text-align: center; font-family: monospace; font-size: 1.2rem; letter-spacing: 0.15em; text-transform: uppercase;">
            </div>
            ${h()}
            <div id="nfc2faError" style="color: #ef4444; font-size: 0.82rem; margin-top: 8px; text-align: center; display: none;" role="alert"></div>
            <div style="text-align: center; margin-top: 1rem;">
                <button type="button" id="toggle2faModeBtn" class="btn-ghost" style="font-size: 0.8rem; text-decoration: underline;">Use 6-digit Authenticator code</button>
            </div>
            `:`
        ${a}
        <div style="text-align: center; margin-bottom: 1.5rem;">
            <div style="width: 56px; height: 56px; border-radius: 16px; background: rgba(16, 185, 129, 0.15); color: #10b981; display: inline-flex; align-items: center; justify-content: center; font-size: 24px; margin-bottom: 12px;">🔒</div>
            <h4 style="margin: 0 0 6px 0; font-size: 1.15rem;">${p(e)}</h4>
            <p style="margin: 0; font-size: 0.85rem; opacity: 0.7;">${p(n)}</p>
        </div>
        <div class="form-group">
            <div style="display: flex; justify-content: space-between; font-size: 0.75rem; margin-bottom: 6px; opacity: 0.8;">
                <label for="nfc2faInput">6-Digit Code</label>
                <span id="totpCountdown" style="font-family: monospace; color: var(--color-primary, #10b981);">Refreshes in ${x}s</span>
            </div>
            <input class="form-input" id="nfc2faInput" name="totpCode" type="text" inputmode="numeric" autocomplete="one-time-code" autocorrect="off" autocapitalize="none" spellcheck="false" maxlength="6" placeholder="000000" autofocus style="text-align: center; font-family: monospace; font-size: 1.4rem; letter-spacing: 0.35em;">
        </div>
        ${h()}
        <div id="nfc2faError" style="color: #ef4444; font-size: 0.82rem; margin-top: 8px; text-align: center; display: none;" role="alert"></div>
        <div style="text-align: center; margin-top: 1rem;">
            <button type="button" id="toggle2faModeBtn" class="btn-ghost" style="font-size: 0.8rem; text-decoration: underline;">Lost phone? Use an emergency backup code</button>
        </div>
        `},_=()=>{document.getElementById("nfcTrustDeviceCheckbox")?.addEventListener("change",E=>{d=!!E.target?.checked}),document.getElementById("toggle2faModeBtn")?.addEventListener("click",()=>{u=!u;const E=document.getElementById("modalBody");E&&(E.innerHTML=y(),_(),setTimeout(()=>document.getElementById("nfc2faInput")?.focus(),50))})};U({title:t,content:y(),submitLabel:i,cancelLabel:r,showCancel:!0,dismissible:s,onCleanup:()=>{g&&(clearInterval(g),g=null)},onClose:()=>{l&&l()},onSubmit:async x=>{x?.preventDefault();const b=document.getElementById("nfc2faInput")?.value||"",E=document.getElementById("nfc2faError");if(u){const $=b.trim().toUpperCase();if(!$){E&&(E.textContent="Enter an 8-character backup code",E.style.display="block");return}if(!f.verify2FABackupCode($)){E&&(E.textContent="Invalid or already used backup code",E.style.display="block");return}F(!0),o&&o({trustDevice:d});return}const L=b.replace(/\D/g,"").slice(0,6);if(L.length!==6){E&&(E.textContent="Enter a valid 6-digit code",E.style.display="block");return}if(!await f.verify2FACode(L)){E&&(E.textContent="Invalid or expired 6-digit code. Check your app for the current code.",E.style.display="block");return}F(!0),o&&o({trustDevice:d})}}),_(),g=setInterval(()=>{const x=document.getElementById("totpCountdown");x&&!u&&(x.textContent=`Refreshes in ${Jn()}s`)},1e3)}function mr(t,e){bn({title:"Two-Factor Authentication",heading:"Two-Factor Authentication",description:"Enter the 6-digit code from Google Authenticator, Apple Passwords, Authy, or 1Password.",submitLabel:"Verify & Enter",cancelLabel:"Sign Out",dismissible:!1,showTrustDeviceOption:!0,onVerified:({trustDevice:n}={})=>{f.markSession2FAVerified(),n&&f.trustCurrentDevice(),t&&t()},onCancel:e})}async function Me(t,{skipCurrentVerification:e=!1}={}){if(f.is2FAEnabled&&!e){bn({title:"Verify Current 2FA",heading:"Confirm Current 2FA Code",description:"Verify your current 6-digit authenticator code (or backup code) before replacing your 2FA key.",submitLabel:"Continue",cancelLabel:"Cancel",dismissible:!0,onVerified:()=>{Me(t,{skipCurrentVerification:!0})}});return}const n=oo(32),i=lo(8),r=f.user?.email||"admin@tocaito.com",s=fo(n,r,"Tocaito");let a="";try{a=await Ko.toDataURL(s,{width:180,margin:1})}catch(o){console.error("Failed to generate QR code:",o)}const c=`
    <div style="display: flex; flex-direction: column; gap: 16px;">
        <div style="text-align: center;">
            <p style="margin: 0; font-size: 0.85rem; opacity: 0.8;">
                Scan this QR code with <strong>Google Authenticator</strong>, <strong>Apple Passwords</strong>, <strong>Authy</strong>, or <strong>1Password</strong>:
            </p>
        </div>

        <div style="display: flex; justify-content: center; align-items: center; padding: 12px; background: #ffffff; border-radius: 12px; max-width: 200px; margin: 0 auto; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
            ${a?`<img src="${a}" alt="2FA QR Code" width="180" height="180" style="display: block;">`:"<p>QR Code Unavailable</p>"}
        </div>

        <div class="form-group" style="margin-bottom: 0;">
            <label class="form-label" style="font-size: 0.78rem;">Or Enter Secret Key Manually:</label>
            <div style="display: flex; gap: 8px;">
                <input class="form-input" type="text" readonly value="${p(n)}" style="font-family: monospace; font-size: 0.85rem; letter-spacing: 0.1em; background: rgba(0,0,0,0.2);">
                <button type="button" class="btn btn-secondary" id="copySecretKeyBtn" style="white-space: nowrap; font-size: 0.8rem;">Copy Key</button>
            </div>
        </div>

        <div style="padding: 10px 14px; border-radius: 10px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <span style="font-size: 0.78rem; font-weight: 600;">Emergency Backup Codes:</span>
                <button type="button" class="btn-ghost" id="copyBackupCodesBtn" style="font-size: 0.75rem; text-decoration: underline; padding: 0;">Copy All Codes</button>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-family: monospace; font-size: 0.8rem; text-align: center;">
                ${i.map(o=>`<div style="padding: 3px; background: rgba(0,0,0,0.25); border-radius: 4px;">${p(o)}</div>`).join("")}
            </div>
        </div>

        <div class="form-group" style="margin-bottom: 0;">
            <label class="form-label" for="setupVerifyCodeInput" style="font-size: 0.82rem; font-weight: 600;">Enter the 6-digit confirmation code from your app:</label>
            <input class="form-input" id="setupVerifyCodeInput" name="totpCode" type="text" inputmode="numeric" autocomplete="one-time-code" autocorrect="off" autocapitalize="none" spellcheck="false" maxlength="6" placeholder="000000" autofocus style="text-align: center; font-family: monospace; font-size: 1.3rem; letter-spacing: 0.3em;">
            <div id="setupErrorMsg" style="color: #ef4444; font-size: 0.8rem; margin-top: 6px; display: none;" role="alert"></div>
        </div>

        <div class="trust-device-box" style="margin-top: 0;">
            <div class="trust-device-row">
                <input type="checkbox" class="trust-device-checkbox" id="setupTrustDeviceCheckbox" name="trustDevice" checked aria-describedby="setupTrustDeviceHelp">
                <label class="trust-device-label" for="setupTrustDeviceCheckbox"><span>Don't ask for 2FA again on this device</span></label>
            </div>
            <p class="trust-device-help" id="setupTrustDeviceHelp">Skip the 2FA code prompt on future sign-ins from this browser. Other devices still require 2FA.</p>
        </div>
    </div>
    `;U({title:"Enable Two-Factor Authentication",content:c,submitLabel:"Verify & Activate 2FA",showCancel:!0,onSubmit:async o=>{o?.preventDefault();const l=document.getElementById("setupVerifyCodeInput")?.value||"",u=!!document.getElementById("setupTrustDeviceCheckbox")?.checked,d=l.replace(/\D/g,"").slice(0,6),g=document.getElementById("setupErrorMsg");if(d.length!==6){g&&(g.textContent="Please enter the 6-digit code from your authenticator app",g.style.display="block");return}if(!await rr(n,d,1)){g&&(g.textContent="Invalid code. Check device time and try the current code.",g.style.display="block");return}f.enable2FA(n,i,{trustDevice:u}),F(),w("Two-Factor Authentication is now enabled!","success"),t&&t()}}),document.getElementById("copySecretKeyBtn")?.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(n),w("Secret key copied to clipboard!","success")}catch{w("Failed to copy secret key. Please copy it manually.","error")}}),document.getElementById("copyBackupCodesBtn")?.addEventListener("click",async()=>{const o=`Tocaito Backup Codes (${r}):

`+i.join(`
`);try{await navigator.clipboard.writeText(o),w("Emergency backup codes copied!","success")}catch{w("Failed to copy backup codes. Please copy them manually.","error")}})}function yr(t){f.is2FAEnabled&&bn({title:"Disable Two-Factor Authentication?",heading:"Verify to Disable 2FA",description:"Enter your current 6-digit authenticator code (or backup code) to confirm disabling 2FA.",submitLabel:"Verify & Disable 2FA",cancelLabel:"Cancel",dismissible:!0,warningBanner:'<p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 1rem;">Disabling 2FA leaves your account protected only by your Google sign-in credentials. You can re-enable 2FA anytime with a fresh key.</p>',onVerified:()=>{f.disable2FA(),w("Two-Factor Authentication has been disabled.","info"),t&&t()}})}function Li(){const t=typeof sessionStorage<"u"?sessionStorage.getItem("pending_tag_activation"):null;if(t){sessionStorage.removeItem("pending_tag_activation"),M(`/r/${t}`);return}M("/dashboard")}function Jo(){const t=document.getElementById("app");if(!t)return;t.removeAttribute("aria-busy");const e=i=>f.t(i);t.innerHTML=`
    <div class="login-page">
      <div class="login-card card-glass animate-scale-in">
        <div class="login-logo-wrap" style="text-align: center; margin-bottom: 2rem;">
          <img src="./logo.png" alt="" style="margin-inline: auto; width: 96px; height: 96px; border-radius: 24px; box-shadow: var(--shadow-xl);">
        </div>
        
        <div style="text-align: center; margin-bottom: 2.5rem;">
          <h1 class="login-title" style="font-size: 2.5rem; margin-bottom: 0.5rem; letter-spacing: -0.04em; font-weight: 800;">Tocaito</h1>
          <p class="login-subtitle">${e("login_subtitle")}</p>
        </div>

        <div class="login-actions">
            <button class="btn btn-primary btn-lg w-full" id="googleLoginBtn">
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="" width="20" height="20">
              ${e("sign_in_google")}
            </button>
        </div>

        <div style="margin-top: 3rem; text-align: center; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 1.5rem;">
          <p class="login-hint">${e("login_hint")}</p>
        </div>
      </div>
    </div>
  `;const n=document.querySelector("#googleLoginBtn img");n?.complete&&!n.naturalWidth?n.remove():n?.addEventListener("error",()=>n.remove(),{once:!0}),document.getElementById("googleLoginBtn")?.addEventListener("click",async i=>{const r=i.currentTarget,s=r.innerHTML;r.disabled=!0,r.innerHTML='<span class="spinner" style="border-top-color: currentColor;"></span> Signing in...';try{await f.loginWithGoogle()&&(f.is2FAEnabled&&!f.is2FAVerified()?mr(()=>{w("Welcome back!","success"),Li()},async()=>{await f.logout(),w("Sign-in cancelled.","info")}):(w("Welcome back!","success"),Li()))}catch{w("Sign-In failed. Please try again.","error")}finally{r.disabled=!1,r.innerHTML=s}})}function br(){const t=document.getElementById("page-content");if(!t)return;const e=f.stats,n=i=>f.t(i);t.innerHTML=`
      ${re(n("dashboard"),n("welcome_back"))}
      
      <div class="stats-grid">
        <div class="stat-card card-glass animate-fade-up">
          <div class="stat-value" id="stat-total-links">${e.totalLinks}</div>
          <div class="stat-label">${n("active_links")}</div>
        </div>
        <div class="stat-card card-glass animate-fade-up" style="animation-delay: 0.1s">
          <div class="stat-value" id="stat-active-tags">${e.activeTags}</div>
          <div class="stat-label">${n("registered_tags")}</div>
        </div>
        <div class="stat-card card-glass animate-fade-up" style="animation-delay: 0.2s">
          <div class="stat-value" id="stat-total-clicks">${e.totalClicks}</div>
          <div class="stat-label">${n("total_taps")}</div>
        </div>
      </div>

      <div class="section-card card-glass animate-fade-up" style="margin-top: 1.5rem; animation-delay: 0.25s;">
        <div class="card-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
          <h2 class="card-title" style="margin: 0;">${n("quick_actions")}</h2>
          <div style="display: flex; gap: 0.65rem; flex-wrap: wrap;">
            <button type="button" class="btn btn-secondary" id="dash-btn-links">
              <span aria-hidden="true">🔗</span> ${n("create_link")}
            </button>
            <button type="button" class="btn btn-secondary" id="dash-btn-writer">
              <span aria-hidden="true">📡</span> ${n("write_nfc")}
            </button>
            <button type="button" class="btn btn-primary" id="dash-btn-simulate-tap">
              ${n("simulate_tap")}
            </button>
          </div>
        </div>
      </div>

      <div class="section-card card-glass animate-fade-in" style="margin-top: 1.5rem;" aria-live="polite">
        <div class="card-header">
          <h2 class="card-title">${n("recent_activity")}</h2>
        </div>
        
        <div class="activity-feed">
          ${e.recentActivity.length===0?`
            <div class="empty-state" style="padding: 2rem;">
              <div class="empty-state-icon" aria-hidden="true">📭</div>
              <p class="empty-state-desc">${n("no_activity")}</p>
            </div>
          `:e.recentActivity.map(i=>`
            <div class="activity-item">
              <div class="activity-icon" aria-hidden="true">${Yo(i.type)}</div>
              <div class="activity-content">
                <div class="activity-desc">${p(i.message||i.description||"")}</div>
                <div class="activity-time">${new Date(i.timestamp).toLocaleString()}</div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `,document.getElementById("dash-btn-links")?.addEventListener("click",()=>M("/links")),document.getElementById("dash-btn-writer")?.addEventListener("click",()=>M("/writer")),document.getElementById("dash-btn-simulate-tap")?.addEventListener("click",()=>{f.simulateTap(),w(n("tap_simulated"),"success"),br()})}function Yo(t){switch(t){case"tag_registered":case"tag_created":return"💳";case"link_created":case"link_updated":return"🔗";case"link_assigned":case"tag_assigned":return"✨";case"visit":return"⚡";default:return"📝"}}const sn=[{value:"general",label:"General",icon:"🔗"},{value:"social",label:"Social Media",icon:"📱"},{value:"business",label:"Business",icon:"💼"},{value:"payment",label:"Payment",icon:"💳"},{value:"event",label:"Event",icon:"🎉"},{value:"portfolio",label:"Portfolio",icon:"🎨"},{value:"music",label:"Music",icon:"🎵"},{value:"other",label:"Other",icon:"📌"}];function Qo(t){return sn.find(e=>e.value===t)||sn[0]}function Ni(t=null){return`
    <div class="form-group">
      <label class="form-label" for="linkTitle">Title</label>
      <input class="form-input" type="text" id="linkTitle" name="title"
        placeholder="e.g. My Instagram" value="${p(t?.title||"")}" required>
    </div>
    <div class="form-group">
      <label class="form-label" for="linkUrl">URL</label>
      <input class="form-input" type="url" id="linkUrl" name="url"
        placeholder="https://..." value="${p(t?.url||"")}" required>
    </div>
    <div class="form-group">
      <label class="form-label" for="linkCategory">Category</label>
      <select class="form-select" id="linkCategory" name="category">
        ${sn.map(e=>`
          <option value="${p(e.value)}" ${t?.category===e.value?"selected":""}>
            ${p(e.icon)} ${p(e.label)}
          </option>
        `).join("")}
      </select>
    </div>
  `}function Ke(){const t=document.getElementById("page-content");if(!t)return;const e=f.links,n=r=>f.t(r),i=f.tagsByLinkId;t.innerHTML=`
    ${re(n("my_links"),n("manage_links"))}

    <div class="page-container">
      <div class="links-toolbar">
        <div class="search-bar">
          <span class="search-icon" aria-hidden="true">🔍</span>
          <input class="form-input" type="text" id="linkSearch" placeholder="Search links..." aria-label="Search links">
        </div>
        <div class="toolbar-actions">
          <button class="btn btn-secondary" id="templateBtn">
            <span aria-hidden="true">📋</span> Templates
          </button>
          <button class="btn btn-primary" id="addLinkBtn">
            <span aria-hidden="true">➕</span> ${n("create_link")}
          </button>
        </div>
      </div>

      <div class="links-grid grid grid-3" id="linksGrid">
        ${e.length===0?`
          <div class="empty-state" style="grid-column: 1 / -1">
            <div class="empty-state-icon" aria-hidden="true">🔗</div>
            <h3 class="empty-state-title">${n("no_links")}</h3>
            <p class="empty-state-desc">${n("no_links_desc")}</p>
            <button class="btn btn-primary" id="emptyAddLink"><span aria-hidden="true">➕</span> ${n("create_link")}</button>
          </div>
        `:e.map((r,s)=>Xo(r,i.get(r.id),s,n)).join("")}
      </div>
    </div>
  `,Zo()}function Xo(t,e,n,i){const r=Qo(t.category),s=e.length,a=p((t.title+" "+t.url).toLowerCase()),c=p(t.id);return`
    <div class="link-card card animate-fade-up" style="animation-delay: ${.05*n}s" data-id="${c}" data-search="${a}" data-category="${p(t.category)}">
      <div class="link-card-header">
        <span class="link-icon" aria-hidden="true">${p(r.icon)}</span>
        <div class="link-card-actions">
          <button class="btn btn-ghost btn-icon copy-link" data-url="${p(t.url)}" title="${p(i("copy_link"))}" aria-label="${p(i("copy_link"))} ${p(t.title)}">📋</button>
          <button class="btn btn-ghost btn-icon edit-link" data-id="${c}" title="${p(i("edit"))}" aria-label="${p(i("edit"))} ${p(t.title)}">✏️</button>
          <button class="btn btn-ghost btn-icon delete-link" data-id="${c}" title="${p(i("delete"))}" aria-label="${p(i("delete"))} ${p(t.title)}">🗑️</button>
        </div>
      </div>
      <h3 class="link-title">${p(t.title)}</h3>
      <a class="link-url truncate" href="${z(t.url)?p(t.url):"#"}" ${z(t.url)?'target="_blank" rel="noopener noreferrer"':'onclick="return false;"'}>${p(t.url)}</a>
      <div class="link-meta">
        <span class="badge badge-primary">${p(r.label)}</span>
        ${s>0?`<span class="badge badge-success">🏷️ ${s} tag${s>1?"s":""}</span>`:""}
        <span class="link-clicks">👆 ${Number(t.clicks)||0} tap${t.clicks!==1?"s":""}</span>
      </div>
    </div>
  `}function Zo(){const t=r=>f.t(r),e=()=>{U({title:t("create_link"),content:Ni(),submitLabel:"Create",onSubmit:()=>{const r=st();if(!r.title||!r.url){w("Please fill in all fields","warning");return}if(!z(r.url)){w("Please enter a valid URL","error");return}try{f.createLink(r),F(),w(`Link "${r.title}" created!`,"success"),Ke()}catch(s){w(s.message,"error")}}})};document.getElementById("addLinkBtn")?.addEventListener("click",e),document.getElementById("emptyAddLink")?.addEventListener("click",e),document.getElementById("templateBtn")?.addEventListener("click",()=>M("/templates")),document.getElementById("linksGrid")?.addEventListener("click",async r=>{const s=r.target.closest(".copy-link");if(s){r.stopPropagation();const o=s.dataset.url;try{await navigator.clipboard.writeText(o),w("Link copied to clipboard!","success")}catch{w("Failed to copy link","error")}return}const a=r.target.closest(".edit-link");if(a){r.stopPropagation();const o=f.getLink(a.dataset.id);if(!o)return;U({title:"Edit Link",content:Ni(o),submitLabel:"Save Changes",onSubmit:()=>{const l=st();if(!l.title||!l.url){w("Please fill in all fields","warning");return}if(!z(l.url)){w("Please enter a valid URL","error");return}try{f.updateLink(o.id,l),F(),w("Link updated!","success"),Ke()}catch(u){w(u.message,"error")}}});return}const c=r.target.closest(".delete-link");if(c){r.stopPropagation();const o=f.getLink(c.dataset.id);if(!o)return;U({title:t("delete"),content:`<p>Are you sure you want to delete <strong>"${p(o.title)}"</strong>? This will also unassign it from any cards.</p>`,submitLabel:t("delete"),onSubmit:()=>{f.deleteLink(o.id),F(),w("Link deleted","info"),Ke()}});return}});let n;const i=()=>{ec(document.getElementById("linkSearch")?.value.toLowerCase()||"")};document.getElementById("linkSearch")?.addEventListener("input",()=>{n&&clearTimeout(n),n=setTimeout(i,300)})}function ec(t){document.querySelectorAll(".link-card").forEach(n=>{const i=!t||n.dataset.search.includes(t);n.style.display=i?"":"none"})}function Je(){const t=document.getElementById("page-content");if(!t)return;const e=f.tags,n=f.links,i=r=>f.t(r);t.innerHTML=`
    ${re(i("tags"),i("manage_tags"))}

    <div class="page-container">
      <div class="links-toolbar">
        <div class="search-bar">
          <span class="search-icon" aria-hidden="true">🔍</span>
          <input class="form-input" type="text" id="tagSearch" placeholder="${p(i("search_tags"))}" aria-label="${p(i("search_tags"))}">
        </div>
        <button class="btn btn-primary" id="addTagBtn">
          <span aria-hidden="true">➕</span> ${i("register_tag")}
        </button>
      </div>

      ${e.length===0?`
        <div class="empty-state">
          <div class="empty-state-icon" aria-hidden="true">🏷️</div>
          <h3 class="empty-state-title">${i("no_tags")}</h3>
          <p class="empty-state-desc">${i("no_tags_desc")}</p>
          <button class="btn btn-primary" id="emptyAddTag"><span aria-hidden="true">➕</span> ${i("register_tag")}</button>
        </div>
      `:`
        <div class="tags-list" id="tagsList">
          ${e.map((r,s)=>tc(r,s,i)).join("")}
        </div>
      `}
    </div>
  `,nc(n)}function tc(t,e,n){const i=t.assignedLinkId?f.getLink(t.assignedLinkId):null,r=p((t.label+" "+(t.serialNumber||"")).toLowerCase()),s=p(t.id);return`
    <div class="tag-row card animate-fade-up" style="animation-delay: ${.05*e}s" data-id="${s}" data-search="${r}">
      <div class="tag-row-main">
        <div class="tag-icon-wrap">
          <span class="tag-icon-big" aria-hidden="true">🏷️</span>
        </div>
        <div class="tag-info">
          <h3 class="tag-label">${p(t.label)}</h3>
          <div class="tag-details">
            ${t.serialNumber?`<span class="badge badge-info">${n("sn")}: ${p(t.serialNumber)}</span>`:""}
            ${i?`<span class="badge badge-success">🔗 ${p(i.title)}</span>`:`<span class="badge badge-warning">⚠️ ${n("no_link_assigned")}</span>`}
            <div class="tag-meta">
              ${t.isLocked?`<span class="tag-badge status-locked">🔒 ${n("locked")}</span>`:""}
              ${t.location?`<span class="tag-badge location-badge" title="${p(String(t.location.lat))}, ${p(String(t.location.lng))}">📍 ${n("geo_tagged")}</span>`:""}
              <span class="tag-date">Added ${new Date(t.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="tag-row-actions">
        <button class="btn btn-secondary assign-link-btn" data-id="${s}">
          ${i?`🔄 ${n("reassign")}`:`🔗 ${n("assign_link")}`}
        </button>
        <button class="btn btn-ghost btn-icon write-tag-btn" data-id="${s}" title="Write to this tag" aria-label="Write to tag ${p(t.label)}">
          📡
        </button>
        <button class="btn btn-ghost btn-icon delete-tag-btn" data-id="${s}" title="Delete tag" aria-label="Delete tag ${p(t.label)}">
          🗑️
        </button>
      </div>
    </div>
  `}function nc(t){const e=r=>f.t(r),n=async()=>{const r=await Q.isSupported();U({title:e("register_tag"),content:`
        <div class="form-group">
          <label class="form-label" for="tagLabel">Tag Name</label>
          <input class="form-input" type="text" id="tagLabel" name="label"
            placeholder="e.g. Blue Bracelet #1" required>
        </div>
        <div class="form-group">
          <label class="form-label" for="tagSerial">Serial Number (optional)</label>
          <div style="display: flex; gap: 8px;">
            <input class="form-input" type="text" id="tagSerial" name="serialNumber"
              placeholder="${r?"Tap 'Scan' to read tag":"Enter serial number manually (optional)"}" style="flex: 1;">
            ${r?'<button class="btn btn-secondary" id="scanTagBtn" type="button">Scan</button>':""}
          </div>
        </div>
      `,submitLabel:"Register",onSubmit:()=>{const s=st();if(!s.label){w("Please enter a tag name","warning");return}try{f.createTag(s),F(),w(`Tag "${s.label}" registered!`,"success"),Je()}catch(a){w(a.message,"error")}}}),r&&document.getElementById("scanTagBtn")?.addEventListener("click",async s=>{const a=s.target,c=document.getElementById("tagSerial");if(!c)return;a.disabled=!0;const o=a.textContent;a.innerHTML='<span class="spinner"></span> Scanning...';try{const l=await Q.readTag();if(l.serialNumber)c.value=l.serialNumber,a.innerHTML="✅ Scanned",w("Tag scanned successfully!","success");else throw new Error("No serial number found on tag")}catch(l){a.innerHTML=o,w(l.message,"error")}finally{a.disabled=!1}})};document.getElementById("addTagBtn")?.addEventListener("click",n),document.getElementById("emptyAddTag")?.addEventListener("click",n),document.getElementById("tagsList")?.addEventListener("click",r=>{const s=r.target.closest(".assign-link-btn");if(s){const o=f.getTag(s.dataset.id);if(!o)return;if(t.length===0){w("No links available. Create a link first.","warning");return}U({title:`${e("assign_link")} to "${o.label}"`,content:`
          <div class="form-group">
            <label class="form-label">Select a link to assign</label>
            <select class="form-select" name="linkId">
              <option value="">— Choose a link —</option>
              ${t.map(l=>`
                <option value="${p(l.id)}" ${o.assignedLinkId===l.id?"selected":""}>
                  ${p(l.title)} — ${p(l.url)}
                </option>
              `).join("")}
            </select>
          </div>
        `,submitLabel:"Assign",onSubmit:()=>{const l=st();if(!l.linkId){w("Please select a link","warning");return}try{f.assignLinkToTag(o.id,l.linkId),F(),w(`Link assigned to "${o.label}"`,"success"),Je()}catch(u){w(u.message,"error")}}});return}if(r.target.closest(".write-tag-btn")){M("/writer");return}const c=r.target.closest(".delete-tag-btn");if(c){const o=f.getTag(c.dataset.id);if(!o)return;U({title:"Delete Tag",content:`<p>Are you sure you want to delete <strong>"${p(o.label)}"</strong>?</p>`,submitLabel:"Delete",onSubmit:()=>{f.deleteTag(o.id),F(),w("Tag deleted","info"),Je()}});return}});let i;document.getElementById("tagSearch")?.addEventListener("input",r=>{i&&clearTimeout(i),i=setTimeout(()=>{const s=r.target.value.toLowerCase();document.querySelectorAll(".tag-row").forEach(a=>{const c=!s||a.dataset.search.includes(s);a.style.display=c?"":"none"})},300)})}function ic(){const t=document.getElementById("page-content");if(!t)return;const e=f.links,n=f.tags,i=f.nfcCompat;t.innerHTML=`
    ${re("NFC Writer","Program your tags with digital menu links")}

    <div class="page-container">
      ${i.platform==="ios-web"?rc(e):ac(e,n,i)}
    </div>
  `,i.platform==="ios-web"?sc():oc()}function rc(t){return`
    <!-- iOS Reading Info -->
    <div class="ios-hero card animate-fade-up">
      <div class="ios-hero-icon">📱</div>
      <h2>Your iPhone Reads Tags Natively</h2>
      <p class="ios-hero-desc">
        Just tap any programmed NFC tag on the top of your iPhone — it will automatically open the link in Safari. Using Cloud Links, you can update the destination URL instantly from the app without ever needing to rewrite the physical tag!
      </p>
      <div class="ios-how-it-works">
        <div class="ios-step">
          <span class="ios-step-num">1</span>
          <span>Wake your iPhone screen</span>
        </div>
        <div class="ios-step">
          <span class="ios-step-num">2</span>
          <span>Hold NFC tag near the top edge</span>
        </div>
        <div class="ios-step">
          <span class="ios-step-num">3</span>
          <span>Tap the notification to open the link</span>
        </div>
      </div>
    </div>

    <!-- Write from Android -->
    <div class="card animate-fade-up" style="animation-delay: 0.1s">
      <div class="card-header">
        <h2 class="card-title">✍️ Writing Tags</h2>
      </div>
      <div class="ios-write-info">
        <p>To <strong>write</strong> a new URL to an NFC card, you'll need <strong>Chrome on an Android device</strong>. Apple doesn't allow web apps to write to NFC tags.</p>

        <div class="ios-write-options">
          <div class="ios-option">
            <span class="ios-option-icon">🤖</span>
            <div>
              <strong>Option 1: Use an Android phone</strong>
              <p>Open this app in Chrome on any Android device and use the Writer page to program your tags.</p>
            </div>
          </div>
          <div class="ios-option">
            <span class="ios-option-icon">📋</span>
            <div>
              <strong>Option 2: Copy the link & use an NFC app</strong>
              <p>Copy the URL below and use a third-party NFC writer app (like NFC Tools) on your iPhone. (Because of Dynamic Redirection, you only have to do this once per tag!)</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Copy -->
    <div class="card animate-fade-up" style="animation-delay: 0.15s">
      <div class="card-header">
        <h2 class="card-title">📋 Quick Copy Link</h2>
      </div>
      <div class="ios-copy-section">
        ${t.length===0?`
          <div class="empty-state" style="padding: var(--space-lg) 0">
            <p class="empty-state-desc">No links available. Create a link first from the Links page.</p>
          </div>
        `:`
          <select class="form-select" id="iosCopySelect" aria-label="Select a link to copy">
            <option value="">— Choose a link —</option>
            ${t.map(e=>`<option value="${p(e.url)}" data-title="${p(e.title)}">${p(e.title)} — ${p(e.url)}</option>`).join("")}
          </select>
          <div class="ios-copy-preview" id="iosCopyPreview" style="display: none;">
            <code class="ios-copy-url" id="iosCopyUrl"></code>
            <button class="btn btn-primary" id="iosCopyBtn">
              <span aria-hidden="true">📋</span> Copy URL
            </button>
          </div>
        `}
      </div>
    </div>

    <!-- Compatible Devices -->
    <div class="card animate-fade-up" style="animation-delay: 0.2s">
      <div class="card-header">
        <h2 class="card-title">📖 iPhone NFC Compatibility</h2>
      </div>
      <div class="ios-compat-table">
        <div class="ios-compat-row">
          <span class="ios-compat-device">iPhone 7 – X</span>
          <span class="badge badge-warning">Read via app only</span>
        </div>
        <div class="ios-compat-row">
          <span class="ios-compat-device">iPhone XS / XR and later</span>
          <span class="badge badge-success">✅ Background reading</span>
        </div>
        <div class="ios-compat-row">
          <span class="ios-compat-device">iOS 13+</span>
          <span class="badge badge-info">Required for NDEF</span>
        </div>
      </div>
    </div>
  `}function sc(){const t=document.getElementById("iosCopySelect"),e=document.getElementById("iosCopyPreview"),n=document.getElementById("iosCopyUrl"),i=document.getElementById("iosCopyBtn");t?.addEventListener("change",()=>{const r=t.value;r&&e&&n?(n.textContent=r,e.style.display="flex"):e&&(e.style.display="none")}),i?.addEventListener("click",async()=>{const r=t?.value;if(r)try{await navigator.clipboard.writeText(r),i.innerHTML='<span aria-hidden="true">✅</span> Copied!',w("URL copied to clipboard!","success"),setTimeout(()=>{i.innerHTML='<span aria-hidden="true">📋</span> Copy URL'},2e3)}catch{const s=document.createElement("textarea");s.value=r,s.style.position="fixed",s.style.opacity="0",document.body.appendChild(s),s.select(),document.execCommand("copy"),document.body.removeChild(s),i.innerHTML='<span aria-hidden="true">✅</span> Copied!',w("URL copied to clipboard!","success"),setTimeout(()=>{i.innerHTML='<span aria-hidden="true">📋</span> Copy URL'},2e3)}})}function ac(t,e,n){const i=n.supported;return`
      ${i?"":`
        <div class="card nfc-compat-warning animate-fade-up">
          <div class="nfc-compat-icon">⚠️</div>
          <h3>NFC Not Available</h3>
          <p>${p(n.message)}</p>
          <p class="nfc-compat-note">You can still manage links and tags — just use an Android device with Chrome to write them.</p>
        </div>
      `}

      <div class="writer-layout">
        <!-- Step 1: Select what to write -->
        <div class="writer-step card animate-fade-up" style="animation-delay: 0.1s">
          <div class="writer-step-header">
            <span class="writer-step-num">1</span>
            <h2>Select Link</h2>
          </div>

          <div class="writer-link-selector">
            ${t.length===0?`
              <div class="empty-state" style="padding: var(--space-lg) 0">
                <p class="empty-state-desc">No links available. Create a link first from the Links page.</p>
              </div>
            `:`
              <div class="form-group">
                <label class="form-label" for="writerLinkSelect">Destination Link</label>
                <select class="form-select" id="writerLinkSelect">
                  <option value="">— Select a link —</option>
                  ${t.map(r=>`<option value="${p(r.id)}">${p(r.icon||"🔗")} ${p(r.title)}</option>`).join("")}
                </select>
              </div>

              <div class="form-group-row" style="margin-top: var(--space-md)">
                <div class="form-info">
                  <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem">
                    <label class="form-label" for="lockTagToggle" style="margin-bottom:0">Lock Tag (Read-Only)</label>
                    <span class="badge ${f.isPremium()?"badge-info":"badge-secondary"}">${f.isPremium()?"Pro":"Pro Feature"}</span>
                  </div>
                  <label class="toggle-switch ${f.isPremium()?"":"disabled"}">
                    <input type="checkbox" id="lockTagToggle" ${f.isPremium()?"":"disabled"}>
                    <span class="toggle-slider"></span>
                  </label>
                  <p class="text-sm text-muted" style="margin-top: 0.5rem">Permanent. Once locked, the tag cannot be erased or rewritten.</p>
                </div>
              </div>

              <div class="writer-link-preview" id="writerLinkPreview" style="display: none;">
                <span class="preview-label">Destination URL:</span>
                <code class="preview-url" id="previewUrl"></code>
              </div>
            `}
          </div>
        </div>

        <!-- Step 2: Optional tag assignment -->
        <div class="writer-step card animate-fade-up" style="animation-delay: 0.15s">
          <div class="writer-step-header">
            <span class="writer-step-num">2</span>
            <h2>Assign to Tag (Optional)</h2>
          </div>

          <div class="form-group">
            <label class="form-label" for="writerTagSelect">Registered Tag</label>
            <select class="form-select" id="writerTagSelect" aria-label="Assign to a tag">
              <option value="">— No specific tag —</option>
              ${e.map(r=>`<option value="${p(r.id)}">${p(r.label)}${r.serialNumber?` (${p(r.serialNumber)})`:""} ${r.assignedLinkId?"(Assigned)":"(Unassigned)"}</option>`).join("")}
            </select>
          </div>

          <div class="form-group" style="margin-top: calc(var(--space-sm) * -1)">
            <label class="checkbox-container" style="display: flex; align-items: center; gap: var(--space-sm); font-size: var(--font-size-sm); cursor: pointer;">
              <input type="checkbox" id="sequentialMode">
              <span><strong>Sequential Mode</strong> (Auto-advance to next tag after writing)</span>
            </label>
          </div>
        </div>

        <!-- Step 3: Write -->
        <div class="writer-step card animate-fade-up" style="animation-delay: 0.2s">
          <div class="writer-step-header">
            <span class="writer-step-num">3</span>
            <h2>Write to Tag</h2>
          </div>

          <div class="writer-action-area" id="writerActionArea">
            <div class="nfc-tap-target" id="nfcTapTarget">
              <div class="nfc-tap-icon-wrap">
                <div class="nfc-tap-icon" aria-hidden="true">📡</div>
                <div class="nfc-ring"></div>
                <div class="nfc-ring"></div>
                <div class="nfc-ring"></div>
              </div>
              <p class="nfc-tap-label">Tap your NFC tag to write</p>
            </div>

            <button class="btn btn-primary btn-lg" id="writeBtn" ${i?"":"disabled"}>
              <span aria-hidden="true">📡</span> Write to Tag
            </button>

            <div class="writer-status" id="writerStatus" style="display: none;"></div>
          </div>
        </div>
      </div>
    `}function oc(){const t=document.getElementById("writerLinkSelect"),e=document.getElementById("writerTagSelect"),n=document.getElementById("writeBtn"),i=document.getElementById("writerLinkPreview"),r=document.getElementById("previewUrl"),s=document.getElementById("writerStatus"),a=document.getElementById("nfcTapTarget");t?.addEventListener("change",()=>{const c=f.getLink(t.value);c&&i&&r?(i.style.display="block",r.textContent=c.url):i&&(i.style.display="none")}),n?.addEventListener("click",async()=>{const c=t?.value;if(!c){w("Please select a link first","warning");return}const o=f.getLink(c);if(!o){w("Selected link not found","error");return}n.disabled=!0,n.innerHTML='<span class="spinner"></span> Hold tag near device...',a?.classList.add("active"),s&&(s.style.display="block",s.className="writer-status status-writing",s.innerHTML='<span class="spinner"></span> Waiting for NFC tag... Hold the tag near your device.');try{const l=e?.value,u=document.getElementById("lockTagToggle")?.checked||!1,d=l?f.getTag(l):null;s&&(s.className="writer-status info animate-pulse",s.innerHTML=`<span>📡</span> Preparing to program <strong>${p(d?.label||"tag")}</strong>...`);const g=f.settings;let h=o.url;if(g.dynamicRedirection&&l&&(h=`${window.location.origin}/#/r/${l}`),await Q.writeTag(h,{lock:u}),l){if(!f.assignLinkToTag(l,c))throw new Error("Failed to update tag in database");u&&f.updateTag(l,{isLocked:!0})}if(s&&(s.className="writer-status status-success",s.innerHTML=`
          <span class="status-icon">✅</span>
          <div>
            <strong>Tag written successfully!</strong>
            <p>URL: ${p(h)}</p>
          </div>
        `),document.getElementById("sequentialMode")?.checked&&e){const _=e.selectedIndex+1;if(_<e.options.length){e.selectedIndex=_;const x=f.getTag(e.value);s&&(s.innerHTML+=`<p style="margin-top: var(--space-sm); color: var(--color-primary-light);"><strong>Ready for next: ${p(x?.label||"Next Tag")}</strong></p>`)}else w("All tags in list programmed!","success")}w("NFC tag written successfully!","success")}catch(l){s&&(s.className="writer-status status-error",s.innerHTML=`
          <span class="status-icon">❌</span>
          <div>
            <strong>Write failed</strong>
            <p>${p(l.message)}</p>
          </div>
        `),w(l.message,"error")}finally{n.disabled=!1,n.innerHTML="<span>📡</span> Write to Tag",a?.classList.remove("active")}})}function ae(){const t=document.getElementById("page-content");if(!t)return;const e=f.settings,n=f.is2FAEnabled,i=f.security2FA,r=n?f.getTrusted2FADeviceInfo():null,s=!!r,a=r?.trustedAt?new Date(r.trustedAt).toLocaleDateString():null,c=i?.enabledAt?new Date(i.enabledAt).toLocaleDateString():null,o=Array.isArray(i?.backupCodes)?i.backupCodes.length:0;t.innerHTML=`
    ${re("Settings","Configure your NFC management environment")}

    <div class="page-container">
      <div class="card animate-fade-up">
        <div class="card-header">
          <h2 class="card-title">General Settings</h2>
        </div>
        <div class="settings-form">
          <div class="form-group">
            <label class="form-label" for="brandName">Brand Name</label>
            <input class="form-input" type="text" id="brandName" value="${p(e.brandName||"")}" placeholder="e.g. My Awesome Brand">
          </div>
          
          <div class="form-group">
            <label class="form-label" for="themeSelect">Theme</label>
            <select class="form-select" id="themeSelect">
              <option value="system" ${e.theme==="system"?"selected":""}>System Default</option>
              <option value="light" ${e.theme==="light"?"selected":""}>Light Mode</option>
              <option value="dark" ${e.theme==="dark"?"selected":""}>Dark Mode</option>
            </select>
          </div>
          
          <div class="settings-divider"></div>

          <div>
            <div class="form-group">
              <label class="form-label" for="restaurantName">Restaurant Name</label>
              <input class="form-input" type="text" id="restaurantName" value="${p(e.restaurantName||"")}" placeholder="e.g. La Trattoria">
            </div>
          </div>

          <div class="settings-divider"></div>

          <div class="form-group-row">
            <div class="form-info">
              <span class="form-label" id="biometricsLabel">Biometric Authentication</span>
              <p class="form-desc" id="biometricsDesc">Use FaceID or TouchID to unlock administrative settings.</p>
            </div>
            <label class="switch">
              <input type="checkbox" id="useBiometrics" aria-labelledby="biometricsLabel" aria-describedby="biometricsDesc" ${e.useBiometrics?"checked":""}>
              <span class="slider round"></span>
            </label>
          </div>

          <div class="settings-actions">
            <button class="btn btn-primary" id="saveSettingsBtn">Save Changes</button>
          </div>
        </div>
      </div>

      <div class="card animate-fade-up" style="margin-top: 1.5rem;">
        <div class="card-header" style="display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap;">
          <h2 class="card-title">Two-Factor Authentication (2FA)</h2>
          <span class="badge ${n?"badge-success":"badge-warning"}">
            ${n?"● Active & Protected (RFC 6238)":"Not Configured"}
          </span>
        </div>
        <div class="settings-form">
          <p class="form-desc" style="margin-bottom: 1rem;">
            Add an extra layer of account security using Time-Based One-Time Passwords (RFC 6238 TOTP). Works directly with your Google Sign-In account (${p(f.user?.email||"Google Account")}) without requiring a password. Compatible with Google Authenticator, Apple Passwords, Authy, and 1Password — 100% free with zero SMS fees.
          </p>

          ${n?`
            <div style="display: flex; flex-wrap: wrap; gap: 1.25rem; margin-bottom: 1rem; font-size: 0.9rem; opacity: 0.9;">
              ${c?`<div><strong>Activated:</strong> ${p(c)}</div>`:""}
              <div><strong>Remaining Backup Codes:</strong> ${o}</div>
              <div>
                <strong>This Device:</strong>
                ${s?`Trusted${a?` (since ${p(a)})`:""}`:"Not Trusted (will prompt on next sign-in)"}
              </div>
            </div>
            <div class="settings-actions" style="display: flex; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 0.75rem;">
              ${s?'<button type="button" class="btn btn-secondary" id="untrust2faDeviceBtn">Remove Trust for This Device</button>':'<button type="button" class="btn btn-secondary" id="trust2faDeviceBtn">Trust This Device</button>'}
              <button type="button" class="btn btn-secondary" id="revokeAll2faDevicesBtn">Revoke All Trusted Devices</button>
            </div>
            <div class="settings-actions" style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
              <button type="button" class="btn btn-secondary" id="reconfigure2faBtn">Reconfigure / Re-enable on New Device</button>
              <button type="button" class="btn btn-danger" id="disable2faBtn">Disable 2FA</button>
            </div>
          `:`
            <p class="form-desc" style="margin-bottom: 1.25rem;">
              Protect your NFC tags, redirects, and account even if your Google sign-in session is active on another device. You can enable, disable, or re-enable 2FA with fresh keys at any time.
            </p>
            <div class="settings-actions">
              <button type="button" class="btn btn-primary" id="enable2faBtn">Enable Two-Factor Authentication</button>
            </div>
          `}
        </div>
      </div>
    </div>
  `,cc()}function cc(){const t=document.getElementById("saveSettingsBtn"),e=document.getElementById("enable2faBtn"),n=document.getElementById("trust2faDeviceBtn"),i=document.getElementById("untrust2faDeviceBtn"),r=document.getElementById("revokeAll2faDevicesBtn"),s=document.getElementById("reconfigure2faBtn"),a=document.getElementById("disable2faBtn");e?.addEventListener("click",()=>{Me(()=>ae())}),n?.addEventListener("click",()=>{f.trustCurrentDevice()&&(w("This device is now trusted — 2FA won't be asked here.","success"),ae())}),i?.addEventListener("click",()=>{f.clearTrustedDevice(),w("Removed device trust. You will be asked for 2FA next sign-in.","info"),ae()}),r?.addEventListener("click",()=>{f.revokeAllTrustedDevices()&&(w("All trusted devices have been revoked.","info"),ae())}),s?.addEventListener("click",()=>{Me(()=>ae())}),a?.addEventListener("click",()=>{yr(()=>ae())}),t?.addEventListener("click",()=>{const c=document.getElementById("brandName").value,o=document.getElementById("restaurantName").value,l=document.getElementById("useBiometrics").checked,u=document.getElementById("themeSelect").value;f.updateSettings({brandName:c,restaurantName:o,useBiometrics:l,theme:u}),f.saveNow()&&w(f.t("settingsSaved"),"success"),c&&(document.title=c)})}function lc(){const t=document.getElementById("page-content");if(!t)return;const e=f.analytics,n=f.links,i=e.length,r=Date.now()-864e5,s=e.filter(o=>{const l=typeof o.timestamp=="number"?o.timestamp:Date.parse(o.timestamp);return Number.isFinite(l)&&l>r}).length,a=[...n].sort((o,l)=>(l.clicks||0)-(o.clicks||0)).slice(0,5),c=[...e].sort((o,l)=>{const u=typeof o.timestamp=="number"?o.timestamp:Date.parse(o.timestamp)||0;return(typeof l.timestamp=="number"?l.timestamp:Date.parse(l.timestamp)||0)-u}).slice(0,10);t.innerHTML=`
        <div class="page-header">
            <div>
                <h1 class="page-title">Analytics</h1>
                <p class="page-subtitle">Track engagement and customer scans</p>
            </div>
            <button class="btn btn-secondary" id="exportCsvBtn">
                <span aria-hidden="true">📊</span> Export CSV
            </button>
        </div>

        <div class="page-container">
            <div class="stats-grid">
                <div class="stat-card animate-fade-up">
                    <div class="stat-label">Total Lifetime Scans</div>
                    <div class="stat-value">${i}</div>
                    <div class="stat-trend trend-up">↑ Scans from all tags</div>
                </div>
                <div class="stat-card animate-fade-up" style="animation-delay: 0.1s">
                    <div class="stat-label">Last 24 Hours</div>
                    <div class="stat-value">${s}</div>
                    <div class="stat-trend ${s>0?"trend-up":""}">Engagement today</div>
                </div>
            </div>

            <div class="card-glass animate-fade-up" style="margin-top: var(--space-xl); animation-delay: 0.2s">
                <h2 class="section-title">Top Performing Links</h2>
                <div class="analytics-list">
                    ${a.length===0?'<p class="empty-state-desc">No scan data yet.</p>':a.map(o=>`
                        <div class="analytics-item">
                            <div class="analytics-info">
                                <span class="analytics-icon">${p(o.icon||"🔗")}</span>
                                <div>
                                    <div class="analytics-name">${p(o.title)}</div>
                                    <div class="analytics-url">${p(o.url)}</div>
                                </div>
                            </div>
                            <div class="analytics-count">
                                <span class="count-number">${Number(o.clicks)||0}</span>
                                <span class="count-label">scans</span>
                            </div>
                        </div>
                    `).join("")}
                </div>
            </div>

            <div class="card-glass animate-fade-up" style="margin-top: var(--space-xl); animation-delay: 0.3s">
                <h2 class="section-title">Recent Activity</h2>
                <div class="recent-scans">
                    ${c.length===0?'<p class="empty-state-desc">Waiting for first scan...</p>':c.map(o=>{const l=f.getLink(o.linkId)||f.getPublicLink(o.linkId),u=o.tagId?f.getTag(o.tagId)||f.getPublicTag(o.tagId):null,d=new Date(o.timestamp).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});return`
                            <div class="scan-log-item">
                                <div class="scan-time">${p(d)}</div>
                                <div class="scan-details">
                                    <strong>${p(l?.title||"Unknown")}</strong> scanned via 
                                    <span>${p(u?.label||"Direct Link")}</span>
                                </div>
                            </div>
                        `}).join("")}
                </div>
            </div>
        </div>
    `,document.getElementById("exportCsvBtn")?.addEventListener("click",()=>{const o=f.exportToCSV();if(!o){w("No data to export yet!","warning");return}const l=new Blob([o],{type:"text/csv;charset=utf-8;"}),u=window.URL.createObjectURL(l),d=document.createElement("a");d.setAttribute("hidden",""),d.setAttribute("href",u),d.setAttribute("download",`nfc_analytics_${new Date().toISOString().split("T")[0]}.csv`),document.body.appendChild(d),d.click(),document.body.removeChild(d),window.URL.revokeObjectURL(u)})}const Pi=[{id:"restaurant",name:"🍴 Restaurant & Cafe",description:"Set up digital menus and Google Reviews.",links:[{title:"Digital Menu",url:"https://example.com/menu",icon:"📜"},{title:"Google Review",url:"https://g.page/r/your-id/review",icon:"⭐"},{title:"Instagram",url:"https://instagram.com/your-restaurant",icon:"📸"}]},{id:"hospitality",name:"🏨 Hospitality & Hotels",description:"Guest services, Wi-Fi, and check-in portals.",links:[{title:"Guest Services",url:"https://example.com/services",icon:"🛎️"},{title:"Wi-Fi Portal",url:"https://example.com/wifi",icon:"📶"},{title:"Area Guide",url:"https://example.com/guide",icon:"🗺️"}]},{id:"business",name:"💼 Digital Business Card",description:"Share your LinkedIn, vCard, and Portfolio.",links:[{title:"LinkedIn Profile",url:"https://linkedin.com/in/username",icon:"🔗"},{title:"Portfolio Website",url:"https://yourportfolio.com",icon:"🌐"},{title:"Download vCard",url:"https://example.com/contact.vcf",icon:"📇"}]}];function dc(){const t=document.getElementById("page-content");t&&(t.innerHTML=`
        ${re("Business Templates","Quickly set up your NFC tags with industry presets")}

        <div class="page-container">
            <div class="templates-grid">
                ${Pi.map(e=>`
                    <div class="card-glass template-card animate-fade-up">
                        <div class="template-header">
                            <h2 class="template-title">${p(e.name)}</h2>
                            <p class="template-desc">${p(e.description)}</p>
                        </div>
                        <div class="template-preview">
                            ${e.links.map(n=>`
                                <div class="template-link-pill">
                                    <span>${p(n.icon)}</span> ${p(n.title)}
                                </div>
                            `).join("")}
                        </div>
                        <div class="template-footer" style="margin-top: auto;">
                            <button class="btn btn-primary template-apply-btn w-full" data-id="${p(e.id)}">
                                Use Template
                            </button>
                        </div>
                    </div>
                `).join("")}
            </div>
        </div>
    `,t.querySelectorAll(".template-apply-btn").forEach(e=>{e.addEventListener("click",()=>{const n=e.getAttribute("data-id"),i=Pi.find(r=>r.id===n);i&&confirm(`Apply "${i.name}" template? This will add 3 pre-configured links.`)&&(i.links.forEach(r=>{f.createLink({title:r.title,url:r.url,icon:r.icon,category:i.id})}),w(`${i.name} links added!`,"success"),M("/links"))})}))}function Y(){const t=document.getElementById("page-content");if(!t)return;const e=f.user,n=f.subscription,i=f.isPremium(),r=f.is2FAEnabled,s=f.security2FA,a=r?f.getTrusted2FADeviceInfo():null,c=!!a,o=a?.trustedAt?new Date(a.trustedAt).toLocaleDateString():null,l=Array.isArray(s?.backupCodes)?s.backupCodes.length:0,u=n.trialEndsAt?new Date(n.trialEndsAt).toLocaleDateString():null,d=y=>f.t(y),g=n.tier==="pro"?"Professional":u&&i?d("pro_trial"):i?"Pro Access":d("free_tier"),h=n.tier==="pro"?"Renews on next billing cycle":u?`Trial ends on <strong>${p(u)}</strong>`:"Full Pro access enabled";t.innerHTML=`
        ${re(d("profile"),d("profile_sub"))}

        <div class="page-container animate-fade-in">
            <div class="grid grid-2">
                <!-- User Profile Card -->
                <div class="card-glass">
                    <div class="card-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
                        <h3 class="card-title">${d("user_account")}</h3>
                        <span class="badge ${r?"badge-success":"badge-warning"}">
                            ${r?"● 2FA Active":"2FA Not Configured"}
                        </span>
                    </div>
                    <div class="profile-info">
                        <div class="profile-avatar">
                            ${e?.photoURL&&z(e.photoURL)?`<img src="${p(e.photoURL)}" alt="Avatar">`:`<div class="avatar-placeholder">${p(e?.displayName?.[0]||"U")}</div>`}
                        </div>
                        <div class="profile-details">
                            <div class="profile-name">${p(e?.displayName||"Tocaito User")}</div>
                            <div class="profile-email">${p(e?.email||"authenticated via device")}</div>
                            <div style="font-size: 0.76rem; color: var(--color-primary); margin-top: 4px; font-weight: 600;">
                                Signed in with Google Account
                            </div>
                        </div>
                    </div>

                    <!-- Two-Factor Authentication Box -->
                    <div style="margin-top: 1.5rem; padding: 1rem; border-radius: var(--radius-md, 12px); background: rgba(255, 255, 255, 0.04); border: 1px solid var(--border-color, rgba(255, 255, 255, 0.1));">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; flex-wrap: wrap; gap: 6px;">
                            <span style="font-size: 0.88rem; font-weight: 700; color: var(--text-primary);">Two-Factor Authentication (2FA)</span>
                            <span style="font-size: 0.74rem; font-weight: 600; color: ${r?"var(--color-primary, #10b981)":"#f59e0b"};">
                                ${r?`${l} backup codes left`:"Recommended for Google accounts"}
                            </span>
                        </div>
                        <p style="font-size: 0.8rem; color: var(--text-secondary); line-height: 1.45; margin-bottom: ${r?"0.65rem":"1rem"};">
                            ${r?"Your Google account is protected with free RFC 6238 TOTP (Google Authenticator, Apple Passwords, Authy, 1Password).":"Add free 2FA to your Google account with zero SMS fees. A 6-digit authenticator code will be required when signing in."}
                        </p>
                        ${r?`
                            <p style="font-size: 0.76rem; color: var(--text-secondary); margin-bottom: 0.85rem;">
                                <strong>This Device:</strong>
                                ${c?`Trusted${o?` (since ${p(o)})`:""} — 2FA skipped on sign-in`:"Not Trusted (will prompt on next sign-in)"}
                            </p>
                        `:""}
                        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                            ${r?`
                                ${c?`
                                    <button type="button" class="btn btn-secondary btn-sm" id="profile-untrust-2fa-btn">
                                        Remove Trust for This Device
                                    </button>
                                `:`
                                    <button type="button" class="btn btn-secondary btn-sm" id="profile-trust-2fa-btn">
                                        Trust This Device
                                    </button>
                                `}
                                <button type="button" class="btn btn-secondary btn-sm" id="profile-revoke-2fa-btn">
                                    Revoke All Trusted Devices
                                </button>
                                <button type="button" class="btn btn-secondary btn-sm" id="profile-reconfigure-2fa-btn">
                                    🔄 Re-enable / New Key
                                </button>
                                <button type="button" class="btn btn-danger btn-sm" id="profile-disable-2fa-btn">
                                    Disable 2FA
                                </button>
                            `:`
                                <button type="button" class="btn btn-primary btn-sm" id="profile-enable-2fa-btn">
                                    🛡️ Enable Free 2FA for Google Account
                                </button>
                            `}
                        </div>
                    </div>

                    <div class="card-actions" style="margin-top: 1.5rem">
                        <button class="btn btn-secondary btn-sm" id="logout-btn">${d("logout")}</button>
                    </div>
                </div>

                <!-- Subscription Status Card -->
                <div class="card-glass ${i?"card-pro":""}">
                    <div class="card-header">
                        <h3 class="card-title">${d("current_plan")}</h3>
                        <span class="badge ${i?"badge-primary":"badge-secondary"}">
                            ${p(g)}
                        </span>
                    </div>
                    
                    <div class="subscription-card-body">
                        ${i?`
                            <p class="text-secondary">${d("pro_desc")}</p>
                            <ul class="plan-features">
                                <li class="feat-enabled">Advanced Analytics</li>
                                <li class="feat-enabled">Industry Templates</li>
                                <li class="feat-enabled">Unlimited Tags</li>
                                <li class="feat-enabled">Biometric Security</li>
                            </ul>
                            <p class="text-sm text-muted" style="margin-top: 1rem">
                                ${h}
                            </p>
                            <div class="card-actions" style="margin-top: 1.5rem">
                                <button class="btn btn-secondary w-full" id="manage-sub-btn">Manage Subscription (Stripe)</button>
                            </div>
                        `:`
                            <p class="text-secondary">${d("free_desc")}</p>
                            <ul class="plan-features">
                                <li class="feat-disabled">Analytics Dashboard</li>
                                <li class="feat-disabled">Business Templates</li>
                                <li class="feat-disabled">Geo-tagging & Locking</li>
                                <li>Max 3 NFC Tags</li>
                            </ul>
                            <div class="card-actions" style="margin-top: 1.5rem">
                                <button class="btn btn-primary w-full" id="upgrade-btn">${d("upgrade_pro")}</button>
                                ${n.trialStartedAt?"":`
                                    <button class="btn btn-secondary w-full" id="start-trial-btn" style="margin-top: 0.5rem">${d("start_trial")}</button>
                                `}
                            </div>
                        `}
                    </div>
                </div>

                <!-- Refer a Friend Card -->
                <div class="card-glass" style="grid-column: 1 / -1;">
                    <div class="card-header">
                        <h3 class="card-title">🎁 ${d("refer_friend")}</h3>
                    </div>
                    <div class="subscription-card-body">
                        <p class="text-secondary" style="margin-bottom: 1rem;">
                            ${d("refer_desc")}
                        </p>
                        <div class="form-group" style="display: flex; gap: var(--space-sm);">
                            <input class="form-input" style="flex:1;" type="text" readonly id="referralLink" value="https://nfc-manager-fv96.web.app/?ref=${p(e?.id||"early-tester")}">
                            <button class="btn btn-primary" id="copyReferralBtn">${d("copy_link")}</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Plan Comparison Table -->
            <div class="card-glass" style="margin-top: 2rem">
                <div class="card-header">
                    <h3 class="card-title">${d("plan_comparison")}</h3>
                </div>
                <table class="comparison-table">
                    <thead>
                        <tr>
                            <th>Feature</th>
                            <th>Free</th>
                            <th>Pro</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>NFC Tag Management</td>
                            <td>3 Tags</td>
                            <td>Unlimited</td>
                        </tr>
                        <tr>
                            <td>Dynamic Redirection</td>
                            <td>✅</td>
                            <td>✅</td>
                        </tr>
                        <tr>
                            <td>Analytics & CSV</td>
                            <td>❌</td>
                            <td>✅</td>
                        </tr>
                        <tr>
                            <td>Business Templates</td>
                            <td>❌</td>
                            <td>✅</td>
                        </tr>
                        <tr>
                            <td>Tag Locking (Security)</td>
                            <td>❌</td>
                            <td>✅</td>
                        </tr>
                        <tr>
                            <td>Geo-tagging Assets</td>
                            <td>❌</td>
                            <td>✅</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `,t.querySelector("#logout-btn")?.addEventListener("click",async()=>{await f.logout(),M("/login")}),t.querySelector("#profile-enable-2fa-btn")?.addEventListener("click",()=>{Me(()=>Y())}),t.querySelector("#profile-trust-2fa-btn")?.addEventListener("click",()=>{f.trustCurrentDevice()&&(w("This device is now trusted — 2FA won't be asked here.","success"),Y())}),t.querySelector("#profile-untrust-2fa-btn")?.addEventListener("click",()=>{f.clearTrustedDevice(),w("Removed device trust. You will be asked for 2FA next sign-in.","info"),Y()}),t.querySelector("#profile-revoke-2fa-btn")?.addEventListener("click",()=>{f.revokeAllTrustedDevices()&&(w("All trusted devices have been revoked.","info"),Y())}),t.querySelector("#profile-reconfigure-2fa-btn")?.addEventListener("click",()=>{Me(()=>Y())}),t.querySelector("#profile-disable-2fa-btn")?.addEventListener("click",()=>{yr(()=>Y())}),t.querySelector("#start-trial-btn")?.addEventListener("click",()=>{f.startTrial(),w("Premium trial started! Enjoy all features.","success"),Y()}),t.querySelector("#upgrade-btn")?.addEventListener("click",()=>{w("Stripe Checkout integration placeholder...","info"),setTimeout(()=>{f.upgrade(),w("Welcome to Pro! Plan activated.","success"),Y()},1500)}),t.querySelector("#copyReferralBtn")?.addEventListener("click",async()=>{const y=document.getElementById("referralLink");if(y)try{await navigator.clipboard.writeText(y.value),w("Referral link copied to clipboard!","success")}catch{y.select(),document.execCommand("copy"),w("Referral link copied to clipboard!","success")}})}function uc({id:t}){const e=document.getElementById("app");if(!e)return;const n=d=>f.t(d),i=f.getPublicTag(t);if(!i){e.innerHTML=`
            <div class="login-page">
                <div class="card-glass animate-fade-up" style="text-align:center; padding: 2.5rem; max-width: 450px">
                    <h1 style="font-size: 1.5rem; margin-bottom: 0.75rem;">Tag not found</h1>
                    <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">${n("tag_id")}: <code>${p(t)}</code></p>
                    <a href="#/dashboard" class="btn btn-primary w-full">${n("dashboard")}</a>
                </div>
            </div>
        `;return}const r=f.isAuthenticated,s=f.user?.email?.toLowerCase().trim()||"",a=i.ownerEmail?.toLowerCase().trim()||"",c=!!(a&&s&&a===s),o=!!i.assignedLinkId,l=o?f.getPublicLink(i.assignedLinkId):null;if(c&&o&&l&&z(l.url)){f.incrementClicks(l.id,i.id),e.innerHTML=`
            <div class="login-page">
                <div class="card-glass animate-fade-up" style="text-align:center; padding: 2.5rem; max-width: 450px">
                    <div class="stat-icon green" style="margin: 0 auto var(--space-md); font-size: 2.5rem; background: rgba(76, 175, 80, 0.1); width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center;">🔗</div>
                    <h1 style="font-size: 1.75rem; margin-bottom: 0.5rem;" class="text-gradient">${n("redirecting")}</h1>
                    <p style="color: var(--text-secondary); margin-bottom: 2rem;">
                        ${n("returning_in")} <span id="redirect-countdown" style="font-weight: 600; color: var(--text-primary);">3</span>s.
                    </p>
                    
                    <div style="display: flex; flex-direction: column; gap: var(--space-md);">
                        <a href="${p(l.url)}" class="btn btn-primary w-full" style="height: 52px; font-weight: 600;">
                            ${n("go_now")}
                        </a>
                        <button id="edit-destination-btn" class="btn btn-outline w-full" style="border-color: var(--border-color); color: var(--text-secondary);">
                            ${n("edit_destination")}
                        </button>
                        <a href="#/dashboard" style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.5rem;">${n("cancel")} & ${n("dashboard")}</a>
                    </div>
                </div>
            </div>
        `;let d=3;const g=document.getElementById("redirect-countdown"),h=setInterval(()=>{d--,g&&(g.textContent=String(d)),d<=0&&(clearInterval(h),z(l.url)&&(window.location.href=l.url))},1e3);return document.getElementById("edit-destination-btn")?.addEventListener("click",()=>{clearInterval(h),xi(i.id)}),()=>clearInterval(h)}const u=!c&&!f.isSuperAdmin();if(u&&a){if(o&&l&&z(l.url)){f.incrementClicks(l.id,i.id),window.location.href=l.url;return}e.innerHTML=`
            <div class="login-page">
                <div class="card-glass animate-fade-up" style="text-align:center; padding: 2.5rem; max-width: 450px">
                    <div class="stat-icon red" style="margin: 0 auto var(--space-md);">🔒</div>
                    <h1 style="font-size: 1.75rem; margin-bottom: 0.5rem;">${n("access_denied")}</h1>
                    <p style="color: var(--text-secondary); margin-bottom: 2rem;">
                        ${n("already_provisioned")}
                    </p>
                    <a href="#/dashboard" class="btn btn-primary w-full">${n("dashboard")}</a>
                </div>
            </div>
        `;return}if(u&&!a&&o&&l&&z(l.url)){f.incrementClicks(l.id,i.id),window.location.href=l.url;return}e.innerHTML=`
        <div class="login-page">
            <div class="card-glass animate-fade-up" style="text-align:center; padding: 2.5rem; max-width: 450px">
                <div class="stat-icon ${c?"green":"orange"}" style="margin: 0 auto var(--space-md); font-size: 2.5rem; background: ${c?"rgba(76, 175, 80, 0.1)":"rgba(255, 126, 68, 0.1)"}; width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center;">${c?"🎁":"📡"}</div>
                
                <h1 style="font-size: 1.75rem; margin-bottom: 0.5rem;" class="text-gradient">
                    ${n(c?"provisioned_welcome":"new_tag_detected")}
                </h1>
                <p style="color: var(--text-secondary); margin-bottom: 2rem; font-size: 0.95rem;">
                    ${n(c?"provisioned_desc":r?"unclaimed_desc":"login_to_activate")}
                </p>

                <div style="display: flex; flex-direction: column; gap: var(--space-md);">
                    ${r?`
                        <button id="activate-tag-btn" class="btn btn-primary w-full" style="height: 52px; font-weight: 600; background: ${c?"var(--color-success)":"var(--color-primary)"};">
                            ${n(c?"activate_tag":"claim_tag")}
                        </button>
                    `:`
                        <button id="login-to-claim-btn" class="btn btn-primary w-full" style="height: 52px; font-weight: 600;">
                            🔑 ${n("login_to_activate")}
                        </button>
                    `}

                    ${l&&z(l.url)?`
                        <a href="${p(l.url)}" id="skip-to-destination" class="btn btn-outline w-full" style="border-color: var(--border-color); color: var(--text-secondary);">
                            ${n("go_now")}
                        </a>
                        <a href="#/dashboard" style="font-size: 0.85rem; color: var(--text-muted);">${n("cancel")} & ${n("dashboard")}</a>
                    `:`
                        <a href="#/dashboard" style="font-size: 0.85rem; color: var(--text-muted);">${n("cancel")} & ${n("dashboard")}</a>
                    `}
                </div>
                
                <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--border-color); font-size: 0.75rem; color: var(--text-muted);">
                    ${n("tag_id")}: <span style="font-family: monospace; opacity: 0.8;">${p(t)}</span>
                </div>
            </div>
        </div>
    `,document.getElementById("activate-tag-btn")?.addEventListener("click",()=>{try{const d={status:"active",...a?{}:{ownerEmail:s||null}},g=f.updateTag(i.id,d);if(!g)throw new Error(n("error"));w(n("tag_registered"),"success"),xi(g.id)}catch(d){w(d.message,"error")}}),document.getElementById("login-to-claim-btn")?.addEventListener("click",()=>{sessionStorage.setItem("pending_tag_activation",t),M("/login")}),document.getElementById("skip-to-destination")?.addEventListener("click",()=>{l&&f.incrementClicks(l.id,i.id)})}function xi(t){const e=f.links,n=i=>f.t(i);U({title:`🔗 ${n("link_assigned")}`,content:`
            <p style="margin-bottom: var(--space-md); color: var(--text-secondary); font-size: 0.9rem;">What should happen when someone taps this tag?</p>
            <div class="form-group">
                <label class="form-label">${n("links")}</label>
                <select class="form-select" id="claim-link-select">
                    <option value="">— Select a saved link —</option>
                    ${e.map(i=>`<option value="${p(i.id)}">${p(i.icon)} ${p(i.title)}</option>`).join("")}
                </select>
            </div>
        `,submitLabel:`🚀 ${n("confirm")}`,onSubmit:()=>{const i=document.getElementById("claim-link-select").value;i&&(f.assignLinkToTag(t,i),w(n("link_assigned"),"success")),F(),M("/tags")}})}function vr(){const t=document.getElementById("page-content");if(!t)return;const e=f.stats,n=f.tags,i=r=>f.t(r);t.innerHTML=`
      ${re(i("admin_console"),i("manage_global"))}
      
      <div class="stats-grid">
        <div class="stat-card card-glass">
          <div class="stat-value">${e.totalTags}</div>
          <div class="stat-label">${i("global_tags")}</div>
        </div>
        <div class="stat-card card-glass">
          <div class="stat-value">${e.totalLinks}</div>
          <div class="stat-label">${i("global_links")}</div>
        </div>
        <div class="stat-card card-glass">
          <div class="stat-value">${e.totalClicks}</div>
          <div class="stat-label">${i("total_taps")}</div>
        </div>
      </div>

      <div class="section-card card-glass animate-fade-in" style="margin-top: 2rem;">
        <div class="card-header">
          <h2 class="card-title">🛡️ ${i("global_tags")}</h2>
        </div>

        <div class="table-container animate-fade-up" style="animation-delay: 0.1s">
          <table class="data-table">
            <thead>
              <tr>
                <th>Tag Label</th>
                <th>Serial / ID</th>
                <th>Owner / Client</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${n.length===0?`
                <tr>
                  <td colspan="6" style="text-align: center; padding: 3rem; color: var(--text-secondary);">
                    No tags registered in the system yet.
                  </td>
                </tr>
              `:n.map(r=>`
                <tr>
                  <td data-label="Tag Label">
                    <div style="font-weight: 600; color: var(--text-primary);">${p(r.label)}</div>
                    <div class="text-xs text-muted" style="font-size: 0.7rem;">ID: ${p(String(r.id||"").slice(0,8))}...</div>
                  </td>
                  <td data-label="Serial / ID"><code style="background: var(--bg-surface); padding: 2px 6px; border-radius: 4px;">${r.serialNumber?p(r.serialNumber):"—"}</code></td>
                  <td data-label="Owner / Client">
                    ${r.ownerEmail?`<div style="font-size: 0.85rem; color: var(--color-primary); font-weight: 500;">${p(r.ownerEmail)}</div>`:'<span class="text-muted" style="font-size: 0.8rem; font-style: italic;">Unassigned</span>'}
                  </td>
                  <td data-label="Status">
                    ${r.assignedLinkId?'<span class="badge badge-success">Active</span>':r.ownerEmail?'<span class="badge badge-warning">Provisioned</span>':'<span class="badge">Unassigned</span>'}
                  </td>
                  <td data-label="Created">${new Date(r.createdAt).toLocaleDateString()}</td>
                  <td data-label="Actions">
                    <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
                      <button class="btn btn-sm btn-outline assign-btn" data-tag-id="${p(r.id)}">${i("assign_to_client")}</button>
                    </div>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `,t.querySelectorAll(".assign-btn").forEach(r=>{r.addEventListener("click",()=>{const s=r.dataset.tagId,a=f.allClientEmails;U({title:`👥 ${i("assign_to_client")}`,content:`
                    <div class="form-group">
                        <label class="form-label" for="assign-email-select">${i("select_client")}</label>
                        <select class="form-select" id="assign-email-select">
                            <option value="">— Select an existing client —</option>
                            ${a.map(c=>`<option value="${p(c)}">${p(c)}</option>`).join("")}
                        </select>
                    </div>
                    <div style="text-align: center; margin: 1.5rem 0; position: relative;">
                        <hr style="border: none; border-top: 1px solid var(--border-color);">
                        <span style="position: absolute; top:50%; left:50%; transform: translate(-50%, -50%); background: var(--bg-surface-elevated); padding: 0 10px; font-size: 0.75rem; color: var(--text-muted);">OR</span>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="assign-email-custom">${i("new_client_email")}</label>
                        <input class="form-input" id="assign-email-custom" type="email" placeholder="client@example.com">
                    </div>
                `,submitLabel:i("assign_and_provision"),onSubmit:()=>{const c=document.getElementById("assign-email-select").value,l=document.getElementById("assign-email-custom").value.trim()||c;l&&l.includes("@")?f.assignTagToUser(s,l)&&(F(),w(`${i("success")}: Tag provisioned to ${l}`,"success"),vr()):w(i("error"),"error")}})})})}function Bi(t="system"){const e=["light","dark","system"].includes(t)?t:"system";document.documentElement.setAttribute("data-theme",e);const n=document.querySelector('meta[name="color-scheme"]');n&&n.setAttribute("content",e==="system"?"light dark":e)}function vn(t){return f.isAuthenticated?f.is2FAEnabled&&!f.is2FAVerified()?(mr(()=>t(),async()=>{await f.logout(),M("/login")}),!1):!0:(M("/login"),!1)}function _e(t){return()=>{if(vn(()=>(we(),ve(j()),t())))return we(),ve(j()),t()}}function wr(t){return()=>{if(vn(()=>{if(!f.isPremium()){M("/profile"),w("Premium feature. Start your trial or upgrade to access!","warning");return}return we(),ve(j()),t()})){if(!f.isPremium()){M("/profile"),w("Premium feature. Start your trial or upgrade to access!","warning");return}return we(),ve(j()),t()}}}function fc(t){return()=>{if(vn(()=>{if(!f.isSuperAdmin()){M("/dashboard"),w("Access Denied: Super Admin only.","error");return}return we(),ve(j()),t()})){if(!f.isSuperAdmin()){M("/dashboard"),w("Access Denied: Super Admin only.","error");return}return we(),ve(j()),t()}}}function we(){const t=document.getElementById("app");if(t?.removeAttribute("aria-busy"),!document.getElementById("sidebar")){const{sidebar:e,bottomNav:n}=ko();t.innerHTML="",t.classList.add("app-layout"),t.appendChild(e),t.appendChild(n);const i=document.createElement("main");i.className="main-content",i.id="page-content",t.appendChild(i),Ao(),gc()}}function gc(){const t=document.getElementById("app");if(!t||document.getElementById("global-fab-root")||!f.isSuperAdmin())return;const e=document.createElement("div");e.id="global-fab-root",e.className="fab-container animate-fade-in",e.style.animationDelay="1s",e.innerHTML=`
        <span class="fab-label">Write NFC Tag</span>
        <button class="fab" id="mainWriteFab" aria-label="Write NFC Tag">
            <span class="fab-icon">📡</span>
        </button>
    `,t.appendChild(e),document.getElementById("mainWriteFab")?.addEventListener("click",()=>{pc()})}function pc(){const t=()=>{const r=f.links;U({title:"📡 Write Wizard: Step 1",content:`
                <div class="wizard-intro">
                    <p style="margin-bottom: var(--space-md); color: var(--text-secondary);">Select the content you want to program onto your NFC tag.</p>
                </div>
                <div class="form-group">
                    <label class="form-label" for="wizard-link-id">Existing Links</label>
                    <select class="form-select" id="wizard-link-id">
                        <option value="">— Select a saved link —</option>
                        ${r.map(s=>`<option value="${p(s.id)}">${p(s.icon||"🔗")} ${p(s.title)}</option>`).join("")}
                    </select>
                </div>
                <div style="text-align: center; margin: var(--space-md) 0; position: relative;">
                    <hr style="border: none; border-top: 1px solid var(--border-color);">
                    <span style="position: absolute; top:50%; left:50%; transform: translate(-50%, -50%); background: var(--bg-surface-elevated); padding: 0 10px; font-size: 0.75rem; color: var(--text-muted);">OR</span>
                </div>
                <button type="button" class="btn btn-secondary w-full" id="wiz-create-new-btn">
                    <span>➕</span> Create New External Link
                </button>
            `,submitLabel:"Next: Choose Tag",onSubmit:()=>{const s=document.getElementById("wizard-link-id").value;if(!s){w("Please select a link or create one","warning");return}n(s)}}),document.getElementById("wiz-create-new-btn")?.addEventListener("click",()=>{e()})},e=()=>{U({title:"Create Link",content:`
                <div class="form-group">
                    <label class="form-label" for="wiz-link-title">Title</label>
                    <input class="form-input" id="wiz-link-title" placeholder="e.g. My Website">
                </div>
                <div class="form-group">
                    <label class="form-label" for="wiz-link-url">Destination URL</label>
                    <input class="form-input" id="wiz-link-url" type="url" placeholder="https://...">
                </div>
            `,submitLabel:"Create & Continue",onSubmit:()=>{const r=document.getElementById("wiz-link-title").value,s=document.getElementById("wiz-link-url").value;if(!(!r||!s))try{const a=f.createLink({title:r,url:s,category:"general"});n(a.id)}catch(a){w(a.message,"error")}}})},n=r=>{const s=f.tags;U({title:"📡 Write Wizard: Step 2",content:`
                <p style="margin-bottom: var(--space-md); color: var(--text-secondary);">Assign this link to a registered tag for tracking, or write it directly.</p>
                <div class="form-group">
                    <label class="form-label" for="wizard-tag-id">Available Tags</label>
                    <select class="form-select" id="wizard-tag-id">
                        <option value="">— Write Generic / Guest Tag —</option>
                        ${s.map(a=>`<option value="${p(a.id)}">${p(a.label)}</option>`).join("")}
                    </select>
                </div>
                <div class="form-group" style="margin-top: var(--space-md)">
                    <label class="checkbox-container" for="wiz-lock" style="display: flex; align-items: center; gap: var(--space-sm); cursor: pointer;">
                        <input type="checkbox" id="wiz-lock">
                        <span style="font-size: var(--font-size-sm);"><strong>Lock Tag</strong> (Anti-overwrite)</span>
                    </label>
                    <p class="text-xs text-muted">A locked tag can never be rewritten again.</p>
                </div>
            `,submitLabel:"Ready to Program",onSubmit:()=>{const a=document.getElementById("wizard-tag-id").value,c=document.getElementById("wiz-lock").checked;i(r,a,c)}})},i=(r,s,a)=>{const c=f.getLink(r);if(!c)return;const o=f.nfcCompat;let l=c.url;s&&(l=`${window.location.origin}/#/r/${s}`),o.platform==="ios-web"?U({title:"🍎 iPhone: Writing Guide",content:`
                    <div style="text-align: center; padding: var(--space-md);">
                        <div style="font-size: 3rem; margin-bottom: 1rem;">📲</div>
                        <h3>Writing to NFC on iPhone</h3>
                        <p style="color: var(--text-secondary); margin-bottom: var(--space-md); font-size: 0.9rem;">
                            Web browsers on iOS cannot write to tags directly. Follow these simple steps:
                        </p>
                        
                        <div style="text-align: left; background: var(--bg-surface-elevated); padding: var(--space-md); border-radius: var(--radius-md); margin-bottom: var(--space-lg); border: 1px solid var(--border-color);">
                            <ol style="padding-left: 1.25rem; font-size: 0.85rem; line-height: 1.6; color: var(--text-primary);">
                                <li>Copy the <strong>Target URL</strong> below.</li>
                                <li>Download/Open <a href="https://apps.apple.com/app/nfc-tools/id1252962749" target="_blank" rel="noopener noreferrer" style="color: var(--color-primary); font-weight: 600;">NFC Tools</a> from the App Store.</li>
                                <li>In NFC Tools: Tap <strong>Write</strong> → <strong>Add a record</strong> → <strong>URL/URI</strong>.</li>
                                <li><strong>Paste</strong> the URL and tap <strong>OK</strong> → <strong>Write</strong>.</li>
                            </ol>
                        </div>

                        <div class="form-group">
                            <label class="form-label" style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted);">Target URL to Copy</label>
                            <div style="background: var(--bg-surface); padding: var(--space-sm) var(--space-md); border-radius: var(--radius-sm); font-family: monospace; font-size: 0.8rem; word-break: break-all; border: 1px solid var(--border-color); color: var(--text-primary);">
                                ${p(l)}
                            </div>
                        </div>
                    </div>
                `,submitLabel:"📋 Copy URL & Finish",onSubmit:async()=>{try{await navigator.clipboard.writeText(l),w("URL Copied to clipboard!","success"),F()}catch{w("Failed to copy. Please manually select and copy.","error")}}}):(U({title:"📡 Write Wizard: Writing...",content:`
                    <div class="nfc-tap-target active" style="margin: var(--space-lg) 0;">
                        <div class="nfc-tap-icon-wrap">
                            <div class="nfc-tap-icon">📲</div>
                            <div class="nfc-ring"></div>
                            <div class="nfc-ring"></div>
                        </div>
                        <p class="nfc-tap-label"><strong>Hold Tag Against Phone</strong><br>Keep it there until done</p>
                    </div>
                `,submitLabel:"Cancel",onSubmit:()=>{F()}}),Q.writeTag(l,{lock:a}).then(()=>{s&&(f.assignLinkToTag(s,r),a&&f.updateTag(s,{isLocked:!0})),w("Tag Written Successfully!","success"),U({title:"✅ Success",content:`
                        <div style="text-align: center; padding: var(--space-lg);">
                            <div style="font-size: 4rem; margin-bottom: 1rem;">🎉</div>
                            <h3>Tag Programmed!</h3>
                            <p style="color: var(--text-secondary);">Your NFC tag is now live and ready to use.</p>
                        </div>
                    `,submitLabel:"Amazing!",onSubmit:()=>F()})}).catch(u=>{w(`Write error: ${u.message}`,"error")}))};t()}function Er(){if(f.isAuthenticated&&(!f.is2FAEnabled||f.is2FAVerified())){const t=typeof sessionStorage<"u"?sessionStorage.getItem("pending_tag_activation"):null;return t?(sessionStorage.removeItem("pending_tag_activation"),M(`/r/${t}`),!0):(M("/dashboard"),!0)}return!1}H("/login",()=>Er()?void 0:(document.getElementById("app").classList.remove("app-layout"),Jo()));H("",()=>{Er()||M("/login")});H("/dashboard",_e(br));H("/links",_e(Ke));H("/tags",_e(Je));H("/writer",_e(ic));H("/settings",_e(ae));H("/analytics",wr(lc));H("/templates",wr(dc));H("/profile",_e(Y));H("/admin",fc(vr));H("/r/:id",uc);H("/404",()=>{const t=document.getElementById("app");t.innerHTML=`
    <div class="login-page">
      <div class="card-glass" style="text-align:center; padding: 3rem">
        <h1 style="font-size: 4rem; margin-bottom: 1rem;">404</h1>
        <p style="color: var(--text-secondary); margin-bottom: 2rem;">Page not found</p>
        <a href="#/dashboard" class="btn btn-primary">Go to Dashboard</a>
      </div>
    </div>
  `});function hc(t){const e=document.getElementById("app");e&&(e.removeAttribute("aria-busy"),e.classList.remove("app-layout"),e.innerHTML=`
    <div class="login-page">
      <div class="login-card card-glass animate-scale-in" style="max-width: 400px; padding: 2.5rem; text-align: center;">
        <div style="font-size: 3rem; margin-bottom: 1rem;">🔒</div>
        <h1 style="font-size: 1.5rem; margin-bottom: 0.5rem;">Authentication Required</h1>
        <p style="color: var(--text-secondary); margin-bottom: 1.75rem; font-size: 0.9rem;">
          Verify with FaceID/TouchID or sign out to re-authenticate.
        </p>
        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
          <button type="button" class="btn btn-primary w-full" id="biometricRetryBtn">Unlock with Biometrics</button>
          <button type="button" class="btn btn-secondary w-full" id="biometricSignOutBtn">Sign Out</button>
        </div>
      </div>
    </div>
  `,document.getElementById("biometricRetryBtn")?.addEventListener("click",async()=>{try{await Q.authenticateWithBiometrics()?t():w("Biometric authentication failed. Please try again.","error")}catch{w("Biometric authentication failed. Please try again.","error")}}),document.getElementById("biometricSignOutBtn")?.addEventListener("click",async()=>{await f.logout(),M("/login"),t()}))}async function mc(){try{if(await f.init(),!f.nfcCompat||f.nfcCompat.platform==="loading")try{await f.refreshNfcCompat()}catch(n){console.error("Failed to get compatibility info:",n)}Bi(f.settings.theme),f.settings.brandName&&(document.title=f.settings.brandName),await f.waitForAuthReady();let t=f.isAuthenticated;if(f.subscribe(n=>{Bi(n.settings.theme),n.settings.brandName&&(document.title=n.settings.brandName);const i=!!n.settings.user;if(t&&!i){const r=j()||"/",s=r.startsWith("/")?r:`/${r}`;s!=="/login"&&s!=="/404"&&!s.startsWith("/r/")&&(F(!0),M("/login"))}t=i}),f.settings.useBiometrics&&Q.isNative()){let n=!1;try{await Q.isBiometricAvailable()?n=await Q.authenticateWithBiometrics():n=!0}catch(i){console.error("Biometric check error:",i),n=!1}if(!n){hc(()=>Zn());return}}Zn()}catch(t){console.error("App boot failure:",t);const e=document.getElementById("app");e&&(e.removeAttribute("aria-busy"),e.innerHTML='<div style="padding: 2rem; color: white;">Critical Error: <span></span></div>',e.querySelector("span").textContent=t.message)}}typeof document<"u"&&typeof window<"u"&&(Cr(f,document),mc(),"serviceWorker"in navigator&&window.addEventListener("load",()=>{navigator.serviceWorker.register("./sw.js").catch(()=>{})}));export{Gn as I,et as N,an as W,at as _,Ee as r};
