// Profetas: tus palabras cambian el carácter del pueblo.
function prophet(w,c,a,text){bio(a,`escuchó la voz de ${S.god}`);a.prophet=6;a.word=text;a.bub={t:'«'+text+'»',l:4};addFaith(w,c,.2);c.words.unshift(text);if(c.words.length>8)c.words.length=8;
 clog(w,c,`${a.name} ${a.fam} dice que ${S.god} le habló: «${text}»`);
 const n=text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),fx=[];
 const k=T.map((t,i)=>i).find(i=>avail(c,i)&&i<35&&T[i][0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(' ').some(wd=>wd.length>=4&&n.includes(wd.slice(0,Math.max(4,wd.length-2)))));
 if(k!=null){c.rp+=cost(c)*.6;c.goal=k;fx.push(`se pusieron a investigar ${T[k][0]}`)}
 const adj=(key,v)=>{c.tr[key]=Math.max(.05,Math.min(1,c.tr[key]+v))};
 if(/\b(paz|amor|amen|perdon|herman)/.test(n)){adj('ag',-.12);adj('co',.12);fx.push('se volvieron más pacíficos')}
 if(/(guerra|conquist|luch|mat[ae]n|destru)/.test(n)){adj('ag',.15);fx.push('se volvieron más agresivos')}
 if(/(aprend|ciencia|pregunt|estudi|verdad|razon)/.test(n)){adj('cu',.12);fx.push('se volvieron más curiosos')}
 if(/(rez|ador|\bfe\b|orar|templo)/.test(n)){adj('sp',.15);fx.push('se volvieron más devotos')}
 if(/(compart|ayud|juntos|unid)/.test(n)){adj('co',.12);fx.push('cooperan más')}
 if(/(hijos|multipli|famil|bebe)/.test(n)){c.pop*=1.1;Z.ppl.filter(q=>q.sex==='f'&&partnerOf(q)).forEach(q=>q.want=1);fx.push('quieren tener más hijos')}
 toast(`${a.name} ahora es tu profeta.${fx.length?' Tus palabras: '+fx.join(', ')+'.':''}`);renderSoon()}

