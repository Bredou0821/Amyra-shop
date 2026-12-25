import{db,auth}from"./firebase.js";
import{collection,getDocs,setDoc,doc,deleteDoc,updateDoc,serverTimestamp,query,orderBy}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import{signInWithEmailAndPassword,signOut,onAuthStateChanged}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>Number(n).toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g," ")+" FCFA";let P=[],edit=null,pending="";
const CATS=[["homme","Homme"],["femme","Femme"],["tshirt","Tee-shirts"],["jeans","Jeans"],["chaussures","Chaussures"],["sacs","Sacs à main"],["parfums","Parfums"],["bijoux","Bijoux"]],COL=["","noir","blanc","rose","bleu","rouge","or","vert","beige"];
$("#pc").innerHTML=CATS.map(([v,l])=>`<option value="${v}">${l}</option>`).join("");$("#pcol").innerHTML=COL.map(c=>`<option value="${c}">${c||"Couleur (facultatif)"}</option>`).join("");
$("#lg").onsubmit=e=>{e.preventDefault();signInWithEmailAndPassword(auth,$("#em").value,$("#pw").value).catch(()=>$("#err").textContent="E-mail ou mot de passe incorrect.")};
$("#out").onclick=()=>signOut(auth);onAuthStateChanged(auth,u=>{$("#lg").hidden=!!u;$("#app").hidden=!u;if(u)load()});
const shrink=f=>new Promise(r=>{const fr=new FileReader;fr.onload=()=>{const i=new Image;i.onload=()=>{const s=Math.min(1,800/i.width),c=document.createElement("canvas");c.width=i.width*s;c.height=i.height*s;c.getContext("2d").drawImage(i,0,0,c.width,c.height);r(c.toDataURL("image/jpeg",.75))};i.src=fr.result};fr.readAsDataURL(f)});
$("#fi").onchange=async e=>{if(e.target.files[0])$("#pv").src=pending=await shrink(e.target.files[0])};
async function load(){P=(await getDocs(collection(db,"products"))).docs.map(d=>({...d.data(),id:d.id}));
$("#pl").innerHTML=P.map(p=>`<div class="row"><img src="${esc(p.img)}" alt=""><div><b>${esc(p.name)}</b><br>${esc(p.cat)} · ${fmt(p.price)} ${esc(p.badge)}</div><button data-e="${p.id}">Modifier</button><button data-d="${p.id}">Supprimer</button></div>`).join("")||"<p>Aucun produit.</p>";
const O=(await getDocs(query(collection(db,"orders"),orderBy("at","desc")))).docs.map(d=>({...d.data(),id:d.id}));
$("#ol").innerHTML=O.map(o=>`<div class="row"><div><b>${esc(o.name)}</b> · ${esc(o.phone)}<br>${esc(o.commune)}, ${esc(o.address)}<br>${(o.items||[]).map(i=>`${esc(i.qty)} x ${esc(i.name)}`).join(", ")}<br><b>${fmt(o.total)}</b></div><select data-s="${o.id}">${["nouvelle","confirmée","livrée","annulée"].map(s=>`<option ${s==o.status?"selected":""}>${s}</option>`).join("")}</select></div>`).join("")||"<p>Aucune commande.</p>"}
$("#pf").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),old=P.find(p=>p.id==edit),img=pending||$("#iu").value.trim()||old?.img||"";if(!img)return alert("Ajoutez une photo (ou un lien d’image).");
const d={name:f.get("name"),cat:f.get("cat"),price:+f.get("price"),oldPrice:+f.get("oldPrice")||null,badge:f.get("badge")||null,color:f.get("color")||null,taille:f.get("taille")||null,img,stars:old?.stars||0,reviews:old?.reviews||0};
await setDoc(doc(db,"products",edit||String(Date.now())),d);edit=null;pending="";$("#ft").textContent="Ajouter un produit";e.target.reset();$("#pv").src="";load()};
$("#imp").onclick=async()=>{try{const t=await(await fetch("catalogue.html")).text(),m=t.match(/const PRODUCTS=(\[[\s\S]*?\n\]);/);if(!m)return alert("Liste introuvable dans catalogue.html.");const A=new Function("return "+m[1])();for(const p of A)await setDoc(doc(db,"products",String(p.id)),p);load()}catch{alert("Import impossible.")}};
document.addEventListener("click",async e=>{const d=e.target.dataset;if(d.d&&confirm("Supprimer ce produit ?")){await deleteDoc(doc(db,"products",d.d));load()}
if(d.e){const p=P.find(x=>x.id==d.e),f=$("#pf");edit=p.id;pending="";$("#ft").textContent="Modifier le produit";for(const k of["name","cat","price","oldPrice","badge","color","taille"])f[k].value=p[k]??"";$("#iu").value="";$("#pv").src=p.img||"";scrollTo(0,0)}});
document.addEventListener("change",e=>{if(e.target.dataset.s)updateDoc(doc(db,"orders",e.target.dataset.s),{status:e.target.value})});
