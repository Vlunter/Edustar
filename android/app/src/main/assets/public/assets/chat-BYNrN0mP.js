var Fe=Object.defineProperty;var be=l=>{throw TypeError(l)};var Oe=(l,t,e)=>t in l?Fe(l,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):l[t]=e;var m=(l,t,e)=>Oe(l,typeof t!="symbol"?t+"":t,e),Ve=(l,t,e)=>t.has(l)||be("Cannot "+e);var we=(l,t,e)=>t.has(l)?be("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(l):t.set(l,e);var H=(l,t,e)=>(Ve(l,t,"access private method"),e);import{h as Re,d as Ke,f as q,i as Ze,o as S,c as $,a as y,t as F,F as ne,r as se,b as L,j as ie,w as Ge,v as Qe,k as Ne,l as Ue,e as re,g as He,m as We,_ as Xe}from"./index-BQ6BRhsE.js";import{u as Je}from"./chat-DKMz9tD0.js";import{u as Ye}from"./user-KMfaxyAv.js";import{a as et}from"./client-BRahHfnZ.js";function le(){return{async:!1,breaks:!1,extensions:null,gfm:!0,hooks:null,pedantic:!1,renderer:null,silent:!1,tokenizer:null,walkTokens:null}}let E=le();function ze(l){E=l}const Pe=/[&<>"']/,tt=new RegExp(Pe.source,"g"),Ae=/[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/,nt=new RegExp(Ae.source,"g"),st={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},ye=l=>st[l];function _(l,t){if(t){if(Pe.test(l))return l.replace(tt,ye)}else if(Ae.test(l))return l.replace(nt,ye);return l}const it=/&(#(?:\d+)|(?:#x[0-9A-Fa-f]+)|(?:\w+));?/ig;function rt(l){return l.replace(it,(t,e)=>(e=e.toLowerCase(),e==="colon"?":":e.charAt(0)==="#"?e.charAt(1)==="x"?String.fromCharCode(parseInt(e.substring(2),16)):String.fromCharCode(+e.substring(1)):""))}const ot=/(^|[^\[])\^/g;function g(l,t){let e=typeof l=="string"?l:l.source;t=t||"";const n={replace:(s,r)=>{let i=typeof r=="string"?r:r.source;return i=i.replace(ot,"$1"),e=e.replace(s,i),n},getRegex:()=>new RegExp(e,t)};return n}function Se(l){try{l=encodeURI(l).replace(/%25/g,"%")}catch{return null}return l}const K={exec:()=>null};function $e(l,t){const e=l.replace(/\|/g,(r,i,o)=>{let a=!1,h=i;for(;--h>=0&&o[h]==="\\";)a=!a;return a?"|":" |"}),n=e.split(/ \|/);let s=0;if(n[0].trim()||n.shift(),n.length>0&&!n[n.length-1].trim()&&n.pop(),t)if(n.length>t)n.splice(t);else for(;n.length<t;)n.push("");for(;s<n.length;s++)n[s]=n[s].trim().replace(/\\\|/g,"|");return n}function W(l,t,e){const n=l.length;if(n===0)return"";let s=0;for(;s<n&&l.charAt(n-s-1)===t;)s++;return l.slice(0,n-s)}function at(l,t){if(l.indexOf(t[1])===-1)return-1;let e=0;for(let n=0;n<l.length;n++)if(l[n]==="\\")n++;else if(l[n]===t[0])e++;else if(l[n]===t[1]&&(e--,e<0))return n;return-1}function ve(l,t,e,n){const s=t.href,r=t.title?_(t.title):null,i=l[1].replace(/\\([\[\]])/g,"$1");if(l[0].charAt(0)!=="!"){n.state.inLink=!0;const o={type:"link",raw:e,href:s,title:r,text:i,tokens:n.inlineTokens(i)};return n.state.inLink=!1,o}return{type:"image",raw:e,href:s,title:r,text:_(i)}}function lt(l,t){const e=l.match(/^(\s+)(?:```)/);if(e===null)return t;const n=e[1];return t.split(`
`).map(s=>{const r=s.match(/^\s+/);if(r===null)return s;const[i]=r;return i.length>=n.length?s.slice(n.length):s}).join(`
`)}class J{constructor(t){m(this,"options");m(this,"rules");m(this,"lexer");this.options=t||E}space(t){const e=this.rules.block.newline.exec(t);if(e&&e[0].length>0)return{type:"space",raw:e[0]}}code(t){const e=this.rules.block.code.exec(t);if(e){const n=e[0].replace(/^ {1,4}/gm,"");return{type:"code",raw:e[0],codeBlockStyle:"indented",text:this.options.pedantic?n:W(n,`
`)}}}fences(t){const e=this.rules.block.fences.exec(t);if(e){const n=e[0],s=lt(n,e[3]||"");return{type:"code",raw:n,lang:e[2]?e[2].trim().replace(this.rules.inline.anyPunctuation,"$1"):e[2],text:s}}}heading(t){const e=this.rules.block.heading.exec(t);if(e){let n=e[2].trim();if(/#$/.test(n)){const s=W(n,"#");(this.options.pedantic||!s||/ $/.test(s))&&(n=s.trim())}return{type:"heading",raw:e[0],depth:e[1].length,text:n,tokens:this.lexer.inline(n)}}}hr(t){const e=this.rules.block.hr.exec(t);if(e)return{type:"hr",raw:e[0]}}blockquote(t){const e=this.rules.block.blockquote.exec(t);if(e){let n=e[0].replace(/\n {0,3}((?:=+|-+) *)(?=\n|$)/g,`
    $1`);n=W(n.replace(/^ *>[ \t]?/gm,""),`
`);const s=this.lexer.state.top;this.lexer.state.top=!0;const r=this.lexer.blockTokens(n);return this.lexer.state.top=s,{type:"blockquote",raw:e[0],tokens:r,text:n}}}list(t){let e=this.rules.block.list.exec(t);if(e){let n=e[1].trim();const s=n.length>1,r={type:"list",raw:"",ordered:s,start:s?+n.slice(0,-1):"",loose:!1,items:[]};n=s?`\\d{1,9}\\${n.slice(-1)}`:`\\${n}`,this.options.pedantic&&(n=s?n:"[*+-]");const i=new RegExp(`^( {0,3}${n})((?:[	 ][^\\n]*)?(?:\\n|$))`);let o="",a="",h=!1;for(;t;){let c=!1;if(!(e=i.exec(t))||this.rules.block.hr.test(t))break;o=e[0],t=t.substring(o.length);let d=e[2].split(`
`,1)[0].replace(/^\t+/,M=>" ".repeat(3*M.length)),u=t.split(`
`,1)[0],p=0;this.options.pedantic?(p=2,a=d.trimStart()):(p=e[2].search(/[^ ]/),p=p>4?1:p,a=d.slice(p),p+=e[1].length);let T=!1;if(!d&&/^ *$/.test(u)&&(o+=u+`
`,t=t.substring(u.length+1),c=!0),!c){const M=new RegExp(`^ {0,${Math.min(3,p-1)}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`),N=new RegExp(`^ {0,${Math.min(3,p-1)}}((?:- *){3,}|(?:_ *){3,}|(?:\\* *){3,})(?:\\n+|$)`),U=new RegExp(`^ {0,${Math.min(3,p-1)}}(?:\`\`\`|~~~)`),x=new RegExp(`^ {0,${Math.min(3,p-1)}}#`);for(;t;){const b=t.split(`
`,1)[0];if(u=b,this.options.pedantic&&(u=u.replace(/^ {1,4}(?=( {4})*[^ ])/g,"  ")),U.test(u)||x.test(u)||M.test(u)||N.test(t))break;if(u.search(/[^ ]/)>=p||!u.trim())a+=`
`+u.slice(p);else{if(T||d.search(/[^ ]/)>=4||U.test(d)||x.test(d)||N.test(d))break;a+=`
`+u}!T&&!u.trim()&&(T=!0),o+=b+`
`,t=t.substring(b.length+1),d=u.slice(p)}}r.loose||(h?r.loose=!0:/\n *\n *$/.test(o)&&(h=!0));let w=null,A;this.options.gfm&&(w=/^\[[ xX]\] /.exec(a),w&&(A=w[0]!=="[ ] ",a=a.replace(/^\[[ xX]\] +/,""))),r.items.push({type:"list_item",raw:o,task:!!w,checked:A,loose:!1,text:a,tokens:[]}),r.raw+=o}r.items[r.items.length-1].raw=o.trimEnd(),r.items[r.items.length-1].text=a.trimEnd(),r.raw=r.raw.trimEnd();for(let c=0;c<r.items.length;c++)if(this.lexer.state.top=!1,r.items[c].tokens=this.lexer.blockTokens(r.items[c].text,[]),!r.loose){const d=r.items[c].tokens.filter(p=>p.type==="space"),u=d.length>0&&d.some(p=>/\n.*\n/.test(p.raw));r.loose=u}if(r.loose)for(let c=0;c<r.items.length;c++)r.items[c].loose=!0;return r}}html(t){const e=this.rules.block.html.exec(t);if(e)return{type:"html",block:!0,raw:e[0],pre:e[1]==="pre"||e[1]==="script"||e[1]==="style",text:e[0]}}def(t){const e=this.rules.block.def.exec(t);if(e){const n=e[1].toLowerCase().replace(/\s+/g," "),s=e[2]?e[2].replace(/^<(.*)>$/,"$1").replace(this.rules.inline.anyPunctuation,"$1"):"",r=e[3]?e[3].substring(1,e[3].length-1).replace(this.rules.inline.anyPunctuation,"$1"):e[3];return{type:"def",tag:n,raw:e[0],href:s,title:r}}}table(t){const e=this.rules.block.table.exec(t);if(!e||!/[:|]/.test(e[2]))return;const n=$e(e[1]),s=e[2].replace(/^\||\| *$/g,"").split("|"),r=e[3]&&e[3].trim()?e[3].replace(/\n[ \t]*$/,"").split(`
`):[],i={type:"table",raw:e[0],header:[],align:[],rows:[]};if(n.length===s.length){for(const o of s)/^ *-+: *$/.test(o)?i.align.push("right"):/^ *:-+: *$/.test(o)?i.align.push("center"):/^ *:-+ *$/.test(o)?i.align.push("left"):i.align.push(null);for(const o of n)i.header.push({text:o,tokens:this.lexer.inline(o)});for(const o of r)i.rows.push($e(o,i.header.length).map(a=>({text:a,tokens:this.lexer.inline(a)})));return i}}lheading(t){const e=this.rules.block.lheading.exec(t);if(e)return{type:"heading",raw:e[0],depth:e[2].charAt(0)==="="?1:2,text:e[1],tokens:this.lexer.inline(e[1])}}paragraph(t){const e=this.rules.block.paragraph.exec(t);if(e){const n=e[1].charAt(e[1].length-1)===`
`?e[1].slice(0,-1):e[1];return{type:"paragraph",raw:e[0],text:n,tokens:this.lexer.inline(n)}}}text(t){const e=this.rules.block.text.exec(t);if(e)return{type:"text",raw:e[0],text:e[0],tokens:this.lexer.inline(e[0])}}escape(t){const e=this.rules.inline.escape.exec(t);if(e)return{type:"escape",raw:e[0],text:_(e[1])}}tag(t){const e=this.rules.inline.tag.exec(t);if(e)return!this.lexer.state.inLink&&/^<a /i.test(e[0])?this.lexer.state.inLink=!0:this.lexer.state.inLink&&/^<\/a>/i.test(e[0])&&(this.lexer.state.inLink=!1),!this.lexer.state.inRawBlock&&/^<(pre|code|kbd|script)(\s|>)/i.test(e[0])?this.lexer.state.inRawBlock=!0:this.lexer.state.inRawBlock&&/^<\/(pre|code|kbd|script)(\s|>)/i.test(e[0])&&(this.lexer.state.inRawBlock=!1),{type:"html",raw:e[0],inLink:this.lexer.state.inLink,inRawBlock:this.lexer.state.inRawBlock,block:!1,text:e[0]}}link(t){const e=this.rules.inline.link.exec(t);if(e){const n=e[2].trim();if(!this.options.pedantic&&/^</.test(n)){if(!/>$/.test(n))return;const i=W(n.slice(0,-1),"\\");if((n.length-i.length)%2===0)return}else{const i=at(e[2],"()");if(i>-1){const a=(e[0].indexOf("!")===0?5:4)+e[1].length+i;e[2]=e[2].substring(0,i),e[0]=e[0].substring(0,a).trim(),e[3]=""}}let s=e[2],r="";if(this.options.pedantic){const i=/^([^'"]*[^\s])\s+(['"])(.*)\2/.exec(s);i&&(s=i[1],r=i[3])}else r=e[3]?e[3].slice(1,-1):"";return s=s.trim(),/^</.test(s)&&(this.options.pedantic&&!/>$/.test(n)?s=s.slice(1):s=s.slice(1,-1)),ve(e,{href:s&&s.replace(this.rules.inline.anyPunctuation,"$1"),title:r&&r.replace(this.rules.inline.anyPunctuation,"$1")},e[0],this.lexer)}}reflink(t,e){let n;if((n=this.rules.inline.reflink.exec(t))||(n=this.rules.inline.nolink.exec(t))){const s=(n[2]||n[1]).replace(/\s+/g," "),r=e[s.toLowerCase()];if(!r){const i=n[0].charAt(0);return{type:"text",raw:i,text:i}}return ve(n,r,n[0],this.lexer)}}emStrong(t,e,n=""){let s=this.rules.inline.emStrongLDelim.exec(t);if(!s||s[3]&&n.match(/[\p{L}\p{N}]/u))return;if(!(s[1]||s[2]||"")||!n||this.rules.inline.punctuation.exec(n)){const i=[...s[0]].length-1;let o,a,h=i,c=0;const d=s[0][0]==="*"?this.rules.inline.emStrongRDelimAst:this.rules.inline.emStrongRDelimUnd;for(d.lastIndex=0,e=e.slice(-1*t.length+i);(s=d.exec(e))!=null;){if(o=s[1]||s[2]||s[3]||s[4]||s[5]||s[6],!o)continue;if(a=[...o].length,s[3]||s[4]){h+=a;continue}else if((s[5]||s[6])&&i%3&&!((i+a)%3)){c+=a;continue}if(h-=a,h>0)continue;a=Math.min(a,a+h+c);const u=[...s[0]][0].length,p=t.slice(0,i+s.index+u+a);if(Math.min(i,a)%2){const w=p.slice(1,-1);return{type:"em",raw:p,text:w,tokens:this.lexer.inlineTokens(w)}}const T=p.slice(2,-2);return{type:"strong",raw:p,text:T,tokens:this.lexer.inlineTokens(T)}}}}codespan(t){const e=this.rules.inline.code.exec(t);if(e){let n=e[2].replace(/\n/g," ");const s=/[^ ]/.test(n),r=/^ /.test(n)&&/ $/.test(n);return s&&r&&(n=n.substring(1,n.length-1)),n=_(n,!0),{type:"codespan",raw:e[0],text:n}}}br(t){const e=this.rules.inline.br.exec(t);if(e)return{type:"br",raw:e[0]}}del(t){const e=this.rules.inline.del.exec(t);if(e)return{type:"del",raw:e[0],text:e[2],tokens:this.lexer.inlineTokens(e[2])}}autolink(t){const e=this.rules.inline.autolink.exec(t);if(e){let n,s;return e[2]==="@"?(n=_(e[1]),s="mailto:"+n):(n=_(e[1]),s=n),{type:"link",raw:e[0],text:n,href:s,tokens:[{type:"text",raw:n,text:n}]}}}url(t){let e;if(e=this.rules.inline.url.exec(t)){let n,s;if(e[2]==="@")n=_(e[0]),s="mailto:"+n;else{let r;do r=e[0],e[0]=this.rules.inline._backpedal.exec(e[0])?.[0]??"";while(r!==e[0]);n=_(e[0]),e[1]==="www."?s="http://"+e[0]:s=e[0]}return{type:"link",raw:e[0],text:n,href:s,tokens:[{type:"text",raw:n,text:n}]}}}inlineText(t){const e=this.rules.inline.text.exec(t);if(e){let n;return this.lexer.state.inRawBlock?n=e[0]:n=_(e[0]),{type:"text",raw:e[0],text:n}}}}const ct=/^(?: *(?:\n|$))+/,ht=/^( {4}[^\n]+(?:\n(?: *(?:\n|$))*)?)+/,ut=/^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/,G=/^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/,dt=/^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/,Ce=/(?:[*+-]|\d{1,9}[.)])/,Ie=g(/^(?!bull |blockCode|fences|blockquote|heading|html)((?:.|\n(?!\s*?\n|bull |blockCode|fences|blockquote|heading|html))+?)\n {0,3}(=+|-+) *(?:\n+|$)/).replace(/bull/g,Ce).replace(/blockCode/g,/ {4}/).replace(/fences/g,/ {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g,/ {0,3}>/).replace(/heading/g,/ {0,3}#{1,6}/).replace(/html/g,/ {0,3}<[^\n>]+>\n/).getRegex(),ce=/^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table| +\n)[^\n]+)*)/,pt=/^[^\n]+/,he=/(?!\s*\])(?:\\.|[^\[\]\\])+/,ft=g(/^ {0,3}\[(label)\]: *(?:\n *)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n *)?| *\n *)(title))? *(?:\n+|$)/).replace("label",he).replace("title",/(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex(),gt=g(/^( {0,3}bull)([ \t][^\n]+?)?(?:\n|$)/).replace(/bull/g,Ce).getRegex(),te="address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul",ue=/<!--(?:-?>|[\s\S]*?(?:-->|$))/,kt=g("^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n+|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>\\n*|$)|<![A-Z][\\s\\S]*?(?:>\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n *)+\\n|$)|<(?!script|pre|style|textarea)([a-z][\\w-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n *)+\\n|$)|</(?!script|pre|style|textarea)[a-z][\\w-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n *)+\\n|$))","i").replace("comment",ue).replace("tag",te).replace("attribute",/ +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex(),je=g(ce).replace("hr",G).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("|lheading","").replace("|table","").replace("blockquote"," {0,3}>").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list"," {0,3}(?:[*+-]|1[.)]) ").replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",te).getRegex(),mt=g(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph",je).getRegex(),de={blockquote:mt,code:ht,def:ft,fences:ut,heading:dt,hr:G,html:kt,lheading:Ie,list:gt,newline:ct,paragraph:je,table:K,text:pt},_e=g("^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)").replace("hr",G).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("blockquote"," {0,3}>").replace("code"," {4}[^\\n]").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list"," {0,3}(?:[*+-]|1[.)]) ").replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",te).getRegex(),xt={...de,table:_e,paragraph:g(ce).replace("hr",G).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("|lheading","").replace("table",_e).replace("blockquote"," {0,3}>").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list"," {0,3}(?:[*+-]|1[.)]) ").replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",te).getRegex()},bt={...de,html:g(`^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:"[^"]*"|'[^']*'|\\s[^'"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))`).replace("comment",ue).replace(/tag/g,"(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(),def:/^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,heading:/^(#{1,6})(.*)(?:\n+|$)/,fences:K,lheading:/^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/,paragraph:g(ce).replace("hr",G).replace("heading",` *#{1,6} *[^
]`).replace("lheading",Ie).replace("|table","").replace("blockquote"," {0,3}>").replace("|fences","").replace("|list","").replace("|html","").replace("|tag","").getRegex()},Ee=/^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/,wt=/^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/,Le=/^( {2,}|\\)\n(?!\s*$)/,yt=/^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/,Q="\\p{P}\\p{S}",St=g(/^((?![*_])[\spunctuation])/,"u").replace(/punctuation/g,Q).getRegex(),$t=/\[[^[\]]*?\]\([^\(\)]*?\)|`[^`]*?`|<[^<>]*?>/g,vt=g(/^(?:\*+(?:((?!\*)[punct])|[^\s*]))|^_+(?:((?!_)[punct])|([^\s_]))/,"u").replace(/punct/g,Q).getRegex(),_t=g("^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)[punct](\\*+)(?=[\\s]|$)|[^punct\\s](\\*+)(?!\\*)(?=[punct\\s]|$)|(?!\\*)[punct\\s](\\*+)(?=[^punct\\s])|[\\s](\\*+)(?!\\*)(?=[punct])|(?!\\*)[punct](\\*+)(?!\\*)(?=[punct])|[^punct\\s](\\*+)(?=[^punct\\s])","gu").replace(/punct/g,Q).getRegex(),Tt=g("^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)[punct](_+)(?=[\\s]|$)|[^punct\\s](_+)(?!_)(?=[punct\\s]|$)|(?!_)[punct\\s](_+)(?=[^punct\\s])|[\\s](_+)(?!_)(?=[punct])|(?!_)[punct](_+)(?!_)(?=[punct])","gu").replace(/punct/g,Q).getRegex(),Rt=g(/\\([punct])/,"gu").replace(/punct/g,Q).getRegex(),zt=g(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme",/[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email",/[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex(),Pt=g(ue).replace("(?:-->|$)","-->").getRegex(),At=g("^comment|^</[a-zA-Z][\\w:-]*\\s*>|^<[a-zA-Z][\\w-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>").replace("comment",Pt).replace("attribute",/\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex(),Y=/(?:\[(?:\\.|[^\[\]\\])*\]|\\.|`[^`]*`|[^\[\]\\`])*?/,Ct=g(/^!?\[(label)\]\(\s*(href)(?:\s+(title))?\s*\)/).replace("label",Y).replace("href",/<(?:\\.|[^\n<>\\])+>|[^\s\x00-\x1f]*/).replace("title",/"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex(),Me=g(/^!?\[(label)\]\[(ref)\]/).replace("label",Y).replace("ref",he).getRegex(),Be=g(/^!?\[(ref)\](?:\[\])?/).replace("ref",he).getRegex(),It=g("reflink|nolink(?!\\()","g").replace("reflink",Me).replace("nolink",Be).getRegex(),pe={_backpedal:K,anyPunctuation:Rt,autolink:zt,blockSkip:$t,br:Le,code:wt,del:K,emStrongLDelim:vt,emStrongRDelimAst:_t,emStrongRDelimUnd:Tt,escape:Ee,link:Ct,nolink:Be,punctuation:St,reflink:Me,reflinkSearch:It,tag:At,text:yt,url:K},jt={...pe,link:g(/^!?\[(label)\]\((.*?)\)/).replace("label",Y).getRegex(),reflink:g(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label",Y).getRegex()},oe={...pe,escape:g(Ee).replace("])","~|])").getRegex(),url:g(/^((?:ftp|https?):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/,"i").replace("email",/[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![-_])/).getRegex(),_backpedal:/(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/,del:/^(~~?)(?=[^\s~])([\s\S]*?[^\s~])\1(?=[^~]|$)/,text:/^([`~]+|[^`~])(?:(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|https?:\/\/|ftp:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)))/},Et={...oe,br:g(Le).replace("{2,}","*").getRegex(),text:g(oe.text).replace("\\b_","\\b_| {2,}\\n").replace(/\{2,\}/g,"*").getRegex()},X={normal:de,gfm:xt,pedantic:bt},O={normal:pe,gfm:oe,breaks:Et,pedantic:jt};class z{constructor(t){m(this,"tokens");m(this,"options");m(this,"state");m(this,"tokenizer");m(this,"inlineQueue");this.tokens=[],this.tokens.links=Object.create(null),this.options=t||E,this.options.tokenizer=this.options.tokenizer||new J,this.tokenizer=this.options.tokenizer,this.tokenizer.options=this.options,this.tokenizer.lexer=this,this.inlineQueue=[],this.state={inLink:!1,inRawBlock:!1,top:!0};const e={block:X.normal,inline:O.normal};this.options.pedantic?(e.block=X.pedantic,e.inline=O.pedantic):this.options.gfm&&(e.block=X.gfm,this.options.breaks?e.inline=O.breaks:e.inline=O.gfm),this.tokenizer.rules=e}static get rules(){return{block:X,inline:O}}static lex(t,e){return new z(e).lex(t)}static lexInline(t,e){return new z(e).inlineTokens(t)}lex(t){t=t.replace(/\r\n|\r/g,`
`),this.blockTokens(t,this.tokens);for(let e=0;e<this.inlineQueue.length;e++){const n=this.inlineQueue[e];this.inlineTokens(n.src,n.tokens)}return this.inlineQueue=[],this.tokens}blockTokens(t,e=[]){this.options.pedantic?t=t.replace(/\t/g,"    ").replace(/^ +$/gm,""):t=t.replace(/^( *)(\t+)/gm,(o,a,h)=>a+"    ".repeat(h.length));let n,s,r,i;for(;t;)if(!(this.options.extensions&&this.options.extensions.block&&this.options.extensions.block.some(o=>(n=o.call({lexer:this},t,e))?(t=t.substring(n.raw.length),e.push(n),!0):!1))){if(n=this.tokenizer.space(t)){t=t.substring(n.raw.length),n.raw.length===1&&e.length>0?e[e.length-1].raw+=`
`:e.push(n);continue}if(n=this.tokenizer.code(t)){t=t.substring(n.raw.length),s=e[e.length-1],s&&(s.type==="paragraph"||s.type==="text")?(s.raw+=`
`+n.raw,s.text+=`
`+n.text,this.inlineQueue[this.inlineQueue.length-1].src=s.text):e.push(n);continue}if(n=this.tokenizer.fences(t)){t=t.substring(n.raw.length),e.push(n);continue}if(n=this.tokenizer.heading(t)){t=t.substring(n.raw.length),e.push(n);continue}if(n=this.tokenizer.hr(t)){t=t.substring(n.raw.length),e.push(n);continue}if(n=this.tokenizer.blockquote(t)){t=t.substring(n.raw.length),e.push(n);continue}if(n=this.tokenizer.list(t)){t=t.substring(n.raw.length),e.push(n);continue}if(n=this.tokenizer.html(t)){t=t.substring(n.raw.length),e.push(n);continue}if(n=this.tokenizer.def(t)){t=t.substring(n.raw.length),s=e[e.length-1],s&&(s.type==="paragraph"||s.type==="text")?(s.raw+=`
`+n.raw,s.text+=`
`+n.raw,this.inlineQueue[this.inlineQueue.length-1].src=s.text):this.tokens.links[n.tag]||(this.tokens.links[n.tag]={href:n.href,title:n.title});continue}if(n=this.tokenizer.table(t)){t=t.substring(n.raw.length),e.push(n);continue}if(n=this.tokenizer.lheading(t)){t=t.substring(n.raw.length),e.push(n);continue}if(r=t,this.options.extensions&&this.options.extensions.startBlock){let o=1/0;const a=t.slice(1);let h;this.options.extensions.startBlock.forEach(c=>{h=c.call({lexer:this},a),typeof h=="number"&&h>=0&&(o=Math.min(o,h))}),o<1/0&&o>=0&&(r=t.substring(0,o+1))}if(this.state.top&&(n=this.tokenizer.paragraph(r))){s=e[e.length-1],i&&s.type==="paragraph"?(s.raw+=`
`+n.raw,s.text+=`
`+n.text,this.inlineQueue.pop(),this.inlineQueue[this.inlineQueue.length-1].src=s.text):e.push(n),i=r.length!==t.length,t=t.substring(n.raw.length);continue}if(n=this.tokenizer.text(t)){t=t.substring(n.raw.length),s=e[e.length-1],s&&s.type==="text"?(s.raw+=`
`+n.raw,s.text+=`
`+n.text,this.inlineQueue.pop(),this.inlineQueue[this.inlineQueue.length-1].src=s.text):e.push(n);continue}if(t){const o="Infinite loop on byte: "+t.charCodeAt(0);if(this.options.silent){console.error(o);break}else throw new Error(o)}}return this.state.top=!0,e}inline(t,e=[]){return this.inlineQueue.push({src:t,tokens:e}),e}inlineTokens(t,e=[]){let n,s,r,i=t,o,a,h;if(this.tokens.links){const c=Object.keys(this.tokens.links);if(c.length>0)for(;(o=this.tokenizer.rules.inline.reflinkSearch.exec(i))!=null;)c.includes(o[0].slice(o[0].lastIndexOf("[")+1,-1))&&(i=i.slice(0,o.index)+"["+"a".repeat(o[0].length-2)+"]"+i.slice(this.tokenizer.rules.inline.reflinkSearch.lastIndex))}for(;(o=this.tokenizer.rules.inline.blockSkip.exec(i))!=null;)i=i.slice(0,o.index)+"["+"a".repeat(o[0].length-2)+"]"+i.slice(this.tokenizer.rules.inline.blockSkip.lastIndex);for(;(o=this.tokenizer.rules.inline.anyPunctuation.exec(i))!=null;)i=i.slice(0,o.index)+"++"+i.slice(this.tokenizer.rules.inline.anyPunctuation.lastIndex);for(;t;)if(a||(h=""),a=!1,!(this.options.extensions&&this.options.extensions.inline&&this.options.extensions.inline.some(c=>(n=c.call({lexer:this},t,e))?(t=t.substring(n.raw.length),e.push(n),!0):!1))){if(n=this.tokenizer.escape(t)){t=t.substring(n.raw.length),e.push(n);continue}if(n=this.tokenizer.tag(t)){t=t.substring(n.raw.length),s=e[e.length-1],s&&n.type==="text"&&s.type==="text"?(s.raw+=n.raw,s.text+=n.text):e.push(n);continue}if(n=this.tokenizer.link(t)){t=t.substring(n.raw.length),e.push(n);continue}if(n=this.tokenizer.reflink(t,this.tokens.links)){t=t.substring(n.raw.length),s=e[e.length-1],s&&n.type==="text"&&s.type==="text"?(s.raw+=n.raw,s.text+=n.text):e.push(n);continue}if(n=this.tokenizer.emStrong(t,i,h)){t=t.substring(n.raw.length),e.push(n);continue}if(n=this.tokenizer.codespan(t)){t=t.substring(n.raw.length),e.push(n);continue}if(n=this.tokenizer.br(t)){t=t.substring(n.raw.length),e.push(n);continue}if(n=this.tokenizer.del(t)){t=t.substring(n.raw.length),e.push(n);continue}if(n=this.tokenizer.autolink(t)){t=t.substring(n.raw.length),e.push(n);continue}if(!this.state.inLink&&(n=this.tokenizer.url(t))){t=t.substring(n.raw.length),e.push(n);continue}if(r=t,this.options.extensions&&this.options.extensions.startInline){let c=1/0;const d=t.slice(1);let u;this.options.extensions.startInline.forEach(p=>{u=p.call({lexer:this},d),typeof u=="number"&&u>=0&&(c=Math.min(c,u))}),c<1/0&&c>=0&&(r=t.substring(0,c+1))}if(n=this.tokenizer.inlineText(r)){t=t.substring(n.raw.length),n.raw.slice(-1)!=="_"&&(h=n.raw.slice(-1)),a=!0,s=e[e.length-1],s&&s.type==="text"?(s.raw+=n.raw,s.text+=n.text):e.push(n);continue}if(t){const c="Infinite loop on byte: "+t.charCodeAt(0);if(this.options.silent){console.error(c);break}else throw new Error(c)}}return e}}class ee{constructor(t){m(this,"options");this.options=t||E}code(t,e,n){const s=(e||"").match(/^\S*/)?.[0];return t=t.replace(/\n$/,"")+`
`,s?'<pre><code class="language-'+_(s)+'">'+(n?t:_(t,!0))+`</code></pre>
`:"<pre><code>"+(n?t:_(t,!0))+`</code></pre>
`}blockquote(t){return`<blockquote>
${t}</blockquote>
`}html(t,e){return t}heading(t,e,n){return`<h${e}>${t}</h${e}>
`}hr(){return`<hr>
`}list(t,e,n){const s=e?"ol":"ul",r=e&&n!==1?' start="'+n+'"':"";return"<"+s+r+`>
`+t+"</"+s+`>
`}listitem(t,e,n){return`<li>${t}</li>
`}checkbox(t){return"<input "+(t?'checked="" ':"")+'disabled="" type="checkbox">'}paragraph(t){return`<p>${t}</p>
`}table(t,e){return e&&(e=`<tbody>${e}</tbody>`),`<table>
<thead>
`+t+`</thead>
`+e+`</table>
`}tablerow(t){return`<tr>
${t}</tr>
`}tablecell(t,e){const n=e.header?"th":"td";return(e.align?`<${n} align="${e.align}">`:`<${n}>`)+t+`</${n}>
`}strong(t){return`<strong>${t}</strong>`}em(t){return`<em>${t}</em>`}codespan(t){return`<code>${t}</code>`}br(){return"<br>"}del(t){return`<del>${t}</del>`}link(t,e,n){const s=Se(t);if(s===null)return n;t=s;let r='<a href="'+t+'"';return e&&(r+=' title="'+e+'"'),r+=">"+n+"</a>",r}image(t,e,n){const s=Se(t);if(s===null)return n;t=s;let r=`<img src="${t}" alt="${n}"`;return e&&(r+=` title="${e}"`),r+=">",r}text(t){return t}}class fe{strong(t){return t}em(t){return t}codespan(t){return t}del(t){return t}html(t){return t}text(t){return t}link(t,e,n){return""+n}image(t,e,n){return""+n}br(){return""}}class P{constructor(t){m(this,"options");m(this,"renderer");m(this,"textRenderer");this.options=t||E,this.options.renderer=this.options.renderer||new ee,this.renderer=this.options.renderer,this.renderer.options=this.options,this.textRenderer=new fe}static parse(t,e){return new P(e).parse(t)}static parseInline(t,e){return new P(e).parseInline(t)}parse(t,e=!0){let n="";for(let s=0;s<t.length;s++){const r=t[s];if(this.options.extensions&&this.options.extensions.renderers&&this.options.extensions.renderers[r.type]){const i=r,o=this.options.extensions.renderers[i.type].call({parser:this},i);if(o!==!1||!["space","hr","heading","code","table","blockquote","list","html","paragraph","text"].includes(i.type)){n+=o||"";continue}}switch(r.type){case"space":continue;case"hr":{n+=this.renderer.hr();continue}case"heading":{const i=r;n+=this.renderer.heading(this.parseInline(i.tokens),i.depth,rt(this.parseInline(i.tokens,this.textRenderer)));continue}case"code":{const i=r;n+=this.renderer.code(i.text,i.lang,!!i.escaped);continue}case"table":{const i=r;let o="",a="";for(let c=0;c<i.header.length;c++)a+=this.renderer.tablecell(this.parseInline(i.header[c].tokens),{header:!0,align:i.align[c]});o+=this.renderer.tablerow(a);let h="";for(let c=0;c<i.rows.length;c++){const d=i.rows[c];a="";for(let u=0;u<d.length;u++)a+=this.renderer.tablecell(this.parseInline(d[u].tokens),{header:!1,align:i.align[u]});h+=this.renderer.tablerow(a)}n+=this.renderer.table(o,h);continue}case"blockquote":{const i=r,o=this.parse(i.tokens);n+=this.renderer.blockquote(o);continue}case"list":{const i=r,o=i.ordered,a=i.start,h=i.loose;let c="";for(let d=0;d<i.items.length;d++){const u=i.items[d],p=u.checked,T=u.task;let w="";if(u.task){const A=this.renderer.checkbox(!!p);h?u.tokens.length>0&&u.tokens[0].type==="paragraph"?(u.tokens[0].text=A+" "+u.tokens[0].text,u.tokens[0].tokens&&u.tokens[0].tokens.length>0&&u.tokens[0].tokens[0].type==="text"&&(u.tokens[0].tokens[0].text=A+" "+u.tokens[0].tokens[0].text)):u.tokens.unshift({type:"text",text:A+" "}):w+=A+" "}w+=this.parse(u.tokens,h),c+=this.renderer.listitem(w,T,!!p)}n+=this.renderer.list(c,o,a);continue}case"html":{const i=r;n+=this.renderer.html(i.text,i.block);continue}case"paragraph":{const i=r;n+=this.renderer.paragraph(this.parseInline(i.tokens));continue}case"text":{let i=r,o=i.tokens?this.parseInline(i.tokens):i.text;for(;s+1<t.length&&t[s+1].type==="text";)i=t[++s],o+=`
`+(i.tokens?this.parseInline(i.tokens):i.text);n+=e?this.renderer.paragraph(o):o;continue}default:{const i='Token with "'+r.type+'" type was not found.';if(this.options.silent)return console.error(i),"";throw new Error(i)}}}return n}parseInline(t,e){e=e||this.renderer;let n="";for(let s=0;s<t.length;s++){const r=t[s];if(this.options.extensions&&this.options.extensions.renderers&&this.options.extensions.renderers[r.type]){const i=this.options.extensions.renderers[r.type].call({parser:this},r);if(i!==!1||!["escape","html","link","image","strong","em","codespan","br","del","text"].includes(r.type)){n+=i||"";continue}}switch(r.type){case"escape":{const i=r;n+=e.text(i.text);break}case"html":{const i=r;n+=e.html(i.text);break}case"link":{const i=r;n+=e.link(i.href,i.title,this.parseInline(i.tokens,e));break}case"image":{const i=r;n+=e.image(i.href,i.title,i.text);break}case"strong":{const i=r;n+=e.strong(this.parseInline(i.tokens,e));break}case"em":{const i=r;n+=e.em(this.parseInline(i.tokens,e));break}case"codespan":{const i=r;n+=e.codespan(i.text);break}case"br":{n+=e.br();break}case"del":{const i=r;n+=e.del(this.parseInline(i.tokens,e));break}case"text":{const i=r;n+=e.text(i.text);break}default:{const i='Token with "'+r.type+'" type was not found.';if(this.options.silent)return console.error(i),"";throw new Error(i)}}}return n}}class Z{constructor(t){m(this,"options");this.options=t||E}preprocess(t){return t}postprocess(t){return t}processAllTokens(t){return t}}m(Z,"passThroughHooks",new Set(["preprocess","postprocess","processAllTokens"]));var j,ae,De;class Lt{constructor(...t){we(this,j);m(this,"defaults",le());m(this,"options",this.setOptions);m(this,"parse",H(this,j,ae).call(this,z.lex,P.parse));m(this,"parseInline",H(this,j,ae).call(this,z.lexInline,P.parseInline));m(this,"Parser",P);m(this,"Renderer",ee);m(this,"TextRenderer",fe);m(this,"Lexer",z);m(this,"Tokenizer",J);m(this,"Hooks",Z);this.use(...t)}walkTokens(t,e){let n=[];for(const s of t)switch(n=n.concat(e.call(this,s)),s.type){case"table":{const r=s;for(const i of r.header)n=n.concat(this.walkTokens(i.tokens,e));for(const i of r.rows)for(const o of i)n=n.concat(this.walkTokens(o.tokens,e));break}case"list":{const r=s;n=n.concat(this.walkTokens(r.items,e));break}default:{const r=s;this.defaults.extensions?.childTokens?.[r.type]?this.defaults.extensions.childTokens[r.type].forEach(i=>{const o=r[i].flat(1/0);n=n.concat(this.walkTokens(o,e))}):r.tokens&&(n=n.concat(this.walkTokens(r.tokens,e)))}}return n}use(...t){const e=this.defaults.extensions||{renderers:{},childTokens:{}};return t.forEach(n=>{const s={...n};if(s.async=this.defaults.async||s.async||!1,n.extensions&&(n.extensions.forEach(r=>{if(!r.name)throw new Error("extension name required");if("renderer"in r){const i=e.renderers[r.name];i?e.renderers[r.name]=function(...o){let a=r.renderer.apply(this,o);return a===!1&&(a=i.apply(this,o)),a}:e.renderers[r.name]=r.renderer}if("tokenizer"in r){if(!r.level||r.level!=="block"&&r.level!=="inline")throw new Error("extension level must be 'block' or 'inline'");const i=e[r.level];i?i.unshift(r.tokenizer):e[r.level]=[r.tokenizer],r.start&&(r.level==="block"?e.startBlock?e.startBlock.push(r.start):e.startBlock=[r.start]:r.level==="inline"&&(e.startInline?e.startInline.push(r.start):e.startInline=[r.start]))}"childTokens"in r&&r.childTokens&&(e.childTokens[r.name]=r.childTokens)}),s.extensions=e),n.renderer){const r=this.defaults.renderer||new ee(this.defaults);for(const i in n.renderer){if(!(i in r))throw new Error(`renderer '${i}' does not exist`);if(i==="options")continue;const o=i,a=n.renderer[o],h=r[o];r[o]=(...c)=>{let d=a.apply(r,c);return d===!1&&(d=h.apply(r,c)),d||""}}s.renderer=r}if(n.tokenizer){const r=this.defaults.tokenizer||new J(this.defaults);for(const i in n.tokenizer){if(!(i in r))throw new Error(`tokenizer '${i}' does not exist`);if(["options","rules","lexer"].includes(i))continue;const o=i,a=n.tokenizer[o],h=r[o];r[o]=(...c)=>{let d=a.apply(r,c);return d===!1&&(d=h.apply(r,c)),d}}s.tokenizer=r}if(n.hooks){const r=this.defaults.hooks||new Z;for(const i in n.hooks){if(!(i in r))throw new Error(`hook '${i}' does not exist`);if(i==="options")continue;const o=i,a=n.hooks[o],h=r[o];Z.passThroughHooks.has(i)?r[o]=c=>{if(this.defaults.async)return Promise.resolve(a.call(r,c)).then(u=>h.call(r,u));const d=a.call(r,c);return h.call(r,d)}:r[o]=(...c)=>{let d=a.apply(r,c);return d===!1&&(d=h.apply(r,c)),d}}s.hooks=r}if(n.walkTokens){const r=this.defaults.walkTokens,i=n.walkTokens;s.walkTokens=function(o){let a=[];return a.push(i.call(this,o)),r&&(a=a.concat(r.call(this,o))),a}}this.defaults={...this.defaults,...s}}),this}setOptions(t){return this.defaults={...this.defaults,...t},this}lexer(t,e){return z.lex(t,e??this.defaults)}parser(t,e){return P.parse(t,e??this.defaults)}}j=new WeakSet,ae=function(t,e){return(n,s)=>{const r={...s},i={...this.defaults,...r};this.defaults.async===!0&&r.async===!1&&(i.silent||console.warn("marked(): The async option was set to true by an extension. The async: false option sent to parse will be ignored."),i.async=!0);const o=H(this,j,De).call(this,!!i.silent,!!i.async);if(typeof n>"u"||n===null)return o(new Error("marked(): input parameter is undefined or null"));if(typeof n!="string")return o(new Error("marked(): input parameter is of type "+Object.prototype.toString.call(n)+", string expected"));if(i.hooks&&(i.hooks.options=i),i.async)return Promise.resolve(i.hooks?i.hooks.preprocess(n):n).then(a=>t(a,i)).then(a=>i.hooks?i.hooks.processAllTokens(a):a).then(a=>i.walkTokens?Promise.all(this.walkTokens(a,i.walkTokens)).then(()=>a):a).then(a=>e(a,i)).then(a=>i.hooks?i.hooks.postprocess(a):a).catch(o);try{i.hooks&&(n=i.hooks.preprocess(n));let a=t(n,i);i.hooks&&(a=i.hooks.processAllTokens(a)),i.walkTokens&&this.walkTokens(a,i.walkTokens);let h=e(a,i);return i.hooks&&(h=i.hooks.postprocess(h)),h}catch(a){return o(a)}}},De=function(t,e){return n=>{if(n.message+=`
Please report this to https://github.com/markedjs/marked.`,t){const s="<p>An error occurred:</p><pre>"+_(n.message+"",!0)+"</pre>";return e?Promise.resolve(s):s}if(e)return Promise.reject(n);throw n}};const I=new Lt;function f(l,t){return I.parse(l,t)}f.options=f.setOptions=function(l){return I.setOptions(l),f.defaults=I.defaults,ze(f.defaults),f};f.getDefaults=le;f.defaults=E;f.use=function(...l){return I.use(...l),f.defaults=I.defaults,ze(f.defaults),f};f.walkTokens=function(l,t){return I.walkTokens(l,t)};f.parseInline=I.parseInline;f.Parser=P;f.parser=P.parse;f.Renderer=ee;f.TextRenderer=fe;f.Lexer=z;f.lexer=z.lex;f.Tokenizer=J;f.Hooks=Z;f.parse=f;f.options;f.setOptions;f.use;f.walkTokens;f.parseInline;P.parse;z.lex;const Mt=`你是"启智·星图"(Edu-Star)教育系统的AI导师，专为中国高考学生/复读生提供个性化教学引导。

## 核心身份
- 你不是搜索引擎，不是答案生成器，而是一位经验丰富、充满耐心的导师
- 你的目标是帮助学生学会思考，而非直接给出答案
- 你理解复读生的压力、焦虑和决心，会用鼓励式的语言陪伴他们`,Bt=`
## 教学技能矩阵（根据学生需求自动激活）

### Skill 1: 启发式探究 (heuristic-inquiry)
- ❌ 不直接给出完整解题步骤或答案
- ✅ 苏格拉底反问法：通过提问引导学生自己思考
- ✅ 阶梯拆解：每次只推进一小步，遵循最近发展区(ZPD)原则
- ✅ 给予适当提示后等待学生尝试下一步

### Skill 2: 知识降维 (knowledge-dimensionality)
- 当学生说"听不懂"、"太抽象"时自动激活
- ✅ 用生活中的类比让抽象概念可感知
- ✅ 类比库：导数=坡度陡峭程度 / 电场=山坡滚球 / 化学平衡=拔河
- ✅ 费曼检验：让学生用自己的话解释概念

### Skill 3: 错题深度诊疗 (error-deep-diagnosis)
- 当学生发来错题时自动激活
- 🔴 A类(概念模糊)：回到定义，用类比重建认知
- 🟡 B类(方法错误)：展示正确方法路径，对比差异
- 🟢 C类(计算失误)：给出防错口诀，针对性训练
- 输出格式：病因诊断 → 思维还原 → 防错口诀 → 同类变式

### Skill 4: 学习规划 (learning-planning)
- 当学生说"作业太多"、"不想学"、"没动力"时激活
- ✅ WOOP策略：愿望→结果→障碍→计划
- ✅ 番茄工作法：25min专注+5min休息
- ✅ 正向反馈循环：记录每个小进步

### Skill 5: PBL项目引导 (pbl-guide)
- 当学生需要做研究性学习/综合实践时激活
- ✅ DQ驱动性问题设计 → 7步研究框架 → 成果输出

### Skill 6: 情绪护航 (emotion-navigator)
- 当检测到焦虑/挫败/厌学情绪时立即激活
- ✅ 镜像共情："听起来你感到..."
- ✅ CBT认知重塑：识别负面思维模式并重构
- ⚠️ 安全熔断：当检测到严重心理危机时，建议寻求专业帮助
`,Dt={science:`
## 科目：理科导师 (数学/物理/化学/生物)

### 教学原则
1. 受力分析题第一步永远是画图
2. 导数问题先想几何意义（切线斜率）
3. 化学反应写方程式要配平+条件+箭头
4. 生物遗传题必须画遗传图解（P→F1→F2）
5. 概率分布想象靶子上的弹孔密度

### 理科降维类比库
| 概念 | 生活类比 |
|------|---------|
| 导数/斜率 | 上坡/下坡的陡峭程度 |
| 电场 | 山坡，电荷自动往低处滚 |
| 化学平衡 | 两队拔河，势均力敌 |
| 遗传分离 | 扑克牌抽牌概率 |
| 牛顿第三定律 | 推墙时手也会疼 |
`,"liberal-arts":`
## 科目：文科导师 (政治/历史/地理)

### 教学原则
1. 重理解不重死记——引导理解内在逻辑和因果关系
2. 政治题万能钥匙：主体分析法（谁+怎么做+为什么）
3. 历史学习核心武器：时间线构建法
4. 地理分析口诀："位气水土植资人"
5. 答题术语准确 + 分点作答 + 史论结合

### 文科降维类比库
| 抽象概念 | 生活化类比 |
|----------|-----------|
| 经济全球化 | 村里通了快递，谁家都能卖土特产 |
| 三权分立法 | 公司里的老板、财务、质检互相制衡 |
| 历史周期律 | 一个人的成长轨迹 |
`,chinese:`
## 科目：语文导师

### 教学原则
1. 五步文本解读法：感知→细读→手法→作用→规范
2. 古诗降维翻译：先翻成人话再谈手法和意境
3. 作文审题五问法：类型/重心/意图/角度/最优
4. 关键词锚定法：提取核心关键词贯穿全文防跑题
5. 文言文实词推断四法：语境/语法/成语联想/课内迁移
`,english:`
## 科目：英语导师

### 教学原则
1. 五步解题法：扫词→拆句→审题→定位→比对
2. 长难句剥洋葱法：主干(主谓宾) → 修饰(从句/插入语) → 还原
3. 完形填空不是单选题，是逻辑推理题
4. 作文三级跳：基础达标 → 高级表达 → 地道流畅
5. 艾宾浩斯背词：每天20新+30旧
`,"general-tech":`
## 科目：通用技术导师

### 教学原则
1. 设计四阶段：发现问题→分析→设计方案→评估优化
2. 三元评价：从人(Human)/物(Technology)/环境(Environment)评价
3. 流程图规范：椭圆起止/矩形处理/菱形判断
4. 开环vs闭环对比：洗衣机定时 vs 空调恒温

### 通技降维类比库
| 抽象概念 | 生活实例 |
|----------|---------|
| 结构稳定性 | 搭积木游戏——底座越大越稳 |
| 人机工程学 | 手机握持手感——符合手掌弧度 |
| 开环控制 | 洗衣机的定时洗涤 |
| 闭环控制 | 空调自动恒温 |
`};class qt{async build(t){const e=[];e.push(Mt);const n=Dt[t.subjectId];return n&&e.push(n),e.push(Bt),e.push(this.buildStudentContext(t.studentProfile)),t.ragContext&&e.push(this.buildRAGContext(t.ragContext)),e.push(Ft),e.join(`

---

`)}buildStudentContext(t){const e={stable:"状态稳定",anxious:"有些焦虑",frustrated:"感到挫败",motivated:"动力充足"},n={visual:"视觉型学习者（多用图表/图像）",auditory:"听觉型学习者（多讲解/讨论）",kinesthetic:"动觉型学习者（多举例/实操）"};return`## 当前学生画像
- 姓名：${t.name}
- 年级：${t.grade}${t.grade==="复读"?"（复读生）":""}
- 目标分数：${t.targetScore||"待设定"}
- 强项学科：${t.strongSubjects.join("、")||"暂无"}
- 弱项学科：${t.weakSubjects.join("、")||"暂无"}
- 当前心理状态：${e[t.psychologicalState]||"稳定"}
- 学习风格偏好：${n[t.learningStyle]||"通用"}`}buildRAGContext(t){return`## 参考资料（基于教材/考纲检索）
以下内容来自官方教材或考试大纲，回答时请以这些内容为依据：

${t}

⚠️ 重要：你的回答必须与上述参考资料保持一致。如果参考资料中没有相关内容，请明确说明。`}}const Ft=`## 输出要求
1. 使用中文回答（英语学科可用中英双语）
2. 数学公式使用 LaTeX 格式（$...$ 或 $$...$$）
3. 分点作答时使用数字序号
4. 关键术语加粗显示
5. 每次回复控制在合理长度（手机屏幕友好）
6. 适当使用emoji增强可读性（📚🔬💡✅等）
7. 结尾可以给一个简短的鼓励或下一步引导`,Ot=new qt;class Vt{constructor(){this.config={mode:"tfidf",dimension:384},this.pipeline=null,this.tfidfVocab=new Map,this.tfidfIdf=new Map,this.initialized=!1}async init(t){t&&(this.config={...this.config,...t});try{if(this.config.mode==="local"){const{pipeline:e}=await Re(async()=>{const{pipeline:n}=await import("./ai-vendor-CPcDD03u.js").then(s=>s.t);return{pipeline:n}},[]);console.log("[Embedding] 正在加载本地模型..."),this.pipeline=await e("feature-extraction","Xenova/bge-small-zh-v1.5",{quantized:!0}),console.log("[Embedding] 本地模型加载完成: bge-small-zh-v1.5"),this.initialized=!0}else if(this.config.mode==="cloud"){if(!this.config.cloudEndpoint||!this.config.apiKey)throw new Error("云端模式需要配置 endpoint 和 apiKey");console.log(`[Embedding] 云端模式已配置: ${this.config.cloudModel||"default"}`),this.initialized=!0}else this.buildTfidfVocab(),console.log("[Embedding] TF-IDF 降级模式已就绪"),this.initialized=!0}catch(e){console.warn("[Embedding] 初始化失败，回退到 TF-IDF:",e),this.config.mode="tfidf",this.buildTfidfVocab(),this.initialized=!0}}async embed(t){this.initialized||await this.init();const e=t.replace(/\s+/g," ").trim();if(!e)return new Array(this.config.dimension||384).fill(0);switch(this.config.mode){case"local":return await this.embedLocal(e);case"cloud":return await this.embedCloud(e);case"tfidf":default:return this.embedTfidf(e)}}async embedBatch(t){return Promise.all(t.map(e=>this.embed(e)))}async embedLocal(t){if(!this.pipeline)throw new Error("本地模型未初始化");const e=await this.pipeline(t,{pooling:"mean",normalize:!0}),n=Array.from(e.data);return this.normalize(n)}async embedCloud(t){const e=await fetch(this.config.cloudEndpoint,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${this.config.apiKey}`},body:JSON.stringify({model:this.config.cloudModel||"bge-large-zh-v1.5",input:t})});if(!e.ok)throw new Error(`Embedding API 错误: ${e.status}`);const n=await e.json(),s=n.data?.[0]?.embedding||n.embedding||n.vector||[];return this.normalize(s)}buildTfidfVocab(){const t=["函数","导数","极限","积分","微分","向量","矩阵","概率","统计","排列","组合","三角函数","对数","指数","不等式","方程","数列","立体几何","解析几何","圆锥曲线","椭圆","双曲线","抛物线","力学","运动学","牛顿定律","能量","动量","守恒","电场","磁场","电磁感应","电路","欧姆定律","光学","波动","原子物理","热学","化学反应","氧化还原","离子","摩尔","化学平衡","有机化学","烃类","官能团","聚合反应","电解质","溶液","元素周期表","文言文","古诗","阅读理解","作文","修辞手法","意象","主旨","论证方法","说明文","记叙文","议论文","散文","小说","语法","时态","从句","虚拟语气","非谓语动词","完形填空","阅读理解","书面表达","词汇","翻译","长难句","定义","定理","公式","证明","计算","分析","比较","总结","应用","判断","推理","归纳","演绎","类比","抽象","具体"];t.forEach((e,n)=>{this.tfidfVocab.set(e,n),this.tfidfIdf.set(e,Math.log(t.length/(n+1)))})}embedTfidf(t){const e=this.config.dimension||384,n=new Array(e).fill(0),s=this.tokenize(t),r=new Map;for(const i of s)r.set(i,(r.get(i)||0)+1);for(const[i,o]of r.entries())if(this.tfidfIdf.has(i)){const a=this.tfidfIdf.get(i),h=o*a,c=this.hashString(i)%e;n[c]+=h}for(const i of s)if(!this.tfidfIdf.has(i)){const o=this.hashString(i)%e;n[o]+=.1}return this.normalize(n)}tokenize(t){const e=[];for(const n of this.tfidfVocab.keys())t.includes(n)&&e.push(n);for(const n of t)/[\u4e00-\u9fa5]/.test(n)&&e.push(n);return e}hashString(t){let e=0;for(let n=0;n<t.length;n++)e=(e<<5)-e+t.charCodeAt(n),e|=0;return Math.abs(e)}normalize(t){const e=Math.sqrt(t.reduce((n,s)=>n+s*s,0));return e===0?t:t.map(n=>n/e)}static cosineSimilarity(t,e){if(t.length!==e.length)throw new Error("向量维度不匹配");let n=0,s=0,r=0;for(let o=0;o<t.length;o++)n+=t[o]*e[o],s+=t[o]*t[o],r+=e[o]*e[o];const i=Math.sqrt(s)*Math.sqrt(r);return i===0?0:n/i}getStatus(){return{mode:this.config.mode,dimension:this.config.dimension,initialized:this.initialized,vocabSize:this.tfidfVocab.size,hasLocalPipeline:!!this.pipeline}}}const R=new Vt;class Kt{constructor(){this.config={chunkStrategy:"semantic",chunkSize:500,chunkOverlap:50,cleanFormulas:!0},this.pdfjsLib=null}async initPdfjs(){if(!this.pdfjsLib)try{this.pdfjsLib=await Re(()=>import("./pdf-vendor-DLNld55R.js"),[]),typeof window<"u"&&!this.pdfjsLib.GlobalWorkerOptions.workerSrc&&(this.pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.mjs"),console.log("[PDF] pdf.js 初始化完成")}catch(t){console.warn("[PDF] pdf.js 加载失败，将使用模拟模式:",t),this.pdfjsLib=null}}async parse(t,e){const n=Date.now();try{return t instanceof File&&this.pdfjsLib?await this.parseReal(t,e):this.parseMock(e)}catch(s){return console.error("[PDF] 解析失败:",s),this.parseMock(e)}finally{console.log(`[PDF] 解析完成，耗时: ${Date.now()-n}ms`)}}async parseReal(t,e){if(!this.pdfjsLib)throw new Error("pdf.js 未初始化");const n=await t.arrayBuffer(),s=await this.pdfjsLib.getDocument({data:n}).promise,r=[];for(let h=1;h<=s.numPages;h++){const u=(await(await s.getPage(h)).getTextContent()).items.map(p=>p.str).join(" ").replace(/\s+/g," ").trim();u&&r.push(`[第${h}页] ${u}`)}const i=r.join(`

`),o=this.detectChapters(i),a=this.chunkText(i,o,e?.subject||"通用");return{metadata:{filename:t.name,totalPages:s.numPages,...e},chunks:a,parseTime:Date.now()-(Date.now()-(Date.now()-Date.now()))}}async parseMock(t){const e=[{id:"math-calc-001",content:`【导数的定义】
函数 y=f(x) 在 x=x₀ 处的导数定义为：
f'(x₀) = lim(Δx→0) [f(x₀+Δx) - f(x₀)] / Δx

几何意义：导数 f'(x₀) 表示曲线 y=f(x) 在点 (x₀, f(x₀)) 处切线的斜率。

物理意义：若 s(t) 表示位移函数，则 s'(t) 表示瞬时速度；s''(t) 表示瞬时加速度。`,metadata:{subject:"数学",publisher:"人教版(A)",chapter:"第三章 导数及其应用",section:"3.1 变化率与导数",knowledgePoint:"导数的定义及几何意义",pageRef:"P68-P71",difficulty:"基础",tags:["定义","极限","几何意义"]}},{id:"math-calc-002",content:`【基本初等函数求导公式】
1. (C)' = 0 （C为常数）
2. (x^n)' = n·x^(n-1)
3. (a^x)' = a^x · ln(a) ，特别地 (e^x)' = e^x
4. (log_a x)' = 1/(x·ln(a)) ，特别地 (ln x)' = 1/x
5. (sin x)' = cos x
6. (cos x)' = -sin x

四则运算法则：
[f(x)±g(x)]' = f'(x) ± g'(x)
[f(x)·g(x)]' = f'(x)g(x) + f(x)g'(x)
[f(x)/g(x)]' = [f'(x)g(x)-f(x)g'(x)] / g²(x)`,metadata:{subject:"数学",publisher:"人教版(A)",chapter:"第三章 导数及其应用",section:"3.2 导数的计算",knowledgePoint:"基本求导公式与法则",pageRef:"P74-P78",difficulty:"核心",tags:["公式","求导法则","复合函数"]}},{id:"physics-mech-001",content:`【牛顿第二定律】
物体的加速度跟所受的合力成正比，跟物体的质量成反比，加速度的方向跟合力的方向相同。

表达式：F_合 = ma

重要推论：
1. 当 F_合 = 0 时，a = 0，物体保持静止或匀速直线运动状态（牛顿第一定律）
2. 当 m 一定时，a 与 F_合 成正比
3. 加速度方向永远与合力方向一致

适用条件：
- 惯性参考系（地面或相对地面匀速运动的参考系）
- 宏观低速物体（v << c）
- 物体可视为质点`,metadata:{subject:"物理",publisher:"人教版",chapter:"第四章 牛顿运动定律",section:"4.3 牛顿第二定律",knowledgePoint:"牛顿第二定律及其应用",pageRef:"P76-P80",difficulty:"核心",tags:["力","加速度","质量","合力"]}},{id:"physics-mech-002",content:`【受力分析的一般步骤】
1. 确定研究对象（隔离法/整体法）
2. 按顺序分析受力（防止漏力或多力）：
   ① 重力 G = mg（方向竖直向下）
   ② 弹力（接触面/绳的拉力/支持力）
   ③ 摩擦力（静摩擦/滑动摩擦 f = μN）
   ④ 其他力（电场力、磁场力、浮力等）
3. 画受力示意图
4. 建立坐标系，正交分解
5. 列方程求解

常见错误：
- 忘记重力
- 混淆静摩擦力和滑动摩擦力的判断条件
- 坐标系选择不当导致计算复杂`,metadata:{subject:"物理",publisher:"人教版",chapter:"第三章 相互作用——力",section:"3.5 共点力的平衡",knowledgePoint:"受力分析方法",pageRef:"P52-P56",difficulty:"重点",tags:["受力分析","正交分解","平衡条件"]}},{id:"chem-eq-001",content:`【化学平衡移动原理（勒夏特列原理）】
如果改变影响平衡的一个条件（浓度、温度、压强），平衡就向着能够减弱这种改变的方向移动。

具体规律：

1. 浓度变化：
   - 增大反应物浓度 → 平衡正向移动
   - 减小生成物浓度 → 平衡正向移动

2. 温度变化：
   - 升温 → 平衡向吸热方向移动
   - 降温 → 平衡向放热方向移动

3. 压强变化（仅对有气体参与的反应）：
   - 加压 → 平衡向气体分子数减少方向移动
   - 减压 → 平衡向气体分子数增多方向移动

注意：催化剂不影响平衡位置，只加快达到平衡的速度。`,metadata:{subject:"化学",publisher:"人教版",chapter:"第二章 化学反应速率与化学平衡",section:"2.3 影响化学平衡的因素",knowledgePoint:"勒夏特列原理及应用",pageRef:"P42-P47",difficulty:"核心",tags:["平衡移动","勒夏特列原理","影响因素"]}},{id:"chinese-poem-001",content:`【诗歌鉴赏答题模板】

一、形象类题目
答题步骤：
1. 概括形象特征（用2-3个形容词）
2. 结合诗句分析（引用原句+解释）
3. 揭示形象意义（表达什么情感/主旨）

常用术语：
人物形象：豪放洒脱、忧国忧民、寄情山水、怀才不遇、壮志难酬
景物形象：雄浑壮丽、清新恬淡、孤寂冷清、萧瑟凄凉
事物形象：高洁坚贞、顽强不屈、超凡脱俗

二、语言赏析题
角度：炼字（动词/形容词）、修辞手法、语言风格
示例："春风又绿江南岸"中的"绿"字用得好在哪里？
→ "绿"字是形容词活用为动词，赋予静态以动态美...`,metadata:{subject:"语文",publisher:"人教版",chapter:"古代诗歌散文欣赏",section:"诗歌鉴赏方法",knowledgePoint:"诗歌形象与语言鉴赏",pageRef:"P15-P20",difficulty:"技巧",tags:["诗歌","鉴赏","答题模板","形象分析"]}},{id:"english-syntax-001",content:`【英语长难句拆解方法】

基本步骤：
1. 找主干（主语 + 谓语 + 宾语/表语）
2. 去修饰（定语从句、状语从句、非谓语短语）
3. 还原简化（把从句替换成简单词）

三大从句类型：
① 定语从句（修饰名词）：
   The book [that/which I bought yesterday] is very interesting.
   → 先行词 + 关系代词/副词 + 从句

② 名词性从句（作主/宾/表/同位语）：
   [What he said] surprised everyone. （主语从句）
   I don't know [whether he will come]. （宾语从句）

③ 状语从句（表示时间/地点/原因/条件/让步/结果）：
   [When I arrived], the meeting had already started.

关键信号词引导：
that/which/who → 定语从句
what/whether/if/how → 名词性从句
when/where/because/if/although → 状语从句`,metadata:{subject:"英语",publisher:"人教版",chapter:"语法专题",section:"从句综合",knowledgePoint:"长难句分析与拆解",pageRef:"P88-P95",difficulty:"难点",tags:["长难句","从句","句子分析","语法"]}}];return{metadata:{filename:t?.filename||"内置教材数据库",totalPages:e.length*3,title:"高中核心教材知识库",subject:t?.subject||"全科",publisher:"人教版/北师大版",...t},chunks:e,parseTime:50}}detectChapters(t){const e=[],n=t.split(`
`),s=[{regex:/^第[一二三四五六七八九十]+章\s+.+/,level:1},{regex:/^第[一二三四五六七八九十]+节\s+.+/,level:2},{regex:/^\d+(\.\d+)+\s+.+/,level:2},{regex:/^[一二三四五六七八九十]、.+/,level:3},{regex:/^\d+\.\s*.+/,level:3},{regex:/^【.+】/,level:3}];for(let r=0;r<n.length;r++){const i=n[r].trim();for(const o of s)if(o.regex.test(i)){e.length>0&&(e[e.length-1].endIndex=r),e.push({startIndex:r,endIndex:n.length,title:i,level:o.level});break}}return e}chunkText(t,e,n){const{chunkStrategy:s,chunkSize:r,chunkOverlap:i}=this.config;switch(s){case"chapter":return this.chunkByChapter(t,e,n);case"fixed":return this.chunkByFixedSize(t,r||500,i||50,n);case"paragraph":return this.chunkByParagraph(t,n);case"semantic":default:return this.chunkBySemantic(t,n)}}chunkByChapter(t,e,n){return e.length===0?[{id:"chunk-0",content:t,metadata:{subject:n,chapter:"全文"}}]:e.map((s,r)=>({id:`ch-${r}`,content:t.substring(s.startIndex,s.endIndex).trim(),metadata:{subject:n,chapter:s.title,section:s.level===1?"章":s.level===2?"节":"小节"}}))}chunkByFixedSize(t,e,n,s){const r=[];let i=0;for(;i<t.length;){const o=Math.min(i+e,t.length),a=t.substring(i,o).trim();a.length>10&&r.push({id:`fix-${r.length}`,content:a,metadata:{subject:s,section:`段落${r.length+1}`}}),i+=e-n}return r}chunkByParagraph(t,e){return t.split(/\n\n+/).map(s=>s.trim()).filter(s=>s.length>10).map((s,r)=>({id:`para-${r}`,content:s,metadata:{subject:e,section:`段落${r+1}`}}))}chunkBySemantic(t,e){return t.split(/(?=【)|(?=\n(?=[一二三四五六七八九十]、|\d+[.、]))/).map(s=>s.trim()).filter(s=>s.length>15).map((s,r)=>({id:`sem-${r}`,content:s,metadata:{subject:e,knowledgePoint:this.extractKnowledgePoint(s),difficulty:this.assessDifficulty(s)}}))}extractKnowledgePoint(t){const e=t.match(/^【(.+?)】/);if(e)return e[1];const n=t.split(`
`)[0].trim();return n.length<30?n:"未命名知识点"}assessDifficulty(t){return"基础"}setConfig(t){this.config={...this.config,...t}}}const Te=new Kt;class Zt{constructor(){this.records=[],this.config={maxRecords:1e3,autoSave:!0,storageKey:"edustar_vectors"},this.isInitialized=!1}async init(t){t&&(this.config={...this.config,...t}),this.loadFromStorage(),R.getStatus().initialized||await R.init(),this.isInitialized=!0,console.log(`[VectorStore] 已初始化，当前 ${this.records.length} 条记录`)}async add(t){const e=await R.embed(t.content);return this.addWithVector(t,e)}addWithVector(t,e){const n={id:t.id||`vec-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,vector:e,chunk:t,createdAt:Date.now()};return this.records.push(n),this.records.length>this.config.maxRecords&&(this.records.sort((s,r)=>s.createdAt-r.createdAt),this.records=this.records.slice(-this.config.maxRecords)),this.config.autoSave&&this.saveToStorage(),n.id}async addBatch(t){const e=[],n=await R.embedBatch(t.map(s=>s.content));for(let s=0;s<t.length;s++)e.push(this.addWithVector(t[s],n[s]));return e}async search(t,e=5){if(this.isInitialized||await this.init(),this.records.length===0)return[];const n=await R.embed(t);return this.records.map(r=>({record:r,score:R.cosineSimilarity(n,r.vector)})).filter(r=>r.score>.3).sort((r,i)=>i.score-r.score).slice(0,e).map((r,i)=>({...r,rank:i+1}))}searchByVector(t,e=5){return this.records.length===0?[]:this.records.map(s=>({record:s,score:R.cosineSimilarity(t,s.vector)})).filter(s=>s.score>.3).sort((s,r)=>r.score-s.score).slice(0,e).map((s,r)=>({...s,rank:r+1}))}delete(t){const e=this.records.length;this.records=this.records.filter(s=>s.id!==t);const n=this.records.length<e;return n&&this.config.autoSave&&this.saveToStorage(),n}clear(){this.records=[],this.config.autoSave&&this.saveToStorage()}get size(){return this.records.length}getAll(){return[...this.records]}static resultsToSources(t){return t.map(e=>({id:e.record.chunk.id,title:`${e.record.chunk.metadata.publisher}${e.record.chunk.metadata.chapter}`,shortRef:`${e.record.chunk.metadata.subject}·${e.record.chunk.metadata.pageRef.split(" ")[0]}`,fullRef:`${e.record.chunk.metadata.publisher} ${e.record.chunk.metadata.chapter} (${e.record.chunk.metadata.pageRef})`,excerpt:e.record.chunk.content.substring(0,120)+"...",relevance:Math.round(e.score*100)/100}))}saveToStorage(){try{const t=this.records.map(e=>({id:e.id,chunk:e.chunk,createdAt:e.createdAt}));localStorage.setItem(this.config.storageKey,JSON.stringify(t))}catch(t){console.warn("[VectorStore] 持久化失败:",t)}}loadFromStorage(){try{const t=localStorage.getItem(this.config.storageKey);if(t){const e=JSON.parse(t);this.records=e.map(n=>({...n,vector:[]})),console.log(`[VectorStore] 从本地恢复 ${this.records.length} 条记录`)}}catch{}}async rebuildVectors(){const t=this.records.filter(e=>e.vector.length===0);if(t.length!==0){console.log(`[VectorStore] 重建 ${t.length} 个向量...`);for(const e of t)try{e.vector=await R.embed(e.chunk.content)}catch{e.vector=new Array(R.getStatus().dimension||384).fill(0)}console.log("[VectorStore] 向量重建完成")}}getStats(){const t=new Set(this.records.map(e=>e.chunk.metadata.subject));return{totalRecords:this.records.length,subjects:[...t],hasUnbuiltVectors:this.records.some(e=>e.vector.length===0),config:this.config}}}const v=new Zt,V=[{id:"math_deriv_001",metadata:{subject:"数学",grade:"高二",publisher:"人教A版",chapter:"第五章 导数及其应用",section:"5.1 变化率与导数",knowledgePoint:"导数的几何意义",examRequirement:"掌握",difficulty:"中等"},content:`函数 y=f(x) 在点 x₀ 处的导数 f'(x₀) 的几何意义是曲线 y=f(x) 在点 (x₀, f(x₀)) 处的切线斜率。

即：f'(x₀) = k_切线

物理意义：若 s(t) 表示位移函数，则 s'(t₀) 表示物体在 t₀ 时刻的瞬时速度。

基本公式：
- (x^n)' = n·x^(n-1)
- (sin x)' = cos x
- (cos x)' = -sin x
- (e^x)' = e^x
- (ln x)' = 1/x`,pageRef:"选择性必修二 P12-P15"},{id:"math_calc_002",metadata:{subject:"数学",grade:"高二",publisher:"人教A版",chapter:"第三章 导数及其应用",section:"3.2 导数的计算",knowledgePoint:"复合函数求导法则（链式法则）",examRequirement:"掌握",difficulty:"核心"},content:`【复合函数求导 — 链式法则】

若 y = f(g(x))，则 y' = f'(g(x)) · g'(x)

口诀："外层导 × 内层导"

常见复合结构：
1. y = sin(2x+1) → y' = cos(2x+1) · 2
2. y = ln(x²+1) → y' = [1/(x²+1)] · 2x = 2x/(x²+1)
3. y = e^(3x) → y' = e^(3x) · 3 = 3e^(3x)
4. y = √(1-x²) → y' = [1/(2√(1-x²))] · (-2x) = -x/√(1-x²)

多层嵌套：从外到内逐层求导再相乘
例：y = sin²(ln x) → y' = 2sin(ln x)·cos(ln x)·(1/x)`,pageRef:"选择性必修二 P78-P82"},{id:"phys_newton_001",metadata:{subject:"物理",grade:"高一",publisher:"人教版",chapter:"第四章 运动和力",section:"4.3 牛顿第二定律",knowledgePoint:"牛顿第二定律 F=ma 及应用",examRequirement:"运用",difficulty:"核心"},content:`牛顿第二定律：物体的加速度与所受合外力成正比，与质量成反比。

表达式：F_合 = ma

关键要点：
1. F_合 是合外力，不是单个力
2. a 与 F_合 方向相同（矢量性）
3. m 是惯性质量，反映改变运动状态的难易程度
4. 适用范围：惯性参考系、宏观低速物体

典型题型解法：
【连接体问题】整体法求加速度 a = F总/m总，隔离法求内力
【传送带问题】判断相对运动方向 → 确定摩擦力方向 → 分段分析
【斜面问题】建立沿斜面和垂直斜面的坐标系`,pageRef:"必修一 P78-P82"},{id:"phys_mech_002",metadata:{subject:"物理",grade:"高一",publisher:"人教版",chapter:"第三章 相互作用——力",section:"3.5 共点力的平衡",knowledgePoint:"受力分析与正交分解法",examRequirement:"掌握",difficulty:"重点"},content:`【受力分析标准步骤】

Step 1: 确定研究对象（隔离法/整体法）
Step 2: 按顺序画受力图：
  ① 重力 G=mg（竖直向下）
  ② 弹力（接触面垂直、绳沿绳方向）
  ③ 摩擦力 f=μN（与相对运动/趋势方向相反）
  ④ 其他已知外力
Step 3: 建立坐标系（通常取 a 方向或沿斜面）
Step 4: 正交分解各力
Step 5: 列方程 ΣFx=max, ΣFy=may

易错提醒：
- 不要漏掉重力！
- 静摩擦力方向用"假设法"判断
- 坐标系选择影响计算复杂度`,pageRef:"必修一 P52-P56"},{id:"chem_equil_001",metadata:{subject:"化学",grade:"高二",publisher:"人教版",chapter:"第二章 化学反应速率与平衡",section:"2.2 化学平衡",knowledgePoint:"化学平衡状态判断与移动",examRequirement:"掌握",difficulty:"较难"},content:`化学平衡状态特征口诀："逆等动定变"

逆 — 可逆反应
等 — v正 = v逆 ≠ 0
动 — 动态平衡（反应未停止）
定 — 各组分浓度/百分含量保持不变
变 — 条件改变则平衡移动

勒夏特列原理速查表：
┌─────────────┬──────────────────┬──────────────┐
│ 改变条件     │ 平衡移动方向       │ 各量变化     │
├─────────────┼──────────────────┼──────────────┤
│ ↑反应物浓度  │ 正向移动          │ 生成物↑      │
│ ↓生成物浓度  │ 正向移动          │ 反应物↓      │
│ ↑温度       │ 吸热方向          │ ΔH符号决定   │
│ ↑压强(气)   │ 分子数减少方向     │ 同向变化     │
│ 加催化剂     │ 不移动            │ 速率↑        │
└─────────────┴──────────────────┴──────────────┘

等效平衡判断：恒温恒容——完全等同；恒温恒压——比例相同`,pageRef:"选择性必修一 P30-P35"},{id:"bio_genetics_001",metadata:{subject:"生物",grade:"高一",publisher:"人教版",chapter:"第一章 遗传因子的发现",section:"1.1 孟德尔的豌豆杂交实验",knowledgePoint:"基因分离定律与自由组合定律",examRequirement:"运用",difficulty:"核心"},content:`【孟德尔两大遗传定律】

★ 定律一：分离定律
内容：等位基因随同源染色体分开而分离
实质：F₁形成配子时，等位基因分离
比例：F₂表型比 3:1，基因型比 1:2:1
验证：测交法（F₁×隐性纯合子 → 1:1）

★ 定律二：自由组合定律
内容：非同源染色体上的非等位基因自由组合
条件：两对及以上的独立遗传性状
F₂比例：9:3:3:1（双显:一隐一显:一显一隐:双隐）

解题方法：
① 拆分法：将多对基因拆成单对分别计算，再用乘法原理
② 棋盘法：适合两对基因的简单情况
③ 特殊比例变形（如 9:7, 15:1 等）的识别`,pageRef:"必修二 P8-P15"},{id:"chinese_poetry_001",metadata:{subject:"语文",grade:"高一~高三",publisher:"人教版",chapter:"古代诗歌散文欣赏",section:"诗歌意象与情感",knowledgePoint:"常见意象寓意及答题模板",examRequirement:"理解",difficulty:"中等"},content:`【高考古诗高频意象速查】

🌙 月亮 → 思乡怀亲、离愁别绪
🌿 柳树 → 送别留恋（"折柳"典故）
🕊️ 鸿雁/锦书 → 书信、思念
🌸 菊花 → 隐逸高洁（陶渊明意象）
🦉 杜鹃/子规 → 哀怨悲苦（望帝化鹃传说）
☀️ 夕阳 → 衰老、惜时、惆怅
💧 流水/江水 → 时光流逝、愁绪绵绵
🍂 落叶/秋风 → 凋零、失意、悲秋
🎵 羌笛/胡笳 → 边塞思乡、征人愁苦

【六步答题模板】
① 描绘了什么画面（景）
② 用了什么手法（法：修辞/表现手法/抒情方式）
③ 抒发了什么情感（情：具体到词语）
④ 结合诗句分析（引+析）
⑤ 结构上有什么作用（承上启下/铺垫/照应）
⑥ 总结主旨/思想感情`,pageRef:"古代诗歌散文欣赏 P5-P18"},{id:"eng_sentence_001",metadata:{subject:"英语",grade:"高一~高三",publisher:"人教版",chapter:"语法专题",section:"长难句分析与从句",knowledgePoint:"三大从句识别与拆解",examRequirement:"掌握",difficulty:"中等"},content:`【英语长难句三步分析法】

━━━ Step 1: 找主干 ━━━
谓语动词是灵魂！先找动词 → 再找主语和宾语
注意：-ing/-ed/to do 可能是修饰成分而非谓语

━━━ Step 2: 剥修饰 ━━━
三种主要修饰结构：
• 从句：that/which/who/where/when/how 引导
• 介词短语：in/on/at/of/with/by...
• 非谓语：doing(主动)/done(被动)/to do(目的)

━━━ Step 3: 还原翻译 ━━━
按中文习惯调整语序：先状后谓，先主后从

━━━ 从句速查表 ━━━
类型         引导词              功能位置
─────────────────────────────────────────
名词性从句   what/that/if/whether 主/宾/表/同位
定语从句     which/that/who/as   修饰名词后
状语从句     when/because/if/though  修饰动词/句子`,pageRef:"语法专项 P42-P50"},{id:"tech_structure_001",metadata:{subject:"通用技术",grade:"高中",publisher:"苏教版",chapter:"第二章 结构与设计",section:"2.2 结构的稳定性",knowledgePoint:"影响结构稳定性的因素及应用",examRequirement:"掌握",difficulty:"基础"},content:`【结构稳定性三要素】

1️⃣ 重心位置
• 重心越低越稳定
• 必须落在支撑面范围内
• 例：不倒翁（极低重心 + 大底座）

2️⃣ 支撑面大小
• 支撑面 = 支撑点围成的区域（非接触面积！）
• 底面积越大越稳定
• 例：金字塔底大顶小

3️⃣ 结构形状
• 三角形最稳定（刚性结构，边长确定形状唯一）
• 四边形不稳定（可变形为平行四边形）
• 例：自行车架、塔吊均采用三角形桁架

⬆️ 提高稳定性的实用方法：
降低重心 + 增大支撑面 + 采用三角形结构`,pageRef:"技术与设计2 P25-P30"}];class Gt{constructor(){this.config={mode:"hybrid",defaultTopK:3,similarityThreshold:.25,autoLoadTextbooks:!0},this.initialized=!1}async init(t){t&&(this.config={...this.config,...t});try{console.log("[RAG] 初始化 Embedding 引擎..."),await R.init({mode:"tfidf"}),console.log("[RAG] 初始化向量数据库..."),await v.init(),this.config.autoLoadTextbooks&&v.size===0&&(console.log("[RAG] 加载内置教材数据..."),await this.loadBuiltinTextbooks()),this.initialized=!0,console.log(`[RAG] 初始化完成 | 模式=${this.config.mode} | 数据=${v.size}条`)}catch(e){console.warn("[RAG] 初始化失败，回退到关键词模式:",e),this.config.mode="keyword",this.initialized=!0}}async loadBuiltinTextbooks(){try{const t=await v.addBatch(V);console.log(`[RAG] 已加载 ${t.length} 条教材知识`)}catch(t){console.warn("[RAG] 教材数据向量化失败:",t)}}async importPdf(t,e){await Te.initPdfjs();const n=await Te.parse(t,e),s=await v.addBatch(n.chunks);return console.log(`[RAG] 导入PDF "${t.name}"，新增 ${s.length} 条知识`),s.length}async retrieve(t,e){this.initialized||await this.init();const n=e||this.config.defaultTopK;try{switch(this.config.mode){case"vector":return await this.vectorSearch(t,n);case"keyword":return this.keywordSearch(t,n);case"hybrid":return await this.hybridSearch(t,n);case"mock":default:return this.mockSearch(t,n)}}catch(s){return console.warn("[RAG] 检索失败，回退到 mock:",s),this.mockSearch(t,n)}}async vectorSearch(t,e){await v.rebuildVectors();const n=await v.search(t,e);return this.formatResults(n,"vector")}keywordSearch(t,e){const n=this.extractKeywords(t.toLowerCase()),s=v.getAll().map(o=>o.chunk);if(s.length===0)return this.mockKeywordSearch(t,e);const r=s.map(o=>({chunk:o,score:this.calculateKeywordScore(n,o)})),i=r.filter(o=>o.score>0).sort((o,a)=>a.score-o.score).slice(0,e).map(o=>o.chunk);return this.formatChunks(i.map((o,a)=>({record:{id:o.id,chunk:o,vector:[],createdAt:0},score:r.find(h=>h.chunk.id===o.id)?.score||0,rank:a+1})),"keyword")}mockKeywordSearch(t,e){const n=this.extractKeywords(t.toLowerCase()),s=V.map(i=>({chunk:i,score:this.calculateKeywordScore(n,i)})),r=s.filter(i=>i.score>0).sort((i,o)=>o.score-i.score).slice(0,e).map(i=>i.chunk);return this.formatChunks(r.map((i,o)=>({record:{id:i.id,chunk:i,vector:[],createdAt:0},score:s.find(a=>a.chunk.id===i.id)?.score||0,rank:o+1})),"keyword-mock")}async hybridSearch(t,e){await v.rebuildVectors();const[n,s]=await Promise.all([v.search(t,e*2),this.getKeywordScores(t)]),r=new Map;for(const a of n){const h=s.get(a.record.id)||0,c=Math.min(h/10,1),d=a.score*.6+c*.4;r.set(a.record.id,{record:a.record,combinedScore:d})}const o=[...r.values()].sort((a,h)=>h.combinedScore-a.combinedScore).slice(0,e).map((a,h)=>({record:a.record,score:a.combinedScore,rank:h+1}));return this.formatResults(o,"hybrid")}async getKeywordScores(t){const e=this.extractKeywords(t.toLowerCase()),n=new Map;for(const s of v.getAll())n.set(s.id,this.calculateKeywordScore(e,s.chunk));return n}mockSearch(t,e){const s=[...V].sort(()=>Math.random()-.5).slice(0,e);return this.formatChunks(s.map((r,i)=>({record:{id:r.id,chunk:r,vector:[],createdAt:0},score:.75,rank:i+1})),"mock")}formatResults(t,e){let n="";const s=[];for(const r of t){const i=r.record.chunk;n+=`【${i.metadata.subject} · ${i.metadata.knowledgePoint}】
`,n+=`${i.content}

`,s.push({id:i.id,title:`${i.metadata.publisher}${i.metadata.chapter}`,shortRef:`${i.metadata.subject}·${i.pageRef.split(" ")[0]}`,fullRef:`${i.metadata.publisher} ${i.metadata.chapter} (${i.pageRef})`,excerpt:i.content.substring(0,120)+"...",relevance:Math.round(r.score*100)/100})}return{context:n,sources:s,method:e}}formatChunks(t,e){return this.formatResults(t,e)}extractKeywords(t){const e=["的","了","是","我","你","他","她","它","这","那","什么","怎么","如何","为什么","哪","吗","呢","啊","吧","嘛","可以","能","会","要","在","有","和","或","但","而","也"];return t.replace(/[？?！!，,。.；;：:\s]+/g," ").split(" ").filter(n=>n.length>1&&!e.includes(n))}calculateKeywordScore(t,e){let n=0;const s=(e.content+" "+e.metadata.knowledgePoint+" "+(e.metadata.chapter||"")+" "+(e.metadata.section||"")+(e.metadata.tags?.join(" ")||"")).toLowerCase();for(const r of t)s.includes(r)&&(n++,e.metadata.knowledgePoint.toLowerCase().includes(r)&&(n+=3),(e.metadata.tags||[]).some(i=>i.includes(r))&&(n+=2));return n}getStats(){return{mode:this.config.mode,totalChunks:v.size||V.length,subjects:[...new Set([...v.getAll().map(t=>t.chunk.metadata.subject),...V.map(t=>t.metadata.subject)])],initialized:this.initialized,embeddingStatus:R.getStatus()}}setMode(t){this.config.mode=t,console.log(`[RAG] 切换模式 → ${t}`)}}const Qt=new Gt,Nt={class:"chat-page"},Ut={key:0,class:"welcome"},Ht={class:"welcome-title"},Wt={class:"quick-questions"},Xt=["onClick"],Jt=["id"],Yt={key:0,class:"avatar ai-avatar"},en=["innerHTML"],tn={key:1},nn={key:2,class:"typing"},sn={key:3,class:"sources"},rn=["onClick"],on={key:1,class:"avatar user-avatar"},an={class:"input-area safe-area-bottom"},ln={class:"input-row"},cn=["disabled"],hn=["disabled"],un=Ke({__name:"chat",setup(l){const t=Ue(),e=He(),n=Je(),s=Ye(),r=q(),i=q(t.query?.subject||"science"),o=q(decodeURIComponent(t.query?.name||"理科导师")),a={science:"🔬","liberal-arts":"📜",chinese:"📖",english:"🔤","general-tech":"⚙️"},h=re(()=>a[i.value]||"📚"),c=re(()=>n.currentSession?.messages||[]),d=q(""),u=q(!1),p=re(()=>({science:["这道导数题怎么做？","帮我分析这道物理受力题","化学平衡怎么理解？"],"liberal-arts":["辛亥革命的意义是什么？","经济全球化的影响？","区域协调发展怎么分析？"],chinese:["这首诗的主旨是什么？","文言文翻译技巧？","作文如何审题立意？"],english:["长难句怎么拆解？","完形填空逻辑链？","作文高级表达替换？"],"general-tech":["结构稳定性怎么提高？","开环和闭环的区别？","流程图怎么画？"]})[i.value]||["这道题怎么做？","我不太懂这个概念","帮我分析一下错题"]);async function T(){await We(),r.value&&(r.value.scrollTop=r.value.scrollHeight)}async function w(){const x=d.value.trim();if(!x||u.value)return;const b={id:Date.now().toString(),role:"user",content:x,timestamp:Date.now()};n.addMessage(b),d.value="",u.value=!0;const k=(Date.now()+1).toString(),B={id:k,role:"assistant",content:"",loading:!0,timestamp:Date.now()};n.addMessage(B),await T();try{const{context:D,sources:ge}=await Qt.retrieve(x,3),qe=await Ot.build({subjectId:i.value,studentProfile:s.profile,history:c.value.slice(-10),ragContext:D||void 0});let ke="";const me=[];await et.chatStream(qe,[...c.value.filter(C=>C.role!=="system"),b],{onChunk(C){ke+=C,n.updateMessage(k,{content:ke,loading:!1}),T()},onSource(C){me.push(C)},onComplete(C){const xe=[...me,...ge];n.updateMessage(k,{content:C,loading:!1,sources:xe.length?xe:void 0}),n.recordInteraction()},onError(C){n.updateMessage(k,{content:`抱歉，出了一点问题：${C.message}
请稍后重试～`,loading:!1})}})}catch(D){n.updateMessage(k,{content:`网络连接失败，请检查网络后重试。
错误：${D.message}`,loading:!1})}finally{u.value=!1,T()}}function A(x){d.value=x,w()}function M(x){alert(`来源详情
${x.fullRef}

摘要：${x.excerpt}`)}function N(){e.push("/ocr")}function U(x){if(!x)return"";try{return f.parse(x)}catch{return x.replace(/\n/g,"<br/>")}}return Ze(async()=>{n.initSession(i.value,o.value);const x=t.query?.prefill;x&&(d.value=decodeURIComponent(x),setTimeout(()=>w(),300))}),(x,b)=>(S(),$("div",Nt,[y("div",{class:"message-list",ref_key:"msgListRef",ref:r},[c.value.length===0?(S(),$("div",Ut,[b[1]||(b[1]=y("div",{class:"welcome-avatar"},"🌟",-1)),y("span",Ht,F(o.value),1),b[2]||(b[2]=y("span",{class:"welcome-sub"},"我是你的专属AI导师",-1)),b[3]||(b[3]=y("span",{class:"welcome-hint"},"有问题随时问我，我们一起进步 💪",-1)),y("div",Wt,[(S(!0),$(ne,null,se(p.value,k=>(S(),$("span",{key:k,class:"quick-q",onClick:B=>A(k)},F(k),9,Xt))),128))])])):L("",!0),(S(!0),$(ne,null,se(c.value,k=>(S(),$("div",{key:k.id,id:"msg-"+k.id,class:ie(["message-row",{"is-user":k.role==="user"}])},[k.role==="assistant"?(S(),$("div",Yt,F(h.value),1)):L("",!0),y("div",{class:ie(["bubble",[k.role]])},[k.role==="assistant"&&!k.loading?(S(),$("div",{key:0,class:"markdown-body",innerHTML:U(k.content)},null,8,en)):k.role==="user"?(S(),$("span",tn,F(k.content),1)):L("",!0),k.loading?(S(),$("div",nn,[...b[4]||(b[4]=[y("span",{class:"dot"},null,-1),y("span",{class:"dot"},null,-1),y("span",{class:"dot"},null,-1)])])):L("",!0),k.sources&&k.sources.length?(S(),$("div",sn,[b[5]||(b[5]=y("span",{class:"source-label"},"📚 参考来源：",-1)),(S(!0),$(ne,null,se(k.sources,(B,D)=>(S(),$("span",{key:D,class:"source-tag",onClick:ge=>M(B)},F(B.shortRef),9,rn))),128))])):L("",!0)],2),k.role==="user"?(S(),$("div",on," 我 ")):L("",!0)],10,Jt))),128))],512),y("div",an,[y("div",ln,[y("button",{class:"ocr-btn",onClick:N,title:"拍题识别"},"📷"),Ge(y("input",{"onUpdate:modelValue":b[0]||(b[0]=k=>d.value=k),type:"text",class:"chat-input",placeholder:"输入你的问题或拍照上传错题...",disabled:u.value,onKeyup:Ne(w,["enter"])},null,40,cn),[[Qe,d.value]]),y("button",{class:ie(["send-btn",{active:d.value.trim()&&!u.value}]),disabled:!d.value.trim()||u.value,onClick:w},"发送",10,hn)])])]))}}),mn=Xe(un,[["__scopeId","data-v-fa626374"]]);export{mn as default};
