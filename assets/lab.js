// SPDX-License-Identifier: AGPL-3.0-or-later
function exactExpression(source){
 if(source.length>512)throw Error("Expression exceeds 512 characters.");
 const tokens=source.match(/\d+(?:\.\d+)?|[()+*/-]|\s+|./g)||[];
 let t=tokens.filter(x=>!/^\s+$/.test(x)),i=0,depth=0;
 function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a}
 function r(n,d=1n){if(!d)throw Error("Division by zero.");if(d<0n){n=-n;d=-d}const g=gcd(n,d);return [n/g,d/g]}
 function atom(){if(++depth>64)throw Error("Expression nested too deeply.");let v,x=t[i++];if(x==="+")v=atom();else if(x==="-"){let [n,d]=atom();v=[-n,d]}else if(x==="("){v=expr();if(t[i++]!==")")throw Error("Missing closing parenthesis.");}else if(/^\d+(?:\.\d+)?$/.test(x||"")){let [w,f=""]=x.split(".");v=r(BigInt(w+f),10n**BigInt(f.length));}else throw Error("Expected a number or parenthesis.");depth--;return v}
 function term(){let [n,d]=atom();while(t[i]==="*"||t[i]==="/"){let op=t[i++],[p,q]=atom();[n,d]=op==="*"?r(n*p,d*q):r(n*q,d*p)}return [n,d]}
 function expr(){let [n,d]=term();while(t[i]==="+"||t[i]==="-"){let op=t[i++],[p,q]=term();[n,d]=r(n*q+(op==="+"?p:-p)*d,d*q)}return [n,d]}
 let [n,d]=expr();if(i!==t.length)throw Error("Unexpected token: "+t[i]);return d===1n?String(n):n+"/"+d;
}
const form=document.getElementById("calculator");const input=document.getElementById("expression");const result=document.getElementById("result");form.addEventListener("submit",event=>{event.preventDefault();try{result.textContent=exactExpression(input.value)+" · exact"}catch(error){result.textContent=error.message}});
