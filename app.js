"use strict";
const fields=["title","description","canonical","index","follow","siteName","socialTitle","socialDescription","imageUrl","imageAlt","cardType","structured"];
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clean=(v,max=600)=>String(v??"").replace(/[\u0000-\u001f\u007f]+/g," ").trim().slice(0,max);
function safeURL(raw,image=false){
 const input=String(raw??"").trim();if(!input)return "";
 if(input.length>2048||/[\u0000-\u0020\u007f\\]/.test(input)||!/^https?:\/\//i.test(input))return null;
 try{const u=new URL(input);if(!["https:","http:"].includes(u.protocol)||image&&u.protocol!=="https:"||u.username||u.password||u.hash||!u.hostname)return null;return u.href;}
 catch{return null;}
}
function jsonScript(obj){return JSON.stringify(obj,null,2).replace(/[<>&\u2028\u2029]/g,c=>({"<":"\\u003c",">":"\\u003e","&":"\\u0026","\u2028":"\\u2028","\u2029":"\\u2029"}[c]));}
function generate(raw){
 const title=clean(raw.title,300),description=clean(raw.description),siteName=clean(raw.siteName,150),socialTitle=clean(raw.socialTitle,300)||title,socialDescription=clean(raw.socialDescription)||description;
 const canonical=safeURL(raw.canonical),image=safeURL(raw.imageUrl,true),imageAlt=clean(raw.imageAlt,420),cardType=raw.cardType==="summary"?"summary":"summary_large_image";
 const index=raw.index==="noindex"?"noindex":"index",follow=raw.follow==="nofollow"?"nofollow":"follow";
 const warnings=[],error=message=>warnings.push({level:"error",message}),warn=message=>warnings.push({level:"warn",message});
 const meta=(key,name,value)=>'<meta '+key+'="'+name+'" content="'+escapeHTML(value)+'">';
 const lines=[],social=[],structured=[];
 if(!title)error("ページタイトルを入力してください。");
 if(!description)warn("説明文の入力をおすすめします。");
 if(!canonical)error(canonical===null?"正規URLは認証情報・断片を含まないHTTP(S) URLで入力してください。":"正規URLを入力してください。");
 if(image===null)error("画像URLは認証情報・断片を含まないHTTPS URLで入力してください。");
 if(index==="noindex")warn("検索結果に掲載しない設定です。本番公開するページでは意図を確認してください。");
 if(!image)warn("SNS画像のURLがありません。カードの表示には公開画像が必要です。");
 if(image&&!imageAlt)warn("画像の説明を入れると内容を伝えやすくなります。");
 if(title.length>60)warn("タイトルが長めです。主題を先に書き、表示が省略される可能性を確認してください。");
 if(description.length>160)warn("説明文が長めです。要点が最初に伝わるように確認してください。");
 if(title)lines.push("<title>"+escapeHTML(title)+"</title>");
 if(description)lines.push(meta("name","description",description));
 if(canonical)lines.push('<link rel="canonical" href="'+escapeHTML(canonical)+'">');
 lines.push(meta("name","robots",index+","+follow));
 social.push(meta("property","og:type","website"));
 if(socialTitle) social.push(meta("property","og:title",socialTitle));
 if(socialDescription) social.push(meta("property","og:description",socialDescription));
 if(canonical) social.push(meta("property","og:url",canonical));
 if(siteName) social.push(meta("property","og:site_name",siteName));
 if(image) social.push(meta("property","og:image",image));
 if(image&&imageAlt) social.push(meta("property","og:image:alt",imageAlt));
 social.push(meta("name","twitter:card",cardType));
 if(socialTitle) social.push(meta("name","twitter:title",socialTitle));
 if(socialDescription) social.push(meta("name","twitter:description",socialDescription));
 if(image) social.push(meta("name","twitter:image",image));
 if(image&&imageAlt) social.push(meta("name","twitter:image:alt",imageAlt));
 if(raw.structured){
  if(title&&canonical){
   const obj={"@context":"https://schema.org","@type":"WebPage",name:title,url:canonical};
   if(description)obj.description=description;
   structured.push('<script type="application/ld+json">\n'+jsonScript(obj)+'\n</script>');
  }else warn("構造化データの生成にはページタイトルと正規URLが必要です。");
 }
 const groups={search:lines.join("\n"),social:social.join("\n"),structured:structured.join("\n")};
 groups.all=[groups.search,groups.social,groups.structured].filter(Boolean).join("\n\n");
 return {groups,warnings,valid:!warnings.some(w=>w.level==="error"),preview:{title,description,canonical:canonical||"",siteName,socialTitle,socialDescription,image:image||"",imageAlt,cardType}};
}
const sample={title:"架空の書店｜暮らしに合う一冊を",description:"地域の小さな書店です。おすすめの本、営業案内、イベント情報をご紹介します。",canonical:"https://example.com/bookshop/",index:"index",follow:"follow",siteName:"架空の書店",socialTitle:"次に読む一冊を見つけよう",socialDescription:"選書とイベントのご案内。新しい本との出会いを。",imageUrl:"https://example.com/bookshop/ogp.png",imageAlt:"書店の本棚",cardType:"summary_large_image",structured:true};
if(typeof module!=="undefined"&&module.exports)module.exports={generate,safeURL,jsonScript,escapeHTML};
if(typeof document!=="undefined"){
 const $=id=>document.getElementById(id);
 const set=(id,t)=>{$(id).textContent=t;};
 let current,previewURL=null;
 function read(){return Object.fromEntries(fields.map(k=>[k,k==="structured"?$(k).checked:$(k).value]));}
 function render(){
  current=generate(read());const p=current.preview;
  set("title-count",Array.from($("title").value).length+"文字");set("description-count",Array.from($("description").value).length+"文字");
  set("preview-url",p.canonical||"URL未入力");set("preview-title",p.title||"タイトル未入力");set("preview-description",p.description||"説明文を入力してください。");
  set("card-domain",p.siteName||(p.canonical?new URL(p.canonical).hostname:"サイト名"));set("card-title",p.socialTitle||"タイトル未入力");set("card-description",p.socialDescription||"説明文を入力してください。");
  set("card-label",p.cardType==="summary"?"小さな画像":"大きな画像");$("card-image").dataset.shape=p.cardType;
  set("image-placeholder",p.image?"画像URL設定済み（取得しません）":"画像ファイルを選ぶとここに表示");
  const fragment=document.createDocumentFragment();for(const w of current.warnings.length?current.warnings:[{level:"ok",message:"主要項目は入力済みです。公開先で内容を確認してください。"}]){
   const li=document.createElement("li");li.className=w.level;li.textContent=w.message;fragment.append(li);
  }
  $("warnings").replaceChildren(fragment);$("output").value=current.groups.all;
  for(const button of document.querySelectorAll("[data-copy]"))button.disabled=!current.valid||!current.groups[button.dataset.copy];
  $("download").disabled=!current.valid;set("status","");
 }
 function releaseImage(){if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null;}$("local-preview").removeAttribute("src");$("local-preview").hidden=true;$("image-placeholder").hidden=false;$("imageFile").value="";}
 function load(data){releaseImage();for(const k of fields){if(k==="structured")$(k).checked=!!data[k];else $(k).value=data[k]??(["index","follow"].includes(k)?k:k==="cardType"?"summary_large_image":"");}render();}
 $("form").addEventListener("submit",e=>e.preventDefault());
 for(const k of fields)$(k).addEventListener("input",render);
 $("sample").addEventListener("click",()=>load(sample));$("reset").addEventListener("click",()=>load({}));
 $("imageFile").addEventListener("change",()=>{const f=$("imageFile").files[0];releaseImage();if(!f)return;if(!["image/png","image/jpeg","image/webp"].includes(f.type)||f.size>5*1024*1024){set("status","5 MiB以下のPNG・JPEG・WebP画像を選択してください。");return;}previewURL=URL.createObjectURL(f);$("local-preview").src=previewURL;$("local-preview").hidden=false;$("image-placeholder").hidden=true;});
 $("local-preview").addEventListener("error",()=>{releaseImage();set("status","画像を読み込めませんでした。");});
 async function copy(kind){if(!current.valid||!current.groups[kind])return;try{await navigator.clipboard.writeText(current.groups[kind]);set("status","コピーしました。");}catch{const field=$("output");const old=field.value;field.value=current.groups[kind];field.focus();field.select();try{const ok=document.execCommand("copy");set("status",ok?"コピーしました。":"選択したコードを手動でコピーしてください。");if(ok)field.value=old;}catch{set("status","選択したコードを手動でコピーしてください。");}}}
 for(const button of document.querySelectorAll("[data-copy]"))button.addEventListener("click",()=>copy(button.dataset.copy));
 $("download").addEventListener("click",()=>{if(!current.valid)return;const url=URL.createObjectURL(new Blob([current.groups.all+"\n"],{type:"text/html;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="seo-tags.html";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);set("status","HTMLファイルを保存しました。");});
 load(sample);
}
