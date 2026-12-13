const e=window,t=e.ShadowRoot&&(void 0===e.ShadyCSS||e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,i=Symbol(),r=new WeakMap;class o{constructor(e,t,r){if(this._$cssResult$=!0,r!==i)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const i=this.t;if(t&&void 0===e){const t=void 0!==i&&1===i.length;t&&(e=r.get(i)),void 0===e&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&r.set(i,e))}return e}toString(){return this.cssText}}const s=(e,...t)=>{const r=1===e.length?e[0]:t.reduce(((t,i,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if("number"==typeof e)return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+e[r+1]),e[0]);return new o(r,e,i)},a=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t="";for(const i of e.cssRules)t+=i.cssText;return(e=>new o("string"==typeof e?e:e+"",void 0,i))(t)})(e):e;var n;const l=window,d=l.trustedTypes,c=d?d.emptyScript:"",h=l.reactiveElementPolyfillSupport,u={toAttribute(e,t){switch(t){case Boolean:e=e?c:null;break;case Object:case Array:e=null==e?e:JSON.stringify(e)}return e},fromAttribute(e,t){let i=e;switch(t){case Boolean:i=null!==e;break;case Number:i=null===e?null:Number(e);break;case Object:case Array:try{i=JSON.parse(e)}catch(e){i=null}}return i}},p=(e,t)=>t!==e&&(t==t||e==e),m={attribute:!0,type:String,converter:u,reflect:!1,hasChanged:p},g="finalized";class _ extends HTMLElement{constructor(){super(),this._$Ei=new Map,this.isUpdatePending=!1,this.hasUpdated=!1,this._$El=null,this._$Eu()}static addInitializer(e){var t;this.finalize(),(null!==(t=this.h)&&void 0!==t?t:this.h=[]).push(e)}static get observedAttributes(){this.finalize();const e=[];return this.elementProperties.forEach(((t,i)=>{const r=this._$Ep(i,t);void 0!==r&&(this._$Ev.set(r,i),e.push(r))})),e}static createProperty(e,t=m){if(t.state&&(t.attribute=!1),this.finalize(),this.elementProperties.set(e,t),!t.noAccessor&&!this.prototype.hasOwnProperty(e)){const i="symbol"==typeof e?Symbol():"__"+e,r=this.getPropertyDescriptor(e,i,t);void 0!==r&&Object.defineProperty(this.prototype,e,r)}}static getPropertyDescriptor(e,t,i){return{get(){return this[t]},set(r){const o=this[e];this[t]=r,this.requestUpdate(e,o,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)||m}static finalize(){if(this.hasOwnProperty(g))return!1;this[g]=!0;const e=Object.getPrototypeOf(this);if(e.finalize(),void 0!==e.h&&(this.h=[...e.h]),this.elementProperties=new Map(e.elementProperties),this._$Ev=new Map,this.hasOwnProperty("properties")){const e=this.properties,t=[...Object.getOwnPropertyNames(e),...Object.getOwnPropertySymbols(e)];for(const i of t)this.createProperty(i,e[i])}return this.elementStyles=this.finalizeStyles(this.styles),!0}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const i=new Set(e.flat(1/0).reverse());for(const e of i)t.unshift(a(e))}else void 0!==e&&t.push(a(e));return t}static _$Ep(e,t){const i=t.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof e?e.toLowerCase():void 0}_$Eu(){var e;this._$E_=new Promise((e=>this.enableUpdating=e)),this._$AL=new Map,this._$Eg(),this.requestUpdate(),null===(e=this.constructor.h)||void 0===e||e.forEach((e=>e(this)))}addController(e){var t,i;(null!==(t=this._$ES)&&void 0!==t?t:this._$ES=[]).push(e),void 0!==this.renderRoot&&this.isConnected&&(null===(i=e.hostConnected)||void 0===i||i.call(e))}removeController(e){var t;null===(t=this._$ES)||void 0===t||t.splice(this._$ES.indexOf(e)>>>0,1)}_$Eg(){this.constructor.elementProperties.forEach(((e,t)=>{this.hasOwnProperty(t)&&(this._$Ei.set(t,this[t]),delete this[t])}))}createRenderRoot(){var i;const r=null!==(i=this.shadowRoot)&&void 0!==i?i:this.attachShadow(this.constructor.shadowRootOptions);return((i,r)=>{t?i.adoptedStyleSheets=r.map((e=>e instanceof CSSStyleSheet?e:e.styleSheet)):r.forEach((t=>{const r=document.createElement("style"),o=e.litNonce;void 0!==o&&r.setAttribute("nonce",o),r.textContent=t.cssText,i.appendChild(r)}))})(r,this.constructor.elementStyles),r}connectedCallback(){var e;void 0===this.renderRoot&&(this.renderRoot=this.createRenderRoot()),this.enableUpdating(!0),null===(e=this._$ES)||void 0===e||e.forEach((e=>{var t;return null===(t=e.hostConnected)||void 0===t?void 0:t.call(e)}))}enableUpdating(e){}disconnectedCallback(){var e;null===(e=this._$ES)||void 0===e||e.forEach((e=>{var t;return null===(t=e.hostDisconnected)||void 0===t?void 0:t.call(e)}))}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$EO(e,t,i=m){var r;const o=this.constructor._$Ep(e,i);if(void 0!==o&&!0===i.reflect){const s=(void 0!==(null===(r=i.converter)||void 0===r?void 0:r.toAttribute)?i.converter:u).toAttribute(t,i.type);this._$El=e,null==s?this.removeAttribute(o):this.setAttribute(o,s),this._$El=null}}_$AK(e,t){var i;const r=this.constructor,o=r._$Ev.get(e);if(void 0!==o&&this._$El!==o){const e=r.getPropertyOptions(o),s="function"==typeof e.converter?{fromAttribute:e.converter}:void 0!==(null===(i=e.converter)||void 0===i?void 0:i.fromAttribute)?e.converter:u;this._$El=o,this[o]=s.fromAttribute(t,e.type),this._$El=null}}requestUpdate(e,t,i){let r=!0;void 0!==e&&(((i=i||this.constructor.getPropertyOptions(e)).hasChanged||p)(this[e],t)?(this._$AL.has(e)||this._$AL.set(e,t),!0===i.reflect&&this._$El!==e&&(void 0===this._$EC&&(this._$EC=new Map),this._$EC.set(e,i))):r=!1),!this.isUpdatePending&&r&&(this._$E_=this._$Ej())}async _$Ej(){this.isUpdatePending=!0;try{await this._$E_}catch(e){Promise.reject(e)}const e=this.scheduleUpdate();return null!=e&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){var e;if(!this.isUpdatePending)return;this.hasUpdated,this._$Ei&&(this._$Ei.forEach(((e,t)=>this[t]=e)),this._$Ei=void 0);let t=!1;const i=this._$AL;try{t=this.shouldUpdate(i),t?(this.willUpdate(i),null===(e=this._$ES)||void 0===e||e.forEach((e=>{var t;return null===(t=e.hostUpdate)||void 0===t?void 0:t.call(e)})),this.update(i)):this._$Ek()}catch(e){throw t=!1,this._$Ek(),e}t&&this._$AE(i)}willUpdate(e){}_$AE(e){var t;null===(t=this._$ES)||void 0===t||t.forEach((e=>{var t;return null===(t=e.hostUpdated)||void 0===t?void 0:t.call(e)})),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$Ek(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$E_}shouldUpdate(e){return!0}update(e){void 0!==this._$EC&&(this._$EC.forEach(((e,t)=>this._$EO(t,this[t],e))),this._$EC=void 0),this._$Ek()}updated(e){}firstUpdated(e){}}var f;_[g]=!0,_.elementProperties=new Map,_.elementStyles=[],_.shadowRootOptions={mode:"open"},null==h||h({ReactiveElement:_}),(null!==(n=l.reactiveElementVersions)&&void 0!==n?n:l.reactiveElementVersions=[]).push("1.6.3");const v=window,y=v.trustedTypes,b=y?y.createPolicy("lit-html",{createHTML:e=>e}):void 0,w="$lit$",x=`lit$${(Math.random()+"").slice(9)}$`,$="?"+x,S=`<${$}>`,k=document,D=()=>k.createComment(""),M=e=>null===e||"object"!=typeof e&&"function"!=typeof e,R=Array.isArray,C=e=>R(e)||"function"==typeof(null==e?void 0:e[Symbol.iterator]),A="[ \t\n\f\r]",T=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,I=/-->/g,E=/>/g,Y=RegExp(`>|${A}(?:([^\\s"'>=/]+)(${A}*=${A}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),U=/'/g,O=/"/g,N=/^(?:script|style|textarea|title)$/i,z=(e=>(t,...i)=>({_$litType$:e,strings:t,values:i}))(1),L=Symbol.for("lit-noChange"),P=Symbol.for("lit-nothing"),H=new WeakMap,B=k.createTreeWalker(k,129,null,!1);function F(e,t){if(!Array.isArray(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==b?b.createHTML(t):t}const V=(e,t)=>{const i=e.length-1,r=[];let o,s=2===t?"<svg>":"",a=T;for(let n=0;n<i;n++){const t=e[n];let i,l,d=-1,c=0;for(;c<t.length&&(a.lastIndex=c,l=a.exec(t),null!==l);)c=a.lastIndex,a===T?"!--"===l[1]?a=I:void 0!==l[1]?a=E:void 0!==l[2]?(N.test(l[2])&&(o=RegExp("</"+l[2],"g")),a=Y):void 0!==l[3]&&(a=Y):a===Y?">"===l[0]?(a=null!=o?o:T,d=-1):void 0===l[1]?d=-2:(d=a.lastIndex-l[2].length,i=l[1],a=void 0===l[3]?Y:'"'===l[3]?O:U):a===O||a===U?a=Y:a===I||a===E?a=T:(a=Y,o=void 0);const h=a===Y&&e[n+1].startsWith("/>")?" ":"";s+=a===T?t+S:d>=0?(r.push(i),t.slice(0,d)+w+t.slice(d)+x+h):t+x+(-2===d?(r.push(void 0),n):h)}return[F(e,s+(e[i]||"<?>")+(2===t?"</svg>":"")),r]};class j{constructor({strings:e,_$litType$:t},i){let r;this.parts=[];let o=0,s=0;const a=e.length-1,n=this.parts,[l,d]=V(e,t);if(this.el=j.createElement(l,i),B.currentNode=this.el.content,2===t){const e=this.el.content,t=e.firstChild;t.remove(),e.append(...t.childNodes)}for(;null!==(r=B.nextNode())&&n.length<a;){if(1===r.nodeType){if(r.hasAttributes()){const e=[];for(const t of r.getAttributeNames())if(t.endsWith(w)||t.startsWith(x)){const i=d[s++];if(e.push(t),void 0!==i){const e=r.getAttribute(i.toLowerCase()+w).split(x),t=/([.?@])?(.*)/.exec(i);n.push({type:1,index:o,name:t[2],strings:e,ctor:"."===t[1]?Z:"?"===t[1]?J:"@"===t[1]?Q:G})}else n.push({type:6,index:o})}for(const t of e)r.removeAttribute(t)}if(N.test(r.tagName)){const e=r.textContent.split(x),t=e.length-1;if(t>0){r.textContent=y?y.emptyScript:"";for(let i=0;i<t;i++)r.append(e[i],D()),B.nextNode(),n.push({type:2,index:++o});r.append(e[t],D())}}}else if(8===r.nodeType)if(r.data===$)n.push({type:2,index:o});else{let e=-1;for(;-1!==(e=r.data.indexOf(x,e+1));)n.push({type:7,index:o}),e+=x.length-1}o++}}static createElement(e,t){const i=k.createElement("template");return i.innerHTML=e,i}}function K(e,t,i=e,r){var o,s,a,n;if(t===L)return t;let l=void 0!==r?null===(o=i._$Co)||void 0===o?void 0:o[r]:i._$Cl;const d=M(t)?void 0:t._$litDirective$;return(null==l?void 0:l.constructor)!==d&&(null===(s=null==l?void 0:l._$AO)||void 0===s||s.call(l,!1),void 0===d?l=void 0:(l=new d(e),l._$AT(e,i,r)),void 0!==r?(null!==(a=(n=i)._$Co)&&void 0!==a?a:n._$Co=[])[r]=l:i._$Cl=l),void 0!==l&&(t=K(e,l._$AS(e,t.values),l,r)),t}class W{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){var t;const{el:{content:i},parts:r}=this._$AD,o=(null!==(t=null==e?void 0:e.creationScope)&&void 0!==t?t:k).importNode(i,!0);B.currentNode=o;let s=B.nextNode(),a=0,n=0,l=r[0];for(;void 0!==l;){if(a===l.index){let t;2===l.type?t=new q(s,s.nextSibling,this,e):1===l.type?t=new l.ctor(s,l.name,l.strings,this,e):6===l.type&&(t=new ee(s,this,e)),this._$AV.push(t),l=r[++n]}a!==(null==l?void 0:l.index)&&(s=B.nextNode(),a++)}return B.currentNode=k,o}v(e){let t=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}}class q{constructor(e,t,i,r){var o;this.type=2,this._$AH=P,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=r,this._$Cp=null===(o=null==r?void 0:r.isConnected)||void 0===o||o}get _$AU(){var e,t;return null!==(t=null===(e=this._$AM)||void 0===e?void 0:e._$AU)&&void 0!==t?t:this._$Cp}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return void 0!==t&&11===(null==e?void 0:e.nodeType)&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=K(this,e,t),M(e)?e===P||null==e||""===e?(this._$AH!==P&&this._$AR(),this._$AH=P):e!==this._$AH&&e!==L&&this._(e):void 0!==e._$litType$?this.g(e):void 0!==e.nodeType?this.$(e):C(e)?this.T(e):this._(e)}k(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}$(e){this._$AH!==e&&(this._$AR(),this._$AH=this.k(e))}_(e){this._$AH!==P&&M(this._$AH)?this._$AA.nextSibling.data=e:this.$(k.createTextNode(e)),this._$AH=e}g(e){var t;const{values:i,_$litType$:r}=e,o="number"==typeof r?this._$AC(e):(void 0===r.el&&(r.el=j.createElement(F(r.h,r.h[0]),this.options)),r);if((null===(t=this._$AH)||void 0===t?void 0:t._$AD)===o)this._$AH.v(i);else{const e=new W(o,this),t=e.u(this.options);e.v(i),this.$(t),this._$AH=e}}_$AC(e){let t=H.get(e.strings);return void 0===t&&H.set(e.strings,t=new j(e)),t}T(e){R(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let i,r=0;for(const o of e)r===t.length?t.push(i=new q(this.k(D()),this.k(D()),this,this.options)):i=t[r],i._$AI(o),r++;r<t.length&&(this._$AR(i&&i._$AB.nextSibling,r),t.length=r)}_$AR(e=this._$AA.nextSibling,t){var i;for(null===(i=this._$AP)||void 0===i||i.call(this,!1,!0,t);e&&e!==this._$AB;){const t=e.nextSibling;e.remove(),e=t}}setConnected(e){var t;void 0===this._$AM&&(this._$Cp=e,null===(t=this._$AP)||void 0===t||t.call(this,e))}}class G{constructor(e,t,i,r,o){this.type=1,this._$AH=P,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=o,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=P}get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}_$AI(e,t=this,i,r){const o=this.strings;let s=!1;if(void 0===o)e=K(this,e,t,0),s=!M(e)||e!==this._$AH&&e!==L,s&&(this._$AH=e);else{const r=e;let a,n;for(e=o[0],a=0;a<o.length-1;a++)n=K(this,r[i+a],t,a),n===L&&(n=this._$AH[a]),s||(s=!M(n)||n!==this._$AH[a]),n===P?e=P:e!==P&&(e+=(null!=n?n:"")+o[a+1]),this._$AH[a]=n}s&&!r&&this.j(e)}j(e){e===P?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,null!=e?e:"")}}class Z extends G{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===P?void 0:e}}const X=y?y.emptyScript:"";class J extends G{constructor(){super(...arguments),this.type=4}j(e){e&&e!==P?this.element.setAttribute(this.name,X):this.element.removeAttribute(this.name)}}class Q extends G{constructor(e,t,i,r,o){super(e,t,i,r,o),this.type=5}_$AI(e,t=this){var i;if((e=null!==(i=K(this,e,t,0))&&void 0!==i?i:P)===L)return;const r=this._$AH,o=e===P&&r!==P||e.capture!==r.capture||e.once!==r.once||e.passive!==r.passive,s=e!==P&&(r===P||o);o&&this.element.removeEventListener(this.name,this,r),s&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){var t,i;"function"==typeof this._$AH?this._$AH.call(null!==(i=null===(t=this.options)||void 0===t?void 0:t.host)&&void 0!==i?i:this.element,e):this._$AH.handleEvent(e)}}class ee{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){K(this,e)}}const te={O:w,P:x,A:$,C:1,M:V,L:W,R:C,D:K,I:q,V:G,H:J,N:Q,U:Z,F:ee},ie=v.litHtmlPolyfillSupport;null==ie||ie(j,q),(null!==(f=v.litHtmlVersions)&&void 0!==f?f:v.litHtmlVersions=[]).push("2.8.0");var re,oe;class se extends _{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){var e,t;const i=super.createRenderRoot();return null!==(e=(t=this.renderOptions).renderBefore)&&void 0!==e||(t.renderBefore=i.firstChild),i}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=((e,t,i)=>{var r,o;const s=null!==(r=null==i?void 0:i.renderBefore)&&void 0!==r?r:t;let a=s._$litPart$;if(void 0===a){const e=null!==(o=null==i?void 0:i.renderBefore)&&void 0!==o?o:null;s._$litPart$=a=new q(t.insertBefore(D(),e),e,void 0,null!=i?i:{})}return a._$AI(e),a})(t,this.renderRoot,this.renderOptions)}connectedCallback(){var e;super.connectedCallback(),null===(e=this._$Do)||void 0===e||e.setConnected(!0)}disconnectedCallback(){var e;super.disconnectedCallback(),null===(e=this._$Do)||void 0===e||e.setConnected(!1)}render(){return L}}se.finalized=!0,se._$litElement$=!0,null===(re=globalThis.litElementHydrateSupport)||void 0===re||re.call(globalThis,{LitElement:se});const ae=globalThis.litElementPolyfillSupport;null==ae||ae({LitElement:se}),(null!==(oe=globalThis.litElementVersions)&&void 0!==oe?oe:globalThis.litElementVersions=[]).push("3.3.3");const ne=2;class le{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,i){this._$Ct=e,this._$AM=t,this._$Ci=i}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}}const{I:de}=te,ce=()=>document.createComment(""),he=(e,t,i)=>{var r;const o=e._$AA.parentNode,s=void 0===t?e._$AB:t._$AA;if(void 0===i){const t=o.insertBefore(ce(),s),r=o.insertBefore(ce(),s);i=new de(t,r,e,e.options)}else{const t=i._$AB.nextSibling,a=i._$AM,n=a!==e;if(n){let t;null===(r=i._$AQ)||void 0===r||r.call(i,e),i._$AM=e,void 0!==i._$AP&&(t=e._$AU)!==a._$AU&&i._$AP(t)}if(t!==s||n){let e=i._$AA;for(;e!==t;){const t=e.nextSibling;o.insertBefore(e,s),e=t}}}return i},ue=(e,t,i=e)=>(e._$AI(t,i),e),pe={},me=(e,t=pe)=>e._$AH=t,ge=e=>{var t;null===(t=e._$AP)||void 0===t||t.call(e,!1,!0);let i=e._$AA;const r=e._$AB.nextSibling;for(;i!==r;){const e=i.nextSibling;i.remove(),i=e}},_e=(e,t,i)=>{const r=new Map;for(let o=t;o<=i;o++)r.set(e[o],o);return r},fe=(e=>(...t)=>({_$litDirective$:e,values:t}))(class extends le{constructor(e){if(super(e),e.type!==ne)throw Error("repeat() can only be used in text expressions")}ct(e,t,i){let r;void 0===i?i=t:void 0!==t&&(r=t);const o=[],s=[];let a=0;for(const n of e)o[a]=r?r(n,a):a,s[a]=i(n,a),a++;return{values:s,keys:o}}render(e,t,i){return this.ct(e,t,i).values}update(e,[t,i,r]){var o;const s=(e=>e._$AH)(e),{values:a,keys:n}=this.ct(t,i,r);if(!Array.isArray(s))return this.ut=n,a;const l=null!==(o=this.ut)&&void 0!==o?o:this.ut=[],d=[];let c,h,u=0,p=s.length-1,m=0,g=a.length-1;for(;u<=p&&m<=g;)if(null===s[u])u++;else if(null===s[p])p--;else if(l[u]===n[m])d[m]=ue(s[u],a[m]),u++,m++;else if(l[p]===n[g])d[g]=ue(s[p],a[g]),p--,g--;else if(l[u]===n[g])d[g]=ue(s[u],a[g]),he(e,d[g+1],s[u]),u++,g--;else if(l[p]===n[m])d[m]=ue(s[p],a[m]),he(e,s[u],s[p]),p--,m++;else if(void 0===c&&(c=_e(n,m,g),h=_e(l,u,p)),c.has(l[u]))if(c.has(l[p])){const t=h.get(n[m]),i=void 0!==t?s[t]:null;if(null===i){const t=he(e,s[u]);ue(t,a[m]),d[m]=t}else d[m]=ue(i,a[m]),he(e,s[u],i),s[t]=null;m++}else ge(s[p]),p--;else ge(s[u]),u++;for(;m<=g;){const t=he(e,d[g+1]);ue(t,a[m]),d[m++]=t}for(;u<=p;){const e=s[u++];null!==e&&ge(e)}return this.ut=n,me(e,d),L}});"undefined"!=typeof globalThis?globalThis:"undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof self&&self;function ve(e){return e&&e.__esModule&&Object.prototype.hasOwnProperty.call(e,"default")?e.default:e}var ye={exports:{}};ye.exports=function(){var e=1e3,t=6e4,i=36e5,r="millisecond",o="second",s="minute",a="hour",n="day",l="week",d="month",c="quarter",h="year",u="date",p="Invalid Date",m=/^(\d{4})[-/]?(\d{1,2})?[-/]?(\d{0,2})[Tt\s]*(\d{1,2})?:?(\d{1,2})?:?(\d{1,2})?[.:]?(\d+)?$/,g=/\[([^\]]+)]|Y{1,4}|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g,_={name:"en",weekdays:"Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday".split("_"),months:"January_February_March_April_May_June_July_August_September_October_November_December".split("_"),ordinal:function(e){var t=["th","st","nd","rd"],i=e%100;return"["+e+(t[(i-20)%10]||t[i]||t[0])+"]"}},f=function(e,t,i){var r=String(e);return!r||r.length>=t?e:""+Array(t+1-r.length).join(i)+e},v={s:f,z:function(e){var t=-e.utcOffset(),i=Math.abs(t),r=Math.floor(i/60),o=i%60;return(t<=0?"+":"-")+f(r,2,"0")+":"+f(o,2,"0")},m:function e(t,i){if(t.date()<i.date())return-e(i,t);var r=12*(i.year()-t.year())+(i.month()-t.month()),o=t.clone().add(r,d),s=i-o<0,a=t.clone().add(r+(s?-1:1),d);return+(-(r+(i-o)/(s?o-a:a-o))||0)},a:function(e){return e<0?Math.ceil(e)||0:Math.floor(e)},p:function(e){return{M:d,y:h,w:l,d:n,D:u,h:a,m:s,s:o,ms:r,Q:c}[e]||String(e||"").toLowerCase().replace(/s$/,"")},u:function(e){return void 0===e}},y="en",b={};b[y]=_;var w="$isDayjsObject",x=function(e){return e instanceof D||!(!e||!e[w])},$=function e(t,i,r){var o;if(!t)return y;if("string"==typeof t){var s=t.toLowerCase();b[s]&&(o=s),i&&(b[s]=i,o=s);var a=t.split("-");if(!o&&a.length>1)return e(a[0])}else{var n=t.name;b[n]=t,o=n}return!r&&o&&(y=o),o||!r&&y},S=function(e,t){if(x(e))return e.clone();var i="object"==typeof t?t:{};return i.date=e,i.args=arguments,new D(i)},k=v;k.l=$,k.i=x,k.w=function(e,t){return S(e,{locale:t.$L,utc:t.$u,x:t.$x,$offset:t.$offset})};var D=function(){function _(e){this.$L=$(e.locale,null,!0),this.parse(e),this.$x=this.$x||e.x||{},this[w]=!0}var f=_.prototype;return f.parse=function(e){this.$d=function(e){var t=e.date,i=e.utc;if(null===t)return new Date(NaN);if(k.u(t))return new Date;if(t instanceof Date)return new Date(t);if("string"==typeof t&&!/Z$/i.test(t)){var r=t.match(m);if(r){var o=r[2]-1||0,s=(r[7]||"0").substring(0,3);return i?new Date(Date.UTC(r[1],o,r[3]||1,r[4]||0,r[5]||0,r[6]||0,s)):new Date(r[1],o,r[3]||1,r[4]||0,r[5]||0,r[6]||0,s)}}return new Date(t)}(e),this.init()},f.init=function(){var e=this.$d;this.$y=e.getFullYear(),this.$M=e.getMonth(),this.$D=e.getDate(),this.$W=e.getDay(),this.$H=e.getHours(),this.$m=e.getMinutes(),this.$s=e.getSeconds(),this.$ms=e.getMilliseconds()},f.$utils=function(){return k},f.isValid=function(){return!(this.$d.toString()===p)},f.isSame=function(e,t){var i=S(e);return this.startOf(t)<=i&&i<=this.endOf(t)},f.isAfter=function(e,t){return S(e)<this.startOf(t)},f.isBefore=function(e,t){return this.endOf(t)<S(e)},f.$g=function(e,t,i){return k.u(e)?this[t]:this.set(i,e)},f.unix=function(){return Math.floor(this.valueOf()/1e3)},f.valueOf=function(){return this.$d.getTime()},f.startOf=function(e,t){var i=this,r=!!k.u(t)||t,c=k.p(e),p=function(e,t){var o=k.w(i.$u?Date.UTC(i.$y,t,e):new Date(i.$y,t,e),i);return r?o:o.endOf(n)},m=function(e,t){return k.w(i.toDate()[e].apply(i.toDate("s"),(r?[0,0,0,0]:[23,59,59,999]).slice(t)),i)},g=this.$W,_=this.$M,f=this.$D,v="set"+(this.$u?"UTC":"");switch(c){case h:return r?p(1,0):p(31,11);case d:return r?p(1,_):p(0,_+1);case l:var y=this.$locale().weekStart||0,b=(g<y?g+7:g)-y;return p(r?f-b:f+(6-b),_);case n:case u:return m(v+"Hours",0);case a:return m(v+"Minutes",1);case s:return m(v+"Seconds",2);case o:return m(v+"Milliseconds",3);default:return this.clone()}},f.endOf=function(e){return this.startOf(e,!1)},f.$set=function(e,t){var i,l=k.p(e),c="set"+(this.$u?"UTC":""),p=(i={},i[n]=c+"Date",i[u]=c+"Date",i[d]=c+"Month",i[h]=c+"FullYear",i[a]=c+"Hours",i[s]=c+"Minutes",i[o]=c+"Seconds",i[r]=c+"Milliseconds",i)[l],m=l===n?this.$D+(t-this.$W):t;if(l===d||l===h){var g=this.clone().set(u,1);g.$d[p](m),g.init(),this.$d=g.set(u,Math.min(this.$D,g.daysInMonth())).$d}else p&&this.$d[p](m);return this.init(),this},f.set=function(e,t){return this.clone().$set(e,t)},f.get=function(e){return this[k.p(e)]()},f.add=function(r,c){var u,p=this;r=Number(r);var m=k.p(c),g=function(e){var t=S(p);return k.w(t.date(t.date()+Math.round(e*r)),p)};if(m===d)return this.set(d,this.$M+r);if(m===h)return this.set(h,this.$y+r);if(m===n)return g(1);if(m===l)return g(7);var _=(u={},u[s]=t,u[a]=i,u[o]=e,u)[m]||1,f=this.$d.getTime()+r*_;return k.w(f,this)},f.subtract=function(e,t){return this.add(-1*e,t)},f.format=function(e){var t=this,i=this.$locale();if(!this.isValid())return i.invalidDate||p;var r=e||"YYYY-MM-DDTHH:mm:ssZ",o=k.z(this),s=this.$H,a=this.$m,n=this.$M,l=i.weekdays,d=i.months,c=i.meridiem,h=function(e,i,o,s){return e&&(e[i]||e(t,r))||o[i].slice(0,s)},u=function(e){return k.s(s%12||12,e,"0")},m=c||function(e,t,i){var r=e<12?"AM":"PM";return i?r.toLowerCase():r};return r.replace(g,(function(e,r){return r||function(e){switch(e){case"YY":return String(t.$y).slice(-2);case"YYYY":return k.s(t.$y,4,"0");case"M":return n+1;case"MM":return k.s(n+1,2,"0");case"MMM":return h(i.monthsShort,n,d,3);case"MMMM":return h(d,n);case"D":return t.$D;case"DD":return k.s(t.$D,2,"0");case"d":return String(t.$W);case"dd":return h(i.weekdaysMin,t.$W,l,2);case"ddd":return h(i.weekdaysShort,t.$W,l,3);case"dddd":return l[t.$W];case"H":return String(s);case"HH":return k.s(s,2,"0");case"h":return u(1);case"hh":return u(2);case"a":return m(s,a,!0);case"A":return m(s,a,!1);case"m":return String(a);case"mm":return k.s(a,2,"0");case"s":return String(t.$s);case"ss":return k.s(t.$s,2,"0");case"SSS":return k.s(t.$ms,3,"0");case"Z":return o}return null}(e)||o.replace(":","")}))},f.utcOffset=function(){return 15*-Math.round(this.$d.getTimezoneOffset()/15)},f.diff=function(r,u,p){var m,g=this,_=k.p(u),f=S(r),v=(f.utcOffset()-this.utcOffset())*t,y=this-f,b=function(){return k.m(g,f)};switch(_){case h:m=b()/12;break;case d:m=b();break;case c:m=b()/3;break;case l:m=(y-v)/6048e5;break;case n:m=(y-v)/864e5;break;case a:m=y/i;break;case s:m=y/t;break;case o:m=y/e;break;default:m=y}return p?m:k.a(m)},f.daysInMonth=function(){return this.endOf(d).$D},f.$locale=function(){return b[this.$L]},f.locale=function(e,t){if(!e)return this.$L;var i=this.clone(),r=$(e,t,!0);return r&&(i.$L=r),i},f.clone=function(){return k.w(this.$d,this)},f.toDate=function(){return new Date(this.valueOf())},f.toJSON=function(){return this.isValid()?this.toISOString():null},f.toISOString=function(){return this.$d.toISOString()},f.toString=function(){return this.$d.toUTCString()},_}(),M=D.prototype;return S.prototype=M,[["$ms",r],["$s",o],["$m",s],["$H",a],["$W",n],["$M",d],["$y",h],["$D",u]].forEach((function(e){M[e[1]]=function(t){return this.$g(t,e[0],e[1])}})),S.extend=function(e,t){return e.$i||(e(t,D,S),e.$i=!0),S},S.locale=$,S.isDayjs=x,S.unix=function(e){return S(1e3*e)},S.en=b[y],S.Ls=b,S.p={},S}();var be=ye.exports,we=ve(be),xe={exports:{}};xe.exports=function(e){function t(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var i=t(e),r={name:"zh-cn",weekdays:"星期日_星期一_星期二_星期三_星期四_星期五_星期六".split("_"),weekdaysShort:"周日_周一_周二_周三_周四_周五_周六".split("_"),weekdaysMin:"日_一_二_三_四_五_六".split("_"),months:"一月_二月_三月_四月_五月_六月_七月_八月_九月_十月_十一月_十二月".split("_"),monthsShort:"1月_2月_3月_4月_5月_6月_7月_8月_9月_10月_11月_12月".split("_"),ordinal:function(e,t){return"W"===t?e+"周":e+"日"},weekStart:1,yearStart:4,formats:{LT:"HH:mm",LTS:"HH:mm:ss",L:"YYYY/MM/DD",LL:"YYYY年M月D日",LLL:"YYYY年M月D日Ah点mm分",LLLL:"YYYY年M月D日ddddAh点mm分",l:"YYYY/M/D",ll:"YYYY年M月D日",lll:"YYYY年M月D日 HH:mm",llll:"YYYY年M月D日dddd HH:mm"},relativeTime:{future:"%s内",past:"%s前",s:"几秒",m:"1 分钟",mm:"%d 分钟",h:"1 小时",hh:"%d 小时",d:"1 天",dd:"%d 天",M:"1 个月",MM:"%d 个月",y:"1 年",yy:"%d 年"},meridiem:function(e,t){var i=100*e+t;return i<600?"凌晨":i<900?"早上":i<1100?"上午":i<1300?"中午":i<1800?"下午":"晚上"}};return i.default.locale(r,null,!0),r}(be);var $e={exports:{}};$e.exports=function(){var e={LTS:"h:mm:ss A",LT:"h:mm A",L:"MM/DD/YYYY",LL:"MMMM D, YYYY",LLL:"MMMM D, YYYY h:mm A",LLLL:"dddd, MMMM D, YYYY h:mm A"},t=/(\[[^[]*\])|([-_:/.,()\s]+)|(A|a|YYYY|YY?|MM?M?M?|Do|DD?|hh?|HH?|mm?|ss?|S{1,3}|z|ZZ?)/g,i=/\d\d/,r=/\d\d?/,o=/\d*[^-_:/,()\s\d]+/,s={},a=function(e){return(e=+e)+(e>68?1900:2e3)},n=function(e){return function(t){this[e]=+t}},l=[/[+-]\d\d:?(\d\d)?|Z/,function(e){(this.zone||(this.zone={})).offset=function(e){if(!e)return 0;if("Z"===e)return 0;var t=e.match(/([+-]|\d\d)/g),i=60*t[1]+(+t[2]||0);return 0===i?0:"+"===t[0]?-i:i}(e)}],d=function(e){var t=s[e];return t&&(t.indexOf?t:t.s.concat(t.f))},c=function(e,t){var i,r=s.meridiem;if(r){for(var o=1;o<=24;o+=1)if(e.indexOf(r(o,0,t))>-1){i=o>12;break}}else i=e===(t?"pm":"PM");return i},h={A:[o,function(e){this.afternoon=c(e,!1)}],a:[o,function(e){this.afternoon=c(e,!0)}],S:[/\d/,function(e){this.milliseconds=100*+e}],SS:[i,function(e){this.milliseconds=10*+e}],SSS:[/\d{3}/,function(e){this.milliseconds=+e}],s:[r,n("seconds")],ss:[r,n("seconds")],m:[r,n("minutes")],mm:[r,n("minutes")],H:[r,n("hours")],h:[r,n("hours")],HH:[r,n("hours")],hh:[r,n("hours")],D:[r,n("day")],DD:[i,n("day")],Do:[o,function(e){var t=s.ordinal,i=e.match(/\d+/);if(this.day=i[0],t)for(var r=1;r<=31;r+=1)t(r).replace(/\[|\]/g,"")===e&&(this.day=r)}],M:[r,n("month")],MM:[i,n("month")],MMM:[o,function(e){var t=d("months"),i=(d("monthsShort")||t.map((function(e){return e.slice(0,3)}))).indexOf(e)+1;if(i<1)throw new Error;this.month=i%12||i}],MMMM:[o,function(e){var t=d("months").indexOf(e)+1;if(t<1)throw new Error;this.month=t%12||t}],Y:[/[+-]?\d+/,n("year")],YY:[i,function(e){this.year=a(e)}],YYYY:[/\d{4}/,n("year")],Z:l,ZZ:l};function u(i){var r,o;r=i,o=s&&s.formats;for(var a=(i=r.replace(/(\[[^\]]+])|(LTS?|l{1,4}|L{1,4})/g,(function(t,i,r){var s=r&&r.toUpperCase();return i||o[r]||e[r]||o[s].replace(/(\[[^\]]+])|(MMMM|MM|DD|dddd)/g,(function(e,t,i){return t||i.slice(1)}))}))).match(t),n=a.length,l=0;l<n;l+=1){var d=a[l],c=h[d],u=c&&c[0],p=c&&c[1];a[l]=p?{regex:u,parser:p}:d.replace(/^\[|\]$/g,"")}return function(e){for(var t={},i=0,r=0;i<n;i+=1){var o=a[i];if("string"==typeof o)r+=o.length;else{var s=o.regex,l=o.parser,d=e.slice(r),c=s.exec(d)[0];l.call(t,c),e=e.replace(c,"")}}return function(e){var t=e.afternoon;if(void 0!==t){var i=e.hours;t?i<12&&(e.hours+=12):12===i&&(e.hours=0),delete e.afternoon}}(t),t}}return function(e,t,i){i.p.customParseFormat=!0,e&&e.parseTwoDigitYear&&(a=e.parseTwoDigitYear);var r=t.prototype,o=r.parse;r.parse=function(e){var t=e.date,r=e.utc,a=e.args;this.$u=r;var n=a[1];if("string"==typeof n){var l=!0===a[2],d=!0===a[3],c=l||d,h=a[2];d&&(h=a[2]),s=this.$locale(),!l&&h&&(s=i.Ls[h]),this.$d=function(e,t,i){try{if(["x","X"].indexOf(t)>-1)return new Date(("X"===t?1e3:1)*e);var r=u(t)(e),o=r.year,s=r.month,a=r.day,n=r.hours,l=r.minutes,d=r.seconds,c=r.milliseconds,h=r.zone,p=new Date,m=a||(o||s?1:p.getDate()),g=o||p.getFullYear(),_=0;o&&!s||(_=s>0?s-1:p.getMonth());var f=n||0,v=l||0,y=d||0,b=c||0;return h?new Date(Date.UTC(g,_,m,f,v,y,b+60*h.offset*1e3)):i?new Date(Date.UTC(g,_,m,f,v,y,b)):new Date(g,_,m,f,v,y,b)}catch(e){return new Date("")}}(t,n,r),this.init(),h&&!0!==h&&(this.$L=this.locale(h).$L),c&&t!=this.format(n)&&(this.$d=new Date("")),s={}}else if(n instanceof Array)for(var p=n.length,m=1;m<=p;m+=1){a[1]=n[m-1];var g=i.apply(this,a);if(g.isValid()){this.$d=g.$d,this.$L=g.$L,this.init();break}m===p&&(this.$d=new Date(""))}else o.call(this,e)}}}();var Se=ve($e.exports),ke={exports:{}};ke.exports=function(e,t,i){e=e||{};var r=t.prototype,o={future:"in %s",past:"%s ago",s:"a few seconds",m:"a minute",mm:"%d minutes",h:"an hour",hh:"%d hours",d:"a day",dd:"%d days",M:"a month",MM:"%d months",y:"a year",yy:"%d years"};function s(e,t,i,o){return r.fromToBase(e,t,i,o)}i.en.relativeTime=o,r.fromToBase=function(t,r,s,a,n){for(var l,d,c,h=s.$locale().relativeTime||o,u=e.thresholds||[{l:"s",r:44,d:"second"},{l:"m",r:89},{l:"mm",r:44,d:"minute"},{l:"h",r:89},{l:"hh",r:21,d:"hour"},{l:"d",r:35},{l:"dd",r:25,d:"day"},{l:"M",r:45},{l:"MM",r:10,d:"month"},{l:"y",r:17},{l:"yy",d:"year"}],p=u.length,m=0;m<p;m+=1){var g=u[m];g.d&&(l=a?i(t).diff(s,g.d,!0):s.diff(t,g.d,!0));var _=(e.rounding||Math.round)(Math.abs(l));if(c=l>0,_<=g.r||!g.r){_<=1&&m>0&&(g=u[m-1]);var f=h[g.l];n&&(_=n(""+_)),d="string"==typeof f?f.replace("%d",_):f(_,r,g.l,c);break}}if(r)return d;var v=c?h.future:h.past;return"function"==typeof v?v(d):v.replace("%s",d)},r.to=function(e,t){return s(e,t,this,!0)},r.from=function(e,t){return s(e,t,this)};var a=function(e){return e.$u?i.utc():i()};r.toNow=function(e){return this.to(a(this),e)},r.fromNow=function(e){return this.from(a(this),e)}};var De=ve(ke.exports);const Me=/[/\\:*?"<>|]/g;function Re(e,t){if(!t.has(e.toLowerCase()))return e;const i=e.lastIndexOf("."),r=i>0?e.slice(0,i):e,o=i>0?e.slice(i):"";let s,a=1;do{s=`${r}_${a++}${o}`}while(t.has(s.toLowerCase()));return s}function Ce(e){return Boolean(e&&(!e.status||"pending"===e.status||"failed"===e.status))}function Ae(e,t){return e.replace(/^media-source:\/\/media_source\//,"").replace(/\/+$/,"")+" / "+t}function Te(e,t){const i=new Map,r=String(t?.target_path||"media-source://media_source/local").replace(/\/+$/,""),o=e=>(i.has(e)||i.set(e,new Set),i.get(e));for(const s of e)s.target&&["done","checked","unknown","active"].includes(s.status)&&o(s.target.dir).add(s.target.name.toLowerCase());return e.map(((e,i)=>{if(e.target&&!Ce(e))return{...e,index:i,targetFileName:e.target.name,displayPath:Ae(e.target.dir,e.target.name)};const s=we(`${e.dateStr} ${e.timeStr}`,["YYYY-MM-DD HH:mm:ss","YYYY-MM-DD HH:mm"],!0);if(!s.isValid()){const t=we(e.dateStr,"YYYY-MM-DD",!0).isValid()?"time":"date";return{...e,index:i,invalid:!0,invalidField:t,displayPath:"time"===t?"请填写有效时间":"请填写有效日期"}}if(s.isAfter(we(),"day"))return{...e,index:i,invalid:!0,invalidField:"date",displayPath:"录像日期不能晚于今天"};const a=!e.forceRoot&&t?.folder_format?s.format(t.folder_format):"",n=a?r+"/"+a:r,l=e.file.name,d=l.lastIndexOf("."),c=d>0?l.slice(d).toLowerCase():"",h=s.format(t?.file_name_format||"YYYYMMDDHHmmss"),u=function(e){return String(e||"").replace(Me,"_").trim()}(e.note),p=o(n),m=Re(h+(u?"_"+u:"")+c,p);return p.add(m.toLowerCase()),{...e,index:i,folderName:a,targetDir:n,targetFileName:m,displayPath:Ae(n,m)}}))}async function Ie(e,t){if(!e)return t();const i=()=>new Error("已停止，未发送后续文件。");if(e.aborted)throw i();let r;const o=new Promise(((e,t)=>{r=()=>t(i())}));e.addEventListener("abort",r,{once:!0});try{return await Promise.race([t(),o])}finally{e.removeEventListener("abort",r)}}async function Ee(e,t,i,r,o){const s=t.replace(/\/+$/,"");if(!i)return s;const a=`${s}/${i}`;try{const t=await Ie(o,(()=>e.callWS({type:"media_source/browse_media",media_content_id:s})));if(!Array.isArray(t?.children))throw new Error("未返回目录清单");if(t.children.some((e=>"directory"===e.media_class&&String(e.title||"").replace(/\/$/,"")===i)))return a}catch(d){if(o?.aborted)throw d;throw new Error("无法核对上传目录，本次未上传。请检查连接或媒体源后重试。")}if(!r||!r.includes(".")){const e=new Error(`目标日期目录「${i}」不存在，且未配置 upload.mkdir_service。请先在 HA 配置 shell_command，或点击下方「上传到根目录」。`);throw e.canFallbackToRoot=!0,e}const[n,l]=r.split(".",2);try{return await Ie(o,(()=>e.callService(n,l,{folder:i}))),a}catch(d){if(o?.aborted)throw d;const e=new Error(`创建目录「${i}」失败（${d?.message||"未知错误"}），可检查 shell_command 配置或改用根目录上传。`);throw e.canFallbackToRoot=!0,e}}async function Ye(e,t,i,r=[],o){let s;try{s=await Ie(o,(()=>e.callWS({type:"media_source/browse_media",media_content_id:t})))}catch(n){if(o?.aborted)throw n;throw new Error("无法核对目标目录的同名文件，本次未上传。请检查连接后重试。")}if(!Array.isArray(s?.children))throw new Error("目标目录未返回文件清单，本次未上传。");const a=new Set(r.map((e=>e.toLowerCase())));for(const l of s.children){l.title&&a.add(String(l.title).toLowerCase());const e=String(l.media_content_id||"").replace(/\/+$/,"").split("/").pop();if(e){a.add(e.toLowerCase());try{a.add(decodeURIComponent(e).toLowerCase())}catch{}}}return Re(i,a)}async function Ue({hass:e,file:t,targetFileName:i,mediaContentId:r,onProgress:o,registerXhr:s,signal:a}){e?.auth?.expired&&"function"==typeof e.auth.refreshAccessToken&&await Ie(a,(()=>e.auth.refreshAccessToken()));const n=e?.auth?.data?.access_token;if(!n)throw new Error("未获取到有效的 Home Assistant 登录凭据，请刷新页面重试。");const l=new File([t],i,{type:t.type||"application/octet-stream"}),d=new FormData;return d.append("media_content_id",r),d.append("file",l),new Promise(((e,t)=>{const a=new XMLHttpRequest;s&&s(a),a.open("POST","/api/media_source/local_source/upload",!0),a.timeout=6e5,a.setRequestHeader("Authorization",`Bearer ${n}`),a.upload.onprogress=e=>{e.lengthComputable&&o&&o(Math.round(e.loaded/e.total*100))},a.onload=()=>{if(a.status>=200&&a.status<300){try{e(function(e,t,i,r){const o=e=>Object.assign(new Error(e),{unconfirmed:!0});if(![200,201,204].includes(e))throw o("服务器未确认保存（HTTP "+e+"）");const s=String(i||"").trim();if(/text\/html/i.test(t)||s.startsWith("<"))throw o("服务器返回的是网页，而非上传回执");if(!s)return r;let a;try{a=JSON.parse(s)}catch{throw o("服务器未返回可识别的上传回执")}if(!a||"object"!=typeof a||Array.isArray(a)||!1===a.success||a.error||a.detail)throw o("服务器没有确认保存成功");if(!Object.hasOwn(a,"media_content_id")&&!0===a.success)return r;const n=a.media_content_id,l="media-source://media_source/";if("string"==typeof n&&n.startsWith(l)){if(n===r.dir+"/"+r.name)return{...r,reported:!0};try{const e=n.slice(28).split("/").map(decodeURIComponent);if(e.length>=2&&e.every((e=>e&&!/[\\/\r\n]/.test(e)&&"."!==e&&".."!==e)))return{dir:n.slice(0,n.lastIndexOf("/")),name:e.at(-1),reported:!0}}catch{}}throw o("上传回执没有提供可核对的媒体路径")}(a.status,a.getResponseHeader?.("Content-Type")||"",a.responseText,{dir:r,name:i}))}catch(s){t(s)}return}if(413===a.status)return void t(new Error("文件体积超出限制（HTTP 413）：Home Assistant 本地上传上限（20 MiB）或反向代理（Nginx client_max_body_size / Caddy request_body max_size）限制了上传大小。"));let o=a.statusText||`HTTP ${a.status}`;try{const e=JSON.parse(a.responseText);e?.message&&(o=e.message)}catch{}const s=new Error(`上传失败（HTTP ${a.status}）：${o}`);s.unconfirmed=a.status>=500||408===a.status||0===a.status,t(s)};const l=e=>t(Object.assign(new Error(e),{unconfirmed:!0}));a.onerror=()=>l("网络中断，未收到上传回执"),a.ontimeout=()=>l("等待上传回执超时"),a.onabort=()=>l("已中止传输，未收到上传回执"),a.send(d)}))}const Oe={pending:"待上传",active:"上传中",done:"已上传",failed:"未完成",unknown:"结果待核对",checked:"已手动核对"};function Ne(e){const t=e._uploadState,i=e.config?.upload||{},r=t.open?Te(t.items,i):[],o=r.filter(Ce).length,s=r.filter((e=>"done"===e.status||"checked"===e.status)).length,a=r.filter((e=>"unknown"===e.status)).length,n=r.some((e=>e.status&&"pending"!==e.status)),l=t.error&&!r.some((e=>e.detail===t.error)),d=we().format("YYYY-MM-DD");return z`
    <dialog class="upload-dialog" aria-labelledby="gallery-upload-title"
      @close="${e._handleUploadDialogClosed}" @cancel="${e._handleUploadDialogCancel}">
      ${t.open?z`
        <div class="dialog-header">
          <div class="dialog-title" id="gallery-upload-title">
            <ha-icon icon="mdi:cloud-upload-outline"></ha-icon>
            <span>补传漏录视频 / 图片</span>
          </div>
          <button type="button" class="icon-button" @click="${e._closeUploadDialog}" ?disabled=${t.uploading} aria-label="关闭" title="关闭">
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
        </div>

        <div class="dialog-body">
          <div @dragover="${e._handleUploadDragOver}" @dragleave="${e._handleUploadDragLeave}" @drop="${e._handleUploadDrop}">
            <button type="button" class="dropzone ${t.dragOver?"drag-over":""}" ?disabled=${t.uploading}
              @click="${()=>e.shadowRoot?.querySelector(".upload-file-input")?.click()}">
              <ha-icon icon="mdi:file-video-outline"></ha-icon>
              <span class="dropzone-text">${t.uploading?"上传期间不能追加文件":"点击选择或拖拽视频 / 图片到此处"}</span>
              <span class="dropzone-hint">支持批量选择，上传前检查目标目录的同名文件</span>
            </button>
            <input type="file" class="upload-file-input" multiple accept="${i.accept||"video/*,image/*"}"
              ?disabled=${t.uploading} @change="${e._handleUploadFileSelect}" hidden>
          </div>

          ${r.length?z`
            <div class="upload-summary" role="status">
              <strong>${n?"补传结果清单":"待上传清单"}</strong>
              <span>共 ${r.length} 项 · 已确认 ${s} 项${a?" · 待核对 "+a+" 项":""}</span>
            </div>
            <div class="upload-queue">
              ${r.map(((i,r)=>{return z`
                <section class="upload-item" data-index="${r}" data-status="${i.status||"pending"}">
                  <div class="upload-item-head">
                    <ha-icon icon="${i.file.type?.startsWith("image/")?"mdi:image-outline":"mdi:video-outline"}"></ha-icon>
                    <span class="upload-item-name" title="${i.file.name}">${i.file.name}</span>
                    <span class="upload-item-size">${o=i.file.size,!Number.isFinite(o)||o<0?"":o<1024?`${o} B`:o<1048576?`${(o/1024).toFixed(1)} KB`:`${(o/1048576).toFixed(1)} MB`}</span>
                    ${!t.uploading&&Ce(i)?z`
                      <button type="button" class="icon-button small" @click="${()=>e._removeUploadItem(r)}" aria-label="从待上传清单移除" title="从清单移除">
                        <ha-icon icon="mdi:close"></ha-icon>
                      </button>`:""}
                  </div>
                  <span class="upload-item-status">${Oe[i.status]||Oe.pending}</span>
                  ${Ce(i)?z`
                    <div class="upload-item-fields">
                      <label class="field-group">日期
                        <input type="date" aria-invalid="${"date"===i.invalidField?"true":"false"}" max="${d}" .value="${i.dateStr}" ?disabled=${t.uploading}
                          @change="${t=>e._updateUploadItem(r,{dateStr:t.target.value})}">
                      </label>
                      <label class="field-group">时间
                        <input type="time" aria-invalid="${"time"===i.invalidField?"true":"false"}" step="1" .value="${i.timeStr}" ?disabled=${t.uploading}
                          @change="${t=>e._updateUploadItem(r,{timeStr:t.target.value})}">
                      </label>
                      <label class="field-group field-note">备注（选填）
                        <input type="text" maxlength="24" placeholder="如：快递" .value="${i.note}" ?disabled=${t.uploading}
                          @input="${t=>e._updateUploadItem(r,{note:t.target.value})}">
                      </label>
                    </div>`:""}
                  <div class="upload-item-preview" role="${i.invalid?"alert":"presentation"}">
                    <ha-icon icon="mdi:folder-arrow-right-outline"></ha-icon>
                    ${i.invalid&&i.detail&&i.detail===t.error?i.detail:function(e){if(!e.target&&e.invalid)return z`<span>${e.displayPath}</span>`;const t=e.target||{dir:e.targetDir,name:e.targetFileName},i=e.target?"checked"===e.status?"手动确认：":"done"!==e.status?"尝试目标：":t.reported?"已保存到：":"提交目标（未回传文件名）：":"预计目标：",r=t.dir.replace(/^media-source:\/\/media_source\//,""),o=t.name.lastIndexOf("."),s=o>0&&t.name.length-o<=12;return z`<span class="upload-path">${i}${r} / <bdi class="upload-path-name">${s?z`${t.name.slice(0,o)}<span class="upload-extension">${t.name.slice(o)}</span>`:t.name}</bdi></span>`}(i)}
                  </div>
                  ${i.detail&&!i.invalid?z`<div class="upload-error" role="alert">
                    <div class="upload-error-content">
                      <small class="upload-item-detail">${i.detail}</small>
                      ${t.canFallbackToRoot&&i.detail===t.error?z`
                        <button type="button" class="btn-secondary small" @click="${e._retryUploadToRoot}">剩余文件改传根目录</button>`:""}
                    </div>
                  </div>`:""}
                  ${"unknown"!==i.status||t.uploading?"":z`
                    <div class="upload-reconcile">
                      ${i.target?z`<button type="button" class="btn-secondary small" @click="${()=>e._copyUploadTarget(i.target)}">复制目标路径</button>`:""}
                      <button type="button" class="btn-secondary small" @click="${()=>e._resolveUploadUncertainty(r,!0)}">已在目标找到，不重传</button>
                      <button type="button" class="btn-secondary small" @click="${()=>e._resolveUploadUncertainty(r,!1)}">已核对未保存，重新排队</button>
                    </div>`}
                </section>`;var o}))}
            </div>`:""}

          ${t.uploading?z`
            <div class="upload-progress-box">
              <div class="upload-progress-label">${t.cancelling?"正在停止":"本次上传"} (${t.attempt}/${t.attemptTotal})：${t.currentProgress}%</div>
              <div class="upload-progress-track"><div class="upload-progress-fill" style="width: ${t.currentProgress}%"></div></div>
            </div>`:""}
          ${l?z`<div class="upload-error" role="alert">${t.error}</div>`:""}
          ${t.notice?z`<p role="status">${t.notice}</p>`:""}
        </div>

        <div class="dialog-footer">
          ${t.uploading?z`
            <button type="button" class="btn-secondary" @click="${e._cancelActiveUpload}" ?disabled=${t.cancelling}>停止本次上传</button>
          `:z`
            <button type="button" class="btn-secondary" @click="${e._closeUploadDialog}">${n?"关闭清单":"取消"}</button>
            ${o?z`<button type="button" class="btn-primary" @click="${e._startUpload}">
              ${n?"上传剩余项":"开始上传"} (${o})
            </button>`:""}
          `}
        </div>
      `:""}
    </dialog>
  `}const ze=new Set(["responsive","right","left","bottom","top","hidden"]),Le=e=>JSON.stringify([e?.user?.id??null,Boolean(e?.user?.is_admin)]),Pe=["周日","周一","周二","周三","周四","周五","周六"];we.extend(Se),we.extend(De),we.locale("zh-cn");class He extends se{static get properties(){return{config:{},resources:{type:Array},currentResourceIndex:{type:Number},selectedDate:{type:Object},_itemsToShow:{type:Number},_isDateFiltered:{type:Boolean},_isLoading:{type:Boolean},_isModalOpen:{type:Boolean},_slideshowRunning:{type:Boolean},_mediaAspect:{type:Number},_previewErrorIndex:{type:Number},_uploadState:{type:Object},_deleteTarget:{type:Object},_isDeleting:{type:Boolean},_deleteError:{type:String},_deleteNeedsCheck:{type:Boolean},_deleteNotice:{type:String},_watchdogDismissedKey:{type:String},_watchdogClear:{type:Object},errors:{type:Array}}}constructor(){super(),this.resources=void 0,this.currentResourceIndex=0,this._itemsToShow=10,this.selectedDate=null,this._isDateFiltered=!1,this._isLoading=!1,this._isModalOpen=!1,this._slideshowRunning=!1,this._previewErrorIndex=void 0,this.errors=[],this._hasKeyNavigationListener=!1,this._keyNavigationHandler=e=>this._keyNavigation(e),this._touchStartListener={handleEvent:e=>this._handleTouchStart(e),passive:!0},this._touchMoveListener=e=>this._handleTouchMove(e),this._mediaResolveCache=new Map,this._mediaResolveInflight=new Map,this._queuedResolveIds=new Map,this._mediaResolveCacheMs=9e6,this._mediaBrowseCache=new Map,this._mediaBrowseInflight=new Map,this._browseCacheGeneration=0,this._loadToken=0,this._slideshowTimer=void 0,this._cameraEntityIds=[],this._videoDurations=new Map,this._uploadState={open:!1,items:[],dragOver:!1,uploading:!1,currentProgress:0,attempt:0,attemptTotal:0,cancelling:!1,notice:"",error:"",canFallbackToRoot:!1,lockedDate:null},this._activeUploadXhr=null,this._uploadRun=null,this._deleteTarget=null,this._isDeleting=!1,this._deleteError="",this._deleteNeedsCheck=!1,this._deleteChecks=new Map,this._deleteNotice="",this._watchdogDismissedKey="",this._viewerPointers=new Map,this._viewerGesture=void 0,this._zoom={scale:1,x:0,y:0},this._lastViewerTap=0,this._suppressViewerClickUntil=0}render(){if(!this.config)return z``;const e=this.resources||[],t=e.length>0?this._currentResource():void 0,i="auto"===this.config.height?"height-auto":"height-fill",r="number"==typeof this.config.aspect_ratio?this.config.aspect_ratio:this._mediaAspect,o=["auto"===this.config.height||"viewport"===this.config.height?"":`--gallery-card-height: ${this.config.height};`,r?`--gallery-media-aspect: ${r};`:""].join(" "),s="hidden"===this.config.menu_alignment,a=this.errors.length||this._deleteNotice?z`<div class="error-list" role="status">
      ${this._deleteNotice?z`<div class="operation-note"><span>${this._deleteNotice}</span><button type="button" class="icon-button small" aria-label="关闭操作提示" @click="${()=>{this._deleteNotice=""}}">×</button></div>`:z``}
      ${this.errors.length&&e.length&&!this._staleListing?z`<details class="partial-error"><summary>部分媒体未能读取</summary>${this.errors.map((e=>z`<hui-warning>${e}</hui-warning>`))}</details>`:this.errors.map((e=>z`<hui-warning>${e}</hui-warning>`))}
      ${this.errors.length&&e.length&&!this.config.show_reload?z`<button type="button" class="empty-action" @click="${this._reloadResources}">重试读取媒体</button>`:z``}
    </div>`:z``;return z`
      <ha-card class="menu-${this.config.menu_alignment} ${i}" style="${o}">
        <section class="stage">
          ${this._renderStage(t)}
          ${s?this._renderInfoBar(t):z``}
          ${s?this._renderDateChips():z``}
          ${s?this._renderWatchdogBanner():z``}
          ${s?a:z``}
        </section>
        ${s?z``:z`<aside class="timeline">
          ${this._renderInfoBar(t)}
          ${this._renderWatchdogBanner()}
          ${this._renderDateChips()}
          ${a}
          <div class="resource-menu ${this._isTimelineGrouped(e)?"grouped":""}">
            ${this._isLoading?this._renderMenuLoadingState():0===e.length?z`<div class="menu-empty">${this.errors.length?"媒体列表暂不可用":this._isDateFiltered?"这一天没有记录":"暂无媒体"}</div>`:this._renderTimelineItems(e)}
            ${!this._isLoading&&this._itemsToShow<e.length?z`<button type="button" class="load-more" @click="${this._loadMore}">加载更多（还有 ${e.length-this._itemsToShow} 项）</button>`:z``}
          </div>
        </aside>`}
        ${this._renderViewer(t)}
        ${Ne(this)}
        ${this._renderConfirmDialog()}
      </ha-card>
    `}_renderStage(e){const t=this.resources||[];let i;if(this._isLoading)i=this._renderLoadingState("正在加载媒体...");else if(e)i=e.resolveError||this._previewErrorIndex===this.currentResourceIndex?this._renderErrorState("预览加载失败"):e.pendingAuth?this._renderLoadingState("正在加载预览..."):e.isHass?z`<hui-image @click="${()=>this._popupCamera()}"
        .hass=${this._hass}
        .cameraImage=${e.name}
        .cameraView=${"live"}
        .fitMode=${"contain"}
      ></hui-image>`:this._isImageResource(e)?z`<img class="preview-image" @click="${()=>this._openViewer()}" @load="${e=>this._updateMediaAspect(e.target.naturalWidth,e.target.naturalHeight)}" @error="${()=>this._handlePreviewError(e)}" src="${e.url}" alt="${e.caption||e.name}"/>`:z`<video controls ?loop=${this.config.video_loop} ?autoplay=${this.config.video_autoplay&&!this._isModalOpen} .muted=${Boolean(this.config.video_muted)} data-resource-key="${this._getResourceKey(e)}" src="${e.url}#t=0.1" @error="${()=>this._handlePreviewError(e)}" @loadedmetadata="${e=>this._videoMetadataLoaded(e)}" @canplay="${e=>this._startVideo(e)}"
        @ended="${this._videoHasEnded}" preload="metadata" playsinline webkit-playsinline></video>`;else{const e=z`<div class="empty-actions">
        <button type="button" class="empty-action" @click="${()=>this._setDateFilter(null)}">查看全部</button>
        ${this._canUpload()?z`<button type="button" class="empty-action primary" @click="${()=>this._openUploadDialog(this.selectedDate)}">补传这一天的录像</button>`:z``}
      </div>`;i=this.errors.length>0?this._renderEmptyState("未能加载媒体，请检查媒体来源后重试",z`<button type="button" class="empty-action" @click="${this._reloadResources}">重试读取媒体</button>`):this._isDateFiltered?this._renderEmptyState("这一天没有记录",e):this._renderEmptyState("还没有图片或视频",this._canUpload()?z`<button type="button" class="empty-action primary" @click="${()=>this._openUploadDialog()}">补传录像</button>`:void 0)}return z`
      <div class="resource-viewer" @touchstart=${this._touchStartListener} @touchmove=${this._touchMoveListener}>
        <figure>${i}</figure>
        ${!this._isLoading&&t.length>1?z`<div class="viewer-nav">
          <button type="button" class="nav-icon-btn nav-left" @click="${()=>this._selectResource(this.currentResourceIndex-1)}" aria-label="上一个" title="上一个">
            <ha-icon icon="mdi:chevron-left"></ha-icon>
          </button>
          <button type="button" class="nav-icon-btn nav-right" @click="${()=>this._selectResource(this.currentResourceIndex+1)}" aria-label="下一个" title="下一个">
            <ha-icon icon="mdi:chevron-right"></ha-icon>
          </button>
        </div>`:z``}
      </div>
    `}_renderInfoBar(e){const t=(this.resources||[]).length,i=!this._isLoading&&Boolean(e),r=i?this._getResourceTitle(e):"",o=z`
          ${i?this._renderDownloadButton(e):z``}
          ${i&&this._canDelete(e)?z`<button type="button" class="icon-button danger" @click="${()=>this._openDeleteConfirm(e)}" aria-label="删除录像" title="删除录像">
            <ha-icon icon="mdi:delete-outline"></ha-icon>
          </button>`:z``}
          ${this._canUpload()?z`<button type="button" class="icon-button" @click="${()=>this._openUploadDialog()}" aria-label="补传录像" title="补传录像">
            <ha-icon icon="mdi:upload"></ha-icon>
          </button>`:z``}
    `,s=i&&e.date?this._formatRelativeTime(e.date):"";return z`
      <div class="info-bar">
        <div class="info-text ${r?"has-caption":""}">
          ${this.config.title?z`<span class="info-title">${this.config.title}</span>`:z``}
          ${r?z`<span class="info-caption">${r}</span>`:z``}
          ${s?z`<span class="info-relative">${s}</span>`:z``}
        </div>
        <div class="info-actions">
          ${i&&t>1?z`<span class="info-counter">${this.currentResourceIndex+1} / ${t}</span>`:z``}
          ${i&&t>1&&this._hasSlideshowTimer()?z`<button type="button" class="icon-button" @click="${this._toggleSlideshow}" aria-pressed="${this._slideshowRunning?"true":"false"}" aria-label="${this._slideshowRunning?"暂停幻灯片":"继续幻灯片"}" title="${this._slideshowRunning?"暂停幻灯片":"继续幻灯片"}">
            <ha-icon icon="${this._slideshowRunning?"mdi:pause-box-outline":"mdi:play-box-multiple-outline"}"></ha-icon>
          </button>`:z``}
          <div class="media-tools">${o}</div>
          ${this._canUpload()||i&&e.url&&!e.isHass&&!e.pendingAuth?z`<details class="compact-tools" @keydown="${this._closeCompactTools}">
            <summary aria-label="更多操作"><ha-icon icon="mdi:dots-horizontal"></ha-icon></summary>
            <div @click="${{capture:!0,handleEvent:e=>this._closeCompactTools(e)}}">${o}</div>
          </details>`:""}
          ${i?z`<button type="button" class="icon-button" @click="${()=>this._openViewer()}" aria-label="全屏查看" title="全屏查看">
            <ha-icon icon="mdi:fullscreen"></ha-icon>
          </button>`:z``}
          ${this.config.show_reload?z`<button type="button" class="icon-button btn-reload" @click="${this._reloadResources}" ?disabled=${this._isLoading} aria-label="刷新媒体" title="刷新媒体">
            <ha-icon class="${this._isLoading?"spinning":""}" icon="mdi:refresh"></ha-icon>
          </button>`:z``}
        </div>
      </div>
    `}_closeCompactTools(e){if("keydown"===e.type&&"Escape"!==e.key)return;const t=e.currentTarget.closest("details");t?.open&&("keydown"===e.type&&(e.preventDefault(),e.stopPropagation()),t.open=!1,t.querySelector("summary").focus({preventScroll:!0}))}_renderDownloadButton(e){if(e.isHass||e.pendingAuth||!e.url)return z``;const t=e.extension?`${e.name}.${e.extension}`:e.name;return z`<a class="icon-button" href="${e.url}" download="${t}" target="_blank" rel="noopener" aria-label="下载" title="下载">
      <ha-icon icon="mdi:download"></ha-icon>
    </a>`}_renderDateChips(){if(!this.config.enable_date_search)return z``;const e=we().startOf("day"),t=this._isDateFiltered&&this.selectedDate?we(this.selectedDate):void 0,i=Boolean(t?.isSame(e,"day")),r=Boolean(t?.isSame(e.subtract(1,"day"),"day")),o=Boolean(t)&&!i&&!r,s=(e,t,i)=>z`<button type="button" class="chip ${t?"active":""}" aria-pressed="${t?"true":"false"}" @click="${()=>this._setDateFilter(i)}">${e}</button>`,a=we().format("YYYY-MM-DD"),n=this._formatDateForInput(this.selectedDate);return z`
      <div class="date-chips" role="toolbar" aria-label="按日期筛选">
        ${s("全部",!t,null)}
        ${s("今天",i,e)}
        ${s("昨天",r,e.subtract(1,"day"))}
        <label class="chip chip-date ${o?"active":""}">
          <ha-icon icon="mdi:calendar-month-outline"></ha-icon>
          <span>${o?this._formatMonthDay(t):"日期"}</span>
          <input type="date" class="date-picker" aria-label="选择日期" max="${a}" .value="${n}" @click="${this._openDatePicker}" @change="${this._handleDateChange}">
        </label>
        <input type="date" class="date-picker-anchor" aria-hidden="true" tabindex="-1" max="${a}" .value="${n}" @change="${this._handleDateChange}">
      </div>
    `}_isTimelineGrouped(e){return!this._isLoading&&!this.config.random_sort&&e.slice(0,this._itemsToShow).some((e=>e.date))}_renderTimelineItems(e){const t=e.slice(0,this._itemsToShow),i=this._isTimelineGrouped(e),r=i?this._countResourcesByDay(e):void 0,o=[];let s;return t.forEach(((e,t)=>{if(i){const i=this._getDayGroupKey(e);i!==s&&(o.push({key:`day:${t}:${i}`,group:i,resource:e}),s=i)}o.push({key:`${t}:${this._getResourceKey(e)}`,resource:e,index:t})})),fe(o,(e=>e.key),(e=>e.group?this._renderDayHeader(e.group,e.resource,r):this._renderThumbnail(e.resource,e.index,i)))}_renderDayHeader(e,t,i){const[r,o]="camera"===e?["摄像头",""]:"other"===e?["其他",""]:this._getDayLabelParts(t.date);return z`
      <div class="day-header">
        <span class="day-label"><span class="day-name">${r}</span>${o?z`<span class="day-date">${o}</span>`:z``}</span>
        <span class="day-count">${i.get(e)}</span>
      </div>
    `}_renderThumbnail(e,t,i){const r=e.caption||e.name||`媒体 ${t+1}`,o=this._getResourceTooltip(e)||r,s=t===this.currentResourceIndex,a=!e.isHass&&!this._isImageResource(e),n=a&&(this.config.show_duration??!0),l=n?this._videoDurations.get(this._getResourceKey(e)):void 0,d=e.date?we().diff(e.date,"minute"):-1,c=" "===this.config.caption_format?"":i&&e.date&&!e.isHass?e.date.format("HH:mm"):e.caption;return z`
      <figure id="resource${t}" class="thumb ${s?"selected":""}" @click="${()=>this._selectResource(t)}" @keydown="${e=>this._handleResourceKeydown(e,t)}" tabindex="${s?0:-1}" role="button" aria-current="${s?"true":"false"}" aria-label="${r}" title="${o}">
        <div class="thumb-media">
          ${this._renderThumbnailMedia(e,t)}
          ${a?z`<span class="video-badge"><ha-icon icon="mdi:play"></ha-icon>${n?z`<span class="duration">${l||""}</span>`:z``}</span>`:z``}
          ${d>=0&&d<60?z`<span class="new-dot" title="一小时内的新记录"></span>`:z``}
        </div>
        ${c?z`<figcaption>${c}</figcaption>`:z``}
      </figure>
    `}_renderThumbnailMedia(e,t){const i=!e.isHass&&!this._isImageResource(e);return e.pendingAuth?z`<div class="thumbnail-loading" data-resource-index="${t}">
        <div class="skeleton-media"></div>
      </div>`:e.resolveError||e.thumbnailError?z`<div class="thumbnail-error">
        <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
        <span>加载失败</span>
      </div>`:e.isHass?z`<hui-image
        .hass=${this._hass}
        .cameraImage=${e.name}
        .cameraView=${"auto"}
        .fitMode=${"cover"}
      ></hui-image>`:i?this.config.video_preload??1?z`<video class="lzy_video" preload="metadata" data-resource-key="${this._getResourceKey(e)}" data-src="${e.url}#t=${void 0===this.config.preview_video_at?.1:this.config.preview_video_at}" @error="${()=>this._handleThumbnailError(e)}" @loadedmetadata="${e=>this._videoMetadataLoaded(e)}" muted playsinline></video>`:z`<div class="video-placeholder"><ha-icon icon="mdi:movie-play-outline"></ha-icon></div>`:z`<img class="lzy_img" data-src="${e.url}" @error="${()=>this._handleThumbnailError(e)}" alt="" decoding="async" draggable="false"/>`}_renderViewer(e){const t=this.resources||[],i=this._isModalOpen&&e,r=i&&e.date?this._formatRelativeTime(e.date):"";return z`
      <dialog class="viewer" @close="${this._handleModalClosed}" @cancel="${this._handleModalClosed}">
        ${i?z`
          <div class="viewer-top">
            <button type="button" class="icon-button" @click="${this._closeViewer}" aria-label="关闭" title="关闭"><ha-icon icon="mdi:close"></ha-icon></button>
            <div class="viewer-title">
              <span class="info-caption">${this._getResourceTitle(e)}</span>
              ${r?z`<span class="info-relative">${r}</span>`:z``}
            </div>
            ${t.length>1?z`<span class="info-counter">${this.currentResourceIndex+1} / ${t.length}</span>`:z``}
            ${this._canDelete(e)?z`<button type="button" class="icon-button danger" @click="${()=>this._openDeleteConfirm(e)}" aria-label="删除录像" title="删除录像"><ha-icon icon="mdi:delete-outline"></ha-icon></button>`:z``}
            ${this._renderDownloadButton(e)}
          </div>
          <div class="viewer-stage"
            @pointerdown="${this._handleViewerPointerDown}"
            @pointermove="${this._handleViewerPointerMove}"
            @pointerup="${this._handleViewerPointerUp}"
            @pointercancel="${this._handleViewerPointerUp}"
            @lostpointercapture="${this._handleViewerPointerUp}"
            @wheel="${this._handleViewerWheel}"
            @click="${this._handleViewerStageClick}">
            <div class="zoom-layer">${this._renderViewerMedia(e)}</div>
            ${t.length>1?z`<div class="viewer-nav">
              <button type="button" class="nav-icon-btn" @click="${()=>this._selectResource(this.currentResourceIndex-1)}" aria-label="上一个" title="上一个"><ha-icon icon="mdi:chevron-left"></ha-icon></button>
              <button type="button" class="nav-icon-btn" @click="${()=>this._selectResource(this.currentResourceIndex+1)}" aria-label="下一个" title="下一个"><ha-icon icon="mdi:chevron-right"></ha-icon></button>
            </div>`:z``}
          </div>
          ${t.length>1?z`<div class="viewer-strip">${this._renderViewerStrip()}</div>
            <div class="strip-tooltip" role="tooltip" hidden></div>`:z``}
        `:z``}
      </dialog>
    `}_renderViewerMedia(e){return e.pendingAuth?this._renderLoadingState("正在加载..."):e.resolveError||this._previewErrorIndex===this.currentResourceIndex?this._renderErrorState("预览加载失败"):e.isHass?z`<hui-image class="viewer-media" .hass=${this._hass} .cameraImage=${e.name} .cameraView=${"auto"} .fitMode=${"contain"}></hui-image>`:this._isImageResource(e)?z`<img class="viewer-media" src="${e.url}" alt="${e.caption||e.name}" draggable="false" @error="${()=>this._handlePreviewError(e)}">`:z`<video class="viewer-media" controls autoplay .muted=${Boolean(this.config.video_muted)} ?loop=${this.config.video_loop} src="${e.url}" @ended="${this._videoHasEnded}" @error="${()=>this._handlePreviewError(e)}" playsinline webkit-playsinline></video>`}_renderViewerStrip(){const e=this.resources||[],t=this.currentResourceIndex,i=!this.config.random_sort&&e.some((e=>e.date)),r=[];let o;for(let s=Math.max(0,t-15);s<Math.min(e.length,t+16);s++){const t=i?this._getDayGroupKey(e[s]):void 0;i&&t!==o&&(r.push({key:`day:${s}:${t}`,group:t,resource:e[s]}),o=t),r.push({key:`${s}:${this._getResourceKey(e[s])}`,index:s})}return fe(r,(e=>e.key),(e=>e.group?this._renderStripDay(e.group,e.resource):this._renderStripItem(e.index)))}_renderStripDay(e,t){const[i,r]="camera"===e?["摄像头",""]:"other"===e?["其他",""]:[this._getDayLabelParts(t.date)[0],t.date.format("M/D")];return z`
      <div class="strip-day" aria-hidden="true">
        <span>${i}</span>
        ${r?z`<span class="strip-day-date">${r}</span>`:z``}
      </div>
    `}_renderStripItem(e){const t=this.resources,i=this.currentResourceIndex;return z`
      <button type="button" id="strip${e}" tabindex="${e===i?0:-1}" class="strip-item ${e===i?"selected":""}"
        @click="${()=>this._handleStripClick(e)}"
        @pointerenter="${t=>this._handleStripPointerEnter(t,e)}"
        @pointerdown="${t=>this._handleStripPointerDown(t,e)}"
        @pointerup="${this._handleStripPointerUp}"
        @pointerleave="${this._hideStripTooltip}"
        @pointercancel="${this._hideStripTooltip}"
        @contextmenu="${e=>e.preventDefault()}"
        aria-label="${this._getResourceTooltip(t[e])||t[e].caption||t[e].name}" aria-current="${e===i?"true":"false"}">
        ${this._renderThumbnailMedia(t[e],e)}
      </button>
    `}_renderLoadingState(e){return z`
      <div class="loading-state" role="status" aria-live="polite">
        <div class="loading-spinner"></div>
        <div class="loading-label">${e}</div>
      </div>
    `}_renderEmptyState(e,t){return z`
      <div class="empty-state">
        <ha-icon icon="mdi:image-off-outline"></ha-icon>
        <div class="empty-label">${e}</div>
        ${t||z``}
      </div>
    `}_renderErrorState(e){return z`
      <div class="empty-state error-state" role="alert">
        <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
        <div class="empty-label">${e}</div>
        <button type="button" class="empty-action" @click="${this._retryPreview}">重试预览</button>
      </div>
    `}_renderMenuLoadingState(){const e=Math.min(this._itemsToShow||10,10);return Array.from({length:e},(()=>z`
      <figure class="thumb resource-skeleton" aria-hidden="true">
        <div class="thumb-media"><div class="skeleton-media"></div></div>
        <div class="skeleton-caption"></div>
      </figure>
    `))}_getResourceTooltip(e){if(!e?.date)return e?.caption||"";const t=this._formatRelativeTime(e.date);return`${this._formatMonthDay(e.date)} ${e.date.format("HH:mm:ss")}${t?` · ${t}`:""}`}_getResourceTitle(e){return e.caption?e.caption:e.date?e.date.format("M月D日 HH:mm:ss"):e.name}_getDayGroupKey(e){return e.isHass?"camera":e.date?e.date.format("YYYY-MM-DD"):"other"}_countResourcesByDay(e){const t=new Map;for(const i of e){const e=this._getDayGroupKey(i);t.set(e,(t.get(e)||0)+1)}return t}_formatMonthDay(e){const t=we(e);return t.year()===we().year()?t.format("M月D日"):t.format("YYYY年M月D日")}_getDayLabelParts(e){const t=we(e).startOf("day"),i=we().startOf("day").diff(t,"day");return[0===i?"今天":1===i?"昨天":Pe[t.day()],this._formatMonthDay(t)]}_formatRelativeTime(e){const t=we(),i=t.diff(e,"minute");if(i<0)return"";if(i<1)return"刚刚";if(i<60)return`${i} 分钟前`;if(i<1440)return`${Math.floor(i/60)} 小时前`;const r=t.startOf("day").diff(we(e).startOf("day"),"day");return 1===r?"昨天":r<7?`${r} 天前`:""}connectedCallback(){super.connectedCallback(),this._createImageObserver(),void 0!==this.resources&&this._addKeyNavigationListener(),this.config&&this._doSlideShow(!0),this._clockTimer??=setInterval((()=>{document.hidden||this.requestUpdate()}),6e4),this.requestUpdate()}updated(){this._createImageObserver();const e=this.shadowRoot.querySelectorAll("img.lzy_img[data-src], video.lzy_video[data-src], .thumbnail-loading[data-resource-index]");for(const i of e)this.imageObserver.observe(i);this._loadMoreObserver??=new IntersectionObserver((e=>{e.some((e=>e.isIntersecting))&&this._loadMore()})),this._loadMoreObserver.disconnect();const t=this.shadowRoot.querySelector(".load-more");t&&this._loadMoreObserver.observe(t)}_createImageObserver(){this.imageObserver||(this.imageObserver=new IntersectionObserver((e=>{const t=[];for(const i of e)if(i.isIntersecting){const e=i.target;if(void 0!==e.dataset.resourceIndex){const i=Number.parseInt(e.dataset.resourceIndex),r=this.resources?.[i];r?.pendingAuth&&r.mediaContentId&&t.push(r)}else e.dataset.src&&(e.src=e.dataset.src,"VIDEO"===e.tagName&&e.load(),delete e.dataset.src);this.imageObserver.unobserve(e)}if(t.length>0){const e=new Map(t.map((e=>[e.mediaContentId,e])));this._resolvePendingResourceBatch([...e.values()],this._hass,this._loadToken)}})))}setConfig(e){if(!e||!e.entity&&!e.entities)throw new Error("Required configuration for entities is missing");const t=(Array.isArray(e.entities)?e.entities:e.entities?[e.entities]:[]).map((e=>"object"==typeof e?{...e}:e));if(e.entity&&t.push(e.entity),0===t.length)throw new Error("At least one entity or media source is required");const i=String(e.menu_alignment||"responsive").toLowerCase(),r=Number.parseInt(e.items_per_page),o=Number(e.browse_cache_seconds),s=Number.parseInt(e.media_cache_size),a=Number.parseInt(e.resolve_concurrency),n=Number.parseInt(e.date_search_adjacent_days),l=Number.parseInt(e.slideshow_timer),d=JSON.stringify(this.config?.entities||[]),c={...e};delete c.entity;const h=t.map((e=>"object"==typeof e?e.path:e)).find((e=>"string"==typeof e&&e.startsWith("media-source://media_source/local")))||"media-source://media_source/local",u=e.upload?{enabled:Boolean(e.upload.enabled),allow_delete:!1!==e.upload.allow_delete,target_path:String(e.upload.target_path||h).replace(/\/+$/,""),folder_format:void 0!==e.upload.folder_format?this._convertOldFormat(e.upload.folder_format):this._convertOldFormat(e.folder_format)||this._convertOldFormat(e.search_date_folder_format)||"",file_name_format:this._convertOldFormat(e.upload.file_name_format||e.file_name_format)||"YYYYMMDDHHmmss",mkdir_service:String(e.upload.mkdir_service||"").trim(),accept:String(e.upload.accept||"video/*,image/*").trim()}:{enabled:!1},p=Number(e.watchdog?.timeout_hours),m=e.watchdog?{enabled:Boolean(e.watchdog.enabled),timeout_hours:Number.isFinite(p)&&p>0?p:24,stale_entity:String(e.watchdog.stale_entity||"").trim(),mount_error_entity:String(e.watchdog.mount_error_entity||"").trim(),error_entity:String(e.watchdog.error_entity||"").trim(),toggle_entity:String(e.watchdog.toggle_entity||"").trim()}:{enabled:!1};this._uploadState.open&&!u.enabled?(this._cancelActiveUpload(),this._discardUploadDialog()):this._uploadRun&&JSON.stringify(u)!==this._uploadRun.config&&this._cancelActiveUpload(),this.config={...c,entities:t,upload:u,watchdog:m,menu_alignment:ze.has(i)?i:"responsive",items_per_page:Number.isFinite(r)&&r>0?r:10,browse_cache_seconds:Number.isFinite(o)&&o>=0?o:20,media_cache_size:Number.isFinite(s)&&s>0?s:500,resolve_concurrency:Number.isFinite(a)&&a>0?Math.min(a,8):4,date_search_adjacent_days:Number.isFinite(n)&&n>=0?Math.min(n,7):1,height:this._normalizeHeight(e.height),aspect_ratio:this._normalizeAspectRatio(e.aspect_ratio)},this._slideshowRunning=Number.isFinite(l)&&l>0,this._mediaAspect=this._readStoredMediaAspect(),this._mediaAspectMeasured=!1,d!==JSON.stringify(t)&&this._clearBrowseCache(),this._watchdogClear=null,this._deleteTarget&&this._discardDeleteConfirm(),this._deleteNotice="",this.config.enable_date_search||(this.selectedDate=null,this._isDateFiltered=!1),this._itemsToShow=this.config.items_per_page,this._previewErrorIndex=void 0,void 0!==this._hass&&this._loadResources(this._hass),this._doSlideShow(!0)}_normalizeHeight(e){if("number"==typeof e&&e>0)return`${e}px`;const t=String(e??"").trim();return t&&"viewport"!==t.toLowerCase()?"auto"===t.toLowerCase()?"auto":/^\d+(\.\d+)?$/.test(t)?`${t}px`:/^[\w\s().%+*/-]+$/.test(t)?t:"viewport":"viewport"}_normalizeAspectRatio(e){const t=String(e??"").trim().match(/^(\d+(?:\.\d+)?)\s*(?:[:/]\s*(\d+(?:\.\d+)?))?$/),i=t?Number(t[1])/Number(t[2]||1):Number.NaN;return Number.isFinite(i)&&i>0?Math.min(Math.max(i,.5),2.4):"auto"}set hass(e){const t=this._hass;this._hass=e,!this._uploadState.open||this._canUpload()&&this._uploadState.owner===e?.user?.id||(this._cancelActiveUpload(),this._discardUploadDialog());const i=Le(e);if(t&&(this._identityKey??Le(t))!==i&&(++this._loadToken,this._discardDeleteConfirm(),this._deleteChecks?.clear(),this._closeViewer(),this._clearResolveCache(),this._clearBrowseCache(),this._videoDurations?.clear(),this._watchdogDismissedKey=this._deleteNotice="",this._watchdogClear=null,this.resources=void 0,this.errors=[],this.currentResourceIndex=0,this._isLoading=!1,this.requestUpdate()),this._identityKey=i,!this.config)return;const{mount_error_entity:r,stale_entity:o,error_entity:s}=this.config.watchdog||{},a=String(e?.states?.[s]?.state||"").trim();this._watchdogDismissedKey?.startsWith("err:")&&this._watchdogDismissedKey!=="err:"+a&&(this._watchdogDismissedKey=""),"stale:entity"===this._watchdogDismissedKey&&"off"===e?.states?.[o]?.state&&(this._watchdogDismissedKey=""),"mount:error"===this._watchdogDismissedKey&&r&&"off"===e?.states?.[r]?.state&&(this._watchdogDismissedKey=""),void 0===this.resources?this._loadResources(e):this._fileListsChanged(t,e)?this._loadResources(e,!0):this._haveWatchedEntitiesChanged(t,e)&&this.requestUpdate()}get hass(){return this._hass}_fileListsChanged(e,t){const i=e=>e?.attributes?.file_list??e?.attributes?.fileList;return this.config.entities.some((r=>{const o="string"==typeof r?r:r?.path;if("string"!=typeof o||!o||o.startsWith("media-source://")||e?.states?.[o]===t?.states?.[o])return!1;const s=i(e?.states?.[o]),a=i(t?.states?.[o]);return!(s===a||!Array.isArray(s)&&!Array.isArray(a))&&(!Array.isArray(s)||!Array.isArray(a)||s.length!==a.length||s.some(((e,t)=>e!==a[t])))}))}_haveWatchedEntitiesChanged(e,t){if(this._cameraEntityIds.some((i=>e?.states[i]!==t?.states[i])))return!0;const i=this.config?.watchdog;if(!i?.enabled)return!1;return[i.stale_entity,i.mount_error_entity,i.error_entity,i.toggle_entity].filter(Boolean).some((i=>e?.states[i]!==t?.states[i]))}disconnectedCallback(){super.disconnectedCallback(),this.shadowRoot?.querySelector(".resource-viewer video")?.pause(),this._cancelActiveUpload(),this._discardDeleteConfirm(),this._removeKeyNavigationListener(),this._clearSlideshowTimer(),this._closeViewer(),clearInterval(this._clockTimer),this._clockTimer=void 0,this.imageObserver?.disconnect(),this._loadMoreObserver?.disconnect()}getCardSize(){return 12}getGridOptions(){return{columns:"full",min_columns:6}}static getStubConfig(){return{entities:[{path:"media-source://media_source/local",recursive:!0}],menu_alignment:"responsive"}}_isImageExtension(e){return"string"==typeof e&&/^(?:jpeg|jpg|gif|png|tiff|bmp|webp|avif)$/i.test(e)}_isImageResource(e){return e?.mediaType?"image"===e.mediaType:this._isImageExtension(e?.extension)}_getResourceKey(e){return e?.mediaContentId||e?.url||""}_patchResource(e,t){const i=this._getResourceKey(e);i&&this.resources&&(this.resources=this.resources.map((e=>this._getResourceKey(e)===i?{...e,...t}:e)))}_doSlideShow(e){if(this._clearSlideshowTimer(),!this._slideshowRunning)return;const t=this._isModalOpen&&(this._zoom.scale>1||this._viewerPointers.size>0);e||t||this._uploadState?.open||this._deleteTarget||this._isPreviewVideoPlaying()||this._selectResource(this.currentResourceIndex+1,!0),this.isConnected&&this._hasSlideshowTimer()&&(this._slideshowTimer=setTimeout((()=>{this._doSlideShow()}),1e3*Number.parseInt(this.config.slideshow_timer)))}_hasSlideshowTimer(){const e=Number.parseInt(this.config?.slideshow_timer);return Number.isFinite(e)&&e>0}_toggleSlideshow(){this._slideshowRunning=!this._slideshowRunning,this._doSlideShow(!0)}_isPreviewVideoPlaying(){if(!this.config.slideshow_video_end)return!1;const e=this.shadowRoot?.querySelector(this._isModalOpen?"dialog.viewer video":".resource-viewer video");return Boolean(e&&!e.paused&&!e.ended)}_clearSlideshowTimer(){this._slideshowTimer&&(clearTimeout(this._slideshowTimer),this._slideshowTimer=void 0)}_loadMore(){if(!this.resources?.length)return;const e=this.config.items_per_page;this._itemsToShow=Math.min(this._itemsToShow+e,this.resources.length)}_selectResource(e,t){if(!this.resources||0===this.resources.length)return;let i=Number.isFinite(e)?e:0;i<0?i=this.resources.length-1:i>=this.resources.length&&(i=0),i>=this._itemsToShow&&(this._itemsToShow=Math.min(i+this.config.items_per_page,this.resources.length)),this.currentResourceIndex=i,this._previewErrorIndex=void 0;const r=this.resources[this.currentResourceIndex];this._pendingAutoplayKey=this.config.video_autoplay?this._getResourceKey(r):void 0,(r.resolveError||r.thumbnailError)&&r.mediaContentId?(this._mediaResolveCache.delete(r.mediaContentId),this._patchResource(r,{pendingAuth:!0,resolveError:!1,thumbnailError:!1})):r.thumbnailError&&this._patchResource(r,{thumbnailError:!1}),this._resolveResourceUrl(this.resources[this.currentResourceIndex]),this._resolveResourceUrl(this.resources[(i+1)%this.resources.length]),this._resolveResourceUrl(this.resources[(i-1+this.resources.length)%this.resources.length]),!t&&this._slideshowTimer&&this._doSlideShow(!0);const o=this.currentResourceIndex;this._resetZoom(),this.updateComplete.then((()=>{this._scrollThumbnailIntoView(o),this._scrollStripItemIntoView(o)}))}_scrollThumbnailIntoView(e){e===this.currentResourceIndex&&this._scrollWithin(this.shadowRoot?.querySelector(".resource-menu"),this.shadowRoot?.querySelector(`#resource${e}`))}_scrollStripItemIntoView(e){const t=this.shadowRoot?.querySelector(".viewer-strip"),i=this.shadowRoot?.querySelector(`#strip${e}`);if(e!==this.currentResourceIndex||!this._isModalOpen||!t||!i)return;const r=t.getBoundingClientRect(),o=i.getBoundingClientRect(),s=o.left+o.width/2-(r.left+r.width/2);Math.abs(s)>1&&t.scrollTo({left:t.scrollLeft+s,behavior:"smooth"})}_scrollWithin(e,t){if(!e||!t)return;const i=e.getBoundingClientRect(),r=t.getBoundingClientRect(),o=e.querySelector(".day-header"),s=(o?.offsetHeight??0)+12,a=(o?.offsetWidth??0)+12;let n=e.scrollTop,l=e.scrollLeft;e.scrollHeight>e.clientHeight&&(r.top<i.top+s?n+=r.top-i.top-s:r.bottom>i.bottom&&(n+=r.bottom-i.bottom+12)),e.scrollWidth>e.clientWidth&&(r.left<i.left+a?l+=r.left-i.left-a:r.right>i.right&&(l+=r.right-i.right+12)),n===e.scrollTop&&l===e.scrollLeft||e.scrollTo({top:n,left:l,behavior:"smooth"})}_currentResource(){return this.resources?.[this.currentResourceIndex]}_updateMediaAspect(e,t){if(this._mediaAspectMeasured||!e||!t)return;const i=Math.round(1e3*Math.min(Math.max(e/t,1),2.4))/1e3;if(this._mediaAspectMeasured=!0,!(this._mediaAspect&&Math.abs(this._mediaAspect-i)<=.01)){this._mediaAspect=i;try{localStorage.setItem(this._getAspectStorageKey(),String(i))}catch{}}}_getAspectStorageKey(){return`gallery-card-aspect:${JSON.stringify(this.config.entities)}`}_readStoredMediaAspect(){try{const e=Number(localStorage.getItem(this._getAspectStorageKey()));return e>=1&&e<=2.4?e:void 0}catch{return}}_startVideo(e){if(!this.config.video_autoplay||this._isModalOpen)return;const t=e.target,i=t.dataset?.resourceKey||"";if(!this._pendingAutoplayKey||i!==this._pendingAutoplayKey)return;this._pendingAutoplayKey=void 0,t.muted=Boolean(this.config.video_muted);const r=t.play();r&&"function"==typeof r.catch&&r.catch((()=>{if(!t.muted){t.muted=!0;const e=t.play();e&&"function"==typeof e.catch&&e.catch((()=>{}))}}))}_videoMetadataLoaded(e){const t=e.target,i=t.dataset?.resourceKey||this._getResourceKey(this._currentResource());if(t.closest(".resource-viewer")&&this._updateMediaAspect(t.videoWidth,t.videoHeight),Number.isFinite(t.duration)&&i){const e=this._getFormattedVideoDuration(t.duration);this._videoDurations.get(i)!==e&&(this._videoDurations.set(i,e),this.requestUpdate())}this.config.video_muted&&(t.muted=!0)}_videoHasEnded(e){!this.config.slideshow_video_end||this._deleteTarget||this._uploadState?.open||this._hasSlideshowTimer()&&!this._slideshowRunning||e&&Boolean(e.target.closest("dialog.viewer"))!==Boolean(this._isModalOpen)||(this._selectResource(this.currentResourceIndex+1,!0),this._doSlideShow(!0))}_popupCamera(){const e=new Event("hass-more-info",{bubbles:!0,composed:!0});e.detail={entityId:this._currentResource()?.name},this.dispatchEvent(e)}_openViewer(){const e=this.shadowRoot.querySelector("dialog.viewer");e&&!e.open&&(this.shadowRoot.querySelector(".resource-viewer video")?.pause(),this._resetZoom(),this._isModalOpen=!0,e.showModal(),this.updateComplete.then((()=>this._scrollStripItemIntoView(this.currentResourceIndex))))}_closeViewer(){this._handleModalClosed();const e=this.shadowRoot?.querySelector("dialog.viewer");e?.open&&e.close()}_clearViewerGesture(e){this._viewerPointers?.clear(),this._viewerGesture=void 0,this._lastViewerTap=0,e?.classList.remove("gesturing")}_handleModalClosed(){this._hideStripTooltip(),this._clearViewerGesture(this.shadowRoot?.querySelector(".viewer-stage")),this._isModalOpen=!1}_handleStripPointerEnter(e,t){"mouse"===e.pointerType&&this._showStripTooltip(e.currentTarget,t)}_handleStripPointerDown(e,t){if(this._stripLongPressed=!1,"mouse"===e.pointerType)return;const i=e.currentTarget;clearTimeout(this._stripPressTimer),this._stripPressTimer=setTimeout((()=>{this._stripLongPressed=!0,this._showStripTooltip(i,t)}),400)}_handleStripPointerUp(e){clearTimeout(this._stripPressTimer),"mouse"!==e.pointerType&&this._hideStripTooltip()}_handleStripClick(e){this._stripLongPressed?this._stripLongPressed=!1:this._selectResource(e)}_showStripTooltip(e,t){const i=this.shadowRoot.querySelector(".strip-tooltip"),r=this.shadowRoot.querySelector("dialog.viewer"),o=this._getResourceTooltip(this.resources?.[t]);if(!i||!r||!o)return;i.textContent=o,i.hidden=!1;const s=e.getBoundingClientRect(),a=r.getBoundingClientRect(),n=i.offsetWidth/2,l=s.left+s.width/2-a.left;i.style.left=`${Math.min(Math.max(l,n+8),a.width-n-8)}px`,i.style.top=s.top-a.top-8+"px"}_hideStripTooltip(){clearTimeout(this._stripPressTimer);const e=this.shadowRoot?.querySelector(".strip-tooltip");e&&(e.hidden=!0)}_handleViewerStageClick(e){Date.now()<this._suppressViewerClickUntil||(e.target===e.currentTarget||e.target.classList.contains("zoom-layer"))&&this._closeViewer()}_handleViewerPointerDown(e){if(!("mouse"===e.pointerType&&0!==e.button||e.target.closest("button, video"))){this._viewerPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}if(e.currentTarget.classList.add("gesturing"),1===this._viewerPointers.size)this._viewerGesture={startX:e.clientX,startY:e.clientY,originX:this._zoom.x,originY:this._zoom.y,moved:!1};else if(2===this._viewerPointers.size){const[e,t]=[...this._viewerPointers.values()];this._viewerGesture={pinch:!0,startDistance:Math.hypot(e.x-t.x,e.y-t.y)||1,startScale:this._zoom.scale,moved:!0}}}}_handleViewerPointerMove(e){if(!this._viewerPointers.has(e.pointerId)||!this._viewerGesture)return;this._viewerPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const t=this._viewerGesture;if(t.pinch){if(this._viewerPointers.size<2)return;const[e,i]=[...this._viewerPointers.values()],r=Math.hypot(e.x-i.x,e.y-i.y);return void this._setZoom(t.startScale*r/t.startDistance)}const i=e.clientX-t.startX,r=e.clientY-t.startY;(Math.abs(i)>6||Math.abs(r)>6)&&(t.moved=!0),this._zoom.scale>1&&(this._zoom.x=t.originX+i,this._zoom.y=t.originY+r,this._applyZoom())}_handleViewerPointerUp(e){if(!this._viewerPointers.has(e.pointerId))return;if("pointercancel"===e.type||"lostpointercapture"===e.type)return void this._clearViewerGesture(e.currentTarget);this._viewerPointers.delete(e.pointerId);const t=this._viewerGesture;if(this._viewerPointers.size>0){const[e]=[...this._viewerPointers.values()];return void(this._viewerGesture={panOnly:!0,startX:e.x,startY:e.y,originX:this._zoom.x,originY:this._zoom.y,moved:!0})}if(e.currentTarget.classList.remove("gesturing"),this._viewerGesture=void 0,!t)return;if(t.moved&&(this._suppressViewerClickUntil=Date.now()+400),t.pinch||t.panOnly)return;const i=e.clientX-t.startX,r=e.clientY-t.startY;if(t.moved)this._zoom.scale>1||(Math.abs(i)>50&&Math.abs(i)>Math.abs(r)?this._selectResource(this.currentResourceIndex+(i<0?1:-1)):r>80&&r>Math.abs(i)&&this._closeViewer());else{const t=Date.now();t-this._lastViewerTap<300?(this._lastViewerTap=0,this._suppressViewerClickUntil=Date.now()+400,this._toggleZoomAt(e.clientX,e.clientY,e.currentTarget)):this._lastViewerTap=t}}_handleViewerWheel(e){this._isImageResource(this._currentResource())&&(e.preventDefault(),this._setZoom(this._zoom.scale*Math.exp(.0015*-e.deltaY)))}_toggleZoomAt(e,t,i){if(!this._isImageResource(this._currentResource()))return;if(this._zoom.scale>1)return void this._resetZoom();const r=i.getBoundingClientRect();this._zoom={scale:2.5,x:1.5*(r.left+r.width/2-e),y:1.5*(r.top+r.height/2-t)},this._applyZoom()}_setZoom(e){const t=Math.min(Math.max(e,1),5);if(!this._isImageResource(this._currentResource()))return;const i=t/this._zoom.scale;this._zoom={scale:t,x:this._zoom.x*i,y:this._zoom.y*i},this._applyZoom()}_resetZoom(){this._zoom={scale:1,x:0,y:0},this._applyZoom()}_applyZoom(){const e=this.shadowRoot?.querySelector(".viewer .zoom-layer");if(!e)return;const t=(this._zoom.scale-1)*e.offsetWidth/2,i=(this._zoom.scale-1)*e.offsetHeight/2;this._zoom.x=Math.min(Math.max(this._zoom.x,-t),t),this._zoom.y=Math.min(Math.max(this._zoom.y,-i),i),e.style.transform=1===this._zoom.scale?"":`translate(${this._zoom.x}px, ${this._zoom.y}px) scale(${this._zoom.scale})`}_clearResolveCache(){this._mediaResolveCache.clear(),this._mediaResolveInflight?.clear(),this._queuedResolveIds?.clear()}_reloadResources(){return this._deleteNotice="",this._clearResolveCache(),this._clearBrowseCache(),this._previewErrorIndex=void 0,this._loadResources(this._hass,!0)}_clearBrowseCache(){this._browseCacheGeneration++,this._mediaBrowseCache.clear(),this._mediaBrowseInflight.clear()}_retryPreview(){const e=this._currentResource();e&&(this._previewErrorIndex=void 0,e.mediaContentId&&(this._mediaResolveCache.delete(e.mediaContentId),this._patchResource(e,{pendingAuth:!0,resolveError:!1,resolveRetried:!0}),this._resolveResourceUrl(this._currentResource())))}_handlePreviewError(e=this._currentResource()){const t=this._currentResource();if(t&&!t.pendingAuth&&!t.resolveError&&this._getResourceKey(e)===this._getResourceKey(t)&&e?.url===t.url)return t.mediaContentId&&!t.resolveRetried?(this._mediaResolveCache.delete(t.mediaContentId),this._patchResource(t,{pendingAuth:!0,resolveError:!1,resolveRetried:!0}),void this._resolveResourceUrl(this._currentResource())):void(this._previewErrorIndex=this.currentResourceIndex)}_handleThumbnailError(e){if(e.mediaContentId&&!e.thumbnailRetried)return this._mediaResolveCache.delete(e.mediaContentId),this._patchResource(e,{pendingAuth:!0,thumbnailRetried:!0}),void this._resolveResourceUrl({...e,pendingAuth:!0});this._patchResource(e,{thumbnailError:!0})}_handleResourceKeydown(e,t){"Enter"!==e.key&&" "!==e.key||(e.preventDefault(),this._selectResource(t))}_getFormattedVideoDuration(e){const t=Math.floor(e),i=Math.floor(t/3600),r=Math.floor(t%3600/60),o=String(t%60).padStart(2,"0");return i>0?`${i}:${String(r).padStart(2,"0")}:${o}`:`${r}:${o}`}_keyNavigation(e){if(this._uploadState?.open||this._deleteTarget)return;const t=e.composedPath()[0],i=t?.isContentEditable||["INPUT","TEXTAREA","SELECT","VIDEO"].includes(t?.tagName);if(!this._isModalOpen&&e.composedPath().some((e=>e!==this&&"gallery-card"===e?.localName)))return;if(!this._isModalOpen&&!this.shadowRoot.activeElement&&["ArrowUp","ArrowDown"].includes(e.code))return;if(e.defaultPrevented||i||!this._isModalOpen&&!this.matches(":hover")&&!this.shadowRoot.activeElement)return;if(e.altKey||e.ctrlKey||e.metaKey)return;const r=i=>{e.preventDefault(),this._selectResource(this.currentResourceIndex+i);const r=t?.classList?.contains("strip-item")?"strip":t?.classList?.contains("thumb")?"resource":null;r&&this.updateComplete.then((()=>this.shadowRoot.getElementById(r+this.currentResourceIndex)?.focus({preventScroll:!0})))};switch(e.code){case"ArrowDown":case"ArrowRight":r(1);break;case"ArrowUp":case"ArrowLeft":r(-1)}}_handleTouchStart(e){const t=1===e.touches.length?e.touches[0]:null;this.xDown=t?.clientX,this.yDown=t?.clientY}_handleTouchMove(e){if(void 0===this.xDown||void 0===this.yDown)return;if(1!==e.touches.length)return this.xDown=void 0,void(this.yDown=void 0);const t=e.touches[0].clientX,i=e.touches[0].clientY,r=this.xDown-t,o=this.yDown-i;let s=!1;Math.abs(r)>=40&&Math.abs(r)>Math.abs(o)?(r>0?(this._selectResource(this.currentResourceIndex+1),e.preventDefault()):(this._selectResource(this.currentResourceIndex-1),e.preventDefault()),s=!0):Math.abs(o)>=40&&(s=!0),s&&(this.xDown=void 0,this.yDown=void 0)}_handleDateChange(e){this._setDateFilter(e.target.value?we(e.target.value):null)}_openDatePicker(e){const t=this.shadowRoot?.querySelector(".date-chips"),i=e.currentTarget.closest(".chip-date"),r=t?.querySelector(".date-picker-anchor");if(r&&"function"==typeof r.showPicker&&t&&i){const o=t.getBoundingClientRect(),s=i.getBoundingClientRect(),a=300,n=12,l=s.left+a-(window.innerWidth-n),d=l>0?Math.max(n,s.left-l):s.left,c=Math.max(0,d-o.left+t.scrollLeft);r.style.left=`${c}px`;try{return e.preventDefault(),void r.showPicker()}catch{}}}_setDateFilter(e){this.selectedDate=e?we(e).startOf("day").toDate():null,this._isDateFiltered=null!==this.selectedDate,this._loadResources(this._hass)}_convertOldFormat(e){return e&&"string"==typeof e?e.replace(/%YYY/g,"YYYY").replace(/%Y/g,"YYYY").replace(/%m/g,"MM").replace(/%d/g,"DD").replace(/%H/g,"HH").replace(/%M/g,"mm").replace(/%S/g,"ss"):e}async _loadResources(e,t=!1){if(!e||!this.config)return;const i=++this._loadToken,r=new Set,o=t&&!this._isLoading&&Boolean(this.resources?.length);o||(this._staleListing=!1,this._isLoading=!0,this.currentResourceIndex=void 0,this.resources=[],this.errors=[],this._previewErrorIndex=void 0,this._itemsToShow=this.config.items_per_page,this._cameraEntityIds=[]);const s=(this.config.enable_date_search??!1)&&this._isDateFiltered,a=Number(this.config.maximum_files),n=Number.isFinite(a)&&a>0?Math.floor(a):void 0,l=this.config.maximum_files_per_entity??!0,d=l?void 0:n,c=this._convertOldFormat(this.config.folder_format),h=this._convertOldFormat(this.config.file_name_format),u=this.config.file_name_date_begins,p=this._convertOldFormat(this.config.caption_format),m=this.config.parsed_date_sort??!1,g=this.config.reverse_sort??!0,_=this.config.random_sort??!1,f=Boolean(m||_),v=f?void 0:n,y=()=>{const t=[];for(const i of this.config.entities){let o,a=!1,n=!0,l=!0,d=c,m=h,_=u,f=p;if(i&&"object"==typeof i?(o=i.path,i.recursive&&(a=i.recursive),void 0!==i.include_video&&(n=i.include_video),void 0!==i.include_images&&(l=i.include_images),i.folder_format&&(d=this._convertOldFormat(i.folder_format)),i.file_name_format&&(m=this._convertOldFormat(i.file_name_format)),i.file_name_date_begins&&(_=i.file_name_date_begins),i.caption_format&&(f=this._convertOldFormat(i.caption_format))):o=i,"string"==typeof o&&o.trim())if("media-source://"===o.substring(0,15).toLowerCase())t.push(this._loadMediaResource(e,o,v,d,m,_,f,a,g,n,l,s,r));else{const i=e.states[o];if(void 0===i)t.push(Promise.resolve({error:!0,entity:o,message:"Invalid Entity ID"}));else{void 0!==i.attributes.entity_picture&&t.push(this._loadCameraResource(o,i));const e=i.attributes.file_list??i.attributes.fileList;void 0!==e&&t.push(this._loadFilesResources(e,v,m,_,f,g,s))}}else t.push(Promise.resolve({error:!0,entity:String(o||"未配置来源"),message:"Invalid media source"}))}return t};try{const t=await Promise.all(y());if(i!==this._loadToken)return;const a=new Map;let c=t.filter((e=>!e.error)).flatMap(((e,t)=>{const i=Array.isArray(e)?e.flat(1/0):[e];return l&&f&&void 0!==n&&i.forEach((e=>a.set(e,t))),i}));if(s&&(c=this._filterResourcesForSelectedDate(c)),m){const e=e=>e.date?e.date.valueOf():0,t=g?-1:1;c.sort(((i,r)=>(e(i)-e(r))*t))}if(m||_||void 0===d||c.sort(((e,t)=>this._compareTitles(e,t)*(g?-1:1))),_)for(let e=c.length-1;e>0;e--){const t=Math.floor(Math.random()*(e+1));e!==t&&([c[e],c[t]]=[c[t],c[e]])}if(a.size){const e=new Map;c=c.filter((t=>{if(t.isHass)return!0;const i=a.get(t),r=e.get(i)||0;return e.set(i,r+1),r<n}))}if(void 0!==d&&d<c.length){let e=c.filter((e=>e.isHass)).length;c=c.filter((t=>t.isHass||e++<d))}if(o&&t.length&&t.every((e=>e.transient&&e.error)))return this._staleListing=!0,void(this.errors=["连接中断，暂时显示上次的录像。"]);this._staleListing=!1;const h=o?this._getResourceKey(this._currentResource()):"",u=h?c.findIndex((e=>this._getResourceKey(e)===h)):-1,p=u>=0?u:o&&c.length?Math.min(this.currentResourceIndex??0,c.length-1):0,v=this._currentResource();u>=0&&v?.url&&c[p].pendingAuth&&!v.resolveError&&void 0===this._previewErrorIndex&&!1===this.shadowRoot?.querySelector("video[data-resource-key]:not(.lzy_video):not([hidden])")?.paused&&(c[p]={...c[p],url:v.url,pendingAuth:!1}),this.resources=c,this._cameraEntityIds=c.filter((e=>e.isHass)).map((e=>e.name)),this.currentResourceIndex=p,this._itemsToShow=Math.max(this._itemsToShow,p+1);const b=this.resources[p];h&&this._getResourceKey(b)===h?void 0!==this._previewErrorIndex&&(this._previewErrorIndex=p):(this._previewErrorIndex=void 0,this._pendingAutoplayKey=b&&this.config.video_autoplay?this._getResourceKey(b):void 0),this._resolveResourceUrl(b),!b&&this._isModalOpen&&this._closeViewer(),this._addKeyNavigationListener(),this.updateComplete.then((()=>this._scrollThumbnailIntoView(p)));const w=t.filter((e=>e.error)).flat(Number.POSITIVE_INFINITY),x=w.map((e=>e.message+" "+e.entity));if(r.size){const e=[...r].slice(0,3).map((e=>e.split(/[?#]/,1)[0].replace(/\/+$/,"").split("/").pop()||"未命名目录"));x.push("未能读取 "+r.size+" 个媒体目录："+e.join("、")+(r.size>e.length?"等":"")+"。请检查媒体源后刷新。")}this.errors=x;for(const i of w)Promise.resolve(e.callService("system_log","write",{message:"Gallery Card Error:  "+i.message+"   "+i.entity})).catch((()=>{}))}catch(b){i===this._loadToken&&(this.resources=[],this.currentResourceIndex=0,this.errors=[b?.message||"Unknown gallery loading error"]),console.error("Gallery Card failed to load resources",b)}finally{i===this._loadToken&&(this._isLoading=!1)}}_addKeyNavigationListener(){this._hasKeyNavigationListener||!this.isConnected||this.parentNode&&this.parentNode.tagName&&"hui-card-preview"===this.parentNode.tagName.toLowerCase()||(document.addEventListener("keydown",this._keyNavigationHandler),this._hasKeyNavigationListener=!0)}_removeKeyNavigationListener(){this._hasKeyNavigationListener&&(document.removeEventListener("keydown",this._keyNavigationHandler),this._hasKeyNavigationListener=!1)}async _loadMediaResource(e,t,i,r,o,s,a,n,l,d,c,h,u){let p=t;const m=t.replace(/\/+$/,""),g=this._loadToken,_=e=>({media_class:"directory",media_content_id:e,children:[]}),f=async t=>{if(g!==this._loadToken)return _(t);try{const i=await this._fetchMediaContents(e,t);if(g!==this._loadToken)return _(t);if(!Array.isArray(i?.children))throw new Error("媒体目录未返回文件清单");return i}catch(i){if(g!==this._loadToken)return _(t);if(!t||t.replace(/\/+$/,"")===m)throw i;return u?.add(t),_(t)}};try{let e=[];const t=h&&Boolean(o),u=t&&this.config.date_search_adjacent_days>0,g=t?void 0:i;if(n&&!h&&r&&l&&Number.isFinite(i)){const t=await f(m),a=t?.children||[],n=a.filter((e=>this._shouldIncludeMediaItem(this,e,!1,d,c,!1,!1))).map((e=>({...e,pending_authentication:!0}))),l=a.filter((e=>this._shouldIncludeMediaItem(this,e,!0,!1,!1,!1,!1))),h=l.map((e=>{const t=String(e.title||"").replace(/\/$/,""),i=we(t,r,!0);return i.isValid()&&i.format(r)===t?{child:e,timestamp:i.valueOf()}:null})).filter(Boolean).sort(((e,t)=>t.timestamp-e.timestamp||this._compareTitles(t.child,e.child))),u=(e,t)=>this._compareTitles(t,e),g=t=>e.concat(t).sort(u).slice(0,i),_=new Set(h.map((({child:e})=>e.media_content_id)));let v=null;for(const{child:r,timestamp:m}of h){if(null!==v&&m<v)break;if(p=r.media_content_id,e=g(await this._collectMedia(f,r,i,!0,!0,d,c,!1,!1)),null===v&&e.length===i){let t=m;if(o)for(const i of e){const e=this._createFileResource(i.title||i.media_content_id,o,s)?.date;e&&(t=Math.min(t,e.valueOf()))}v=we(t).startOf("day").subtract(this.config.date_search_adjacent_days??1,"day").valueOf()}}e=g(n);for(const r of l)_.has(r.media_content_id)||(p=r.media_content_id,e=g(await this._collectMedia(f,r,i,!0,!0,d,c,!1,!1)))}else{const t=p.endsWith("/")||"media-source://media_source"===p?p:p+"/";e=await this._collectMedia(f,{media_content_id:t},g,n,l,d,c,h,u)}let _=[];for(const i of e){const e=i.pending_authentication?this._createPendingMediaResource(i,o,s,a):this._createFileResource(i.authenticated_path,o,s,a);void 0!==e&&(e.mediaContentId=i.media_content_id,_.push(e))}return t&&(_=this._filterResourcesForSelectedDate(_)),void 0!==i&&i<_.length&&(_.length=i),_}catch(v){return console.error("Gallery Card failed to load media source",v),{error:!0,entity:p,transient:["TimeoutError","NetworkError"].includes(v?.name)||["connection_lost","timeout"].includes(v?.code)||v?.status>=500,message:v.message}}}async _collectMedia(e,t,i,r,o,s,a,n,l){const d=[],c=new Set,h=e=>{const t=String(e.media_content_id||"").replace(/\/+$/,"")||e;c.has(t)||!e.media_content_id&&!Array.isArray(e.children)||(c.add(t),d.push(e))},u=(e,t)=>this._compareTitles(e,t)*(o?-1:1),p=[];for(h(t);d.length;){const t=await Promise.all(d.splice(-4).map((t=>Array.isArray(t.children)?t:e(t.media_content_id))));for(const e of t){for(const t of e.children)this._shouldIncludeMediaItem(this,t,r,s,a,n,l)&&("directory"===t.media_class?h(t):p.push(t));Number.isFinite(i)&&p.length>i&&(p.sort(u),p.length=i)}}return p.sort(u).map((e=>({...e,pending_authentication:!0})))}_shouldIncludeMediaItem(e,t,i,r,o,s,a){if(!t||"@eaDir"===String(t.title||"").replace(/\/$/,""))return!1;if("video"===t.media_class)return r;if("image"===t.media_class)return o;if(!i||"directory"!==t.media_class)return!1;if(!s)return!0;const n=e.config.search_date_folder_format||"DD_MM_YYYY",l=String(t.title||"").replace(/\/$/,""),d=we(l,n,!0);if(!d.isValid()||d.format(n)!==l)return!0;return e._getDateSearchFolderNames(n,a).has(l)}_fetchMediaContents(e,t){const i=1e3*this.config.browse_cache_seconds,r=this._mediaBrowseCache.get(t);if(i>0&&r?.expiresAt>Date.now())return this._refreshCacheEntry(this._mediaBrowseCache,t,r),Promise.resolve(r.value);if(r&&this._mediaBrowseCache.delete(t),this._mediaBrowseInflight.has(t))return this._mediaBrowseInflight.get(t);const o=this._browseCacheGeneration,s=e.callWS({type:"media_source/browse_media",media_content_id:t}).then((e=>(i>0&&o===this._browseCacheGeneration&&this._setLimitedCacheEntry(this._mediaBrowseCache,t,{value:e,expiresAt:Date.now()+i},100),e))).finally((()=>{this._mediaBrowseInflight.get(t)===s&&this._mediaBrowseInflight.delete(t)}));return this._mediaBrowseInflight.set(t,s),s}_fetchMediaItem(e,t){return e.callWS({type:"media_source/resolve_media",media_content_id:t,expires:10800})}_fetchMediaItemWithCache(e,t){const i=this._mediaResolveCache.get(t);if(i&&i.expiresAt>Date.now())return this._refreshCacheEntry(this._mediaResolveCache,t,i),Promise.resolve({url:i.url});if(i&&this._mediaResolveCache.delete(t),this._mediaResolveInflight.has(t))return this._mediaResolveInflight.get(t);const r=this._fetchMediaItem(e,t).then((e=>{if(!e?.url)throw new Error("未收到媒体地址");return this._mediaResolveInflight.get(t)!==r||this._setLimitedCacheEntry(this._mediaResolveCache,t,{url:e.url,expiresAt:Date.now()+this._mediaResolveCacheMs},this.config.media_cache_size),e})).finally((()=>{this._mediaResolveInflight.get(t)===r&&this._mediaResolveInflight.delete(t)}));return this._mediaResolveInflight.set(t,r),r}_refreshCacheEntry(e,t,i){e.delete(t),e.set(t,i)}_setLimitedCacheEntry(e,t,i,r){for(this._refreshCacheEntry(e,t,i);e.size>r;){const t=e.keys().next().value;e.delete(t)}}_loadCameraResource(e,t){const i={url:t.attributes.entity_picture,name:e,extension:"jpg",caption:t.attributes.friendly_name??e,isHass:!0};return Promise.resolve(i)}_loadFilesResources(e,t,i,r,o,s,a){let n=[];if(Array.isArray(e)){e=[...e].filter((e=>"string"==typeof e&&!e.includes("@eaDir")));for(const t of e){const e=t;let s;if(e.startsWith("/local/")||e.startsWith("http://")||e.startsWith("https://"))s=e;else if(e.includes("/config/www/"))s=e.replace("/config/www/","/local/");else if(e.includes("/www/"))s="/local/"+e.slice(e.indexOf("/www/")+5);else{if(e.startsWith("/"))continue;s="/local/"+e}const a=this._createFileResource(s,i,r,o);void 0!==a&&n.push(a)}a&&i&&(n=this._filterResourcesForSelectedDate(n)),n.sort(((e,t)=>this._compareTitles(e,t)*(s?-1:1))),void 0!==t&&t<n.length&&(n.length=t)}return Promise.resolve(n)}_createFileResource(e,t,i,r){if(!e)return;let o;const s=e.split("?")[0];let a=s.split("/").at(-1),n="",l="";if("@eaDir"!==a){const d=a.lastIndexOf("."),c=d>0?a.slice(d+1).toLowerCase():"";d>0&&(a=a.slice(0,d));try{a=decodeURIComponent(a)}catch{}" "!==r&&(l=a);let h=a;if(i&&!Number.isNaN(Number.parseInt(i))&&(h=h.slice(Math.max(0,Number.parseInt(i)-1))),t){const e=we(h,t);if(e.isValid()){const i=e.format(t);h.startsWith(i)&&(n=e)}}n&&r&&("AGO"===r.toUpperCase().trim()?l=n.fromNow():(l=n.format(r),l=l.replaceAll(/ago/gi,n.fromNow()))),o={url:e,base_url:s,name:a,extension:c,caption:l,index:-1,date:n,dateFilterable:Boolean(t)}}return o}_createPendingMediaResource(e,t,i,r){const o=this._createFileResource(e.title||e.media_content_id,t,i,r);if(!o)return;const s=String(e.media_content_type||""),a=["image","video"].includes(e.media_class)?e.media_class:s.startsWith("image/")?"image":s.startsWith("video/")?"video":void 0;return{...o,url:"",mediaContentId:e.media_content_id,title:e.title||void 0,mediaType:a,pendingAuth:!0}}async _resolvePendingResourceBatch(e,t,i){const r=this.config.resolve_concurrency,o=e.filter((e=>this._queuedResolveIds.get(e.mediaContentId)!==i&&(this._queuedResolveIds.set(e.mediaContentId,i),!0)));try{for(let e=0;e<o.length;e+=r){if(i!==this._loadToken)return;const s=o.slice(e,e+r),a=await Promise.all(s.map((async e=>{try{const i=await this._fetchMediaItemWithCache(t,e.mediaContentId);return{mediaContentId:e.mediaContentId,url:i.url}}catch(i){return console.error("Gallery Card failed to resolve media URL",i),{mediaContentId:e.mediaContentId,error:!0}}})));this._applyResourceResolutionResults(a,i)}}finally{for(const e of o)this._queuedResolveIds.get(e.mediaContentId)===i&&this._queuedResolveIds.delete(e.mediaContentId)}}_resolveResourceUrl(e,t=this._hass,i=this._loadToken){return e&&e.pendingAuth&&e.mediaContentId?this._fetchMediaItemWithCache(t,e.mediaContentId).then((t=>{const r={mediaContentId:e.mediaContentId,url:t.url};return this._applyResourceResolutionResults([r],i),r})).catch((t=>{this._applyResourceResolutionResults([{mediaContentId:e.mediaContentId,error:!0}],i),console.error("Gallery Card failed to resolve media URL",t)})):Promise.resolve()}_applyResourceResolutionResults(e,t){if(t!==this._loadToken||0===e.length)return;const i=new Map(e.map((e=>[e.mediaContentId,e])));this.resources=(this.resources||[]).map((e=>{const t=i.get(e.mediaContentId);return t?t.error?{...e,pendingAuth:!1,resolveError:!0}:{...e,url:t.url,pendingAuth:!1,resolveError:!1,thumbnailError:!1}:e}))}_getDateSearchFolderNames(e,t){const i=t?this.config.date_search_adjacent_days:0,r=we(this.selectedDate),o=new Set;for(let s=-i;s<=i;s++)o.add(r.add(s,"day").format(e));return o}_filterResourcesForSelectedDate(e){const t=we(this.selectedDate).format("YYYY-MM-DD");return e.filter((e=>!e.dateFilterable||!(!e.date||!we(e.date).isValid())&&we(e.date).format("YYYY-MM-DD")===t))}_formatDateForInput(e){return e?we(e).format("YYYY-MM-DD"):""}_compareTitles(e,t){const i=e=>e.title||(e.name?e.name+(e.extension?"."+e.extension:""):String(e.media_content_id||"").split("/").pop())||"",r=e=>e.media_content_id||e.mediaContentId||e.url||"";return String(i(e)).localeCompare(String(i(t)))||String(r(e)).localeCompare(String(r(t)))}_canUpload(){return Boolean(this.config?.upload?.enabled&&this._hass?.user?.is_admin)}_canDelete(e){return Boolean(this._canUpload()&&!this._staleListing&&!1!==this.config?.upload?.allow_delete&&e&&!e.isHass&&"string"==typeof e.mediaContentId&&e.mediaContentId.startsWith("media-source://media_source/local/")&&!e.mediaContentId.endsWith("/"))}_getWatchdogAlert(){const e=this.config?.watchdog;if(!e?.enabled)return null;if(e.toggle_entity&&"off"===this._hass?.states?.[e.toggle_entity]?.state)return null;const t=e.timeout_hours||24;if(Boolean(e.mount_error_entity&&"on"===this._hass?.states?.[e.mount_error_entity]?.state)){const e={key:"mount:error",severity:"error",message:"录像目录无法访问，请检查 NAS 挂载或路径配置",hasErrorEntity:!1};return e.key===this._watchdogDismissedKey?null:e}const i=e.error_entity?String(this._hass?.states?.[e.error_entity]?.state||"").trim():"";if(i&&"unknown"!==i&&"unavailable"!==i){const e={key:`err:${i}`,severity:"error",message:`自动化异常：${i}`,hasErrorEntity:!0};return e.key===this._watchdogDismissedKey?null:e}let r=null;const o=e.stale_entity?this._hass?.states?.[e.stale_entity]?.state:null;if("off"===o)return null;const s=Boolean(this.errors?.length)||this.config.maximum_files>0&&(this.config.random_sort||!1===this.config.reverse_sort);if(!this._isLoading&&!this._isDateFiltered&&!s&&Array.isArray(this.resources))for(const l of this.resources){("video"===l.mediaType||!l.mediaType&&/^(mp4|m4v|mov|mkv|webm|avi|mpeg|mpg|ts|m2ts|3gp|ogv)$/i.test(l.extension||""))&&l.date&&(!r||l.date.valueOf()>r.valueOf())&&(r=l.date)}const a=r?we().diff(r,"hour",!0):null,n="on"===o;if(n||null!==a&&a>=t){const e=null!==a&&a>=1?Math.floor(a):t,i={key:n?"stale:entity":`stale:local:${r.valueOf()}`,severity:"warning",message:n?"后端监控报告录像超时，请检查录像来源":`当前列表中已 ${e} 小时未见新录像`,hasErrorEntity:!1};return i.key===this._watchdogDismissedKey?null:i}return null}_renderWatchdogBanner(){const e=this._getWatchdogAlert();return e?z`
      <div class="watchdog-banner ${e.severity}" role="status">
        <div class="watchdog-info">
          <ha-icon icon="${"error"===e.severity?"mdi:alert-octagon-outline":"mdi:clock-alert-outline"}"></ha-icon>
          <span class="watchdog-text">${e.message}${this._watchdogClear?.key===e.key&&this._watchdogClear.error?z`<small class="watchdog-action-error" role="alert">${this._watchdogClear.error}</small>`:z``}</span>
        </div>
        <div class="watchdog-actions">
          ${this._canUpload()?z`<button type="button" class="watchdog-btn primary" @click="${()=>this._openUploadDialog()}">补传录像</button>`:z``}
          <button type="button" class="watchdog-btn" ?disabled=${this._watchdogClear?.key===e.key&&this._watchdogClear.busy} @click="${()=>this._dismissWatchdogAlert(e)}">${this._watchdogClear?.busy&&this._watchdogClear.key===e.key?"正在清除…":e.hasErrorEntity&&this._hass?.user?.is_admin?"清除":"忽略"}</button>
        </div>
      </div>
    `:z``}async _dismissWatchdogAlert(e){if(!e||this._getWatchdogAlert()?.key!==e.key)return;const t=this.config?.watchdog?.error_entity;if(!e.hasErrorEntity||!t||!this._hass?.user?.is_admin)return void(this._watchdogDismissedKey=e.key);if(this._watchdogClear?.key===e.key&&this._watchdogClear.busy)return;const i={key:e.key,busy:!0};this._watchdogClear=i;const r=this._hass;try{await r.callService("input_text","set_value",{entity_id:t,value:""})}catch{return void(this._watchdogClear===i&&(this._watchdogClear={key:e.key,error:"未确认清除，请检查连接或权限后重试。"}))}if(this._watchdogClear!==i)return;this._watchdogClear=null;const o=String(this._hass?.states?.[t]?.state||"").trim();if(!o||"err:"+o===e.key){o&&(this._watchdogDismissedKey=e.key);try{await r.callService("persistent_notification","dismiss",{notification_id:"door_lock_watchdog_error"})}catch{}}}_openUploadDialog(e=null){!this._canUpload()||this._uploadRun||this._uploadState.open||(this._uploadSession={},this._uploadState={open:!0,owner:this._hass.user.id,items:[],dragOver:!1,uploading:!1,currentProgress:0,attempt:0,attemptTotal:0,cancelling:!1,notice:"",error:"",canFallbackToRoot:!1,lockedDate:e?we(e).startOf("day").toDate():null},this.updateComplete.then((()=>{const e=this.shadowRoot?.querySelector("dialog.upload-dialog");this._uploadState.open&&e&&!e.open&&e.showModal()})))}_closeUploadDialog(){if(this._uploadState?.uploading)return;const e=this._uploadState.items.filter((e=>"unknown"===e.status));e.length&&!window.confirm(`还有 ${e.length} 项待核对。关闭会清空清单，建议先记下目标路径。仍要关闭吗？`)||this._discardUploadDialog()}_discardUploadDialog(){const e=this.shadowRoot?.querySelector("dialog.upload-dialog");e?.open&&e.close(),this._uploadState={...this._uploadState,open:!1,items:[],error:""}}_handleUploadDialogClosed(e){!e?.currentTarget?.open&&this._uploadState?.open&&(this._cancelActiveUpload(),this._uploadState={...this._uploadState,open:!1,items:[]})}_handleUploadDialogCancel(e){e.preventDefault(),this._closeUploadDialog()}_handleUploadDragOver(e){e.preventDefault(),this._uploadState.uploading||this._uploadState.dragOver||(this._uploadState={...this._uploadState,dragOver:!0})}_handleUploadDragLeave(){this._uploadState.dragOver&&(this._uploadState={...this._uploadState,dragOver:!1})}_handleUploadDrop(e){e.preventDefault(),this._uploadState={...this._uploadState,dragOver:!1},e.dataTransfer?.files?.length&&this._addUploadFiles(e.dataTransfer.files)}_handleUploadFileSelect(e){e.target?.files?.length&&(this._addUploadFiles(e.target.files),e.target.value="")}_addUploadFiles(e){if(!this._uploadState.open||this._uploadState.uploading)return;const t=this.config?.upload?.file_name_format||"YYYYMMDDHHmmss",i=this._uploadState.lockedDate,r=Array.from(e).map((e=>{const r=function(e,t,i){const r=String(e?.name||""),o=r.lastIndexOf("."),s=o>0?r.slice(0,o):r;let a;if(t){const e=we(s,t,!0);e.isValid()&&(a=e)}if(!a){const e=s.match(/(\d{4})[-_]?(\d{2})[-_]?(\d{2})[-_ T]?(\d{2})[-_:]?(\d{2})[-_:]?(\d{2})/);if(e){const[,t,i,r,o,s,n]=e,l=we(`${t}-${i}-${r} ${o}:${s}:${n}`,"YYYY-MM-DD HH:mm:ss",!0);l.isValid()&&(a=l)}}if(!a){const t=s.match(/(\d{4})[-_]?(\d{2})[-_]?(\d{2})/);if(t){const[,i,r,o]=t,s=e?.lastModified?we(e.lastModified):we(),n=we(`${i}-${r}-${o} ${s.format("HH:mm:ss")}`,"YYYY-MM-DD HH:mm:ss",!0);n.isValid()&&(a=n)}}if(a||(a=e?.lastModified?we(e.lastModified):we()),i){const e=we(i);e.isValid()&&(a=e.hour(a.hour()).minute(a.minute()).second(a.second()))}return a}(e,t,i);return{file:e,status:"pending",dateStr:r.format("YYYY-MM-DD"),timeStr:r.format("HH:mm:ss"),note:""}}));this._uploadState={...this._uploadState,items:[...this._uploadState.items,...r],error:"",canFallbackToRoot:!1}}_setUploadItem(e,t){const i=this._uploadState.items.map(((i,r)=>r===e?{...i,...t}:i));this._uploadState={...this._uploadState,items:i}}_removeUploadItem(e){if(this._uploadState.uploading||!Ce(this._uploadState.items[e]))return;const t=this._uploadState.items.filter(((t,i)=>i!==e));this._uploadState={...this._uploadState,items:t,error:"",canFallbackToRoot:!1}}_updateUploadItem(e,t){const i=this._uploadState.items[e];!this._uploadState.uploading&&i&&Ce(i)&&(this._setUploadItem(e,{...t,status:"pending",target:null,detail:""}),this._uploadState={...this._uploadState,error:"",canFallbackToRoot:!1})}async _copyUploadTarget(e){const t=this._uploadSession,i=e.dir.replace(/\/+$/,"")+"/"+e.name;let r;try{await navigator.clipboard.writeText(i),r="已复制目标路径"}catch{r="请手动复制："+i}t===this._uploadSession&&this._uploadState.open&&(this._uploadState={...this._uploadState,notice:r})}_resolveUploadUncertainty(e,t){const i=this._uploadState.items[e];this._uploadState.uploading||"unknown"!==i?.status||(this._setUploadItem(e,{status:t?"checked":"pending",target:t?i.target:null,detail:""}),this._uploadState={...this._uploadState,error:"",canFallbackToRoot:!1},t&&i.target&&this._refreshUploadedTarget(i.target))}_retryUploadToRoot(){if(this._uploadState.uploading||!this._uploadState.canFallbackToRoot)return;const e=this._uploadState.items.map((e=>Ce(e)?{...e,forceRoot:!0,status:"pending",target:null,detail:""}:e));return this._uploadState={...this._uploadState,items:e,error:"",canFallbackToRoot:!1},this._startUpload()}_cancelActiveUpload(){this._uploadRun&&(this._uploadRun.controller.abort(),this._uploadState={...this._uploadState,cancelling:!0},this._activeUploadXhr?.abort())}async _startUpload(){const e=this._uploadState;if(!e.open||e.uploading||this._uploadRun||!this._canUpload())return;const t=this.config.upload,i=Te(e.items,t).filter(Ce);if(!i.length)return;const r=i.find((e=>e.invalid));if(r){const e=`第 ${r.index+1} 项：${r.displayPath}。本次未上传。`;this._setUploadItem(r.index,{status:"failed",detail:e}),this._uploadState={...this._uploadState,error:e,canFallbackToRoot:!1};const t=this.shadowRoot?.querySelector(`.upload-item[data-index="${r.index}"] input[type=${r.invalidField}]`);return t?.focus(),void t?.scrollIntoView({block:"center"})}const o={controller:new AbortController,user:this._hass.user.id,config:JSON.stringify(t)},s=o.controller.signal,a=()=>{if(s.aborted||!this._uploadState.open)throw new Error("已停止，未发送后续文件。");if(!this._canUpload()||o.user!==this._hass.user.id||JSON.stringify(this.config.upload)!==o.config)throw new Error("管理员身份或上传配置已变更，请重新打开补传。")};this._uploadRun=o,this._uploadState={...e,uploading:!0,cancelling:!1,dragOver:!1,currentProgress:0,attempt:0,attemptTotal:i.length,error:"",notice:"",canFallbackToRoot:!1};let n=null,l=null;try{for(const[e,r]of i.entries()){a(),n=r,this._setUploadItem(r.index,{status:"active",detail:"",target:null}),this._uploadState={...this._uploadState,attempt:e+1,currentProgress:0};const i=await Ee(this._hass,t.target_path||"media-source://media_source/local",r.folderName,t.mkdir_service,s);a();const d=this._uploadState.items.filter((e=>e.target?.dir===i&&["done","checked","unknown"].includes(e.status))).map((e=>e.target.name)),c=await Ye(this._hass,i,r.targetFileName,d,s);a();const h={dir:i,name:c};this._setUploadItem(r.index,{target:h}),l=await Ue({signal:s,hass:this._hass,file:r.file,targetFileName:c,mediaContentId:i,registerXhr:e=>{a(),this._activeUploadXhr=e},onProgress:e=>{this._uploadRun!==o||s.aborted||(this._uploadState={...this._uploadState,currentProgress:e})}}),this._activeUploadXhr=null,this._setUploadItem(r.index,{status:"done",target:l,detail:""}),n=null}}catch(d){const e=Boolean(d?.unconfirmed),t=e?d.message+"。请核对本项目标路径，再选择是否重传。":d?.message||"上传失败";n&&this._setUploadItem(n.index,{status:e?"unknown":s.aborted?"pending":"failed",detail:t}),this._uploadState={...this._uploadState,error:t,canFallbackToRoot:Boolean(d?.canFallbackToRoot)}}finally{this._activeUploadXhr=null,this._uploadRun=null,this._uploadState={...this._uploadState,uploading:!1,cancelling:!1,currentProgress:0}}l&&this._uploadState.open&&this._canUpload()&&o.user===this._hass.user.id&&await this._refreshUploadedTarget(l)}async _refreshUploadedTarget(e){if(!this.isConnected)return;const t=this._uploadSession,i=()=>this.isConnected&&this._uploadState.open&&this._uploadSession===t;this._clearResolveCache(),this._clearBrowseCache();try{const t=this._loadResources(this._hass),r=this._loadToken;if(await t,r!==this._loadToken||!i())return;const o=[e.dir+"/"+e.name,e.dir+"/"+encodeURIComponent(e.name)],s=this.resources?.findIndex((e=>o.includes(e.mediaContentId)))??-1;s>=0&&this._selectResource(s);const a=this.errors?.length?"结果已保留；画廊未能完整读取，可稍后刷新。":s<0?"结果已保留；当前列表未显示该文件，请按清单目标核对日期、媒体源和数量限制。":"";this._uploadState={...this._uploadState,notice:a}}catch{i()&&(this._uploadState={...this._uploadState,notice:"结果已保留；画廊刷新失败，可稍后手动刷新。"})}}_openDeleteConfirm(e){if(!this._canDelete(e)||this._deleteTarget)return;const t={id:e.mediaContentId,owner:this._hass.user.id,load:this._loadToken};this._deleteContext=t,this._deleteTarget=e;const i=this._deleteChecks?.get(t.id),r=i?.present&&i.load===this._loadToken;this._deleteNeedsCheck=Boolean(i&&!r),this._isDeleting=!1,this._deleteNotice="",this._deleteError=r?"上次核对时目录中仍有同名文件，不能据此确定是原文件。请确认当前文件后再删除。":this._deleteNeedsCheck?"上次删除未获确认。请先核对目标目录，不会重发删除请求。":"",this.updateComplete.then((()=>{if(!this._deleteAllowed(t))return;const e=this.shadowRoot?.querySelector("dialog.confirm-dialog");e&&!e.open&&e.showModal(),e?.querySelector(".btn-cancel")?.focus()}))}_deleteAllowed(e){return Boolean(e&&this._deleteContext===e&&this.isConnected&&this._canDelete(this._deleteTarget)&&this._deleteTarget.mediaContentId===e.id&&this._hass.user.id===e.owner)}_discardDeleteConfirm(){this._deleteContext=this._deleteTarget=null,this._isDeleting=this._deleteNeedsCheck=!1,this._deleteError="";const e=this.shadowRoot?.querySelector("dialog.confirm-dialog");e?.open&&e.close()}_closeDeleteConfirm(){this._isDeleting||this._discardDeleteConfirm()}async _deleteReply(e){let t;try{return await Promise.race([this._hass.callWS(e),new Promise(((e,i)=>{t=setTimeout((()=>i(new Error("等待服务器回执超时"))),3e4)}))])}finally{clearTimeout(t)}}async _completeDelete(e,t){if(!this._deleteAllowed(e))return;this._deleteChecks?.delete(e.id);const i=this._currentResource(),r=this.currentResourceIndex||0;this.resources=(this.resources||[]).filter((t=>t.mediaContentId!==e.id));const o=this.resources.indexOf(i);this.currentResourceIndex=o>=0?o:Math.max(0,Math.min(r,this.resources.length-1)),this._discardDeleteConfirm(),this._deleteNotice=t,this._clearResolveCache(),this._clearBrowseCache(),await this._loadResources(this._hass,!0)}async _confirmDelete(){const e=this._deleteContext;if(!this._isDeleting&&!this._deleteNeedsCheck)if(this._deleteAllowed(e)){if(e.load!==this._loadToken||!this.resources?.some((t=>t.mediaContentId===e.id)))return this._discardDeleteConfirm(),void(this._deleteNotice="媒体清单已变化，未发送删除请求。请重新选择文件并确认。");(this._deleteChecks??=new Map).set(e.id,{present:!1}),this._isDeleting=!0,this._deleteError="";try{await this._deleteReply({type:"media_source/local_source/remove",media_content_id:e.id})}catch(t){if(!this._deleteAllowed(e))return;return this._isDeleting=!1,this._deleteNeedsCheck=!0,void(this._deleteError="未能确认是否删除，不会再次发送删除请求。请先核对目标目录。"+(t?.message||""))}await this._completeDelete(e,"Home Assistant 已确认删除该文件。")}else this._discardDeleteConfirm()}async _checkDeleteTarget(){const e=this._deleteContext;if(this._isDeleting||!this._deleteNeedsCheck||!this._deleteAllowed(e))return;const t=e.id.slice(0,e.id.lastIndexOf("/"));this._isDeleting=!0;try{const i=await this._deleteReply({type:"media_source/browse_media",media_content_id:t});if(!this._deleteAllowed(e))return;if(String(i?.media_content_id||"").replace(/\/+$/,"").replace(/\/\.$/,"")!==t||"directory"!==i?.media_class||!Array.isArray(i.children)||i.children.some((e=>"string"!=typeof e?.media_content_id||!e.media_content_id.startsWith(t+"/"))))throw new Error("没有返回对应目录的完整文件清单");const r=e=>{const t=e.slice(e.lastIndexOf("/")+1);try{return decodeURIComponent(t)}catch{return t}};i.children.some((t=>t.media_content_id===e.id||r(t.media_content_id)===r(e.id)))?(this._deleteChecks.set(e.id,{present:!0,load:this._loadToken}),this._deleteError="目录仍列有同名文件。请先核对是否为原文件；仍要删除时，关闭并重新选择确认。"):await this._completeDelete(e,"已核对目标目录，清单中已没有该文件；未重发删除请求。")}catch(i){this._deleteAllowed(e)&&(this._deleteError="尚无法核对目标目录，未重发删除请求。"+(i?.message||""))}finally{this._deleteContext===e&&(this._isDeleting=!1)}}_renderConfirmDialog(){const e=this._deleteTarget,t=e?e.extension?`${e.name}.${e.extension}`:e.name:"",i=e?.date?e.date.format("YYYY-MM-DD HH:mm:ss"):"未知";return z`
      <dialog class="confirm-dialog" aria-labelledby="gallery-delete-title" @close="${e=>{e.currentTarget.open||this._isDeleting||this._discardDeleteConfirm()}}" @cancel="${e=>{this._isDeleting&&e.preventDefault()}}">
        ${e?z`
          <div class="dialog-header">
            <div class="dialog-title danger">
              <ha-icon icon="mdi:alert-outline"></ha-icon>
              <span id="gallery-delete-title">${this._deleteNeedsCheck?"核对删除结果":"确认删除录像"}</span>
            </div>
          </div>
          <div class="dialog-body">
            <p class="confirm-warning">${this._deleteNeedsCheck?"核对只读取目标目录，不会删除文件。":z`此操作将永久删除本地文件，<strong>删除后不可恢复</strong>：`}</p>
            <div class="confirm-meta">
              <div><span>文件名：</span><code>${t}</code></div>
              <div><span>拍摄时间：</span><span>${i}</span></div>
              <div><span>路径：</span><code>${e.mediaContentId}</code></div>
            </div>
            ${this._deleteError?z`<div class="upload-error" role="alert"><ha-icon icon="mdi:alert-circle-outline"></ha-icon><div>${this._deleteError}</div></div>`:z``}
          </div>
          <div class="dialog-footer">
            <button type="button" class="btn-secondary btn-cancel" ?disabled=${this._isDeleting} @click="${this._closeDeleteConfirm}">${this._deleteNeedsCheck?"关闭":"取消"}</button>
            ${this._deleteNeedsCheck?z`<button type="button" class="btn-secondary" ?disabled=${this._isDeleting} @click="${this._checkDeleteTarget}">
              ${this._isDeleting?"正在核对…":"核对目标目录"}
            </button>`:z`<button type="button" class="btn-danger" ?disabled=${this._isDeleting} @click="${this._confirmDelete}">
              ${this._isDeleting?"正在删除…":"确认删除"}
            </button>`}
          </div>
        `:z``}
      </dialog>
    `}static get styles(){return s`
      :host {
        --gallery-accent: var(--primary-color, #03a9f4);
        --gallery-accent-rgb: var(--rgb-primary-color, 3, 169, 244);
        --gallery-text: var(--primary-text-color, #212121);
        --gallery-text-secondary: var(--secondary-text-color, #727272);
        --gallery-surface: var(--card-background-color, #fff);
        --gallery-divider: var(--divider-color, rgba(0, 0, 0, 0.12));
        --gallery-placeholder: rgba(127, 127, 127, 0.14);
        --gallery-stage-bg: #0e0e0e;
        display: block;
        container: gallery-card / inline-size;
      }

      /* Card shell. Page mode (default) fills the viewport below the dashboard header and scrolls the
         timeline internally; .height-auto sizes to content for use as a regular card. */
      ha-card {
        height: var(--gallery-card-height, calc(100dvh - var(--header-height, 56px)));
        display: flex;
        flex-direction: column;
        overflow: hidden;
        color: var(--gallery-text);
        background: var(--gallery-surface);
        border-radius: var(--ha-card-border-radius, 12px);
        box-shadow: var(--ha-card-box-shadow, none);
        border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--gallery-divider));
        box-sizing: border-box;
      }
      ha-card.height-auto {
        height: auto;
      }
      button {
        font: inherit;
      }
      ha-icon {
        --mdc-icon-size: 22px;
      }

      /* Stage: preview plus info bar */
      .stage {
        position: relative;
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
        display: flex;
        flex-direction: column;
        background: var(--gallery-stage-bg);
      }
      .resource-viewer {
        position: relative;
        flex: 1 1 auto;
        min-height: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
      .resource-viewer figure {
        width: 100%;
        height: 100%;
        margin: 0;
      }
      img, video {
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
      }
      hui-image {
        display: block;
        width: 100%;
        height: 100%;
      }
      .preview-image {
        cursor: zoom-in;
        animation: gallery-fade-in 0.25s ease;
      }
      .resource-viewer hui-image {
        cursor: pointer;
      }
      .loading-state,
      .empty-state {
        width: 100%;
        height: 100%;
        min-height: 140px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        padding: 16px;
        color: rgba(255, 255, 255, 0.82);
        text-align: center;
        box-sizing: border-box;
      }
      .loading-spinner {
        width: 32px;
        height: 32px;
        border: 3px solid rgba(255, 255, 255, 0.2);
        border-top-color: var(--gallery-accent);
        border-radius: 50%;
        animation: gallery-spin 0.8s linear infinite;
      }
      .loading-label,
      .empty-label {
        font-size: 14px;
      }
      .empty-state ha-icon {
        --mdc-icon-size: 40px;
        opacity: 0.7;
      }
      .error-state ha-icon {
        color: var(--error-color, #db4437);
      }
      .empty-action {
        padding: 6px 16px;
        border: 1px solid rgba(255, 255, 255, 0.4);
        border-radius: 999px;
        background: transparent;
        color: #fff;
        cursor: pointer;
      }
      .empty-action:hover {
        background: rgba(255, 255, 255, 0.12);
      }
      .viewer-nav {
        position: absolute;
        inset: 0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 12px;
        pointer-events: none;
      }
      .nav-icon-btn {
        pointer-events: auto;
        width: 44px;
        height: 44px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.45);
        color: #fff;
        cursor: pointer;
        opacity: 0;
        transition: opacity 0.2s ease, background 0.2s ease;
        -webkit-tap-highlight-color: transparent;
      }
      .nav-icon-btn ha-icon {
        --mdc-icon-size: 28px;
      }
      .resource-viewer:hover .nav-icon-btn,
      .viewer-stage:hover .nav-icon-btn,
      .nav-icon-btn:focus-visible {
        opacity: 1;
      }
      .nav-icon-btn:hover {
        background: rgba(0, 0, 0, 0.7);
      }

      /* Info bar: heads the timeline column (or sits under the preview), never on top of the picture,
         since camera recordings often burn their timestamp into the top of the frame. */
      .info-bar {
        flex: none;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 2px 12px;
        padding: 8px 6px 8px 14px;
        color: var(--gallery-text);
        background: var(--gallery-surface);
        border-bottom: 1px solid var(--gallery-divider);
      }
      .stage .info-bar {
        border-top: 1px solid var(--gallery-divider);
        border-bottom: 0;
      }
      .info-text {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        align-items: baseline;
        gap: 10px;
        white-space: nowrap;
        overflow: hidden;
      }
      .info-title {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .info-caption {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 15px;
        font-variant-numeric: tabular-nums;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .info-title + .info-caption {
        font-size: 14px;
        color: var(--gallery-text-secondary);
      }
      .info-relative {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 13px;
        color: var(--gallery-text-secondary);
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .info-actions {
        flex: none;
        display: flex;
        align-items: center;
        gap: 2px;
      }
      .info-counter {
        margin-right: 6px;
        font-size: 13px;
        font-variant-numeric: tabular-nums;
        color: var(--gallery-text-secondary);
      }
      .viewer .info-relative,
      .viewer .info-counter {
        color: rgba(255, 255, 255, 0.7);
      }
      .icon-button ha-icon {
        --mdc-icon-size: 24px;
      }
      .spinning {
        animation: gallery-spin 0.9s linear infinite;
      }
      .icon-button {
        width: 40px;
        height: 40px;
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: transparent;
        color: inherit;
        cursor: pointer;
        text-decoration: none;
        -webkit-tap-highlight-color: transparent;
      }
      .icon-button:hover:not(:disabled) {
        background: rgba(127, 127, 127, 0.22);
      }
      .icon-button[aria-pressed="true"] {
        color: var(--gallery-accent);
      }
      .icon-button:disabled {
        cursor: default;
        opacity: 0.4;
      }
      .icon-button:focus-visible,
      .chip:focus-visible,
      .load-more:focus-visible,
      .empty-action:focus-visible,
      .strip-item:focus-visible {
        outline: 2px solid var(--gallery-accent);
        outline-offset: 2px;
      }

      /* Timeline */
      .timeline {
        container: gallery-menu / inline-size;
        flex: none;
        min-width: 0;
        min-height: 0;
        display: flex;
        flex-direction: column;
        background: var(--gallery-surface);
      }
      .stage .date-chips { background: var(--gallery-surface); }
      .operation-note { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .date-chips {
        position: relative;
        flex: none;
        display: flex;
        gap: 6px;
        padding: 12px;
        overflow-x: auto;
        scrollbar-width: none;
        border-bottom: 1px solid var(--gallery-divider);
      }
      .date-chips::-webkit-scrollbar {
        display: none;
      }
      .chip {
        position: relative;
        flex: none;
        height: 32px;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 0 12px;
        border: 1px solid var(--gallery-divider);
        border-radius: 16px;
        background: transparent;
        color: var(--gallery-text);
        font-size: 13px;
        white-space: nowrap;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease;
        -webkit-tap-highlight-color: transparent;
      }
      .chip:hover {
        background: var(--gallery-placeholder);
      }
      .chip.active {
        border-color: transparent;
        background: rgba(var(--gallery-accent-rgb), 0.16);
        color: var(--gallery-accent);
        font-weight: 500;
      }
      .chip-date ha-icon {
        --mdc-icon-size: 16px;
      }
      .chip-date:focus-within {
        outline: 2px solid var(--gallery-accent);
        outline-offset: 2px;
      }
      .date-picker {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        padding: 0;
        border: 0;
        opacity: 0;
        cursor: pointer;
      }
      .date-picker-anchor {
        position: absolute;
        bottom: 0;
        left: 0;
        width: 1px;
        height: 1px;
        margin: 0;
        padding: 0;
        border: 0;
        opacity: 0;
        pointer-events: none;
      }
      .error-list .empty-action { color: var(--gallery-text); border-color: var(--gallery-divider); margin-top: 6px; }
      .error-list {
        background: var(--gallery-surface);
        overflow-wrap: anywhere;
        flex: none;
        max-height: 112px;
        padding: 8px 12px;
        overflow-y: auto;
        border-bottom: 1px solid var(--gallery-divider);
      }
      .resource-menu {
        flex: 1 1 auto;
        min-height: 0;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        grid-auto-rows: max-content;
        align-content: start;
        gap: 12px 10px;
        padding: 12px 12px 16px;
        overflow-y: auto;
        overscroll-behavior: contain;
        scrollbar-width: thin;
        scrollbar-color: rgba(127, 127, 127, 0.4) transparent;
      }
      /* Grouped lists start with a sticky day header, which must stick flush under the chips. */
      .resource-menu.grouped {
        padding-top: 0;
      }
      @container gallery-menu (min-width: 480px) {
        .resource-menu {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
      @container gallery-menu (min-width: 680px) {
        .resource-menu {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }
      }
      @container gallery-menu (min-width: 900px) {
        .resource-menu {
          grid-template-columns: repeat(5, minmax(0, 1fr));
        }
      }
      .day-header {
        grid-column: 1 / -1;
        position: sticky;
        top: 0;
        z-index: 1;
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 8px;
        margin: 0 -12px;
        padding: 12px 12px 4px;
        background: var(--gallery-surface);
        font-size: 14px;
        font-weight: 600;
      }
      .day-date::before {
        content: " · ";
      }
      .day-count {
        font-size: 12px;
        font-weight: 400;
        color: var(--gallery-text-secondary);
        font-variant-numeric: tabular-nums;
      }
      .thumb {
        margin: 0;
        min-width: 0;
        cursor: pointer;
        outline: none;
        -webkit-tap-highlight-color: transparent;
        -webkit-touch-callout: none;
        user-select: none;
      }
      .thumb-media {
        position: relative;
        aspect-ratio: var(--gallery-media-aspect, 16 / 9);
        overflow: hidden;
        border-radius: 8px;
        background: var(--gallery-placeholder);
        transition: box-shadow 0.15s ease;
      }
      .thumb-media img,
      .thumb-media video {
        object-fit: cover;
        transition: transform 0.3s ease, opacity 0.3s ease;
      }
      .thumb-media .lzy_img:not([src]),
      .thumb-media .lzy_video:not([src]) {
        opacity: 0;
      }
      @media (hover: hover) {
        .thumb:hover .thumb-media img,
        .thumb:hover .thumb-media video {
          transform: scale(1.05);
        }
      }
      .thumb.selected .thumb-media {
        box-shadow: 0 0 0 2px var(--gallery-surface), 0 0 0 4px var(--gallery-accent);
      }
      .thumb:focus-visible .thumb-media {
        box-shadow: 0 0 0 2px var(--gallery-surface), 0 0 0 4px var(--gallery-accent);
      }
      .thumb figcaption {
        margin-top: 6px;
        font-size: 12px;
        line-height: 1.3;
        color: var(--gallery-text-secondary);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .thumb.selected figcaption {
        color: var(--gallery-accent);
        font-weight: 600;
      }
      .video-badge {
        position: absolute;
        right: 6px;
        bottom: 6px;
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 1px 6px 1px 3px;
        border-radius: 4px;
        background: rgba(0, 0, 0, 0.6);
        color: #fff;
        font-size: 11px;
        line-height: 18px;
        font-variant-numeric: tabular-nums;
        pointer-events: none;
      }
      .video-badge ha-icon {
        --mdc-icon-size: 14px;
      }
      .new-dot {
        position: absolute;
        top: 6px;
        left: 6px;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--gallery-accent);
        box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.3);
      }
      .thumbnail-loading,
      .thumbnail-error,
      .video-placeholder,
      .skeleton-media {
        width: 100%;
        height: 100%;
      }
      .thumbnail-error,
      .video-placeholder {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        color: var(--gallery-text-secondary);
        font-size: 12px;
      }
      .skeleton-media {
        background: linear-gradient(90deg, var(--gallery-placeholder) 0%, rgba(127, 127, 127, 0.26) 45%, var(--gallery-placeholder) 90%);
        background-size: 220% 100%;
        animation: gallery-shimmer 1.2s ease-in-out infinite;
      }
      .resource-skeleton {
        pointer-events: none;
      }
      .skeleton-caption {
        width: 40%;
        height: 10px;
        margin-top: 8px;
        border-radius: 5px;
        background: var(--gallery-placeholder);
      }
      .menu-empty {
        grid-column: 1 / -1;
        padding: 32px 8px;
        color: var(--gallery-text-secondary);
        text-align: center;
        font-size: 14px;
      }
      .load-more {
        grid-column: 1 / -1;
        padding: 10px;
        border: 0;
        border-radius: 8px;
        background: var(--gallery-placeholder);
        color: var(--gallery-text-secondary);
        font-size: 13px;
        cursor: pointer;
      }
      .load-more:hover {
        color: var(--gallery-accent);
      }

      /* Wide layouts */
      .menu-responsive,
      .menu-right {
        flex-direction: row;
      }
      .menu-left {
        flex-direction: row-reverse;
      }
      .menu-top {
        flex-direction: column-reverse;
      }
      /* Side timeline: the preview takes the width its media needs at full height, and the timeline
         gets the rest (at least --gallery-card-sidebar-width), so the picture is never shrunk to make
         room for thumbnails while space is left over. */
      .menu-responsive .stage,
      .menu-right .stage,
      .menu-left .stage {
        flex: 0 1 auto;
        aspect-ratio: var(--gallery-media-aspect, 16 / 9);
      }
      .menu-responsive .timeline,
      .menu-right .timeline,
      .menu-left .timeline {
        flex: 1 0 var(--gallery-card-sidebar-width, 280px);
        min-width: var(--gallery-card-sidebar-width, 280px);
      }
      .menu-responsive .info-text,
      .menu-right .info-text,
      .menu-left .info-text {
        flex-basis: 100%;
      }
      .menu-responsive .info-actions,
      .menu-right .info-actions,
      .menu-left .info-actions {
        flex: 1 1 100%;
        margin-left: -8px;
      }
      .menu-responsive .info-counter,
      .menu-right .info-counter,
      .menu-left .info-counter {
        order: 1;
        margin-left: auto;
      }
      .menu-responsive .timeline,
      .menu-right .timeline {
        border-left: 1px solid var(--gallery-divider);
      }
      .menu-left .timeline {
        border-right: 1px solid var(--gallery-divider);
      }
      /* Filmstrip layouts (top/bottom): info bar and date chips share one row above the strip. */
      .menu-top .timeline,
      .menu-bottom .timeline {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
      }
      .menu-top .timeline > :not(.info-bar):not(.date-chips),
      .menu-bottom .timeline > :not(.info-bar):not(.date-chips) {
        grid-column: 1 / -1;
      }
      .menu-top .resource-menu,
      .menu-bottom .resource-menu {
        flex: none;
        display: flex;
        gap: 10px;
        padding: 12px;
        overflow-x: auto;
        overflow-y: hidden;
      }
      .menu-top .thumb,
      .menu-bottom .thumb {
        flex: 0 0 var(--gallery-card-strip-item-width, 150px);
        margin-top: 0;
      }
      .menu-top .day-header,
      .menu-bottom .day-header {
        flex: none;
        position: sticky;
        top: auto;
        left: -12px;
        margin: 0;
        padding: 0 10px;
        align-self: stretch;
        justify-content: center;
        align-items: center;
        border-radius: 8px;
        /* Opaque: the tab stays pinned while thumbnails scroll underneath it. */
        background: linear-gradient(var(--gallery-placeholder), var(--gallery-placeholder)), var(--gallery-surface);
        box-shadow: 6px 0 8px -6px rgba(0, 0, 0, 0.3);
      }
      .menu-top .day-label,
      .menu-bottom .day-label {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        white-space: nowrap;
      }
      .menu-top .day-date,
      .menu-bottom .day-date {
        font-size: 11px;
        font-weight: 400;
        color: var(--gallery-text-secondary);
      }
      .menu-top .day-date::before,
      .menu-bottom .day-date::before {
        content: none;
      }
      .menu-top .day-count,
      .menu-bottom .day-count {
        display: none;
      }
      .menu-top .load-more,
      .menu-bottom .load-more {
        flex: none;
        padding: 0 16px;
        white-space: nowrap;
      }
      .menu-top .timeline,
      .menu-bottom .timeline {
        border-top: 1px solid var(--gallery-divider);
      }

      /* Card mode on wide layouts: the preview sets the height and the timeline matches it. */
      ha-card.height-auto .stage {
        flex: 1 1 auto;
        aspect-ratio: var(--gallery-media-aspect, 16 / 9);
        max-height: 80vh;
      }
      ha-card.height-auto.menu-responsive .timeline,
      ha-card.height-auto.menu-right .timeline,
      ha-card.height-auto.menu-left .timeline {
        flex: 0 0 var(--gallery-card-sidebar-width, 280px);
        contain: size;
      }

      /* Narrow cards (phones): preview on top, info bar under it, scrolling timeline below.
         ha-card[class] outranks the per-layout rules above without !important. */
      @container gallery-card (max-width: 599px) {
        ha-card[class] {
          flex-direction: column;
        }
        ha-card[class] .stage {
          flex: none;
          aspect-ratio: auto;
          max-height: none;
        }
        ha-card[class] .resource-viewer {
          flex: none;
          aspect-ratio: var(--gallery-media-aspect, 16 / 9);
          max-height: 50dvh;
        }
        /* One row on phones: the text gives way (ellipsis) instead of pushing the buttons to a second row. */
        ha-card[class] .info-text {
          flex: 1 1 0;
        }
        ha-card[class] .info-bar {
          flex-wrap: nowrap;
          gap: 8px;
          padding: 4px 4px 4px 14px;
        }
        ha-card[class] .icon-button {
          width: 36px;
          height: 36px;
        }
        ha-card[class] .info-actions {
          flex: none;
          margin-left: 0;
        }
        /* The highlighted thumbnail already shows the position; the capture time must never be cut. */
        ha-card[class] .info-counter {
          display: none;
        }
        ha-card[class] .info-caption {
          flex: none;
          font-size: 15px;
          color: var(--gallery-text);
        }
        ha-card[class] .timeline {
          display: flex;
          flex: 1 1 auto;
          width: 100%;
          min-width: 0;
          contain: none;
          border: 0;
        }
        ha-card[class] .resource-menu {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px 6px;
          padding: 10px 10px 16px;
          overflow-x: hidden;
          overflow-y: auto;
        }
        ha-card[class] .resource-menu.grouped {
          padding-top: 0;
        }
        ha-card[class] .thumb {
          flex: initial;
        }
        ha-card[class] .thumb-media {
          border-radius: 6px;
        }
        ha-card[class] .day-header {
          position: sticky;
          top: 0;
          left: auto;
          align-self: auto;
          margin: 0 -10px;
          padding: 12px 10px 4px;
          justify-content: space-between;
          align-items: baseline;
          border-radius: 0;
          background: var(--gallery-surface);
        }
        ha-card[class] .day-label {
          display: inline;
        }
        ha-card[class] .day-date {
          font-size: inherit;
          font-weight: inherit;
          color: inherit;
        }
        ha-card[class] .day-date::before {
          content: " · ";
        }
        ha-card[class] .day-count {
          display: inline;
        }
        ha-card[class] .load-more {
          padding: 10px;
        }
        /* On phones the current item's time matters more than the page title. */
        .info-text.has-caption .info-title {
          display: none;
        }
        .nav-icon-btn {
          opacity: 0.85;
          width: 36px;
          height: 36px;
        }
        .date-chips {
          padding: 10px;
        }
        ha-card.height-auto .timeline {
          flex: none;
        }
        ha-card.menu-hidden[class]:not(.height-auto) .stage,
        ha-card.menu-hidden[class]:not(.height-auto) .resource-viewer {
          flex: 1 1 auto;
          max-height: none;
          aspect-ratio: auto;
        }
        ha-card.height-auto .resource-menu {
          overflow: visible;
        }
      }
      .media-tools { display: contents; }
      .compact-tools { display: none; }
      .partial-error summary { cursor: pointer; padding: 8px; color: var(--gallery-text-secondary); }
      .upload-item-preview[role="alert"] { color: var(--error-color, #ba3227); }
      @container gallery-card (max-width: 419px) {
        .media-tools { display: none; }
        .compact-tools { display: block; }
        .compact-tools summary {
          list-style: none; cursor: pointer; width: 36px; height: 38px;
          display: grid; place-items: center;
        }
        .compact-tools summary::-webkit-details-marker { display: none; }
        .compact-tools[open] > div {
          display: flex; justify-content: flex-end; gap: 8px;
          padding: 5px; border-radius: 12px; background: var(--gallery-surface);
        }
        .info-actions:has(.compact-tools[open]) { flex-wrap: wrap; }
        ha-card[class] .info-bar:has(.compact-tools[open]) { flex-wrap: wrap; }
        .compact-tools[open] { display: flex; align-items: center; }

        ha-card[class] .info-relative {
          display: none;
        }
        ha-card[class] .icon-button {
          width: 34px;
          height: 34px;
        }
      }
      @container gallery-card (max-width: 320px) {
        ha-card[class] .resource-menu {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @media (hover: none) {
        /* Touch screens have no hover to reveal the arrows. */
        .resource-viewer .nav-icon-btn {
          opacity: 0.85;
        }
      }

      /* Full-screen viewer */
      .viewer {
        inset: 0;
        width: 100%;
        height: 100%;
        max-width: none;
        max-height: none;
        margin: 0;
        padding: 0;
        border: 0;
        overflow: hidden;
        overscroll-behavior: contain;
        background: #000;
        color: #fff;
      }
      .viewer[open] {
        display: flex;
        flex-direction: column;
        animation: gallery-fade-in 0.2s ease;
      }
      .viewer::backdrop {
        background: #000;
      }
      .viewer-top {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: max(6px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right)) 6px max(8px, env(safe-area-inset-left));
      }
      .viewer-title {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        align-items: baseline;
        gap: 10px;
        white-space: nowrap;
        overflow: hidden;
      }
      .viewer-stage {
        position: relative;
        flex: 1 1 auto;
        min-height: 0;
        overflow: hidden;
        touch-action: none;
        user-select: none;
      }
      .zoom-layer {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        transform-origin: center;
        transition: transform 0.2s ease;
      }
      .gesturing .zoom-layer {
        transition: none;
      }
      .viewer-media {
        max-width: 100%;
        max-height: 100%;
        width: auto;
        height: auto;
        object-fit: contain;
        animation: gallery-zoom-in 0.25s ease;
      }
      hui-image.viewer-media {
        width: 100%;
        height: 100%;
      }
      .viewer-strip {
        flex: none;
        display: flex;
        gap: 6px;
        justify-content: safe center;
        padding: 10px max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left));
        overflow-x: auto;
        scrollbar-width: none;
      }
      .viewer-strip::-webkit-scrollbar {
        display: none;
      }
      .strip-item {
        position: relative;
        flex: none;
        height: 44px;
        aspect-ratio: var(--gallery-media-aspect, 16 / 9);
        padding: 0;
        border: 0;
        border-radius: 6px;
        overflow: hidden;
        background: #222;
        opacity: 0.45;
        cursor: pointer;
        transition: opacity 0.15s ease, transform 0.15s ease;
        -webkit-tap-highlight-color: transparent;
        -webkit-touch-callout: none;
        user-select: none;
      }
      /* Drawn above the media: an inset shadow on the button would be hidden under the image. */
      .strip-item::after {
        content: "";
        position: absolute;
        inset: 0;
        border: 2px solid transparent;
        border-radius: inherit;
        pointer-events: none;
      }
      .strip-item:hover {
        opacity: 0.8;
      }
      .strip-item.selected {
        opacity: 1;
        transform: scale(1.08);
      }
      .strip-item.selected::after {
        border-color: #fff;
      }
      .strip-day {
        flex: none;
        align-self: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 44px;
        padding: 0 2px 0 8px;
        border-left: 1px solid rgba(255, 255, 255, 0.28);
        color: rgba(255, 255, 255, 0.85);
        font-size: 11px;
        line-height: 1.35;
        white-space: nowrap;
      }
      .strip-day:first-child {
        padding-left: 0;
        border-left: 0;
      }
      .strip-day-date {
        color: rgba(255, 255, 255, 0.55);
        font-variant-numeric: tabular-nums;
      }
      .strip-tooltip {
        position: absolute;
        z-index: 3;
        transform: translate(-50%, -100%);
        padding: 4px 10px;
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.92);
        color: #111;
        font-size: 12px;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        pointer-events: none;
      }
      .strip-tooltip[hidden] {
        display: none;
      }
      .strip-item img,
      .strip-item video {
        object-fit: cover;
      }
      .strip-item .thumbnail-error,
      .strip-item .video-placeholder {
        color: rgba(255, 255, 255, 0.6);
        font-size: 0;
      }
      @media (hover: none) {
        .viewer .viewer-nav {
          display: none;
        }
      }

      .empty-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 10px;
        margin-top: 8px;
      }
      .empty-action.primary {
        border-color: var(--gallery-accent);
        background: var(--gallery-accent);
        color: #fff;
      }
      .icon-button.danger:hover {
        color: var(--error-color, #db4437);
      }

      /* Watchdog alert banner */
      .watchdog-banner {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 12px;
        font-size: 13px;
        line-height: 1.4;
        border-bottom: 1px solid var(--gallery-divider);
        background: rgba(255, 152, 0, 0.14);
        color: var(--gallery-text);
        grid-column: 1 / -1;
      }
      .watchdog-banner.error {
        background: rgba(219, 68, 55, 0.14);
      }
      .watchdog-info {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        flex: 1 1 220px;
      }
      .watchdog-action-error { display: block; margin-top: 4px; }
      .watchdog-banner.warning .watchdog-info ha-icon {
        color: var(--warning-color, #ffa600);
        flex: none;
      }
      .watchdog-banner.error .watchdog-info ha-icon {
        color: var(--error-color, #db4437);
        flex: none;
      }
      .watchdog-text {
        min-width: 0;
        white-space: normal;
        overflow-wrap: anywhere;
      }
      .watchdog-actions {
        margin-inline-start: auto;
        display: flex;
        align-items: center;
        gap: 6px;
        flex: none;
      }
      .watchdog-btn {
        border: 1px solid var(--gallery-divider);
        background: var(--gallery-surface);
        color: var(--gallery-text);
        border-radius: 999px;
        padding: 4px 10px;
        font-size: 12px;
        cursor: pointer;
        white-space: nowrap;
      }
      .watchdog-btn.primary {
        border-color: var(--gallery-accent);
        background: var(--gallery-accent);
        color: #fff;
      }

      /* Upload & Delete confirmation dialogs */
      dialog.upload-dialog,
      dialog.confirm-dialog {
        width: min(560px, calc(100vw - 24px));
        max-height: calc(100dvh - 32px);
        padding: 0;
        border: 1px solid var(--gallery-divider);
        border-radius: 16px;
        background: var(--gallery-surface);
        color: var(--gallery-text);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
        overflow: hidden;
      }
      dialog.confirm-dialog {
        width: min(440px, calc(100vw - 24px));
      }
      dialog.upload-dialog[open],
      dialog.confirm-dialog[open] {
        display: flex;
        flex-direction: column;
      }
      dialog.upload-dialog::backdrop,
      dialog.confirm-dialog::backdrop {
        background: rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(2px);
      }
      .dialog-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 16px;
        border-bottom: 1px solid var(--gallery-divider);
      }
      .dialog-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 16px;
        font-weight: 600;
      }
      .dialog-title.danger ha-icon {
        color: var(--error-color, #db4437);
      }
      .dialog-body {
        flex: 1 1 auto;
        overflow-y: auto;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .upload-dialog .dialog-header, .upload-dialog .dialog-footer, .upload-dialog .dialog-body > * {
        flex: 0 0 auto;
      }
      .upload-dialog .dialog-body { min-height: 0; overscroll-behavior: contain; }
      .dialog-footer {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        padding: 12px 16px;
        border-top: 1px solid var(--gallery-divider);
      }
      .dropzone {
        box-sizing: border-box;
        width: 100%;
        color: var(--gallery-text);
        font: inherit;
        background: var(--gallery-surface);
        border: 2px dashed var(--gallery-divider);
        border-radius: 12px;
        padding: 22px 16px;
        text-align: center;
        cursor: pointer;
        transition: border-color 0.2s, background 0.2s;
      }
      .dropzone:disabled { opacity: 0.65; pointer-events: none; }
      .dropzone:not(:disabled):hover,
      .dropzone.drag-over {
        border-color: var(--gallery-accent);
        background: rgba(var(--gallery-accent-rgb), 0.08);
      }
      .dropzone ha-icon {
        --mdc-icon-size: 36px;
        color: var(--gallery-accent);
      }
      .dropzone-text {
        display: block;
        margin-top: 8px;
        font-size: 14px;
        font-weight: 500;
      }
      .dropzone-hint {
        display: block;
        margin-top: 4px;
        font-size: 12px;
        color: var(--gallery-text-secondary);
      }
      .upload-queue {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .upload-item {
        border: 1px solid var(--gallery-divider);
        border-radius: 10px;
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .upload-summary, .upload-reconcile {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .upload-summary { justify-content: space-between; font-size: 13px; }
      .upload-summary span { color: var(--gallery-text-secondary); }
      .upload-item-detail { line-height: 1.45; overflow-wrap: anywhere; }
      .upload-item-status { align-self: flex-start; font-size: 12px; font-weight: 600; }
      .upload-item[data-status="done"] .upload-item-status,
      .upload-item[data-status="checked"] .upload-item-status { color: var(--success-color, var(--gallery-accent)); }
      .upload-item[data-status="unknown"] .upload-item-status,
      .upload-item[data-status="failed"] .upload-item-status { color: var(--error-color, #db4437); }
      .upload-item-head {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .upload-item-name {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 13px;
        font-weight: 500;
      }
      .upload-item-size {
        font-size: 12px;
        color: var(--gallery-text-secondary);
        flex: none;
      }
      .icon-button.small {
        width: 28px;
        height: 28px;
      }
      .upload-item-fields {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      @media (max-width: 520px) {
        .upload-item-fields {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .upload-item-fields .field-note {
          grid-column: 1 / -1;
        }
      }
      @media (max-width: 359px) {
        .upload-item-fields { grid-template-columns: minmax(0, 1fr); }
      }
      .field-group {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 12px;
        color: var(--gallery-text-secondary);
      }
      .field-group input {
        min-width: 0;
        min-height: 40px;
        box-sizing: border-box;
        width: 100%;
        padding: 6px 8px;
        border: 1px solid var(--gallery-divider);
        border-radius: 8px;
        background: var(--gallery-surface);
        color: var(--gallery-text);
        font: inherit;
        font-size: 13px;
      }
      .upload-item-preview {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        color: var(--gallery-text-secondary);
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .upload-path { min-width: 0; }
      .upload-path-name { display: inline-block; max-width: 100%; vertical-align: top; }
      .upload-extension { white-space: nowrap; }
      .upload-item-preview ha-icon {
        --mdc-icon-size: 16px;
        flex: none;
        color: var(--gallery-accent);
      }
      .upload-progress-box {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .upload-progress-label {
        font-size: 13px;
      }
      .upload-progress-track {
        height: 8px;
        border-radius: 999px;
        background: var(--gallery-placeholder);
        overflow: hidden;
      }
      .upload-progress-fill {
        height: 100%;
        background: var(--gallery-accent);
        transition: width 0.15s linear;
      }
      .upload-error {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        padding: 10px 12px;
        border-radius: 10px;
        background: rgba(219, 68, 55, 0.12);
        color: var(--error-color, #db4437);
        font-size: 13px;
      }
      .upload-error-content {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .confirm-warning {
        margin: 0;
        font-size: 14px;
      }
      .confirm-meta {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 10px 12px;
        border-radius: 10px;
        background: var(--gallery-placeholder);
        font-size: 13px;
        word-break: break-all;
      }
      .confirm-meta code {
        font-family: monospace;
      }
      .btn-primary,
      .btn-secondary,
      .btn-danger {
        border-radius: 999px;
        padding: 8px 16px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        border: 1px solid transparent;
      }
      .btn-secondary {
        border-color: var(--gallery-divider);
        background: transparent;
        color: var(--gallery-text);
      }
      .btn-secondary.small {
        padding: 4px 10px;
        font-size: 12px;
        align-self: flex-start;
      }
      .btn-primary {
        background: var(--gallery-accent);
        color: #fff;
      }
      .btn-danger {
        background: var(--error-color, #db4437);
        color: #fff;
      }
      .btn-primary:disabled,
      .btn-secondary:disabled,
      .btn-danger:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      @keyframes gallery-fade-in {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes gallery-zoom-in {
        from { transform: scale(0.96); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
      }
      @keyframes gallery-spin {
        to { transform: rotate(360deg); }
      }
      @keyframes gallery-shimmer {
        0% { background-position: 100% 0; }
        100% { background-position: -100% 0; }
      }
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          scroll-behavior: auto !important;
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      }
    `}}customElements.get("gallery-card")||(customElements.define("gallery-card",He),console.groupCollapsed("%cGALLERY-CARD 2026.0.1 IS INSTALLED","color: green; font-weight: bold"),console.log("Readme:","https://github.com/fange173/gallery-card-2026"),console.groupEnd(),window.customCards=window.customCards||[],window.customCards.push({type:"gallery-card",name:"Gallery Card 2026",preview:!1,description:"Gallery Card 2026 displays images and videos from media sources, file-list sensors, and camera entities.",documentationURL:"https://github.com/fange173/gallery-card-2026"}));
